import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  generateAccessToken,
  generateRefreshToken,
  generateDeviceToken,
} from "@/lib/jwt";
import { errorResponse, successResponse } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(1, "Password tidak boleh kosong"),
  deviceName: z.string().optional().default("Browser"),
  platform: z.string().optional().default("web"),
  existingDeviceToken: z.string().optional(), // untuk re-login di device yang sama
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = loginSchema.safeParse(body);

    if (!validated.success) {
      const errors = validated.error.issues.map((e) => e.message).join(", ");
      return errorResponse(`Validasi gagal: ${errors}`, 422);
    }

    const { email, password, deviceName, platform, existingDeviceToken } =
      validated.data;

    // Cari user
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        username: true,
        email: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        status: true,
        passwordHash: true,
        isVerified: true,
        phoneNumber: true,
      },
    });

    if (!user) {
      return errorResponse("Email atau password salah", 401);
    }

    // Verifikasi password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return errorResponse("Email atau password salah", 401);
    }

    // Cek apakah device sudah ada (re-login)
    let device = existingDeviceToken
      ? await prisma.device.findFirst({
          where: { deviceToken: existingDeviceToken, userId: user.id },
        })
      : null;

    const deviceToken = device?.deviceToken || generateDeviceToken();

    if (!device) {
      // Device baru — buat entry baru
      device = await prisma.device.create({
        data: {
          userId: user.id,
          deviceToken,
          deviceName: deviceName || "Browser",
          platform: platform || "web",
          isActive: true,
        },
      });
    } else {
      // Update lastActive untuk device yang sudah ada
      device = await prisma.device.update({
        where: { id: device.id },
        data: { lastActive: new Date(), isActive: true },
      });
    }

    const tokenPayload = {
      userId: user.id,
      deviceId: device.id,
      email: user.email,
      username: user.username,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Simpan refresh token
    await prisma.device.update({
      where: { id: device.id },
      data: { refreshToken, lastActive: new Date() },
    });

    // Update user status
    await prisma.user.update({
      where: { id: user.id },
      data: { status: "online", lastSeen: new Date() },
    });

    const responseData = successResponse({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        bio: user.bio,
        status: "online",
      },
      deviceToken,
      accessToken,
    });

    // Set cookies (HttpOnly untuk keamanan)
    const res = new Response(responseData.body, {
      status: responseData.status,
      headers: responseData.headers,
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
    console.error("[LOGIN ERROR]", error);
    return errorResponse("Terjadi kesalahan server. Coba lagi nanti.", 500);
  }
}
