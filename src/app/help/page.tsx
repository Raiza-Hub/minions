import type { Metadata } from "next";
import Image from "next/image";
import { ImportantPhrase } from "@/components/faq-section";
import { HomePage } from "@/components/home-page";
import { SiteFooter } from "@/components/site-footer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata: Metadata = {
  title: "Help | Minion",
  description: "Support and answers for Minion term-sheet workflows, payments, and accounts.",
};

const questions = [
  {
    question: "Which workbooks should I upload?",
    highlight: "one CA workbook and one exam workbook",
    answer: "Upload one CA workbook and one exam workbook in XLSX format. Each run handles one class.",
  },
  {
    question: "What happens if a score is missing?",
    highlight: "checks your workbooks first",
    answer: "Minion checks your workbooks first. If the score is still missing, it asks you to enter the correct value before continuing.",
  },
  {
    question: "Can I review the sheets before submission?",
    highlight: "completed XLSX previews",
    answer: "Yes. Review the completed XLSX previews and approve them before Minion uploads and checks the sheets in the portal.",
  },
  {
    question: "Can I retry a failed run?",
    highlight: "Check the portal for an existing submission",
    answer: "Check the portal for an existing submission first. If none was made, you can retry with the same files and run details.",
  },
];

export default function HelpPage() {
  return (
    <>
      <HomePage />
      <main className="mx-auto w-full max-w-180 px-6 pb-12 pt-11 text-base leading-[1.6] text-muted-foreground max-sm:pt-8">
        <header className="flex flex-col items-center text-center">
          <Image
            src="/minion_logo.png"
            alt=""
            width={144}
            height={144}
            preload
            className="mb-4 size-36 object-contain"
          />
          <h1 className="text-foreground">Help</h1>
          <p className="mt-2 max-w-120 text-[17.6px] font-normal leading-normal text-muted-foreground">
            Need a hand with Minion? Find answers below or email us about your workflow, payment, or account.
          </p>
        </header>

        <section id="contact" aria-label="Contact support" className="mt-10 rounded-2xl bg-[#1e1e1e] p-5 sm:p-6">
          <p className="text-foreground">
            <strong className="font-semibold">Email support.</strong>{" "}
            <a href="mailto:help@minion.tools" className="font-medium underline underline-offset-4 hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">help@minion.tools</a>
          </p>
          <p className="mt-2">Include a description of the issue and a relevant screenshot or payment reference. Leave out passwords and student records.</p>
        </section>

        <section aria-labelledby="help-faq-title" className="mt-8">
          <h2 id="help-faq-title" className="text-xl font-semibold tracking-tight text-foreground">FAQ</h2>
          <Accordion className="mt-6 w-full">
            {questions.map(({ question, answer, highlight }, index) => (
              <AccordionItem key={question} value={`help-faq-${index + 1}`}>
                <AccordionTrigger className="rounded-none py-4 text-[16.8px] font-semibold leading-[1.5] text-foreground hover:no-underline">
                  {question}
                </AccordionTrigger>
                <AccordionContent className="max-w-[68ch] pb-5 text-base leading-[1.6] text-muted-foreground">
                  <p>
                    {answer.slice(0, answer.indexOf(highlight))}
                    <ImportantPhrase text={highlight} />
                    {answer.slice(answer.indexOf(highlight) + highlight.length)}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <section aria-labelledby="portal-help-title" className="mt-8">
          <h2 id="portal-help-title" className="text-lg font-semibold tracking-tight text-foreground">Portal interruptions</h2>
          <p className="mt-2">If Minion pauses at a portal step, follow the instructions shown in the run. When manual completion is available, finish the step and select Resume.</p>
          <p className="mt-2">If the run remains blocked, email us with the error message and the step where it stopped.</p>
        </section>

        <section aria-labelledby="payment-help-title" className="mt-8">
          <h2 id="payment-help-title" className="text-lg font-semibold tracking-tight text-foreground">Payments and refunds</h2>
          <p className="mt-2">If you were charged but your runs haven’t appeared, email us with your payment reference and account email. For a refund request, include the purchase reference so we can review your options.</p>
        </section>

        <section aria-labelledby="account-help-title" className="mt-8">
          <h2 id="account-help-title" className="text-lg font-semibold tracking-tight text-foreground">Account access</h2>
          <p className="mt-2">If you can’t sign in, check that you’re using your original Minion account. Email support with a description of what happens when you try to sign in.</p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
