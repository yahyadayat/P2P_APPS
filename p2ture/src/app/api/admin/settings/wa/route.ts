import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const setting = await prisma.setting.findUnique({
      where: { key: "wa_token" },
    });
    return NextResponse.json({ success: true, token: setting?.value || "" });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Gagal mengambil pengaturan WA" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { token } = await req.json();
    
    if (!token) {
      return NextResponse.json({ success: false, error: "Token tidak boleh kosong" }, { status: 400 });
    }

    await prisma.setting.upsert({
      where: { key: "wa_token" },
      update: { value: token },
      create: { key: "wa_token", value: token },
    });

    return NextResponse.json({ success: true, message: "Token WA berhasil disimpan" });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Gagal menyimpan pengaturan WA" }, { status: 500 });
  }
}
