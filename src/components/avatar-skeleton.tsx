export default function AvatarSkeleton() {
  return (
    <span role="status" className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted motion-safe:animate-pulse">
      <span className="sr-only">Loading profile</span>
    </span>
  );
}
