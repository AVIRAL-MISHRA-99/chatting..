import { NextRequest, NextResponse } from "next/server";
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
    const { requestId, action } = body as { requestId: number; action: "ACCEPTED" | "REJECTED" };

    if (!requestId || !action) {
      return NextResponse.json({ message: "Invalid request" }, { status: 400 });
    }

    // Find the request and verify the user is the recipient
    const friendRequest = await prisma.friendRequest.findUnique({
      where: { id: requestId },
    });

    if (!friendRequest || friendRequest.toId !== Number(session.user.id)) {
      return NextResponse.json({ message: "Friend request not found" }, { status: 404 });
    }

    // Update request status
    await prisma.friendRequest.update({
      where: { id: requestId },
      data: { status: action },
    });

    // If accepted, create a friendship (bi-directional)
    if (action === "ACCEPTED") {
      const userId = friendRequest.toId;
      const friendId = friendRequest.fromId;

      // Avoid duplicate friendship
      const existing = await prisma.friendship.findFirst({
        where: {
          OR: [
            { userId, friendId },
            { userId: friendId, friendId: userId },
          ],
        },
      });

      if (!existing) {
        await prisma.friendship.createMany({
          data: [
            { userId, friendId },
            { userId: friendId, friendId: userId },
          ],
        });
      }
    }

    return NextResponse.json({ message: `Request ${action.toLowerCase()}` }, { status: 200 });
  } catch (err) {
    console.error("Respond request error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
