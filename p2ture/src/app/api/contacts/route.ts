import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ success: false, error: "Missing userId" }, { status: 400 });
    }

    const contacts = await prisma.contact.findMany({
      where: { userId },
      include: {
        contactUser: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
            status: true,
          }
        }
      }
    });

    return NextResponse.json({ success: true, data: contacts });
  } catch (error) {
    console.error("[GET CONTACTS]", error);
    return NextResponse.json({ success: false, error: "Gagal mengambil kontak" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { currentUserId, contactUserId } = await req.json();

    if (!currentUserId || !contactUserId) {
      return NextResponse.json({ success: false, error: "Missing parameters" }, { status: 400 });
    }

    if (currentUserId === contactUserId) {
      return NextResponse.json({ success: false, error: "Tidak dapat menambahkan diri sendiri" }, { status: 400 });
    }

    // Cek apakah user target ada
    const targetUser = await prisma.user.findUnique({
      where: { id: contactUserId },
    });

    if (!targetUser) {
      return NextResponse.json({ success: false, error: "Pengguna tidak ditemukan" }, { status: 404 });
    }

    // Cek apakah sudah berteman / kontak
    const existingContact = await prisma.contact.findFirst({
      where: {
        userId: currentUserId,
        contactUserId: contactUserId,
      }
    });

    if (existingContact) {
      return NextResponse.json({ success: true, message: "Sudah menjadi kontak", data: targetUser });
    }

    // Tambahkan kontak (bisa dua arah jika kita ingin, tapi kita buat satu arah dulu untuk user ini)
    await prisma.contact.create({
      data: {
        userId: currentUserId,
        contactUserId: contactUserId,
      }
    });

    // Otomatis bikin kontak dua arah supaya bisa saling chat
    const existingReverse = await prisma.contact.findFirst({
      where: {
        userId: contactUserId,
        contactUserId: currentUserId,
      }
    });

    if (!existingReverse) {
      await prisma.contact.create({
        data: {
          userId: contactUserId,
          contactUserId: currentUserId,
        }
      });
    }

    return NextResponse.json({ success: true, message: "Kontak berhasil ditambahkan", data: targetUser });
  } catch (error) {
    console.error("[ADD CONTACT]", error);
    return NextResponse.json({ success: false, error: "Gagal menambahkan kontak" }, { status: 500 });
  }
}
