"use client";

import { LoaderCircle, NigerianNaira } from "lucide-react";
import { useState } from "react";
import AvatarSkeleton from "@/components/avatar-skeleton";
import ProfileAvatar, { type NavbarUser } from "@/components/profile-avatar";
import { cn } from "@/lib/utils";

type NavbarProps = {
  user?: NavbarUser | null;
  isLoading?: boolean;
  balance?: number;
  onSignIn?: () => void | Promise<void>;
  onBilling?: () => void;
};

const nairaFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  currencyDisplay: "narrowSymbol",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function Navbar({
  user = null,
  isLoading = false,
  balance = 0,
  onSignIn,
  onBilling,
}: NavbarProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [message, setMessage] = useState("");
  const displayName = user?.name?.trim() || user?.email?.trim() || "User";
  const email = user?.email?.trim();
  const balanceAmount = nairaFormatter
    .formatToParts(balance)
    .filter((part) => part.type !== "currency" && part.type !== "literal")
    .map((part) => part.value)
    .join("");

  async function handleSignIn() {
    if (!onSignIn) {
      setMessage("Something went wrong signing you in. Please try again.");
      return;
    }
    setMessage("");
    setSigningIn(true);
    try {
      await onSignIn();
    } catch {
      setMessage("Something went wrong signing you in. Please try again.");
    } finally {
      setSigningIn(false);
    }
  }

  const navLink =
    "text-[13.6px] font-normal text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
  const control =
    "inline-flex min-h-8 items-center justify-center gap-2 px-2 text-[14px] font-medium text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

  return (
    <header className="relative mx-auto w-full max-w-280">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex w-full max-w-280 flex-wrap items-center justify-end gap-3 px-6 pt-3 font-sans text-[13.6px] font-normal leading-[1.6] sm:gap-4"
      >
        <a className={navLink} href="#faq">
          FAQ
        </a>
        <span aria-hidden="true" className="h-4 w-px bg-border" />
        {isLoading ? (
          <AvatarSkeleton />
        ) : user ? (
          <>
            <button
              type="button"
              onClick={onBilling}
              disabled={!onBilling}
              className={cn(navLink, "disabled:cursor-default")}
            >
              Billing
            </button>
            <span aria-hidden="true" className="h-4 w-px bg-border" />
            <span
              aria-label={`Balance ${nairaFormatter.format(balance)}`}
              className="inline-flex items-center gap-1.5 font-medium tabular-nums text-foreground"
            >
              <NigerianNaira
                className="size-4 text-muted-foreground"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              {balanceAmount}
            </span>
            <span aria-hidden="true" className="h-4 w-px bg-border" />
            <div className="inline-flex min-w-0 items-center gap-2.5">
              <ProfileAvatar user={user} />
              <div className="flex min-w-0 flex-col items-start text-left font-sans text-[13.6px] leading-[21.76px]">
                <span
                  title={displayName}
                  className="max-w-[min(36vw,14rem)] truncate font-semibold text-foreground"
                >
                  {displayName}
                </span>
                {email && email !== displayName ? (
                  <span
                    title={email}
                    className="-mt-1 max-w-[min(36vw,14rem)] truncate font-normal text-muted-foreground"
                  >
                    {email}
                  </span>
                ) : null}
              </div>
            </div>
          </>
        ) : (
          <button
            type="button"
            className={control}
            onClick={handleSignIn}
            disabled={signingIn}
            aria-busy={signingIn}
          >
            {signingIn && (
              <LoaderCircle
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            )}
            {signingIn ? "Signing in…" : "Sign in"}
          </button>
        )}
      </nav>
      {message && !user && (
        <p
          role="status"
          className="absolute right-6 top-full max-w-64 text-right text-sm text-muted-foreground"
        >
          {message}
        </p>
      )}
    </header>
  );
}
