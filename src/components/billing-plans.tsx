"use client";

import { BadgeCheck, CircleExclamationPoint } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  RadioGroup,
  RadioGroupItem,
  RadioGroupLabel,
} from "@/components/ui/radio-group";

const plans = [
  {
    id: "basic",
    name: "Basic",
    price: 3000,
    description: "5 runs included",
  },
  {
    id: "pro",
    name: "Pro",
    price: 5000,
    description: "10 runs included",
  },
] as const;

type PlanId = (typeof plans)[number]["id"];

const sharedBenefits = [
  "Full spreadsheet review, editing, and teacher approval",
];

const proBenefits = [
  "Higher file-size limits and faster support",
  "Advanced reasoning models",
  "Priority in Minion’s queue",
  "Maximum memory and context",
];

const formatPlanPrice = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

function PlanAvailability({
  included,
  plan,
}: {
  included: boolean;
  plan: "Basic" | "Pro";
}) {
  const Icon = included ? BadgeCheck : CircleExclamationPoint;
  const label = included ? "Included" : "Not included";
  const appearance = included
    ? {
        className: "text-[#91d5a6]",
        iconClassName: "fill-current stroke-[#151616]",
      }
    : {
        className: "text-[#f1a0a0]",
        iconClassName: "fill-current stroke-[#151616]",
      };

  return (
    <span
      aria-label={`${label} in ${plan}`}
      className={`inline-flex size-8 items-center justify-center ${appearance.className}`}
      role="img"
    >
      <Icon
        aria-hidden="true"
        className={`size-4.5 ${appearance.iconClassName}`}
      />
    </span>
  );
}

export function BillingPlans() {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("basic");

  return (
    <div className="grid gap-6 rounded-lg bg-[#1e1e1e] p-5 sm:p-6 lg:grid-cols-[minmax(16rem,0.86fr)_minmax(0,1.5fr)] lg:gap-8">
      <section aria-labelledby="plans" className="min-w-0">
        <h2 className="scroll-mt-6 text-xl font-semibold leading-[1.3] tracking-tight" id="plans">
          Choose a plan
        </h2>

        <RadioGroup
          aria-label="Available plans"
          className="mt-4 gap-2"
          name="billing-plan"
          onValueChange={(value) => setSelectedPlan(value as PlanId)}
          value={selectedPlan}
        >
          {plans.map((plan) => {
            const amount = formatPlanPrice
              .formatToParts(plan.price)
              .filter(
                (part) => part.type === "integer" || part.type === "group",
              )
              .map((part) => part.value)
              .join("");
            const currency = formatPlanPrice
              .formatToParts(plan.price)
              .find((part) => part.type === "currency")?.value;

            return (
              <RadioGroupLabel
                className="w-full cursor-pointer rounded-md border border-transparent bg-[#202121] px-3 py-2.5 text-left transition-colors hover:bg-[#252626] has-data-checked:border-transparent has-data-checked:bg-[#292a2a] dark:has-data-checked:border-transparent dark:has-data-checked:bg-[#292a2a] motion-reduce:transition-none"
                htmlFor={`${plan.id}-plan`}
                key={plan.id}
              >
                <span className="flex w-full min-w-0 items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block text-base font-semibold leading-[1.4] text-foreground">
                      {plan.name}
                    </span>
                    <span className="mt-0.5 block text-sm leading-5 text-muted-foreground">
                      {plan.description}
                    </span>
                  </span>
                  <span className="ml-2 flex shrink-0 items-center gap-3">
                    <span className="text-right">
                      <span className="block text-[16.8px] font-semibold leading-[1.4] tabular-nums text-foreground">
                        {currency}
                        {amount}
                      </span>
                      <span className="block text-xs leading-4 text-muted-foreground">
                        One-time
                      </span>
                    </span>
                    <RadioGroupItem
                      className="dark:bg-[#252626] data-checked:border-foreground data-checked:bg-foreground data-checked:text-background"
                      id={`${plan.id}-plan`}
                      value={plan.id}
                    />
                  </span>
                </span>
              </RadioGroupLabel>
            );
          })}
        </RadioGroup>

        <Link
          className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring motion-reduce:transition-none"
          href="/#workflow"
        >
          Get started
        </Link>
      </section>

      <section
        aria-labelledby="plans-heading"
        className="min-w-0 border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
        id="plan-benefits"
      >
        <h2 id="plans-heading" className="text-xl font-semibold leading-[1.3] tracking-tight">Compare plan benefits</h2>
        <p className="mt-2 text-base leading-6 text-muted-foreground">
          See what both plans include and what Pro adds.
        </p>

        <div className="mt-5">
          <h3 className="text-base font-semibold leading-[1.4]">
            Included with every plan
          </h3>
          <ul className="mt-2.5 space-y-2.5">
            {sharedBenefits.map((benefit) => (
              <li className="flex items-start gap-2.5" key={benefit}>
                <span
                  aria-hidden="true"
                  className="inline-flex size-8 shrink-0 items-center justify-center text-[#91d5a6]"
                >
                  <BadgeCheck className="size-4.5 fill-current stroke-[#151616]" />
                </span>
                <span className="pt-1 text-sm leading-5 text-foreground">
                  {benefit}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-end justify-between gap-3">
            <h3 className="text-base font-semibold leading-[1.4]">
              Pro adds
            </h3>
            <div
              aria-hidden="true"
              className="grid w-18 shrink-0 grid-cols-2 gap-2 text-center text-xs font-medium text-muted-foreground"
            >
              <span>Basic</span>
              <span className="text-foreground">Pro</span>
            </div>
          </div>
          <ul className="divide-y divide-border/60">
            {proBenefits.map((benefit) => (
              <li
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                key={benefit}
              >
                <span className="text-sm leading-5 text-foreground">
                  {benefit}
                </span>
                <span className="grid w-18 shrink-0 grid-cols-2 gap-2">
                  <PlanAvailability included={false} plan="Basic" />
                  <PlanAvailability included plan="Pro" />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
