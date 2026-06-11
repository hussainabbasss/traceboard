import "server-only";

import { clerkClient } from "@clerk/nextjs/server";
import { jwtVerify } from "jose";
import { NextResponse } from "next/server";

import {
  extractBillingClaims,
  getBillingSessionForUserId,
  type BillingClaims,
} from "@/lib/billing-session";

export interface CliAuthSession {
  userId: string;
  claims: BillingClaims;
}

function getCliTokenSecret(): Uint8Array | null {
  const secret = process.env.CLI_TOKEN_SECRET;

  if (!secret) {
    return null;
  }

  return new TextEncoder().encode(secret);
}

async function verifyCliJwt(token: string): Promise<CliAuthSession | null> {
  const secret = getCliTokenSecret();

  if (!secret) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, secret);
    const sub = payload.sub;

    if (typeof sub !== "string" || !sub.startsWith("user_")) {
      return null;
    }

    const billingPayload = payload.billing;

    if (
      billingPayload &&
      typeof billingPayload === "object" &&
      "plan" in billingPayload
    ) {
      const billing = billingPayload as { plan?: string; status?: string };

      return {
        userId: sub,
        claims: {
          planKey: billing.plan ?? "free_user",
          status: billing.status ?? "inactive",
        },
      };
    }

    const claims = await getBillingSessionForUserId(sub);

    return { userId: sub, claims };
  } catch {
    return null;
  }
}

async function verifyCliUserIdToken(userId: string): Promise<CliAuthSession | null> {
  if (!userId.startsWith("user_")) {
    return null;
  }

  try {
    const client = await clerkClient();
    await client.users.getUser(userId);
    const claims = await getBillingSessionForUserId(userId);

    return { userId, claims };
  } catch {
    return null;
  }
}

export async function validateCliRequest(
  request: Request
): Promise<
  | { session: CliAuthSession; error?: never }
  | { session?: never; error: NextResponse }
> {
  const authHeader = request.headers.get("Authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const token = authHeader.slice("Bearer ".length).trim();

  if (!token) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const session =
    token.includes(".") && token.split(".").length === 3
      ? await verifyCliJwt(token)
      : await verifyCliUserIdToken(token);

  if (!session) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  return { session };
}
