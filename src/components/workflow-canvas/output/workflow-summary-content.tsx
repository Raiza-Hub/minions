import { BadgeCheck, Ban, CircleAlert } from "lucide-react";
import {
  DataList,
  DataListItem,
  DataListItemLabel,
  DataListItemValue,
} from "@/components/ui/data-list";
import type { WorkflowRunOutput } from "../types";

export function WorkflowSummaryContent({
  result,
  details,
}: {
  result?: WorkflowRunOutput["result"];
  details?: WorkflowRunOutput["summary"];
}) {
  const statusAppearance = {
    success: {
      title: "Completed successfully",
      icon: BadgeCheck,
      className: "bg-[#192a20] text-[#91d5a6]",
      iconClassName: "fill-current stroke-[#192a20]",
    },
    failed: {
      title: "Workflow failed",
      icon: CircleAlert,
      className: "bg-[#321f20] text-[#f1a0a0]",
      iconClassName: "fill-current stroke-[#321f20]",
    },
    cancelled: {
      title: "Workflow cancelled",
      icon: Ban,
      className: "bg-[#302a20] text-[#e7c179]",
      iconClassName: "fill-current stroke-[#302a20]",
    },
  } as const;
  const appearance = result ? statusAppearance[result.status] : undefined;
  const StatusIcon = appearance?.icon;

  return (
    <div className="flex flex-col gap-2.5">
      {result && appearance && StatusIcon ? (
        <div
          className={`flex items-start gap-2.5 rounded-md px-2.5 py-2 ${appearance.className}`}
          role="status"
          aria-live="polite"
        >
          <StatusIcon
            className={`mt-0.5 size-4 shrink-0 ${appearance.iconClassName}`}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold leading-5">
              {appearance.title}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-foreground/75">
              {result.message}
            </p>
          </div>
        </div>
      ) : null}

      {details?.length ? (
        <DataList
          aria-label="Run summary details"
          orientation="horizontal"
          className="gap-0 divide-y divide-border/60"
        >
          {details.map(({ label, value }, index) => (
            <DataListItem key={`${label}-${index}`} className="py-2">
              <DataListItemLabel className="text-xs">{label}</DataListItemLabel>
              <DataListItemValue className="min-w-0 break-words text-[13px]">
                {value}
              </DataListItemValue>
            </DataListItem>
          ))}
        </DataList>
      ) : null}
    </div>
  );
}
