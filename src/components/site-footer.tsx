import Link from "next/link";

const primaryLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Workflow", href: "/#workflow" },
  { label: "FAQ", href: "/#faq" },
  { label: "Billing", href: "/billing" },
];

const utilityGroups = [
  {
    label: "Support",
    id: "footer-support",
    links: ["Help", "llms.txt"],
  },
  {
    label: "Legal",
    id: "footer-legal",
    links: ["Privacy policy", "Terms of service"],
  },
];

const primaryLinkClassName =
  "text-[14px] font-medium leading-5 text-foreground underline-offset-4 transition-colors hover:text-muted-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none";

const utilityLinkClassName =
  "text-[13.6px] leading-5 text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

const socialLinkClassName =
  "inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export function SiteFooter() {
  return (
    <footer className="w-full bg-[#1e1e1e]">
      <div className="mx-auto max-w-180 px-6 pb-6 pt-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {primaryLinks.map(({ href, label }) => (
                <li key={label}>
                  {href === "#" ? (
                    <a className={primaryLinkClassName} href={href}>
                      {label}
                    </a>
                  ) : (
                    <Link className={primaryLinkClassName} href={href}>
                      {label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Social links">
            <ul className="flex items-center gap-0.5">
              <li>
                <a aria-label="X" className={socialLinkClassName} href="#">
                  <svg
                    aria-hidden="true"
                    className="size-4.25"
                    fill="currentColor"
                    viewBox="0 0 1200 1227"
                  >
                    <path d="M714.163 519.284 1160.89 0h-105.86L667.137 450.887 357.328 0H0l468.492 681.821L0 1226.37h105.866l409.625-476.152 327.181 476.152H1200L714.137 519.284h.026ZM569.165 687.828l-47.468-67.894-377.686-540.24h162.604l304.797 435.991 47.468 67.894 396.2 566.721H892.476L569.165 687.854v-.026Z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  aria-label="LinkedIn"
                  className={socialLinkClassName}
                  href="#"
                >
                  <svg
                    aria-hidden="true"
                    className="size-5.5"
                    preserveAspectRatio="xMidYMid"
                    viewBox="0 0 256 256"
                  >
                    <path
                      d="M218.123 218.127h-37.931v-59.403c0-14.165-.253-32.4-19.728-32.4-19.756 0-22.779 15.434-22.779 31.369v60.43h-37.93V95.967h36.413v16.694h.51a39.907 39.907 0 0 1 35.928-19.733c38.445 0 45.533 25.288 45.533 58.186l-.016 67.013ZM56.955 79.27c-12.157.002-22.014-9.852-22.016-22.009-.002-12.157 9.851-22.014 22.008-22.016 12.157-.003 22.014 9.851 22.016 22.008A22.013 22.013 0 0 1 56.955 79.27m18.966 138.858H37.95V95.967h37.97v122.16ZM237.033.018H18.89C8.58-.098.125 8.161-.001 18.471v219.053c.122 10.315 8.576 18.582 18.89 18.474h218.144c10.336.128 18.823-8.139 18.966-18.474V18.454c-.147-10.33-8.635-18.588-18.966-18.453"
                      fill="#0A66C2"
                    />
                  </svg>
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-4 flex flex-col gap-y-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-3">
            {utilityGroups.map((group) => (
              <section
                aria-labelledby={group.id}
                className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5"
                key={group.id}
              >
                <h2
                  className="text-[13.6px] font-semibold leading-5 text-foreground"
                  id={group.id}
                >
                  {group.label}
                </h2>
                <ul className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  {group.links.map((link) => (
                    <li key={link}>
                      {link === "llms.txt" ? (
                        <a className={utilityLinkClassName} href="/llms.txt">{link}</a>
                      ) : (
                        <Link className={utilityLinkClassName} href={link === "Help" ? "/help" : "#"}>
                          {link}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <p className="text-xs leading-5 text-muted-foreground sm:shrink-0">
            © 2026 Minion
          </p>
        </div>
      </div>
    </footer>
  );
}
