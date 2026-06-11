import { NextResponse } from "next/server";

import { validateCliRequest } from "@/lib/cli-auth";
import { getCliWorkspacesForUser } from "@/lib/cli-workspaces";

export async function GET(request: Request) {
  const validation = await validateCliRequest(request);

  if (validation.error) {
    return validation.error;
  }

  const { userId, claims } = validation.session;
  const orgId = request.headers.get("X-Organization-Id");

  const workspaces = await getCliWorkspacesForUser(
    userId,
    orgId,
    claims
  );

  return NextResponse.json(workspaces);
}
