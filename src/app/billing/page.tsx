import type { Metadata } from "next";
import { BillingPlans } from "@/components/billing-plans";
import { BillingHistory } from "@/components/billing-history";
import { HomePage } from "@/components/home-page";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Billing | Minion",
  description: "Compare Basic and Pro plans for Minion term-sheet workflows.",
};

export default function BillingPage() {
  return (
    <>
      <HomePage />
      <main className="mx-auto min-h-screen w-full max-w-280 px-6 pb-12 pt-11 max-sm:pt-8">
        <section aria-labelledby="billing-title">
          <header className="mb-8 max-w-180">
            <h1 id="billing-title" className="text-[clamp(2rem,4.5vw,2.75rem)] font-medium leading-[1.15] tracking-[-0.035em]">Billing</h1>
            <p className="mt-2 max-w-[58ch] text-[17.6px] font-normal leading-[1.5] text-muted-foreground">
              Choose the plan that fits the way you prepare term sheets.
            </p>
          </header>
          <BillingPlans />
        </section>
        <BillingHistory />
      </main>
      <SiteFooter />
    </>
  );
}
