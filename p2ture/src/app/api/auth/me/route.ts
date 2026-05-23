import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromRequest, errorResponse, successResponse } from "@/lib/auth";

// GET: ambil profil user yang sedang login
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return errorResponse("Tidak terautentikasi", 401);

    const user = await prisma.user.findUnique({
      where: { id: auth.userId },
      select: {
        id: true,
        username: true,
        email: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        status: true,
        lastSeen: true,
        isVerified: true,
        createdAt: true,
        devices: {
          where: { isActive: true },
          select: {
            id: true,
            deviceName: true,
            platform: true,
            lastActive: true,
          },
        },
      },
    });

    if (!user) return errorResponse("User tidak ditemukan", 404);

    return successResponse(user);
  } catch (error) {
    console.error("[ME ERROR]", error);
    return errorResponse("Terjadi kesalahan server.", 500);
  }
}

// PATCH: update profil
export async function PATCH(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return errorResponse("Tidak terautentikasi", 401);

    const body = await req.json();
    const { displayName, bio } = body;

    const updated = await prisma.user.update({
      where: { id: auth.userId },
      data: {
        ...(displayName && { displayName }),
        ...(bio !== undefined && { bio }),
        updatedAt: new Date(),
      },
      select: {
        id: true,
        username: true,
        email: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        status: true,
      },
    });

    return successResponse(updated);
  } catch (error) {
    console.error("[UPDATE PROFILE ERROR]", error);
    return errorResponse("Terjadi kesalahan server.", 500);
  }
}
