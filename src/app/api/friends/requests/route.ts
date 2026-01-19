import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { PrismaClient } from "@prisma/client";
import { authOptions } from "../../auth/[...nextauth]/route";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const userId = Number(session.user.id);

    const requests = await prisma.friendRequest.findMany({
      where: { toId: userId, status: "PENDING" },
      orderBy: { createdAt: "desc" },
      include: { from: { select: { id: true, fullName: true, phone: true, avatarUrl: true } } },
    });


    return NextResponse.json({ requests }, { status: 200 });
  } catch (err) {
    console.error("List requests error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
