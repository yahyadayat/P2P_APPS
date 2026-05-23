import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    // TODO: Add proper admin authentication check here

    const [
      totalUsers,
      totalMessages,
      totalFiles,
      totalVoiceCalls,
      totalVideoCalls,
      totalGroups,
      totalGroupMessages,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.message.count(),
      prisma.file.count(),
      prisma.call.count({ where: { callType: "voice" } }),
      prisma.call.count({ where: { callType: "video" } }),
      prisma.group.count(),
      prisma.message.count({ where: { groupId: { not: null } } }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        totalUsers,
        totalMessages,
        totalFiles,
        totalVoiceCalls,
        totalVideoCalls,
        totalVoiceMeetings: 0, // Not implemented in schema yet
        totalVideoMeetings: 0, // Not implemented in schema yet
        totalGroups,
        totalGroupMessages,
      }
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: "Gagal mengambil data statistik" }, { status: 500 });
  }
}
