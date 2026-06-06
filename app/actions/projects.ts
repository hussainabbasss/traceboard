"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { initializeProjectContextConfig } from "@/app/actions/context-config";
import { db } from "@/lib/db";
import { userCanManageProject } from "@/lib/projects";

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

export async function createProject(name: string) {
  const { userId } = await auth();

  if (!userId) {
    throw new UnauthorizedError();
  }

  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error("Project name is required");
  }

  const clerkUser = await currentUser();
  const email =
    clerkUser?.emailAddresses[0]?.emailAddress ?? `${userId}@users.clerk`;

  await db.user.upsert({
    where: { id: userId },
    create: { id: userId, email },
    update: {},
  });

  const project = await db.project.create({
    data: {
      name: trimmedName,
      ownerId: userId,
    },
    select: { id: true, name: true },
  });

  await initializeProjectContextConfig(project.id);

  revalidatePath("/workspace");
  revalidatePath("/dashboard");

  return project;
}

export async function deleteProject(
  projectId: string,
  options?: { activeProjectId?: string }
) {
  const { userId } = await auth();

  if (!userId) {
    throw new UnauthorizedError();
  }

  const canManage = await userCanManageProject(userId, projectId);

  if (!canManage) {
    throw new ForbiddenError();
  }

  await db.project.delete({
    where: { id: projectId },
  });

  revalidatePath("/workspace");
  revalidatePath("/dashboard");
  revalidatePath(`/workspace/${projectId}`);

  if (options?.activeProjectId === projectId) {
    redirect("/workspace");
  }
}
