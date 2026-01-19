import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { PrismaClient } from "@prisma/client";
import { authOptions } from "../../auth/[...nextauth]/route";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = Number(session.user.id);

    // Find all friendships where user is involved
    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [{ userId }, { friendId: userId }],
      },
      include: {
        user: { select: { id: true, fullName: true, avatarUrl: true } },
        friend: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    const chats = await Promise.all(
      friendships.map(async (f) => {
        // get the other user (friend)
        const other = f.userId === userId ? f.friend : f.user;

        // check if a chat exists between them (created when friendship accepted)
        let chat = await prisma.chat.findFirst({
          where: {
            isGroup: false,
            members: {
              some: { userId: userId },
            },
          },
          include: {
            messages: {
              orderBy: { createdAt: "desc" },
              take: 1,
              include: { sender: { select: { id: true, fullName: true } } },
            },
          },
        });

        // if no chat exists, create one
        if (!chat) {
          chat = await prisma.chat.create({
            data: {
              isGroup: false,
              members: {
                create: [
                  { userId: userId },
                  { userId: other.id },
                ],
              },
            },
            include: {
              messages: {
                orderBy: { createdAt: "desc" },
                take: 1,
                include: { sender: { select: { id: true, fullName: true } } },
              },
            },
          });
        }

        // unread count (messages from others not seen yet)
        const unreadCount = await prisma.message.count({
          where: {
            chatId: chat.id,
            senderId: { not: userId },
            createdAt: { gt: f.createdAt }, // since friendship accepted
          },
        });

        return {
          chatId: chat.id,
          name: other.fullName,
          avatar: other.avatarUrl || null,
          lastMessage: chat.messages[0]?.content || "",
          unread: unreadCount,
        };
      })
    );

    return NextResponse.json({ chats }, { status: 200 });
  } catch (err) {
    console.error("Fetch friend chats error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}