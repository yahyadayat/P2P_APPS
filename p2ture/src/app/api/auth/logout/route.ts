import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromRequest, errorResponse, successResponse } from "@/lib/auth";

// Logout dari device saat ini
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    
    // Always create a success response to clear cookies
    const res = successResponse({ message: "Berhasil logout" });
    const response = new Response(res.body, {
      status: res.status,
      headers: res.headers,
    });

    // Clear cookies
    response.headers.append(
      "Set-Cookie",
      "access_token=; HttpOnly; Path=/; Max-Age=0"
    );
    response.headers.append(
      "Set-Cookie",
      "refresh_token=; HttpOnly; Path=/; Max-Age=0"
    );

    if (!auth) return response; // Return early but still clear cookies

    // Deactivate device saat ini
    await prisma.device.update({
      where: { id: auth.deviceId },
      data: {
        isActive: false,
        refreshToken: null,
        lastActive: new Date(),
      },
    });

    // Update user status
    const activeDevices = await prisma.device.count({
      where: { userId: auth.userId, isActive: true },
    });

    if (activeDevices === 0) {
      await prisma.user.update({
        where: { id: auth.userId },
        data: { status: "offline", lastSeen: new Date() },
      });
    }

    return response;
  } catch (error) {
    console.error("[LOGOUT ERROR]", error);
    return errorResponse("Terjadi kesalahan server.", 500);
  }
}
