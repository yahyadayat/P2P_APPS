import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { phoneNumber, message } = await req.json();

    if (!phoneNumber || !message) {
      return NextResponse.json({ success: false, error: "Nomor WA dan pesan harus diisi" }, { status: 400 });
    }

    const setting = await prisma.setting.findUnique({
      where: { key: "wa_token" },
    });

    if (!setting || !setting.value) {
      return NextResponse.json({ success: false, error: "Token WA belum disetting" }, { status: 400 });
    }

    const token = setting.value;
    const apiUrl = `http://whatsapp.maudynetwork.com/api.php?token=${token}&to=${phoneNumber}&message=${encodeURIComponent(message)}`;

    const response = await fetch(apiUrl);
    const data = await response.text();

    return NextResponse.json({ success: true, message: "Pesan test dikirim", rawResponse: data });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Gagal mengirim pesan test" }, { status: 500 });
  }
}
