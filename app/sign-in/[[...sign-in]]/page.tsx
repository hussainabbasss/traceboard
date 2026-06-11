import { SignIn } from "@clerk/nextjs";

import { clerkAppearance } from "@/lib/clerk-appearance";

interface SignInPageProps {
  searchParams: Promise<{ redirect_url?: string }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  const fallbackRedirectUrl = params.redirect_url ?? "/workspace";

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-base px-4 py-12">
      <div className="flex w-full max-w-sm justify-center">
        <SignIn
          appearance={clerkAppearance}
          fallbackRedirectUrl={fallbackRedirectUrl}
        />
      </div>
    </main>
  );
}
