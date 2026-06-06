import { auth, currentUser } from "@clerk/nextjs/server";
import { Liveblocks } from "@liveblocks/node";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { userColorFromId } from "@/lib/user-colors";

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY!,
});

async function userHasProjectAccess(
  userId: string,
  projectId: string
): Promise<boolean> {
  const member = await db.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId,
      },
    },
    select: { projectId: true },
  });

  if (member) {
    return true;
  }

  const isOwner = await db.project.findFirst({
    where: { id: projectId, ownerId: userId },
    select: { id: true },
  });

  return isOwner !== null;
}

async function userHasRoomAccess(
  userId: string,
  room: string
): Promise<boolean> {
  if (await userHasProjectAccess(userId, room)) {
    return true;
  }

  const document = await db.document.findUnique({
    where: { id: room },
    select: { projectId: true },
  });

  if (!document) {
    return false;
  }

  return userHasProjectAccess(userId, document.projectId);
}

export async function POST(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await currentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { room?: string };
  const room = body.room;

  if (!room || typeof room !== "string") {
    return NextResponse.json({ error: "Room is required" }, { status: 400 });
  }

  const hasAccess = await userHasRoomAccess(userId, room);

  if (!hasAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = liveblocks.prepareSession(userId, {
    userInfo: {
      name: user.firstName ?? user.username ?? "User",
      avatar: user.imageUrl,
      color: userColorFromId(userId),
    },
  });

  session.allow(room, session.FULL_ACCESS);

  const { status, body: responseBody } = await session.authorize();
  return new NextResponse(responseBody, { status });
}
