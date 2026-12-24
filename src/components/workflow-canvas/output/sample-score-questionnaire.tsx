"use client";

import { useState, type FormEvent } from "react";
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire";
import { sampleScoreQuestion } from "../constants";

export function SampleScoreQuestionnaire({ onContinue }: { onContinue?: () => void }) {
  const [savedPreview, setSavedPreview] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedPreview(true);
    onContinue?.();
  }

  return (
    <div className="flex flex-col gap-3">
      <Questionnaire
        className="gap-3"
        defaultItem="score-choice"
        items={sampleScoreQuestion}
        onSubmit={handleSubmit}
        shortcuts="numbers"
      >
        <QuestionnaireProgress className="min-w-0 text-[11px]" />

        <QuestionnaireItem className="gap-2" name="score-choice">
          <QuestionnaireTitle className="text-[13px] leading-5">
            Which CA score should Minion use?
          </QuestionnaireTitle>
          <QuestionnaireDescription className="text-xs leading-relaxed">
            Amina Yusuf in English has two different values in the uploaded CA
            workbook.
          </QuestionnaireDescription>

          <QuestionnaireChoices className="gap-1.5">
            <QuestionnaireChoice
              value="25"
              onChange={() => setSavedPreview(false)}
              className="min-h-11 rounded-md border-[#383a3a] bg-[#202121] px-2.5 py-2 text-[13px] hover:bg-[#282a2a] data-checked:border-[#655c3c] data-checked:bg-[#29271f]"
            >
              <span className="font-medium tabular-nums">25 marks</span>
              <QuestionnaireChoiceDescription className="text-[11px] leading-4">
                CA assessment section
              </QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
            <QuestionnaireChoice
              value="30"
              onChange={() => setSavedPreview(false)}
              className="min-h-11 rounded-md border-[#383a3a] bg-[#202121] px-2.5 py-2 text-[13px] hover:bg-[#282a2a] data-checked:border-[#655c3c] data-checked:bg-[#29271f]"
            >
              <span className="font-medium tabular-nums">30 marks</span>
              <QuestionnaireChoiceDescription className="text-[11px] leading-4">
                Workbook summary section
              </QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
            <QuestionnaireInput
              aria-label="Enter another CA score or explanation"
              type="text"
              placeholder="Type your answer"
              onChange={() => setSavedPreview(false)}
              className="rounded-md border-[#383a3a] bg-[#202121] text-[13px] md:text-[13px]"
            />
          </QuestionnaireChoices>
          <QuestionnaireError className="mt-0 text-xs" />
        </QuestionnaireItem>

        <QuestionnaireItem className="gap-2" name="missing-score">
          <QuestionnaireTitle className="text-[13px] leading-5">
            Add a missing score
          </QuestionnaireTitle>
          <QuestionnaireDescription className="text-xs leading-relaxed">
            Daniel Okafor has no Mathematics score in the Exam workbook.
          </QuestionnaireDescription>
          <QuestionnaireInput
            aria-label="Missing Mathematics score for Daniel Okafor"
            type="text"
            placeholder="Type your answer"
            onChange={() => setSavedPreview(false)}
            className="rounded-md border-[#383a3a] bg-[#202121] text-[13px] md:text-[13px]"
          />
          <QuestionnaireError className="mt-0 text-xs" />
        </QuestionnaireItem>

        <QuestionnaireItem className="gap-2" name="student-match">
          <QuestionnaireTitle className="text-[13px] leading-5">
            Who matches “T. Adeyemi”?
          </QuestionnaireTitle>
          <QuestionnaireDescription className="text-xs leading-relaxed">
            The name differs between the CA and Exam files. Choose by student
            ID.
          </QuestionnaireDescription>
          <QuestionnaireChoices className="gap-1.5">
            <QuestionnaireChoice
              value="1041"
              onChange={() => setSavedPreview(false)}
              className="min-h-11 rounded-md border-[#383a3a] bg-[#202121] px-2.5 py-2 text-[13px] hover:bg-[#282a2a] data-checked:border-[#655c3c] data-checked:bg-[#29271f]"
            >
              <span className="font-medium">Tobi Adeyemi</span>
              <QuestionnaireChoiceDescription className="text-[11px] leading-4">
                Student ID 1041
              </QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
            <QuestionnaireChoice
              value="1141"
              onChange={() => setSavedPreview(false)}
              className="min-h-11 rounded-md border-[#383a3a] bg-[#202121] px-2.5 py-2 text-[13px] hover:bg-[#282a2a] data-checked:border-[#655c3c] data-checked:bg-[#29271f]"
            >
              <span className="font-medium">Tomi Adeyemi</span>
              <QuestionnaireChoiceDescription className="text-[11px] leading-4">
                Student ID 1141
              </QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError className="mt-0 text-xs" />
        </QuestionnaireItem>

        <QuestionnaireActions className="min-h-8">
          <QuestionnairePrevious
            size="sm"
            variant="secondary"
            className="min-h-8 text-xs"
            onClick={() => setSavedPreview(false)}
          />
          <QuestionnaireSkip
            size="sm"
            variant="ghost"
            className="min-h-8 px-1 text-xs"
            onClick={() => setSavedPreview(false)}
          />
          <QuestionnaireNext
            size="sm"
            variant="secondary"
            className="min-h-8 text-xs"
            onClick={() => setSavedPreview(false)}
          />
          <QuestionnaireSubmit
            size="sm"
            variant="secondary"
            className="min-h-8 text-xs"
            onClick={() => setSavedPreview(false)}
          >
            Continue
          </QuestionnaireSubmit>
        </QuestionnaireActions>
      </Questionnaire>

      {savedPreview ? (
        <p
          role="status"
          className="rounded-md bg-[#202121] px-2.5 py-2 text-xs leading-relaxed text-muted-foreground"
        >
          Review answers saved for this preview.
        </p>
      ) : null}
    </div>
  );
}
