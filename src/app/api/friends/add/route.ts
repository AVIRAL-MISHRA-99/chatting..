/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { phone } = body;
    if (!phone) return NextResponse.json({ message: "Phone is required" }, { status: 400 });

    const senderId = Number(session.user.id);

    // find receiver
    const receiver = await prisma.user.findUnique({ where: { phone } });
    if (!receiver) return NextResponse.json({ message: "User not found" }, { status: 404 });

    if (receiver.id === senderId) return NextResponse.json({ message: "Cannot send request to yourself" }, { status: 400 });

    // check if already friends
    const existingFriendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { userId: senderId, friendId: receiver.id },
          { userId: receiver.id, friendId: senderId },
        ],
      },
    });

    if (existingFriendship) return NextResponse.json({ message: "You are already friends" }, { status: 409 });

    // check pending requests between them
    const existingRequest = await prisma.friendRequest.findFirst({
      where: {
        OR: [
          { fromId: senderId, toId: receiver.id },
          { fromId: receiver.id, toId: senderId },
        ],
        status: "PENDING",
      },
    });

    if (existingRequest) return NextResponse.json({ message: "A pending request already exists" }, { status: 409 });

    // create friend request
    const fr = await prisma.friendRequest.create({
      data: {
        fromId: senderId,
        toId: receiver.id,
      },
    });

    return NextResponse.json({ message: "Friend request sent", requestId: fr.id }, { status: 201 });
  } catch (err: any) {
    console.error("Friend add error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}