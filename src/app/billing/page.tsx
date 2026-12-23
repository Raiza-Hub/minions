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
      <main className="mx-auto min-h-screen w-full max-w-280 px-6 pb-16 pt-4 sm:pt-6">
        <section aria-labelledby="billing-title" className="pt-8 sm:pt-10">
          <header className="mb-6 max-w-180">
            <h1 id="billing-title">Billing</h1>
            <p className="mt-1 max-w-[58ch] text-[17.6px] font-normal leading-[1.5] text-muted-foreground">
              Choose the plan that fits the way you prepare term sheets.
            </p>
          </header>
          <BillingPlans />
          <BillingHistory />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
