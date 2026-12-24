import type { Metadata } from "next";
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
      <main className="mx-auto w-full max-w-180 px-6 pb-20 pt-14 sm:pb-28 sm:pt-20">
        <header className="mx-auto max-w-150 text-center">
          <p className="mb-3 text-sm font-medium text-muted-foreground">About us</p>
          <h1 className="text-[clamp(2.6rem,7vw,4.75rem)] font-semibold leading-[1.08] tracking-[-0.055em] text-foreground">
            It started with my mom.
          </h1>
          <p className="mx-auto mt-5 max-w-115 text-lg font-medium leading-relaxed text-muted-foreground sm:text-xl">
            I wanted her to spend less time entering scores and be able to submit her term sheets on her own. That’s where Minion began.
          </p>
        </header>

        <article className="mt-12 sm:mt-16">
          <div className="mx-auto max-w-145 space-y-5 text-[17px] leading-[1.8] text-muted-foreground">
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

          <blockquote className="mx-auto my-10 max-w-155 text-center sm:my-14">
            <p className="text-[clamp(1.65rem,4vw,2.65rem)] font-medium leading-[1.25] tracking-[-0.045em] text-foreground">
              “Why can’t I make it easier for her to enter the scores and submit the sheets herself?”
            </p>
          </blockquote>

          <div className="mx-auto max-w-145 space-y-5 text-[17px] leading-[1.8] text-muted-foreground">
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
          <div className="mt-9 text-center">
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
