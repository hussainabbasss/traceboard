import Link from "next/link";

import { LandingNav } from "@/components/landing/landing-nav";
import { Button } from "@/components/ui/button";
import { PUBLIC_PRICING_TIERS } from "@/lib/billing-plans";
import { getLandingAuthState } from "@/lib/landing";
import { cn } from "@/lib/utils";

export default async function PricingPage() {
  const auth = await getLandingAuthState();

  return (
    <div className="min-h-screen bg-base">
      <LandingNav auth={auth} />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
        <header className="mx-auto max-w-2xl space-y-3 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Simple pricing for every builder
          </h1>
          <p className="text-sm text-secondary sm:text-base">
            Start free with three project spaces, scale to Pro for solo power
            users, or deploy a unified organization workspace for your team.
          </p>
        </header>

        <section
          aria-label="Pricing plans"
          className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3"
        >
          {PUBLIC_PRICING_TIERS.map((tier) => (
            <article
              key={tier.id}
              className={cn(
                "flex flex-col rounded-xl border border-default bg-surface p-6 ring-default/20",
                tier.id === "pro" && "ring-1 ring-brand/30"
              )}
            >
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-primary">
                  {tier.name}
                </h2>
                <div className="flex items-baseline gap-1 pt-1">
                  <span className="text-3xl font-bold text-primary">
                    {tier.priceLabel}
                  </span>
                  <span className="text-sm text-secondary">
                    {tier.priceSubtext}
                  </span>
                </div>
              </div>

              <ul className="mt-6 flex-1 space-y-2.5">
                {tier.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-sm text-primary"
                  >
                    <span className="mt-0.5 text-brand" aria-hidden>
                      ├─
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                nativeButton={false}
                render={<Link href={tier.ctaHref} />}
                className={cn(
                  "mt-8 w-full rounded-xl",
                  tier.id === "pro"
                    ? "bg-brand text-primary-foreground hover:bg-brand/90"
                    : "border border-default bg-active text-primary hover:bg-active/80"
                )}
              >
                {tier.ctaLabel}
              </Button>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
