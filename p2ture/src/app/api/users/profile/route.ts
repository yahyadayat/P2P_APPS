import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, successResponse, errorResponse } from "@/lib/auth";

export const PUT = requireAuth(async (req: NextRequest, auth) => {
  try {
    const { displayName, bio, avatarUrl } = await req.json();

    if (!displayName || displayName.trim() === "") {
      return errorResponse("Nama tampilan tidak boleh kosong", 400);
    }

    const updatedUser = await prisma.user.update({
      where: { id: auth.userId },
      data: {
        displayName: displayName.trim(),
        bio: bio ? bio.trim() : null,
        avatarUrl: avatarUrl ? avatarUrl.trim() : null,
      },
      select: {
        id: true,
        username: true,
        email: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        status: true,
        phoneNumber: true,
      }
    });

    return successResponse(updatedUser);
  } catch (error) {
    console.error("[UPDATE PROFILE ERROR]", error);
    return errorResponse("Gagal memperbarui profil", 500);
  }
});
