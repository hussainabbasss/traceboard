import { auth } from "@clerk/nextjs/server";

import { getProjectsForCurrentUser } from "@/lib/projects";

export interface LandingAuthState {
  isSignedIn: boolean;
  workspaceHref: string;
  signInHref: string;
  signUpHref: string;
}

export async function getLandingAuthState(): Promise<LandingAuthState> {
  const { userId } = await auth();

  if (!userId) {
    return {
      isSignedIn: false,
      workspaceHref: "/workspace",
      signInHref: "/sign-in",
      signUpHref: "/sign-up",
    };
  }

  const projects = await getProjectsForCurrentUser();
  const workspaceHref =
    projects.length > 0 ? `/workspace/${projects[0].id}` : "/workspace";

  return {
    isSignedIn: true,
    workspaceHref,
    signInHref: workspaceHref,
    signUpHref: workspaceHref,
  };
}
