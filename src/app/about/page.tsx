import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HomePage } from "@/components/home-page";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "About us | Minion",
  description: "The story of a teacher and the idea behind Minion.",
};

export default function AboutPage() {
  return (
    <>
      <HomePage />
      <main className="mx-auto w-full max-w-180 px-6 pb-12 pt-11 max-sm:pt-8">
        <header className="flex flex-col items-center text-center">
          <Image
            src="/minion_logo.png"
            alt=""
            width={144}
            height={144}
            preload
            className="mb-4 size-36 object-contain"
          />
          <h1 className="text-[clamp(2rem,4.5vw,2.75rem)] font-medium leading-[1.15] tracking-[-0.035em] text-foreground">It started with my mom.</h1>
          <p className="mt-3 max-w-115 text-[17.6px] font-normal leading-[1.5] text-muted-foreground">
            I wanted her to spend less time entering scores and be able to submit her term sheets on her own. That’s where Minion began.
          </p>
        </header>

        <article className="mt-10 sm:mt-12">
          <div className="mx-auto max-w-[65ch] space-y-4 text-base leading-[1.7] text-muted-foreground">
            <p>
              My mom is a government teacher. She downloads her term-sheet templates and manually enters scores on her phone. Once she’s filled them in, she calls me to help upload them to the government portal.
            </p>
            <p>
              Think about teachers handling multiple classes and over a hundred students. Copying CA and exam scores into the right rows and subjects takes time and careful attention. A missing score or a portal that malfunctions can mean entering values again before submission.
            </p>
            <p>
              One day, my mom joked that even if I traveled and wasn’t home, she’d still call me for help with the portal. I laughed. But I kept thinking about it.
            </p>
          </div>

          <blockquote className="mx-auto my-8 max-w-145 text-center sm:my-10">
            <p className="text-[clamp(1.375rem,3vw,1.875rem)] font-medium leading-[1.35] tracking-[-0.03em] text-foreground">
              “Why can’t I make it easier for her to enter the scores and submit the sheets herself?”
            </p>
          </blockquote>

          <div className="mx-auto max-w-[65ch] space-y-4 text-base leading-[1.7] text-muted-foreground">
            <p>
              She had already done the teaching and recorded the scores. I wanted her to spend less time transferring those same values between files and to be able to finish the submission without waiting for me.
            </p>
            <p>
              That’s why I built Minion. It helps teachers move scores from their CA and exam workbooks into term sheets, review the completed files, and work through portal submission. Teachers stay in control of their scores and can step in whenever something needs their attention.
            </p>
            <p>
              My hope is that teachers can get their time back and complete their term sheets with confidence, on their own terms.
            </p>
          </div>
          <div className="mt-8 text-center">
            <Link href="/#workflow" className="inline-flex items-center rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
              Explore the workflow
            </Link>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
