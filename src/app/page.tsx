import Image from "next/image";
import { FaqSection } from "@/components/faq-section";
import { HomePage } from "@/components/home-page";
import { SiteFooter } from "@/components/site-footer";
import { WorkflowCanvas } from "@/components/workflow-canvas";

export default function Page() {
  return (
    <>
      <HomePage />
      <main className="mx-auto w-full max-w-180 px-6 pb-16 pt-11 max-sm:pt-8">
        <header className="flex flex-col items-center text-center">
          <Image
            src="/minion_logo.png"
            alt=""
            width={144}
            height={144}
            preload
            className="mb-4 size-36 object-contain"
          />
          <h1>Minion</h1>
          <p className="mt-2 text-[17.6px] font-normal leading-normal text-muted-foreground">
            Effortless term-sheet processing
          </p>
        </header>
        <div className="mt-10 space-y-3 text-left text-base leading-[1.6]">
          <p>
            Minion helps government teachers manage term sheets through their
            portal. It downloads the term sheet, fills in the values from the
            provided XLSX files, and uploads the completed sheet back to the
            portal. Once all required conditions are met, Minion submits it.
          </p>
        </div>
      </main>
      <WorkflowCanvas />
      <FaqSection />
      <SiteFooter />
    </>
  );
}
