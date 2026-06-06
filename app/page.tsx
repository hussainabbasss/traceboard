import { LandingPage } from "@/components/landing/landing-page";
import { getLandingAuthState } from "@/lib/landing";

export default async function Home() {
  const auth = await getLandingAuthState();
  const splineSceneUrl = process.env.NEXT_PUBLIC_SPLINE_SCENE_URL;

  return <LandingPage auth={auth} splineSceneUrl={splineSceneUrl} />;
}
