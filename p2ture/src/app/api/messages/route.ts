import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const contactId = searchParams.get("contactId");

    if (!userId || !contactId) {
      return NextResponse.json({ success: false, error: "Missing parameters" }, { status: 400 });
    }

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: contactId },
          { senderId: contactId, receiverId: userId }
        ]
      },
      orderBy: { createdAt: "asc" }
    });

    return NextResponse.json({ success: true, data: messages });
  } catch (error: any) {
    console.error("GET /api/messages error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { senderId, receiverId, content, messageType = "text" } = body;

    if (!senderId || !receiverId || !content) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const message = await prisma.message.create({
      data: {
        senderId,
        receiverId,
        contentEncrypted: content, // For MVP, saving plain text. Ideally use crypto-js.
        messageType,
        status: "sent",
      }
    });

    return NextResponse.json({ success: true, data: message });
  } catch (error: any) {
    console.error("POST /api/messages error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { messageIds, status } = body;

    if (!messageIds || !Array.isArray(messageIds) || !status) {
      return NextResponse.json({ success: false, error: "Missing parameters" }, { status: 400 });
    }

    await prisma.message.updateMany({
      where: {
        id: { in: messageIds }
      },
      data: { status }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("PUT /api/messages error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
