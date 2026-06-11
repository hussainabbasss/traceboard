import { UserProfile } from "@clerk/nextjs";
import { redirect } from "next/navigation";

import { userProfileAppearance } from "@/lib/clerk-appearance";

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ user?: string[] }>;
}) {
  const { user } = await params;

  if (user?.includes("billing")) {
    redirect("/workspace/billing");
  }

  return (
    <main className="flex min-h-screen w-full items-start justify-center bg-base px-4 py-10">
      <UserProfile
        appearance={userProfileAppearance}
        routing="path"
        path="/user"
      />
    </main>
  );
}
