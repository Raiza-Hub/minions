import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HighlightText } from "@/components/ui/highlight-text";

const faqHighlightColor = "#24413d";

const faqItems = [
  {
    question: "What does Minion do?",
    answer: (
      <>
        Minion reads your <ImportantPhrase text="CA and Exam workbooks" />,
        retrieves term sheets from your teacher portal, fills and previews them,
        then uploads and submits them after you approve.
      </>
    ),
  },
  {
    question: "Which files should I upload?",
    answer: (
      <>
        Upload <ImportantPhrase text="one XLSX file for CA and one for Exams" />
        . Minion checks both workbooks before preparing the term sheets.
      </>
    ),
  },
  {
    question: "Can I process more than one class at a time?",
    answer: (
      <>
        Each run handles <ImportantPhrase text="one class at a time" />. If
        Minion detects multiple classes in the uploaded workbooks, it stops and
        tells you how many it found.
      </>
    ),
  },
  {
    question: "What details do I need to provide?",
    answer: (
      <>
        Provide your <ImportantPhrase text="portal URL" /> and{" "}
        <ImportantPhrase text="login details" />. Minion reads the session,
        term, programme, and class from your workbooks when available, and asks
        only for details it cannot find.
      </>
    ),
  },
  {
    question: "How does Minion handle missing or conflicting scores?",
    answer: (
      <>
        Minion <ImportantPhrase text="checks both workbooks first" /> and never
        invents a score. If one is missing, it asks for that student’s score in
        that subject. Conflicting values or uncertain student matches are shown
        for you to resolve.
      </>
    ),
  },
  {
    question: "Can I review and edit the completed term sheets?",
    answer: (
      <>
        Yes. Review the XLSX previews in Minion, then{" "}
        <ImportantPhrase text="edit values in the spreadsheet" /> and fill any
        targeted missing-score inputs before continuing.
      </>
    ),
  },
  {
    question: "Does Minion submit the term sheets automatically?",
    answer: (
      <>
        Minion <ImportantPhrase text="waits for your preview approval" />. After
        that, it uploads the sheets, checks the portal for issues, and submits
        when the required conditions are met.
      </>
    ),
  },
  {
    question: "What if Minion gets stuck in the teacher portal?",
    answer: (
      <>
        Minion pauses and explains what blocked it. When possible, you can{" "}
        <ImportantPhrase text="complete the step manually and choose Resume" />
        to continue the run.
      </>
    ),
  },
  {
    question: "Will a run continue if I close the tab?",
    answer: (
      <>
        The run can <ImportantPhrase text="continue in the background" />. It
        pauses when it needs your input or approval, and you can return to the
        active run when you reopen Minion.
      </>
    ),
  },
];

function ImportantPhrase({ text }: { text: string }) {
  return (
    <strong className="font-semibold text-foreground">
      <HighlightText
        className="text-current"
        duration={850}
        highlightColor={faqHighlightColor}
        text={text}
        trigger="view"
      />
    </strong>
  );
}

export function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="mx-auto mt-24 w-full max-w-180 scroll-mt-6 px-6 pb-20 max-sm:mt-20"
    >
      <h2 id="faq-heading">FAQ</h2>

      <Accordion className="mt-6 w-full">
        {faqItems.map((item, index) => (
          <AccordionItem key={item.question} value={`faq-${index + 1}`}>
            <AccordionTrigger className="rounded-none py-4 text-[16.8px] font-semibold leading-[1.5] text-foreground hover:no-underline">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="max-w-[68ch] pb-5 text-base leading-[1.6] text-muted-foreground">
              <p>{item.answer}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
