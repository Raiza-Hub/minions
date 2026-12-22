import { BrainCircuit, Sparkles } from "lucide-react";
import { AskingQuestionBadge } from "../badges";

export function AiNode({
  inputBeamId,
  outputBeamId,
  questionCount,
}: {
  inputBeamId: string;
  outputBeamId: string;
  questionCount?: number;
}) {
  return (
    <div className="relative z-10 w-full max-w-75 rounded-lg border border-border bg-card px-3 pb-3 pt-4">
      <span
        id={inputBeamId}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -top-px size-0.5 -translate-x-1/2"
      />
      <span
        id={outputBeamId}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px left-1/2 size-0.5 -translate-x-1/2"
      />
      <span className="absolute -top-3 left-3 inline-flex h-5 items-center gap-1 rounded-md bg-[#2d2339] px-2 text-xs font-medium text-[#cbb5e8]">
        <Sparkles className="size-3 fill-current" aria-hidden="true" />
        AI
      </span>

      <div className="mb-1.5 flex min-w-0 items-center gap-2">
        <BrainCircuit
          className="size-4.25 text-muted-foreground"
          aria-hidden="true"
        />
        <h3 className="min-w-0 flex-1 text-sm font-medium leading-5">
          AI analysis
        </h3>
        <AskingQuestionBadge count={questionCount} />
      </div>
      <p className="text-[13px] leading-normal text-muted-foreground">
        Reads both spreadsheets to match students and extract their scores.
      </p>
    </div>
  );
}
