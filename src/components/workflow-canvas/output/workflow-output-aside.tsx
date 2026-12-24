"use client";

import {
  CircleQuestionMark,
  ClipboardList,
  Download,
  Expand,
  Files,
  Image,
  LogOut,
  Video,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { XlsxFileIcon } from "@/components/xlsx-file-icon";
import { Button } from "@/components/ui/button";
import AgentGate from "@/components/ui/agent-gate";
import { authClient } from "@/lib/auth-client";
import {
  sampleOutputFiles,
  sampleRecordings,
  sampleScoreQuestion,
  sampleScreenshots,
} from "../constants";
import type { WorkflowPreviewFile, WorkflowRunOutput } from "../types";
import { formatFileSize } from "../utils";
import { OutputAccordionCard } from "./output-accordion-card";
import { OutputEmptyState } from "./output-empty-state";
import { RecordingFileIcon } from "./recording-file-icon";
import { SampleScoreQuestionnaire } from "./sample-score-questionnaire";
import { ScreenshotPreviewDialog } from "./screenshot-preview-dialog";
import { WorkflowSummaryContent } from "./workflow-summary-content";

export function WorkflowOutputAside({
  output,
  demoSummary,
  files,
  isRunning,
  onPreviewFile,
  hidden,
  reviewStage,
  onReviewContinue,
  onApprove,
}: {
  output?: WorkflowRunOutput;
  demoSummary?: Pick<WorkflowRunOutput, "result" | "summary">;
  files: WorkflowPreviewFile[];
  isRunning: boolean;
  onPreviewFile: (file: File) => void;
  hidden: boolean;
  reviewStage: "questions" | "approval" | null;
  onReviewContinue: () => void;
  onApprove: () => void;
}) {
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();
  const [selectedScreenshotIndex, setSelectedScreenshotIndex] = useState<
    number | null
  >(null);
  const [filePreviewError, setFilePreviewError] = useState<string | null>(null);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const screenshotTriggerRef = useRef<HTMLButtonElement | null>(null);
  const screenshots =
    output?.screenshots ?? (output === undefined ? sampleScreenshots : []);
  const recordings =
    output?.recordings ?? (output === undefined ? sampleRecordings : []);
  const outputFiles =
    files.length > 0 ? files : output === undefined ? sampleOutputFiles : [];

  async function handleFilePreview(file: WorkflowPreviewFile) {
    setFilePreviewError(null);
    if (file.file) {
      onPreviewFile(file.file);
      return;
    }
    if (!file.url) return;

    try {
      const response = await fetch(file.url);
      if (!response.ok) throw new Error("Unable to load spreadsheet.");
      const blob = await response.blob();
      onPreviewFile(
        new File([blob], file.name, {
          type:
            blob.type ||
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
      );
    } catch {
      setFilePreviewError(`Could not open ${file.name} for preview.`);
    }
  }

  function handleFileDownload(file: WorkflowPreviewFile) {
    const downloadUrl =
      file.url ?? (file.file ? URL.createObjectURL(file.file) : undefined);
    if (!downloadUrl) return;

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = file.name;
    document.body.append(link);
    link.click();
    link.remove();

    if (!file.url) {
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    }
  }

  async function handleSignOut() {
    setSignOutError(null);
    setIsSigningOut(true);

    try {
      const { error } = await authClient.signOut();
      if (error) setSignOutError("Could not sign out. Please try again.");
    } catch {
      setSignOutError("Could not sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }

  useEffect(() => {
    if (selectedScreenshotIndex === null) screenshotTriggerRef.current?.focus();
  }, [selectedScreenshotIndex]);

  if (hidden) return null;

  const summaryResult = output?.result ?? demoSummary?.result;
  const summaryDetails = output?.summary ?? demoSummary?.summary;

  return (
    <>
      <aside
        aria-label="Workflow output"
        className="mx-auto mt-6 w-full max-w-[720px] min-[1440px]:absolute min-[1440px]:bottom-20 min-[1440px]:right-[-144px] min-[1440px]:top-0 min-[1440px]:mx-0 min-[1440px]:mt-0 min-[1440px]:max-w-none min-[1440px]:w-80"
      >
        <div className="flex flex-col gap-1.5 min-[1440px]:sticky min-[1440px]:top-8 min-[1440px]:max-h-[calc(100vh-4rem)] min-[1440px]:overflow-y-auto min-[1440px]:pr-1">
          <header className="mb-1 px-0.5 pb-1">
            <h3 className="text-[14px] font-semibold leading-5 text-[#e0e0e0]">
              Run output
            </h3>
            <p className="mt-0.5 text-[12px] font-medium leading-[18px] text-[#a3a5a5]">
              Questions, results, screenshots, recordings, and files from this
              run.
            </p>
          </header>

          <OutputAccordionCard
            title="Questions"
            icon={CircleQuestionMark}
            count={
              reviewStage === "approval"
                ? (files.length ? files.length : sampleOutputFiles.length)
                : output?.questions?.length ||
                  (reviewStage === "questions" ? sampleScoreQuestion.length : undefined)
            }
            countAttention
            countApproval={reviewStage === "approval"}
            openByDefault={reviewStage === "approval" || reviewStage === "questions"}
          >
            {output?.questions?.length ? (
              <ul
                aria-label="Questions for the teacher"
                className="flex flex-col gap-2"
              >
                {output.questions.map((question, index) => (
                  <li
                    key={`${index}-${question}`}
                    className="rounded-md bg-[#252626] px-2.5 py-2 text-[13px] leading-relaxed text-foreground"
                  >
                    {question}
                  </li>
                ))}
              </ul>
            ) : output === undefined && reviewStage === "approval" ? (
              <div className="flex flex-col gap-3">
                <AgentGate
                  title="Approve term sheets?"
                  description="Review both workbooks before approving the upload."
                  showScope={false}
                  reversible
                  folderColor="#79afff"
                  surfaceColor="#20334d"
                  color="#d7e7ff"
                  radius={14}
                  width={348}
                  onDecision={(decision) => {
                    if (decision === "allow") onApprove();
                  }}
                />
              </div>
            ) : output === undefined && reviewStage === "questions" ? (
              <SampleScoreQuestionnaire onContinue={onReviewContinue} />
            ) : (
              <OutputEmptyState title="No questions yet">
                Minion will ask you here if it finds a score conflict or an
                uncertain student match.
              </OutputEmptyState>
            )}
          </OutputAccordionCard>

          <OutputAccordionCard
            title="Summary"
            icon={ClipboardList}
            count={summaryDetails?.length}
            openByDefault={reviewStage === null}
          >
            {summaryResult || summaryDetails?.length ? (
              <WorkflowSummaryContent
                result={summaryResult}
                details={summaryDetails}
              />
            ) : (
              <OutputEmptyState
                title={
                  isRunning
                    ? "Putting your summary together"
                    : "No run summary yet"
                }
              >
                {isRunning
                  ? "Session, class, and submission details will collect here."
                  : "Start a workflow to see the session, class, and submission details."}
              </OutputEmptyState>
            )}
          </OutputAccordionCard>

          <OutputAccordionCard
            title="Screenshots"
            icon={Image}
            count={screenshots.length}
          >
            {screenshots.length ? (
              <div
                role="region"
                aria-label="Workflow screenshots"
                tabIndex={0}
                className="max-h-72 overflow-y-auto overscroll-contain pr-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <div className="flex flex-col gap-2.5">
                  {screenshots.map((screenshot, index) => (
                    <figure
                      key={screenshot.id ?? `${screenshot.label}-${index}`}
                      className="flex min-w-0 flex-col gap-1.5"
                    >
                      <figcaption className="truncate text-[12px] font-semibold leading-5 text-foreground [text-shadow:0_1px_1px_rgba(0,0,0,0.45)]">
                        {screenshot.label}
                      </figcaption>
                      {screenshot.url ? (
                        <button
                          type="button"
                          onClick={(event) => {
                            screenshotTriggerRef.current = event.currentTarget;
                            setSelectedScreenshotIndex(index);
                          }}
                          aria-label={`Open screenshot preview: ${screenshot.label}`}
                          title={`Preview ${screenshot.label}`}
                          className="group relative block w-full overflow-hidden rounded-md bg-[#252626] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          <img
                            src={screenshot.url}
                            alt={screenshot.label}
                            loading="lazy"
                            className="aspect-[16/10] w-full object-cover"
                          />
                          <span className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-md bg-black/70 text-white">
                            <Expand className="size-3.5" aria-hidden="true" />
                          </span>
                        </button>
                      ) : (
                        <div className="flex aspect-[16/10] items-center justify-center rounded-md bg-[#252626] text-xs text-muted-foreground">
                          Screenshot unavailable.
                        </div>
                      )}
                    </figure>
                  ))}
                </div>
              </div>
            ) : (
              <OutputEmptyState title="No portal captures yet">
                Screenshots from key portal steps will appear here.
              </OutputEmptyState>
            )}
          </OutputAccordionCard>

          <OutputAccordionCard
            title="Recordings"
            icon={Video}
            count={recordings.length}
          >
            {recordings.length ? (
              <div className="flex flex-col gap-2.5">
                {recordings.map((recording, index) => (
                  <article
                    key={recording.id ?? `${recording.label}-${index}`}
                    className="overflow-hidden rounded-md bg-[#252626]"
                  >
                    {recording.url ? (
                      <video
                        aria-label={`Recording of ${recording.label}`}
                        className="block aspect-video w-full bg-[#151616] object-contain"
                        controls
                        preload="metadata"
                        playsInline
                        src={recording.url}
                      />
                    ) : (
                      <div className="flex aspect-video items-center justify-center bg-[#151616] text-xs text-muted-foreground">
                        Recording unavailable.
                      </div>
                    )}
                    <div className="flex min-w-0 items-center gap-2.5 px-2.5 py-2">
                      <RecordingFileIcon className="size-8 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold leading-5 text-foreground">
                          {recording.label}
                        </p>
                        <p className="text-xs leading-4 text-muted-foreground">
                          {recording.duration
                            ? `Session recording · ${recording.duration}`
                            : "Browser session"}
                        </p>
                      </div>
                      {recording.url ? (
                        <a
                          href={recording.url}
                          download
                          aria-label={`Download ${recording.label}`}
                          title="Download recording"
                          className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-[#303232] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          <Download className="size-4" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <OutputEmptyState title="No recording yet">
                The browser session recording will appear here when available.
              </OutputEmptyState>
            )}
          </OutputAccordionCard>

          <OutputAccordionCard
            title="Files"
            icon={Files}
            count={outputFiles.length}
          >
            {outputFiles.length ? (
              <ul
                aria-label="Workflow output files"
                className="flex flex-col gap-2"
              >
                {outputFiles.map((file, index) => (
                  <li key={file.id ?? `${file.name}-${index}`}>
                    <div className="flex min-w-0 items-center rounded-lg border border-transparent bg-muted px-2 py-2">
                      <button
                        type="button"
                        disabled={!file.file && !file.url}
                        onClick={() => void handleFilePreview(file)}
                        aria-label={`Preview ${file.name}`}
                        title={
                          file.file || file.url
                            ? `Preview ${file.name}`
                            : undefined
                        }
                        className="flex min-w-0 flex-1 items-center gap-3 rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default"
                      >
                        <XlsxFileIcon size={32} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.6px] font-semibold leading-[21.76px] text-[#e0e0e0]">
                            {file.name}
                          </span>
                          {file.size !== undefined ? (
                            <span className="mt-0.5 block text-xs text-[#929595]">
                              {formatFileSize(file.size)}
                            </span>
                          ) : null}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={!file.file && !file.url}
                        onClick={() => handleFileDownload(file)}
                        aria-label={`Download ${file.name}`}
                        title={`Download ${file.name}`}
                        className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-[#303232] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default"
                      >
                        <Download className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <OutputEmptyState title="No completed sheets yet">
                Prepared term sheets will appear here after the workflow runs.
              </OutputEmptyState>
            )}
            {filePreviewError ? (
              <p className="mt-2 text-xs text-red-300" role="alert">
                {filePreviewError}
              </p>
            ) : null}
          </OutputAccordionCard>

          {!isSessionPending && session?.user ? (
            <div className="pt-1">
              <Button
                aria-busy={isSigningOut}
                className="w-full justify-start gap-2 px-2.5 text-muted-foreground hover:text-foreground"
                isLoading={isSigningOut}
                onClick={() => void handleSignOut()}
                variant="ghost"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </Button>
              {signOutError ? (
                <p className="mt-1 px-2 text-xs text-red-300" role="alert">
                  {signOutError}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </aside>
      {selectedScreenshotIndex !== null ? (
        <ScreenshotPreviewDialog
          screenshots={screenshots}
          initialIndex={selectedScreenshotIndex}
          onClose={() => setSelectedScreenshotIndex(null)}
        />
      ) : null}
    </>
  );
}
