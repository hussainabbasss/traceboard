import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { LandingAuthState } from "@/lib/landing";
import { cn } from "@/lib/utils";

interface LandingNavProps {
  auth: LandingAuthState;
  className?: string;
}

export function LandingNav({ auth, className }: LandingNavProps) {
  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b border-border/50 bg-base/60 backdrop-blur-xl",
        className
      )}
    >
      <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="text-lg font-medium tracking-tight text-primary"
        >
          traceboard
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/docs" />}
            className="text-secondary hover:text-primary"
          >
            Docs
          </Button>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href={auth.signInHref} />}
            className="border-border text-primary"
          >
            Log in
          </Button>
          <Button
            size="sm"
            nativeButton={false}
            render={<Link href={auth.signUpHref} />}
            className="rounded-xl bg-brand px-4 text-primary hover:bg-brand/90"
          >
            Sign up
          </Button>
        </div>
      </nav>
    </header>
  );
}
