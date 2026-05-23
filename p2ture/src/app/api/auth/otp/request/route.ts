import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { phoneNumber } = await req.json();

    if (!phoneNumber) {
      return NextResponse.json({ success: false, error: "Nomor WA harus diisi" }, { status: 400 });
    }

    // Check if phone number is already registered
    const existingUser = await prisma.user.findUnique({
      where: { phoneNumber },
    });

    if (existingUser) {
      return NextResponse.json({ success: false, error: "Nomor WA sudah terdaftar" }, { status: 400 });
    }

    const settingKey = `otp_${phoneNumber}`;
    const existingOtpSetting = await prisma.setting.findUnique({
      where: { key: settingKey },
    });

    if (existingOtpSetting) {
      const data = JSON.parse(existingOtpSetting.value);
      const lastReq = new Date(data.lastReq);
      const now = new Date();
      const diffMinutes = (now.getTime() - lastReq.getTime()) / 60000;

      if (diffMinutes < 1) {
        return NextResponse.json({ success: false, error: "Tunggu 1 menit sebelum meminta kode baru" }, { status: 429 });
      }
    }

    // Generate 4 digit OTP
    const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
    const expiry = new Date(Date.now() + 2 * 60000); // 2 minutes

    await prisma.setting.upsert({
      where: { key: settingKey },
      update: { value: JSON.stringify({ code: otpCode, expiry, lastReq: new Date(), verified: false }) },
      create: { key: settingKey, value: JSON.stringify({ code: otpCode, expiry, lastReq: new Date(), verified: false }) },
    });

    // Send OTP via WA Gateway
    const waTokenSetting = await prisma.setting.findUnique({
      where: { key: "wa_token" },
    });

    if (waTokenSetting && waTokenSetting.value) {
      const message = `Kode OTP Anda untuk P2Ture adalah: ${otpCode}. Kode ini berlaku selama 2 menit.`;
      const apiUrl = `http://whatsapp.maudynetwork.com/api.php?token=${waTokenSetting.value}&to=${phoneNumber}&message=${encodeURIComponent(message)}`;
      
      // We don't await this so it doesn't block the response, but for reliability we can await it
      try {
        await fetch(apiUrl);
      } catch (err) {
        console.error("Gagal mengirim WA", err);
      }
    } else {
      console.log(`[MOCK WA] OTP for ${phoneNumber} is ${otpCode}`);
    }

    return NextResponse.json({ success: true, message: "Kode OTP telah dikirim" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: "Gagal memproses permintaan OTP" }, { status: 500 });
  }
}
