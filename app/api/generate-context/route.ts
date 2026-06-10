import { NextResponse } from "next/server";

import { validateUserSession } from "@/lib/auth-helpers";
import { upsertContextGenerationSnapshot } from "@/lib/context-generation-snapshot";
import { fetchProjectCanvasSnapshots } from "@/lib/fetch-project-canvas";
import { fetchProjectDocumentSnapshots } from "@/lib/fetch-project-documents";
import { compileContextFiles } from "@/lib/generate-context";
import { loadProjectContextConfig } from "@/lib/project-context-config";
import { getProjectForCurrentUser } from "@/lib/projects";

interface GenerateContextRequestBody {
  projectId?: string;
}

export async function POST(request: Request) {
  const validation = await validateUserSession();

  if (validation.error) {
    return validation.error;
  }

  let body: GenerateContextRequestBody;

  try {
    body = (await request.json()) as GenerateContextRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const projectId = body.projectId;

  if (!projectId || typeof projectId !== "string") {
    return NextResponse.json(
      { error: "projectId is required." },
      { status: 400 }
    );
  }

  const project = await getProjectForCurrentUser(projectId);

  if (!project) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const [canvasSnapshots, documentSnapshots, contextConfig] =
      await Promise.all([
        fetchProjectCanvasSnapshots(projectId),
        fetchProjectDocumentSnapshots(projectId),
        loadProjectContextConfig(projectId),
      ]);

    const result = await compileContextFiles({
      projectName: project.name,
      canvasSnapshots,
      documentSnapshots,
      promptParams: contextConfig.files,
    });

    await upsertContextGenerationSnapshot(
      projectId,
      validation.session.userId,
      result.files
    );

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Context generation failed.";

    const isInputError = message.includes("No workspace content found");

    return NextResponse.json(
      { error: message },
      { status: isInputError ? 400 : 500 }
    );
  }
}
