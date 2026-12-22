"use client";

import { AppWindow, Compass, Globe } from "lucide-react";
import { useId } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { AskingQuestionBadge, InputValidationBadge } from "../badges";

export function BrowserNode({
  inputBeamId,
  outputBeamId,
  validationStatus,
  questionCount,
}: {
  inputBeamId: string;
  outputBeamId: string;
  validationStatus: number;
  questionCount?: number;
}) {
  const idPrefix = useId().replace(/:/g, "");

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
      <span className="absolute -top-3 left-3 inline-flex h-5 items-center gap-1 rounded-md bg-[#193537] px-2 text-xs font-medium text-[#8ed1cb]">
        <Compass
          className="size-3 fill-current stroke-[#193537]"
          aria-hidden="true"
        />
        Browser
      </span>

      <div className="mb-3 flex min-w-0 items-center gap-2">
        <AppWindow
          className="size-4.25 text-muted-foreground"
          aria-hidden="true"
        />
        <h3 className="min-w-0 flex-1 text-sm font-medium leading-5">
          Portal access
        </h3>
        <InputValidationBadge count={validationStatus} />
        <AskingQuestionBadge count={questionCount} />
      </div>

      <div className="flex flex-col gap-2.5">
        <InputGroup className="h-8 rounded-md border-transparent bg-muted shadow-none">
          <InputGroupAddon className="ps-2 pe-1 text-muted-foreground">
            <Globe className="size-3.5" aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            id={`${idPrefix}-url`}
            name="portalUrl"
            aria-label="Portal URL"
            autoComplete="url"
            inputMode="url"
            placeholder="https://portal.example.gov.ng/login"
            required
            type="url"
            className="h-8 ps-0.5 pe-2 text-xs"
          />
        </InputGroup>
      </div>
    </div>
  );
}
