import { type ReactNode } from "react";

import { requireAuthenticatedUser } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

interface WorkspaceRootLayoutProps {
  children: ReactNode;
}

export default async function WorkspaceRootLayout({
  children,
}: WorkspaceRootLayoutProps) {
  await requireAuthenticatedUser();

  return children;
}
