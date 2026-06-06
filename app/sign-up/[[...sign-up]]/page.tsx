import { SignUp } from "@clerk/nextjs";

import { clerkAppearance } from "@/lib/clerk-appearance";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-base px-4 py-12">
      <div className="flex w-full max-w-sm justify-center">
        <SignUp
          appearance={clerkAppearance}
          fallbackRedirectUrl="/"
          forceRedirectUrl="/"
        />
      </div>
    </main>
  );
}
