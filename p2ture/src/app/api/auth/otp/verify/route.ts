import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { phoneNumber, code } = await req.json();

    if (!phoneNumber || !code) {
      return NextResponse.json({ success: false, error: "Nomor WA dan kode OTP harus diisi" }, { status: 400 });
    }

    const settingKey = `otp_${phoneNumber}`;
    const existingOtpSetting = await prisma.setting.findUnique({
      where: { key: settingKey },
    });

    if (!existingOtpSetting) {
      return NextResponse.json({ success: false, error: "OTP tidak ditemukan atau sudah kadaluarsa" }, { status: 400 });
    }

    const data = JSON.parse(existingOtpSetting.value);
    const expiry = new Date(data.expiry);
    const now = new Date();

    if (now > expiry) {
      return NextResponse.json({ success: false, error: "Kode OTP sudah kadaluarsa" }, { status: 400 });
    }

    if (data.code !== code) {
      return NextResponse.json({ success: false, error: "Kode OTP salah" }, { status: 400 });
    }

    // Mark as verified
    await prisma.setting.update({
      where: { key: settingKey },
      data: {
        value: JSON.stringify({ ...data, verified: true })
      }
    });

    const { generateRegistrationToken } = await import("@/lib/jwt");
    const registrationToken = generateRegistrationToken({ phoneNumber });

    return NextResponse.json({ success: true, message: "Nomor WA berhasil diverifikasi", registrationToken });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: "Gagal memverifikasi OTP" }, { status: 500 });
  }
}
