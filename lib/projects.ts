import { auth } from "@clerk/nextjs/server";

import { db } from "@/lib/db";

export interface ProjectSummary {
  id: string;
  name: string;
}

export interface OverviewPersonalProject {
  id: string;
  name: string;
  updatedAt: Date;
}

export interface OverviewSharedProject {
  id: string;
  name: string;
  updatedAt: Date;
  ownerLabel: string;
}

export async function getProjectsForUserId(
  userId: string
): Promise<ProjectSummary[]> {
  try {
    return await db.project.findMany({
      where: {
        OR: [{ ownerId: userId }, { members: { some: { userId } } }],
      },
      select: { id: true, name: true },
      orderBy: { updatedAt: "desc" },
    });
  } catch {
    return [];
  }
}

export async function getProjectForUserId(
  userId: string,
  projectId: string
): Promise<ProjectSummary | null> {
  try {
    return await db.project.findFirst({
      where: {
        id: projectId,
        OR: [{ ownerId: userId }, { members: { some: { userId } } }],
      },
      select: { id: true, name: true },
    });
  } catch {
    return null;
  }
}

export async function getProjectsForCurrentUser(): Promise<ProjectSummary[]> {
  const { userId } = await auth();

  if (!userId) {
    return [];
  }

  try {
    return await db.project.findMany({
      where: {
        OR: [{ ownerId: userId }, { members: { some: { userId } } }],
      },
      select: { id: true, name: true },
      orderBy: { updatedAt: "desc" },
    });
  } catch {
    return [];
  }
}

export async function getProjectForCurrentUser(
  projectId: string
): Promise<ProjectSummary | null> {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  try {
    return await db.project.findFirst({
      where: {
        id: projectId,
        OR: [{ ownerId: userId }, { members: { some: { userId } } }],
      },
      select: { id: true, name: true },
    });
  } catch {
    return null;
  }
}

export async function getOverviewPersonalProjectsForCurrentUser(): Promise<
  OverviewPersonalProject[]
> {
  const { userId } = await auth();

  if (!userId) {
    return [];
  }

  try {
    return await db.project.findMany({
      where: { ownerId: userId },
      select: { id: true, name: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    });
  } catch {
    return [];
  }
}

export async function getOverviewSharedProjectsForCurrentUser(): Promise<
  OverviewSharedProject[]
> {
  const { userId } = await auth();

  if (!userId) {
    return [];
  }

  try {
    const projects = await db.project.findMany({
      where: {
        members: { some: { userId } },
        ownerId: { not: userId },
      },
      select: {
        id: true,
        name: true,
        updatedAt: true,
        owner: { select: { email: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    return projects.map((project) => ({
      id: project.id,
      name: project.name,
      updatedAt: project.updatedAt,
      ownerLabel: project.owner.email,
    }));
  } catch {
    return [];
  }
}

export async function userCanManageProject(
  userId: string,
  projectId: string
): Promise<boolean> {
  const project = await db.project.findUnique({
    where: { id: projectId },
    select: {
      ownerId: true,
      members: {
        where: { userId },
        select: { role: true },
      },
    },
  });

  if (!project) {
    return false;
  }

  if (project.ownerId === userId) {
    return true;
  }

  return project.members.some((member) => member.role === "ADMIN");
}
