import { FileSearch, Files, FolderSearch } from "lucide-react";
import { AwaitingApprovalBadge } from "../badges";
import { XlsxFileIcon } from "@/components/xlsx-file-icon";
import type { WorkflowPreviewFile } from "../types";
import { formatFileSize } from "../utils";

export function PreviewNode({
  beamId,
  outputBeamId,
  files,
  onPreviewFile,
  awaitingApproval = false,
}: {
  beamId: string;
  outputBeamId: string;
  files: WorkflowPreviewFile[];
  onPreviewFile: (file: File) => void;
  awaitingApproval?: boolean;
}) {
  return (
    <div className="relative z-10 w-full max-w-75 rounded-lg border border-border bg-card px-3 pb-3 pt-4">
      <span
        id={beamId}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -top-px size-0.5 -translate-x-1/2"
      />
      <span
        id={outputBeamId}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px left-1/2 size-0.5 -translate-x-1/2"
      />
      <span className="absolute -top-3 left-3 inline-flex h-5 items-center gap-1 rounded-md bg-[#203226] px-2 text-xs font-medium text-[#9bd5a7]">
        <FolderSearch
          className="size-3 fill-current stroke-[#203226]"
          aria-hidden="true"
        />
        Preview
      </span>

      <div className="mb-3 flex items-center gap-2">
        <Files className="size-4.25 text-muted-foreground" aria-hidden="true" />
        <h3 className="flex-1 text-sm font-medium leading-5">Term sheets</h3>
        {awaitingApproval && <AwaitingApprovalBadge />}
      </div>

      {files.length === 0 ? (
        <div className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-md border border-dashed border-[#414343] bg-[#202121] px-3 py-3 text-center">
          <FileSearch className="size-4 text-[#9bd5a7]" aria-hidden="true" />
          <p className="max-w-55 text-xs leading-normal text-muted-foreground">
            Prepared term sheets will appear here.
          </p>
        </div>
      ) : (
        <ul
          aria-label="Prepared term sheets"
          className="flex max-h-44 flex-col gap-1.5 overflow-y-auto"
        >
          {files.map((file, index) => (
            <li key={file.id ?? `${file.name}-${index}`} className="min-w-0">
              <button
                type="button"
                onClick={async () => {
                  if (file.file) return onPreviewFile(file.file);
                  if (!file.url) return;
                  try {
                    const response = await fetch(file.url);
                    if (!response.ok) return;
                    onPreviewFile(new File([await response.blob()], file.name));
                  } catch { /* File is unavailable. */ }
                }}
                aria-label={`Preview ${file.name}`}
                title={file.file ? `Preview ${file.name}` : undefined}
                className="flex w-full min-w-0 items-center gap-3 rounded-lg border border-transparent bg-muted px-2 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default"
              >
                <XlsxFileIcon />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.6px] font-semibold leading-[21.76px] text-[#e0e0e0]">
                    {file.name}
                  </span>
                  {file.size !== undefined ? (
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      {formatFileSize(file.size)}
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
