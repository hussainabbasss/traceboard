import { OrganizationProfile } from "@clerk/nextjs";
import { redirect } from "next/navigation";

import { organizationProfileAppearance } from "@/lib/clerk-appearance";

export default async function OrganizationProfilePage({
  params,
}: {
  params: Promise<{ organization?: string[] }>;
}) {
  const { organization } = await params;

  if (organization?.includes("billing")) {
    redirect("/workspace/billing");
  }

  return (
    <main className="flex min-h-screen w-full items-start justify-center bg-base px-4 py-10">
      <OrganizationProfile
        appearance={organizationProfileAppearance}
        routing="path"
        path="/organization"
      />
    </main>
  );
}
