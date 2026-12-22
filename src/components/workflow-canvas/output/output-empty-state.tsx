export function OutputEmptyState({
  title,
  children,
}: {
  title: string;
  children: string;
}) {
  return (
    <div className="rounded-md bg-[#252626] p-2.5">
      <div
        aria-hidden="true"
        className="relative mb-2.5 h-[60px] overflow-hidden rounded bg-[#202121] px-2.5 py-2"
      >
        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            <span className="size-1 rounded-full bg-[#414343]" />
            <span className="size-1 rounded-full bg-[#383a3a]" />
            <span className="size-1 rounded-full bg-[#303232]" />
          </div>
          <span className="h-1 w-8 rounded-full bg-[#2d2f2f]" />
        </div>
        <div className="absolute inset-x-2.5 bottom-2.5 flex items-end gap-1.5">
          <span className="h-5 w-7 rounded-sm bg-[#272929]" />
          <div className="flex flex-1 flex-col gap-1 pb-0.5">
            <span className="h-1 w-4/5 rounded-full bg-[#343636]" />
            <span className="h-1 w-3/5 rounded-full bg-[#2d2f2f]" />
          </div>
        </div>
      </div>
      <p className="text-[13px] font-medium leading-5 text-foreground">
        {title}
      </p>
      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
        {children}
      </p>
    </div>
  );
}
