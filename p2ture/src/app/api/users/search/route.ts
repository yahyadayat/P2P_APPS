import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q");
    const currentUserId = searchParams.get("currentUserId");

    if (!q || q.length < 2) {
      return NextResponse.json({ success: true, data: [] });
    }

    if (!currentUserId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    // Cari pengguna berdasarkan username (exact match atau partial) atau nomor HP
    // Mengecualikan user yang sedang mencari (currentUserId)
    const users = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: currentUserId } },
          {
            OR: [
              { username: { contains: q } },
              { phoneNumber: { contains: q } }
            ]
          }
        ]
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        phoneNumber: true,
      },
      take: 10,
    });

    return NextResponse.json({ success: true, data: users });
  } catch (error) {
    console.error("[SEARCH USERS]", error);
    return NextResponse.json({ success: false, error: "Gagal mencari pengguna" }, { status: 500 });
  }
}
