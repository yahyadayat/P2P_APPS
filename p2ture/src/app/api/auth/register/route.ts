import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  generateAccessToken,
  generateRefreshToken,
  generateDeviceToken,
  verifyRegistrationToken,
} from "@/lib/jwt";
import { errorResponse, successResponse } from "@/lib/auth";

const registerSchema = z.object({
  username: z
    .string()
    .min(3, "Username minimal 3 karakter")
    .max(50, "Username maksimal 50 karakter")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username hanya boleh huruf, angka, dan underscore"
    ),
  email: z.string().email("Format email tidak valid"),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .regex(/(?=.*[0-9])/, "Password harus mengandung angka")
    .regex(/(?=.*[a-zA-Z])/, "Password harus mengandung huruf"),
  displayName: z
    .string()
    .min(2, "Nama tampilan minimal 2 karakter")
    .max(100, "Nama tampilan maksimal 100 karakter"),
  registrationToken: z.string().min(1, "Token registrasi diperlukan"),
  deviceName: z.string().optional().default("Browser"),
  platform: z.string().optional().default("web"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = registerSchema.safeParse(body);

    if (!validated.success) {
      const errors = validated.error.issues.map((e) => e.message).join(", ");
      return errorResponse(`Validasi gagal: ${errors}`, 422);
    }

    const { username, email, password, displayName, registrationToken, deviceName, platform } =
      validated.data;

    let phoneNumber = "";
    try {
      const payload = verifyRegistrationToken(registrationToken);
      phoneNumber = payload.phoneNumber;
    } catch (err) {
      return errorResponse("Token registrasi tidak valid atau sudah kadaluarsa", 401);
    }

    console.log("[REGISTER] Checking for existing user...");
    // Cek duplikat username/email
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
      select: { email: true, username: true },
    });

    if (existing) {
      console.log("[REGISTER] User already exists:", existing);
      if (existing.email === email)
        return errorResponse("Email sudah terdaftar", 409);
      return errorResponse("Username sudah digunakan", 409);
    }

    console.log("[REGISTER] Hashing password...");
    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);
    const deviceToken = generateDeviceToken();

    console.log("[REGISTER] Creating user and device in transaction...");
    // Buat user dan device dalam satu transaksi
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          username,
          email,
          passwordHash,
          displayName,
          phoneNumber,
        },
      });

      const device = await tx.device.create({
        data: {
          userId: user.id,
          deviceToken,
          deviceName: deviceName || "Browser",
          platform: platform || "web",
        },
      });

      return { user, device };
    });

    const tokenPayload = {
      userId: result.user.id,
      deviceId: result.device.id,
      email: result.user.email,
      username: result.user.username,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Simpan refresh token ke device
    await prisma.device.update({
      where: { id: result.device.id },
      data: { refreshToken },
    });

    const response = successResponse(
      {
        user: {
          id: result.user.id,
          username: result.user.username,
          email: result.user.email,
          displayName: result.user.displayName,
          avatarUrl: result.user.avatarUrl,
          phoneNumber: result.user.phoneNumber,
        },
        deviceToken,
        accessToken,
      },
      201
    );

    console.log("[REGISTER] Successfully completed registration");

    // Set cookies
    const res = new Response(response.body, {
      status: response.status,
      headers: response.headers,
    });
    res.headers.append(
      "Set-Cookie",
      `access_token=${accessToken}; HttpOnly; Path=/; SameSite=Lax; Max-Age=900`
    );
    res.headers.append(
      "Set-Cookie",
      `refresh_token=${refreshToken}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${30 * 24 * 3600}`
    );
    res.headers.append(
      "Set-Cookie",
      `device_token=${deviceToken}; Path=/; SameSite=Lax; Max-Age=${365 * 24 * 3600}`
    );

    return res;
  } catch (error) {
    console.error("[REGISTER ERROR]", error);
    return errorResponse("Terjadi kesalahan server. Coba lagi nanti.", 500);
  }
}
