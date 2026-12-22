"use client";

import { useState } from "react";
import AvatarSkeleton from "@/components/avatar-skeleton";
import { cn } from "@/lib/utils";
import Image from "next/image";

export type NavbarUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

export default function ProfileAvatar({ user }: { user: NavbarUser }) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const [loadedImage, setLoadedImage] = useState<string | null>(null);
  const label = user.name?.trim() || user.email?.trim() || "User";
  const initial = Array.from(label)[0]?.toLocaleUpperCase() || "U";

  return (
    <span title={label} aria-label={`Profile: ${label}`} className="relative inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-sm font-medium text-foreground transition-colors hover:border-muted-foreground motion-reduce:transition-none">
      {user.image && failedImage !== user.image ? (
        <>
          {loadedImage !== user.image && <AvatarSkeleton />}
          <Image
            src={user.image}
            alt=""
            width={32}
            height={32}
            referrerPolicy="no-referrer"
            className={cn(
              "absolute inset-0 size-full object-cover",
              loadedImage === user.image ? "opacity-100" : "opacity-0",
            )}
            onLoad={() => setLoadedImage(user.image ?? null)}
            onError={() => setFailedImage(user.image ?? null)}
            preload
          />
        </>
      ) : initial}
    </span>
  );
}
