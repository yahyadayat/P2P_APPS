import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    // TODO: Add proper admin authentication check here
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    const users = await prisma.user.findMany({
      where: {
        OR: [
          { displayName: { contains: search } },
          { email: { contains: search } },
          { username: { contains: search } },
        ]
      },
      select: {
        id: true,
        displayName: true,
        username: true,
        email: true,
        phoneNumber: true,
        role: true,
        isSuspended: true,
        lastSeen: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json({ success: true, data: users });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: "Gagal mengambil daftar pengguna" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    // TODO: Add proper admin authentication check here
    const body = await req.json();
    const { action, userId, data } = body;

    if (!userId || !action) {
      return NextResponse.json({ success: false, error: "Missing parameters" }, { status: 400 });
    }

    if (action === "suspend") {
      await prisma.user.update({
        where: { id: userId },
        data: { isSuspended: true }
      });
      return NextResponse.json({ success: true, message: "Pengguna berhasil disuspend" });
    } else if (action === "activate") {
      await prisma.user.update({
        where: { id: userId },
        data: { isSuspended: false }
      });
      return NextResponse.json({ success: true, message: "Pengguna berhasil diaktifkan kembali" });
    } else if (action === "delete") {
      await prisma.user.delete({
        where: { id: userId }
      });
      return NextResponse.json({ success: true, message: "Pengguna berhasil dihapus" });
    } else if (action === "edit") {
      if (!data) {
        return NextResponse.json({ success: false, error: "Data is missing" }, { status: 400 });
      }
      await prisma.user.update({
        where: { id: userId },
        data: {
          displayName: data.displayName,
          email: data.email,
          phoneNumber: data.phoneNumber || null,
        }
      });
      return NextResponse.json({ success: true, message: "Data pengguna berhasil diperbarui" });
    }

    return NextResponse.json({ success: false, error: "Aksi tidak dikenali" }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: "Gagal memproses aksi pengguna" }, { status: 500 });
  }
}
