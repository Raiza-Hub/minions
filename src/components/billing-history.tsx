import { ArrowUp, BadgeCheck, CircleX } from "lucide-react";

type Transaction = {
  id: string;
  plan: "Basic" | "Pro";
  runs: string;
  date: string;
  dateTime: string;
  amount: string;
  status: "Paid" | "Failed";
  successful: boolean;
};

const transactions: Transaction[] = [];

/*
const sampleTransactions: Transaction[] = [
  {
    id: "purchase-2026-12-21-pro",
    plan: "Pro",
    runs: "10 runs included",
    date: "Dec 21, 2026",
    dateTime: "2026-12-21",
    amount: "₦5,000",
    status: "Paid",
    successful: true,
  },
  {
    id: "purchase-2026-12-12-basic",
    plan: "Basic",
    runs: "5 runs included",
    date: "Dec 12, 2026",
    dateTime: "2026-12-12",
    amount: "₦3,000",
    status: "Paid",
    successful: true,
  },
  {
    id: "purchase-2026-12-02-pro",
    plan: "Pro",
    runs: "10 runs included",
    date: "Dec 2, 2026",
    dateTime: "2026-12-02",
    amount: "₦5,000",
    status: "Failed",
    successful: false,
  },
];
*/

export function BillingHistory() {
  return (
    <section aria-labelledby="billing-history-heading" className="mt-10 sm:mt-12">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <h2 id="billing-history-heading" className="text-2xl font-semibold leading-[1.25] tracking-tight">Billing history</h2>
          <p className="mt-1.5 text-base leading-6 text-muted-foreground">
            Plan purchases and payment status.
          </p>
        </div>
      </header>

      {transactions.length > 0 ? (
        <div className="overflow-hidden rounded-lg bg-[#1e1e1e]">
          <div
            aria-hidden="true"
            className="hidden grid-cols-[minmax(0,1fr)_minmax(8rem,0.65fr)_minmax(7rem,0.5fr)_minmax(6rem,0.55fr)] gap-4 px-5 pb-3 pt-4 text-sm font-medium text-muted-foreground sm:grid sm:px-6"
          >
            <span>Plan</span>
            <span>Purchase date</span>
            <span className="text-right">Amount</span>
            <span className="text-right">Status</span>
          </div>

          <ul aria-label="Billing transactions" className="px-5 sm:px-6">
            {transactions.map((transaction, index) => {
              const StatusIcon = transaction.successful ? BadgeCheck : CircleX;
              const statusColor = transaction.successful
                ? "text-[#91d5a6]"
                : "text-[#f1a0a0]";

              return (
                <li
                  className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,0.65fr)_minmax(7rem,0.5fr)_minmax(6rem,0.55fr)] sm:gap-4 ${
                    index > 0 ? "border-t border-[#333535]" : ""
                  }`}
                  key={transaction.id}
                >
                  <div className="col-start-1 row-start-1 min-w-0">
                    <p className="text-base font-semibold leading-6 text-foreground">
                      {transaction.plan}
                    </p>
                    <p className="mt-0.5 text-sm leading-5 text-muted-foreground">
                      {transaction.runs}
                      <span className="sm:hidden"> · {transaction.date}</span>
                    </p>
                  </div>

                  <time
                    className="hidden text-sm leading-5 text-muted-foreground sm:col-start-2 sm:row-start-1 sm:block"
                    dateTime={transaction.dateTime}
                  >
                    {transaction.date}
                  </time>

                  <span className="col-start-2 row-start-1 text-right text-base font-semibold leading-6 tabular-nums text-foreground sm:col-start-3">
                    {transaction.amount}
                  </span>

                  <span
                    className={`col-start-2 row-start-2 inline-flex items-center justify-end gap-1.5 text-sm font-medium leading-5 ${statusColor} sm:col-start-4 sm:row-start-1`}
                  >
                    <StatusIcon
                      aria-hidden="true"
                      className="size-4 fill-current stroke-[#1e1e1e]"
                    />
                    {transaction.status}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg bg-[#1e1e1e]">
          <div
            aria-hidden="true"
            className="hidden grid-cols-[minmax(0,1fr)_minmax(8rem,0.65fr)_minmax(7rem,0.5fr)_minmax(6rem,0.55fr)] gap-4 px-5 pb-3 pt-4 text-sm font-medium text-muted-foreground sm:grid sm:px-6"
          >
            <span>Plan</span>
            <span>Purchase date</span>
            <span className="text-right">Amount</span>
            <span className="text-right">Status</span>
          </div>

          <div className="border-t border-[#333535] px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <div className="min-w-0">
                <h3 className="text-base font-semibold leading-6 text-foreground">
                  No purchases yet
                </h3>
                <p className="mt-1 max-w-[54ch] text-base leading-6 text-muted-foreground">
                  Your plan, purchase date, amount, and payment status will
                  appear here.
                </p>
              </div>
              <a
                className="inline-flex w-fit shrink-0 items-center gap-1.5 text-sm font-medium text-foreground underline decoration-[#555858] underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none"
                href="#plans"
              >
                Review plans
                <ArrowUp aria-hidden="true" className="size-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
