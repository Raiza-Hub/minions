import { ChevronDown, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function OutputAccordionCard({
  title,
  icon: Icon,
  count,
  countAttention = false,
  countApproval = false,
  openByDefault = false,
  children,
}: {
  title: string;
  icon: LucideIcon;
  count?: number;
  countAttention?: boolean;
  countApproval?: boolean;
  openByDefault?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      name="workflow-output"
      open={openByDefault || undefined}
      className="group overflow-hidden rounded-md bg-[#1E1E1E]"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 px-3 py-2 text-[13.6px] font-medium leading-[21.76px] text-foreground marker:content-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        <Icon
          className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1">{title}</span>
        {count !== undefined && count > 0 ? (
          <span
            className={`min-w-5 rounded-full px-1.5 text-center text-[11px] font-bold leading-5 ${
              countApproval
                ? "bg-[#20334d] text-[#a8ceff]"
                : countAttention
                ? "bg-[#3b2e16] text-[#f0c66e]"
                : "bg-[#2A2B2B] text-muted-foreground"
            }`}
          >
            {count}
          </span>
        ) : null}
        <ChevronDown
          className="size-3.5 shrink-0 text-muted-foreground transition-[color,transform] group-hover:text-foreground group-open:rotate-180 motion-reduce:transition-none"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </summary>
      <div className="px-3 pb-3 pt-2">{children}</div>
    </details>
  );
}
