import type { WorkflowPreviewFile, WorkflowRunOutput } from "./types";

export const sampleScoreQuestion = [
  {
    choices: [{ value: "25" }, { value: "30" }],
    name: "score-choice",
  },
  {
    name: "missing-score",
  },
  {
    choices: [{ value: "1041" }, { value: "1141" }],
    name: "student-match",
  },
] as const;

export const sampleCancelledRun = {
  result: {
    status: "cancelled",
    message:
      "You stopped the workflow during portal checks. No final submission was sent.",
  },
  summary: [
    { label: "Session", value: "2026/2027" },
    { label: "Term", value: "First term" },
    { label: "Programme", value: "Nursery" },
    { label: "Class", value: "Nursery 2 A" },
    { label: "Progress", value: "5 of 8 sheets prepared" },
    { label: "Stopped at", value: "Portal checks" },
    { label: "Submission", value: "Not sent" },
    { label: "Duration", value: "2m 41s" },
  ],
} satisfies Pick<WorkflowRunOutput, "result" | "summary">;

export const MAX_FILE_SIZE = 10 * 1024 * 1024;

export const sampleScreenshots = [
  {
    id: "portal-overview",
    label: "Portal overview",
    url: "/workflow-captures/portal-overview.svg",
  },
  {
    id: "term-sheet-review",
    label: "Term-sheet review",
    url: "/workflow-captures/term-sheet-review.svg",
  },
  {
    id: "submission-confirmed",
    label: "Submission confirmation",
    url: "/workflow-captures/submission-confirmed.svg",
  },
] as const;

export const sampleRecordings: NonNullable<WorkflowRunOutput["recordings"]> = [
  {
    id: "sample-browser-session",
    label: "Browser session recording",
    url: "/Snapchat%20for%20Web%202026-12-20%20at%209_49_14%20AM.mp4",
  },
];

export const sampleOutputFiles: WorkflowPreviewFile[] = [
  {
    id: "sample-ca-sheet",
    name: "nur 2 ca.xlsx",
    size: 10454,
    url: "/nur%202%20ca.xlsx",
  },
  {
    id: "sample-exam-sheet",
    name: "nur 2 exam.xlsx",
    size: 10466,
    url: "/nur%202%20exam.xlsx",
  },
];
