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
  const { userId, orgId } = await auth();

  if (!userId) {
    return [];
  }

  try {
    if (orgId) {
      return await db.project.findMany({
        where: { orgId },
        select: { id: true, name: true },
        orderBy: { updatedAt: "desc" },
      });
    }

    return await db.project.findMany({
      where: {
        OR: [
          { ownerId: userId, orgId: null },
          { members: { some: { userId } } },
        ],
      },
      select: { id: true, name: true },
      orderBy: { updatedAt: "desc" },
    });
  } catch {
    return [];
  }
}

export async function userCanAccessProject(
  userId: string,
  projectId: string,
  orgId?: string | null
): Promise<boolean> {
  const project = await db.project.findUnique({
    where: { id: projectId },
    select: {
      ownerId: true,
      orgId: true,
      members: {
        where: { userId },
        select: { userId: true },
      },
    },
  });

  if (!project) {
    return false;
  }

  if (project.ownerId === userId) {
    return true;
  }

  if (project.members.length > 0) {
    return true;
  }

  if (project.orgId && orgId && project.orgId === orgId) {
    return true;
  }

  return false;
}

export async function getProjectForCurrentUser(
  projectId: string
): Promise<ProjectSummary | null> {
  const { userId, orgId } = await auth();

  if (!userId) {
    return null;
  }

  try {
    const hasAccess = await userCanAccessProject(userId, projectId, orgId);

    if (!hasAccess) {
      return null;
    }

    return await db.project.findUnique({
      where: { id: projectId },
      select: { id: true, name: true },
    });
  } catch {
    return null;
  }
}

export async function getOverviewPersonalProjectsForCurrentUser(): Promise<
  OverviewPersonalProject[]
> {
  const { userId, orgId } = await auth();

  if (!userId) {
    return [];
  }

  try {
    if (orgId) {
      return await db.project.findMany({
        where: { orgId },
        select: { id: true, name: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      });
    }

    return await db.project.findMany({
      where: { ownerId: userId, orgId: null },
      select: { id: true, name: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    });
  } catch {
    return [];
  }
}

export async function getPersonalProjectCountForCurrentUser(): Promise<number> {
  const { userId } = await auth();

  if (!userId) {
    return 0;
  }

  try {
    return await db.project.count({
      where: { ownerId: userId, orgId: null },
    });
  } catch {
    return 0;
  }
}

export async function getOverviewSharedProjectsForCurrentUser(): Promise<
  OverviewSharedProject[]
> {
  const { userId, orgId } = await auth();

  if (!userId || orgId) {
    return [];
  }

  try {
    const projects = await db.project.findMany({
      where: {
        members: { some: { userId } },
        ownerId: { not: userId },
        orgId: null,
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
