import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export interface ValidatedSession {
  userId: string;
}

export type SessionValidationResult =
  | { session: ValidatedSession; error?: never }
  | { session?: never; error: NextResponse };

export async function validateUserSession(): Promise<SessionValidationResult> {
  const { userId } = await auth();

  if (!userId) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  return { session: { userId } };
}
