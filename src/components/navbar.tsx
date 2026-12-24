"use client";

import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import AvatarSkeleton from "@/components/avatar-skeleton";
import ProfileAvatar, { type NavbarUser } from "@/components/profile-avatar";

type NavbarProps = {
  user?: NavbarUser | null;
  isLoading?: boolean;
  runsRemaining?: number;
  runLimit?: number;
  onSignIn?: () => void | Promise<void>;
};

export default function Navbar({
  user = null,
  isLoading = false,
  runsRemaining = 0,
  runLimit = 5,
  onSignIn,
}: NavbarProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [message, setMessage] = useState("");
  const displayName = user?.name?.trim() || user?.email?.trim() || "User";
  const email = user?.email?.trim();
  const safeRunLimit = Math.max(0, Math.floor(runLimit));
  const safeRunsRemaining = Math.min(
    safeRunLimit,
    Math.max(0, Math.floor(runsRemaining)),
  );
  const runStatus =
    safeRunLimit === 0 || safeRunsRemaining <= safeRunLimit * 0.2
      ? "low"
      : safeRunsRemaining <= safeRunLimit * 0.5
        ? "medium"
        : "healthy";
  const runColors = {
    low: {
      text: "text-[#f87171]",
    },
    medium: {
      text: "text-[#fbbf24]",
    },
    healthy: {
      text: "text-[#91d5a6]",
    },
  }[runStatus];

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
        <Link className={navLink} href="/">
          Home
        </Link>
        <span aria-hidden="true" className="h-4 w-px bg-border" />
        <Link className={navLink} href="/about">
          About Us
        </Link>
        <span aria-hidden="true" className="h-4 w-px bg-border" />
        <Link className={navLink} href="/#faq">
          FAQ
        </Link>
        <span aria-hidden="true" className="h-4 w-px bg-border" />
        {isLoading ? (
          <AvatarSkeleton />
        ) : user ? (
          <>
            <Link className={navLink} href="/billing">
              Billing
            </Link>
            <span aria-hidden="true" className="h-4 w-px bg-border" />
            <span
              aria-label={`${safeRunsRemaining} of ${safeRunLimit} runs remaining`}
              className={`inline-flex min-h-8 items-center tabular-nums text-[13.6px] font-medium ${runColors.text}`}
            >
              {safeRunsRemaining} {safeRunsRemaining === 1 ? "run" : "runs"}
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
          className="absolute right-6 top-full max-w-64 text-right text-sm text-destructive"
        >
          {message}
        </p>
      )}
    </header>
  );
}
