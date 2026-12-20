import AvatarSkeleton from "@/components/avatar-skeleton";

export default function NavbarSkeleton() {
  return (
    <header className="relative mx-auto w-full max-w-280">
      <nav aria-label="Account" className="mx-auto flex w-full max-w-280 items-center justify-end gap-3 px-6 pt-3 text-[13.6px] leading-[1.6] sm:gap-4">
        <AvatarSkeleton />
      </nav>
    </header>
  );
}
