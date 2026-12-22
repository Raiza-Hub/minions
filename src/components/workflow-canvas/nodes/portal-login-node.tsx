"use client";

import { KeyRound, LogIn, Mail, ShieldKeyhole, UserRound } from "lucide-react";
import { useId } from "react";
import { InputValidationBadge } from "../badges";
import { CredentialField } from "../credential-field";

export function PortalLoginNode({
  inputBeamId,
  outputBeamId,
  validationStatus,
}: {
  inputBeamId: string;
  outputBeamId: string;
  validationStatus: number;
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
      <span className="absolute -top-3 left-3 inline-flex h-5 items-center gap-1 rounded-md bg-[#1d2a39] px-2 text-xs font-medium text-[#9ac4eb]">
        <LogIn className="size-3 fill-current" aria-hidden="true" />
        Input
      </span>

      <div className="mb-3 flex items-center gap-2">
        <ShieldKeyhole
          className="size-4.25 text-muted-foreground"
          aria-hidden="true"
        />
        <h3 className="min-w-0 text-sm font-medium leading-5">Portal login</h3>
        <InputValidationBadge count={validationStatus} />
      </div>

      <div className="flex flex-col gap-2.5">
        <CredentialField
          id={`${idPrefix}-email`}
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="teacher@example.com"
          required
          icon={<Mail className="size-3.5" aria-hidden="true" />}
        />
        <CredentialField
          id={`${idPrefix}-password`}
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter portal password"
          required
          icon={<KeyRound className="size-3.5" aria-hidden="true" />}
        />
        <CredentialField
          id={`${idPrefix}-username`}
          name="username"
          label="Username (optional)"
          autoComplete="username"
          placeholder="Username (optional)"
          icon={<UserRound className="size-3.5" aria-hidden="true" />}
        />
      </div>
    </div>
  );
}
