import { NextResponse } from "next/server";

import { validateCliRequest } from "@/lib/cli-auth";
import { userCanAccessCliWorkspace } from "@/lib/cli-workspaces";
import { getContextGenerationSnapshot } from "@/lib/context-generation-snapshot";

interface SyncRouteContext {
  params: Promise<{ workspaceId: string }>;
}

export async function GET(request: Request, context: SyncRouteContext) {
  const validation = await validateCliRequest(request);

  if (validation.error) {
    return validation.error;
  }

  const { workspaceId } = await context.params;
  const { userId } = validation.session;
  const orgId = request.headers.get("X-Organization-Id");

  const canAccess = await userCanAccessCliWorkspace(userId, workspaceId, orgId);

  if (!canAccess) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const snapshot = await getContextGenerationSnapshot(workspaceId);

  if (!snapshot) {
    return NextResponse.json(
      { error: "No compiled context found for this workspace." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    files: {
      projectOverview: snapshot.projectOverview,
      roadmap: snapshot.roadmap,
      uiContext: snapshot.uiContext,
    },
  });
}
