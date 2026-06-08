import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import { LandingPage } from "@/components/landing/landing-page";
import { getLandingAuthState } from "@/lib/landing";

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect("/workspace");
  }

  const landingAuth = await getLandingAuthState();
  const splineSceneUrl = process.env.NEXT_PUBLIC_SPLINE_SCENE_URL;

  return <LandingPage auth={landingAuth} splineSceneUrl={splineSceneUrl} />;
}
