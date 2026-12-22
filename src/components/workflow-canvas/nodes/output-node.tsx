import { BadgeCheck, FileOutput } from "lucide-react";

export function OutputNode({ beamId }: { beamId: string }) {
  return (
    <div className="relative z-10 w-full max-w-75 rounded-lg border border-border bg-card px-3 pb-3 pt-4">
      <span
        id={beamId}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -top-px size-0.5 -translate-x-1/2"
      />
      <span className="absolute -top-3 left-3 inline-flex h-5 items-center gap-1 rounded-md bg-[#392632] px-2 text-xs font-medium text-[#e5b4cb]">
        <BadgeCheck
          className="size-3 fill-current stroke-[#392632]"
          aria-hidden="true"
        />
        Output
      </span>

      <div className="mb-1.5 flex items-center gap-2">
        <FileOutput
          className="size-4.25 text-muted-foreground"
          aria-hidden="true"
        />
        <h3 className="text-sm font-medium leading-5">Run summary</h3>
      </div>
      <p className="text-[13px] leading-normal text-muted-foreground">
        Completed sheets and run artifacts appear in the output cards.
      </p>
    </div>
  );
}
