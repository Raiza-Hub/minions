import { CircleQuestionMark, ClipboardCheck } from "lucide-react";

export function InputValidationBadge({ count }: { count: number }) {
  if (count === 0) return null;

  return (
    <span
      className="ml-auto inline-flex shrink-0 items-center rounded-md bg-amber-950/70 px-1.5 py-1 text-[10px] font-medium leading-none text-amber-300"
      role="status"
    >
      {count === 1 ? "Required" : `${count} Required`}
    </span>
  );
}

export function AskingQuestionBadge({ count = 0 }: { count?: number }) {
  if (count < 1) return null;

  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#3b2e16] px-1.5 py-1 text-[10px] font-semibold leading-none text-[#f0c66e]"
      role="status"
      aria-live="polite"
    >
      <CircleQuestionMark
        className="size-3 fill-current stroke-[#3b2e16]"
        aria-hidden="true"
      />
      {count === 1 ? "Asking a question" : "Asking questions"}
    </span>
  );
}

export function AwaitingApprovalBadge() {
  return (
    <span
      role="status"
      aria-live="polite"
      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#20334d] px-1.5 py-1 text-[10px] font-semibold leading-none text-[#a8ceff]"
    >
      <ClipboardCheck aria-hidden="true" className="size-3 fill-current stroke-[#20334d]" />
      Awaiting approval
    </span>
  );
}
