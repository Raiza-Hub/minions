import Image from "next/image";

const footerGroups = [
  {
    label: "Links",
    links: ["Workflow", "FAQ", "Billing"],
  },
  {
    label: "Support",
    links: ["Help", "Contact"],
  },
  {
    label: "Legal",
    links: ["Privacy policy", "Terms of service"],
  },
];

const footerLinkClassName =
  "w-fit text-[13.6px] font-normal text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-280 px-6 pb-7 pt-0">
      <div className="border-t border-border pt-8">
        <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_repeat(3,minmax(8rem,auto))]">
          <div className="sm:col-span-2 lg:col-span-1">
            <a
              aria-label="Minion home"
              className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              href="#"
            >
              <Image
                alt=""
                className="size-8 object-contain"
                height={32}
                src="/minion_logo.png"
                width={32}
              />
              <span className="text-base font-semibold text-foreground">
                Minion
              </span>
            </a>
            <p className="mt-2 max-w-56 text-[13.6px] leading-[1.6] text-muted-foreground">
              Effortless term-sheet processing.
            </p>
          </div>

          {footerGroups.map((group) => (
            <nav key={group.label} aria-label={group.label}>
              <h2 className="text-sm font-semibold leading-5 text-foreground">
                {group.label}
              </h2>
              <ul className="mt-3 flex flex-col items-start gap-2.5">
                {group.links.map((link) => (
                  <li key={link}>
                    <a className={footerLinkClassName} href="#">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <p className="mt-9 text-xs leading-5 text-muted-foreground">
          © 2026 Minion
        </p>
      </div>
    </footer>
  );
}
