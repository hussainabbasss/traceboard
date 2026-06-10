import { DocumentationContent } from "@/components/docs/documentation-content";
import { LandingNav } from "@/components/landing/landing-nav";
import { getLandingAuthState } from "@/lib/landing";

export default async function DocsPage() {
  const auth = await getLandingAuthState();

  return (
    <div className="min-h-screen bg-base">
      <LandingNav auth={auth} />
      <main className="mx-auto max-w-4xl px-4 pb-16 pt-24 sm:px-6 lg:px-8">
        <DocumentationContent />
      </main>
    </div>
  );
}
