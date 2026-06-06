"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { getProjectForCurrentUser } from "@/lib/projects";
import type { MemberRole } from "@prisma/client";

class UnauthorizedError extends Error {
  readonly status = 401;

  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

class ForbiddenError extends Error {
  readonly status = 403;

  constructor(message = "Forbidden") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export interface ProjectMemberSummary {
  userId: string;
  email: string;
  role: MemberRole | "OWNER";
}

export async function getProjectMembers(
  projectId: string
): Promise<ProjectMemberSummary[]> {
  const { userId } = await auth();

  if (!userId) {
    throw new UnauthorizedError();
  }

  const project = await getProjectForCurrentUser(projectId);

  if (!project) {
    throw new ForbiddenError();
  }

  const record = await db.project.findUnique({
    where: { id: projectId },
    select: {
      owner: {
        select: {
          id: true,
          email: true,
        },
      },
      members: {
        select: {
          role: true,
          user: {
            select: {
              id: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!record) {
    throw new ForbiddenError();
  }

  const members: ProjectMemberSummary[] = [
    {
      userId: record.owner.id,
      email: record.owner.email,
      role: "OWNER",
    },
    ...record.members.map((member) => ({
      userId: member.user.id,
      email: member.user.email,
      role: member.role,
    })),
  ];

  return members;
}

export async function inviteUserToProject(projectId: string, email: string) {
  const { userId } = await auth();

  if (!userId) {
    throw new UnauthorizedError();
  }

  const project = await getProjectForCurrentUser(projectId);

  if (!project) {
    throw new ForbiddenError();
  }

  const trimmedEmail = email.trim().toLowerCase();

  if (!trimmedEmail) {
    throw new Error("Email address is required");
  }

  const client = await clerkClient();
  const { data: clerkUsers } = await client.users.getUserList({
    emailAddress: [trimmedEmail],
  });

  if (clerkUsers.length === 0) {
    throw new Error("No user found with that email address");
  }

  const invitedUser = clerkUsers[0];
  const invitedEmail =
    invitedUser.emailAddresses.find(
      (address) => address.emailAddress.toLowerCase() === trimmedEmail
    )?.emailAddress ??
    invitedUser.emailAddresses[0]?.emailAddress ??
    trimmedEmail;

  await db.user.upsert({
    where: { id: invitedUser.id },
    create: {
      id: invitedUser.id,
      email: invitedEmail,
    },
    update: {
      email: invitedEmail,
    },
  });

  await db.projectMember.upsert({
    where: {
      projectId_userId: {
        projectId,
        userId: invitedUser.id,
      },
    },
    create: {
      projectId,
      userId: invitedUser.id,
      role: "EDITOR",
    },
    update: {},
  });

  revalidatePath(`/workspace/${projectId}`);
}
