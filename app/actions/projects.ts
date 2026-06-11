"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { initializeProjectContextConfig } from "@/app/actions/context-config";
import {
  getBillingSession,
  shouldEnforcePersonalProjectLimit,
} from "@/lib/billing-session";
import { HOBBY_PROJECT_LIMIT } from "@/lib/billing-plans";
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

class ProjectLimitError extends Error {
  readonly status = 403;

  constructor(limit = HOBBY_PROJECT_LIMIT) {
    super(
      `Hobby tier project limit reached. Upgrade to Pro or deploy a Team Workspace.`
    );
    this.name = "ProjectLimitError";
  }
}

export async function createProject(name: string) {
  const billingSession = await getBillingSession();

  if (!billingSession) {
    throw new UnauthorizedError();
  }

  const { userId, orgId, planId } = billingSession;

  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error("Project name is required");
  }

  if (shouldEnforcePersonalProjectLimit(orgId, planId, billingSession.isActive)) {
    const personalProjectCount = await db.project.count({
      where: { ownerId: userId, orgId: null },
    });

    if (personalProjectCount >= HOBBY_PROJECT_LIMIT) {
      throw new ProjectLimitError(HOBBY_PROJECT_LIMIT);
    }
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
      orgId: orgId ?? null,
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
