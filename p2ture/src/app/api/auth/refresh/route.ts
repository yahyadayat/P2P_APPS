import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  verifyRefreshToken,
  generateAccessToken,
  generateRefreshToken,
} from "@/lib/jwt";
import { errorResponse, successResponse } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const refreshToken =
      req.cookies.get("refresh_token")?.value ||
      (await req.json().catch(() => ({}))).refreshToken;

    if (!refreshToken) {
      return errorResponse("Refresh token tidak ditemukan", 401);
    }

    // Verifikasi refresh token
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      return errorResponse("Refresh token tidak valid atau sudah kadaluarsa", 401);
    }

    // Cek device masih aktif dan token cocok
    const device = await prisma.device.findFirst({
      where: {
        id: payload.deviceId,
        userId: payload.userId,
        refreshToken,
        isActive: true,
      },
    });

    if (!device) {
      return errorResponse("Sesi tidak valid. Silakan login ulang.", 401);
    }

    // Generate token baru
    const newAccessToken = generateAccessToken({
      userId: payload.userId,
      deviceId: payload.deviceId,
      email: payload.email,
      username: payload.username,
    });
    const newRefreshToken = generateRefreshToken({
      userId: payload.userId,
      deviceId: payload.deviceId,
      email: payload.email,
      username: payload.username,
    });

    // Update refresh token di database
    await prisma.device.update({
      where: { id: device.id },
      data: { refreshToken: newRefreshToken, lastActive: new Date() },
    });

    const res = successResponse({ accessToken: newAccessToken });
    const response = new Response(res.body, {
      status: res.status,
      headers: res.headers,
    });
    response.headers.append(
      "Set-Cookie",
      `access_token=${newAccessToken}; HttpOnly; Path=/; SameSite=Lax; Max-Age=900`
    );
    response.headers.append(
      "Set-Cookie",
      `refresh_token=${newRefreshToken}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${30 * 24 * 3600}`
    );

    return response;
  } catch (error) {
    console.error("[REFRESH ERROR]", error);
    return errorResponse("Terjadi kesalahan server.", 500);
  }
}
