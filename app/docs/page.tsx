import Link from "next/link";

import { LandingNav } from "@/components/landing/landing-nav";
import { getLandingAuthState } from "@/lib/landing";

export default async function DocsPage() {
  const auth = await getLandingAuthState();

  return (
    <div className="min-h-screen bg-base">
      <LandingNav auth={auth} />
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-24 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold text-primary">Documentation</h1>
        <p className="mt-4 text-secondary">
          Traceboard compiles your collaborative workspace into AI-ready context
          files. Get started by creating a project and configuring your context
          directives in project settings.
        </p>

        <section className="mt-10 space-y-6">
          <div className="rounded-lg border border-border bg-sidebar p-6">
            <h2 className="text-lg font-medium text-primary">Quick start</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-secondary">
              <li>Sign up and create a project from the workspace dashboard.</li>
              <li>Add documents and canvas assets to map your product flow.</li>
              <li>Configure context rules under project settings.</li>
              <li>Export generated markdown into your local codebase.</li>
            </ol>
          </div>

          <div className="rounded-lg border border-border bg-sidebar p-6">
            <h2 className="text-lg font-medium text-primary">CLI</h2>
            <p className="mt-2 font-mono text-sm text-primary">
              npm i -g traceboard
            </p>
            <p className="mt-2 font-mono text-sm text-brand">
              traceboard init
            </p>
          </div>
        </section>

        <Link
          href="/"
          className="mt-10 inline-block text-sm text-brand hover:underline"
        >
          ← Back to landing
        </Link>
      </main>
    </div>
  );
}
