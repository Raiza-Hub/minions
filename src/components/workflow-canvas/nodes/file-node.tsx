import { FileInput, FileSpreadsheet } from "lucide-react";
import { InputValidationBadge } from "../badges";
import { SpreadsheetFileInput } from "../spreadsheet-file-input";

export function FileNode({
  file,
  label,
  onFileChange,
  onPreviewFile,
  validationStatus,
  inputBeamId,
  outputBeamId,
}: {
  file: File | null;
  label: "CA" | "Exam";
  onFileChange: (file: File | null) => void;
  onPreviewFile: (file: File) => void;
  validationStatus: number;
  inputBeamId: string;
  outputBeamId: string;
}) {
  return (
    <div className="relative z-10 min-w-0 rounded-lg border border-border bg-card px-3 pb-2 pt-3.5">
      <span
        id={inputBeamId}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -top-px size-0.5 -translate-x-1/2"
      />
      <span
        id={outputBeamId}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px left-1/2 size-0.5 -translate-x-1/2"
      />
      <span className="absolute -top-3 left-3 inline-flex h-5 items-center gap-1 rounded-md bg-[#3a2516] px-2 text-xs font-medium text-[#f3a45c]">
        <FileSpreadsheet className="size-3 fill-current" aria-hidden="true" />
        File
      </span>

      <div className="mb-2 flex items-center gap-2">
        <FileInput
          className="size-4.25 text-muted-foreground"
          aria-hidden="true"
        />
        <h3 className="min-w-0 text-sm font-medium leading-5">
          {label} spreadsheet
        </h3>
        <InputValidationBadge count={validationStatus} />
      </div>

      <SpreadsheetFileInput
        file={file}
        label={label}
        onFileChange={onFileChange}
        onPreviewFile={onPreviewFile}
      />
    </div>
  );
}
