"use client";

import { AnimatedBeam } from "@/components/ui/animated-beam";
import {
  CircleFadingPlay,
  Eraser,
  Expand,
  Minimize2,
  Square,
  Webhook,
  Zap,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { XlsxPreviewDialog } from "@/components/xlsx-preview-dialog";
import { sampleCancelledRun, sampleScoreQuestion, sampleOutputFiles } from "./constants";
import { AiNode } from "./nodes/ai-node";
import { BrowserNode } from "./nodes/browser-node";
import { FileNode } from "./nodes/file-node";
import { OutputNode } from "./nodes/output-node";
import { PortalLoginNode } from "./nodes/portal-login-node";
import { PreviewNode } from "./nodes/preview-node";
import { WorkflowOutputAside } from "./output/workflow-output-aside";
import type {
  WorkflowCardValidation,
  WorkflowPreviewFile,
  WorkflowRunOutput,
} from "./types";
import { workflowInputSchema } from "./utils";

export function WorkflowCanvas({
  previewFiles = [],
  output,
  onClear,
}: {
  previewFiles?: WorkflowPreviewFile[];
  output?: WorkflowRunOutput;
  onClear?: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [demoSummary, setDemoSummary] = useState<
    Pick<WorkflowRunOutput, "result" | "summary"> | undefined
  >(sampleCancelledRun);
  const [caFile, setCaFile] = useState<File | null>(null);
  const [examFile, setExamFile] = useState<File | null>(null);
  const [previewingFile, setPreviewingFile] = useState<File | null>(null);
  const [cardValidation, setCardValidation] = useState<WorkflowCardValidation>({
    caFile: 0,
    examFile: 0,
    login: 0,
    portalUrl: 0,
  });
  const [resetVersion, setResetVersion] = useState(0);
  const [reviewStage, setReviewStage] = useState<"questions" | "approval" | null>(output === undefined ? "approval" : null);
  const activeQuestionCounts = isRunning && reviewStage !== "approval"
    ? {
        ai:
          output?.activeQuestionCounts?.ai ??
          output?.questions?.length ??
          (output === undefined ? sampleScoreQuestion.length : 0),
        browser: output?.activeQuestionCounts?.browser,
      }
    : undefined;
  const workflowRef = useRef<HTMLDivElement>(null);
  const beamPrefix = useId().replace(/:/g, "");
  const triggerBeamId = `${beamPrefix}-trigger-beam`;
  const caInputBeamId = `${beamPrefix}-ca-input-beam`;
  const examInputBeamId = `${beamPrefix}-exam-input-beam`;
  const caOutputBeamId = `${beamPrefix}-ca-output-beam`;
  const examOutputBeamId = `${beamPrefix}-exam-output-beam`;
  const aiInputBeamId = `${beamPrefix}-ai-input-beam`;
  const aiOutputBeamId = `${beamPrefix}-ai-output-beam`;
  const loginInputBeamId = `${beamPrefix}-login-input-beam`;
  const loginOutputBeamId = `${beamPrefix}-login-output-beam`;
  const browserInputBeamId = `${beamPrefix}-browser-input-beam`;
  const browserOutputBeamId = `${beamPrefix}-browser-output-beam`;
  const previewBeamId = `${beamPrefix}-preview-beam`;
  const previewOutputBeamId = `${beamPrefix}-preview-output-beam`;
  const outputBeamId = `${beamPrefix}-output-beam`;

  function handleWorkflowClick() {
    if (isRunning) {
      setIsRunning(false);
      setReviewStage(null);
      if (output === undefined) setDemoSummary(sampleCancelledRun);
      return;
    }

    const email =
      workflowRef.current?.querySelector<HTMLInputElement>('[name="email"]')
        ?.value ?? "";
    const password =
      workflowRef.current?.querySelector<HTMLInputElement>('[name="password"]')
        ?.value ?? "";
    const portalUrl =
      workflowRef.current?.querySelector<HTMLInputElement>('[name="portalUrl"]')
        ?.value ?? "";

    const result = workflowInputSchema.safeParse({
      caFile: caFile !== null,
      examFile: examFile !== null,
      email,
      password,
      portalUrl,
    });

    if (!result.success) {
      const invalidFields = new Set(
        result.error.issues.map((issue) => issue.path[0]),
      );

      setCardValidation({
        caFile: Number(invalidFields.has("caFile")),
        examFile: Number(invalidFields.has("examFile")),
        login:
          Number(invalidFields.has("email")) +
          Number(invalidFields.has("password")),
        portalUrl: Number(invalidFields.has("portalUrl")),
      });
      return;
    }

    setCardValidation({
      caFile: 0,
      examFile: 0,
      login: 0,
      portalUrl: 0,
    });
    if (output === undefined) setDemoSummary(undefined);
    setIsRunning(true);
    setReviewStage("questions");
  }

  useEffect(() => {
    if (!isExpanded) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsExpanded(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isExpanded]);

  return (
    <>
      <section
        id="workflow"
        aria-labelledby="workflow-heading"
        className="relative mx-auto mt-8 w-full max-w-280 scroll-mt-6 px-6 pb-8 min-[1440px]:px-0"
      >
        <div className="mx-auto w-full max-w-180">
          <header className="mb-4">
            <h2 id="workflow-heading">Start a term-sheet run</h2>
            <p className="mt-2 text-base leading-[1.6] text-muted-foreground">
              Upload your CA and exam workbooks, then add your portal details to
              begin.
            </p>
          </header>

          <div
            className={
              isExpanded
                ? "fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-[2px] sm:p-6"
                : ""
            }
          >
            <div
              ref={workflowRef}
              role={isExpanded ? "dialog" : undefined}
              aria-modal={isExpanded ? true : undefined}
              aria-label={isExpanded ? "Expanded workflow canvas" : undefined}
              className={`relative flex min-h-110 w-full flex-col items-center justify-center rounded-lg bg-[#1e1e1e] px-4 pb-7 pt-8 sm:px-6 sm:pb-8 ${
                isExpanded ? "my-auto min-h-full max-w-none" : "max-w-2xl"
              }`}
            >
              <button
                type="button"
                aria-label="Clear workflow"
                title="Clear workflow"
                onClick={() => {
                  setResetVersion((version) => version + 1);
                  setCaFile(null);
                  setExamFile(null);
                  setPreviewingFile(null);
                  setCardValidation({
                    caFile: 0,
                    examFile: 0,
                    login: 0,
                    portalUrl: 0,
                  });
                  setDemoSummary(undefined);
                  setIsRunning(false);
                  setReviewStage(null);
                  onClear?.();
                }}
                className="group absolute right-12 top-3 flex size-8 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Eraser className="size-4 text-muted-foreground transition-colors group-hover:text-foreground group-focus-visible:text-foreground" />
              </button>
              <button
                type="button"
                aria-label={
                  isExpanded ? "Exit expanded workflow" : "Expand workflow"
                }
                aria-expanded={isExpanded}
                title={isExpanded ? "Exit expanded view" : "Expand workflow"}
                onClick={() => setIsExpanded((expanded) => !expanded)}
                className="group absolute right-3 top-3 flex size-8 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {isExpanded ? (
                  <Minimize2 className="size-4 text-muted-foreground transition-colors group-hover:text-foreground group-focus-visible:text-foreground" />
                ) : (
                  <Expand className="size-4 text-muted-foreground transition-colors group-hover:text-foreground group-focus-visible:text-foreground" />
                )}
              </button>

              <AnimatedBeam
                from={triggerBeamId}
                to={caInputBeamId}
                duration={3.6}
                gradientStartColor="#e7d16c"
                gradientStopColor="#f3a45c"
                pathColor="#a5a5a5"
                pathOpacity={0.38}
                pathWidth={2}
              />
              <AnimatedBeam
                from={triggerBeamId}
                to={examInputBeamId}
                delay={0.45}
                duration={4.1}
                gradientStartColor="#e7d16c"
                gradientStopColor="#f3a45c"
                pathColor="#a5a5a5"
                pathOpacity={0.38}
                pathWidth={2}
              />
              <AnimatedBeam
                from={caOutputBeamId}
                to={aiInputBeamId}
                duration={4.2}
                gradientStartColor="#f3a45c"
                gradientStopColor="#cbb5e8"
                pathColor="#a5a5a5"
                pathOpacity={0.38}
                pathWidth={2}
              />
              <AnimatedBeam
                from={examOutputBeamId}
                to={aiInputBeamId}
                delay={0.45}
                duration={3.8}
                gradientStartColor="#f3a45c"
                gradientStopColor="#cbb5e8"
                pathColor="#a5a5a5"
                pathOpacity={0.38}
                pathWidth={2}
              />
              <AnimatedBeam
                from={aiOutputBeamId}
                to={loginInputBeamId}
                duration={4}
                gradientStartColor="#cbb5e8"
                gradientStopColor="#9ac4eb"
                pathColor="#a5a5a5"
                pathOpacity={0.38}
                pathWidth={2}
              />
              <AnimatedBeam
                from={loginOutputBeamId}
                to={browserInputBeamId}
                duration={4.2}
                gradientStartColor="#9ac4eb"
                gradientStopColor="#8ed1cb"
                pathColor="#a5a5a5"
                pathOpacity={0.38}
                pathWidth={2}
              />
              <AnimatedBeam
                from={browserOutputBeamId}
                to={previewBeamId}
                duration={4.4}
                gradientStartColor="#8ed1cb"
                gradientStopColor="#9bd5a7"
                pathColor="#a5a5a5"
                pathOpacity={0.38}
                pathWidth={2}
              />
              <AnimatedBeam
                from={previewOutputBeamId}
                to={outputBeamId}
                duration={4.4}
                gradientStartColor="#9bd5a7"
                gradientStopColor="#8de0a6"
                pathColor="#a5a5a5"
                pathOpacity={0.38}
                pathWidth={2}
              />

              <div className="relative z-10 mt-1 w-full max-w-75 rounded-lg border border-border bg-card px-3 pb-3 pt-4">
                <span
                  id={triggerBeamId}
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-px left-1/2 size-0.5 -translate-x-1/2"
                />
                <span className="absolute -top-3 left-3 inline-flex h-5 items-center gap-1 rounded-md bg-[#302b16] px-2 text-xs font-medium text-[#e7d16c]">
                  <Zap className="size-3 fill-current" aria-hidden="true" />
                  Trigger
                </span>

                <div className="mb-3 flex items-center gap-2">
                  <Webhook
                    className="size-4.2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <h3 className="min-w-0 text-sm font-medium leading-5">
                    Manual trigger
                  </h3>
                </div>

                <button
                  type="button"
                  aria-live="polite"
                  onClick={handleWorkflowClick}
                  className="flex h-8 w-full items-center justify-center gap-2 rounded-md border border-red-800 bg-red-700 px-3 text-sm font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.12)] transition-colors hover:border-red-700 hover:bg-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {isRunning ? (
                    <Square
                      className="size-3.5 fill-current"
                      aria-hidden="true"
                    />
                  ) : (
                    <CircleFadingPlay className="size-4" aria-hidden="true" />
                  )}
                  {isRunning ? "Stop workflow" : "Start workflow"}
                </button>
              </div>

              <div
                aria-hidden="true"
                className="h-16 w-full max-w-156 shrink-0"
              />

              <div className="relative z-10 grid w-full max-w-156 grid-cols-1 gap-7 sm:grid-cols-2 sm:gap-4">
                <FileNode
                  key={`ca-${resetVersion}`}
                  file={caFile}
                  label="CA"
                  onFileChange={setCaFile}
                  onPreviewFile={setPreviewingFile}
                  validationStatus={cardValidation.caFile}
                  inputBeamId={caInputBeamId}
                  outputBeamId={caOutputBeamId}
                />
                <FileNode
                  key={`exam-${resetVersion}`}
                  file={examFile}
                  label="Exam"
                  onFileChange={setExamFile}
                  onPreviewFile={setPreviewingFile}
                  validationStatus={cardValidation.examFile}
                  inputBeamId={examInputBeamId}
                  outputBeamId={examOutputBeamId}
                />
              </div>

              <div
                aria-hidden="true"
                className="h-16 w-full max-w-156 shrink-0"
              />
              <AiNode
                inputBeamId={aiInputBeamId}
                outputBeamId={aiOutputBeamId}
                questionCount={reviewStage === "questions" ? (activeQuestionCounts?.ai ?? sampleScoreQuestion.length) : 0}
              />
              <div
                aria-hidden="true"
                className="h-12 w-full max-w-156 shrink-0"
              />
              <PortalLoginNode
                key={`login-${resetVersion}`}
                inputBeamId={loginInputBeamId}
                outputBeamId={loginOutputBeamId}
                validationStatus={cardValidation.login}
              />
              <div
                aria-hidden="true"
                className="h-12 w-full max-w-156 shrink-0"
              />
              <BrowserNode
                key={`browser-${resetVersion}`}
                inputBeamId={browserInputBeamId}
                outputBeamId={browserOutputBeamId}
                validationStatus={cardValidation.portalUrl}
                questionCount={reviewStage === null && isRunning ? activeQuestionCounts?.browser : 0}
              />
              <div
                aria-hidden="true"
                className="h-12 w-full max-w-156 shrink-0"
              />
              <PreviewNode
                beamId={previewBeamId}
                outputBeamId={previewOutputBeamId}
                files={previewFiles.length ? previewFiles : reviewStage === "approval" ? sampleOutputFiles : []}
                awaitingApproval={reviewStage === "approval"}
                onPreviewFile={setPreviewingFile}
              />
              <div
                aria-hidden="true"
                className="h-12 w-full max-w-156 shrink-0"
              />
              <OutputNode beamId={outputBeamId} />
            </div>
          </div>
        </div>
        <WorkflowOutputAside
          output={output}
          demoSummary={output === undefined ? demoSummary : undefined}
          files={previewFiles}
          isRunning={isRunning}
          reviewStage={reviewStage}
          onReviewContinue={() => setReviewStage("approval")}
          onApprove={() => {
            setReviewStage(null);
            if (output === undefined) {
              setIsRunning(false);
              setDemoSummary({
                result: { status: "success", message: "Preview approval completed in the sample workflow." },
                summary: [{ label: "Preview", value: "Approved" }],
              });
            }
          }}
          onPreviewFile={setPreviewingFile}
          hidden={isExpanded}
        />
      </section>
      {previewingFile ? (
        <XlsxPreviewDialog
          file={previewingFile}
          onClose={() => setPreviewingFile(null)}
        />
      ) : null}
    </>
  );
}
