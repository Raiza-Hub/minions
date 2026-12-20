"use client";

import Navbar from "@/components/navbar";
import { authClient } from "@/lib/auth-client";

export function HomePage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  return (
    <Navbar
      isLoading={isPending}
      user={
        user
          ? { name: user.name, email: user.email, image: user.image ?? null }
          : null
      }
      onSignIn={async () => {
        const { error } = await authClient.signIn.social({
          provider: "google",
          callbackURL: "/",
        });
        if (error) throw error;
      }}
    />
  );
}
