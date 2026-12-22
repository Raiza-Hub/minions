export type WorkflowRunOutput = {
  questions?: string[];
  activeQuestionCounts?: Partial<Record<"ai" | "browser", number>>;
  result?: {
    status: "success" | "failed" | "cancelled";
    message: string;
  };
  summary?: { label: string; value: string }[];
  screenshots?: { id?: string; label: string; url?: string }[];
  recordings?: {
    id?: string;
    label: string;
    url?: string;
    duration?: string;
  }[];
};

export type WorkflowPreviewFile = {
  id?: string;
  name: string;
  size?: number;
  file?: File;
  url?: string;
};

export type WorkflowCardKey = "caFile" | "examFile" | "login" | "portalUrl";
export type WorkflowCardValidation = Record<WorkflowCardKey, number>;

export type WorkflowScreenshot = NonNullable<
  WorkflowRunOutput["screenshots"]
>[number];
