"use client";

import { Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { XlsxFileIcon } from "@/components/xlsx-file-icon";
import { MAX_FILE_SIZE } from "./constants";
import { formatFileSize } from "./utils";

export function SpreadsheetFileInput({
  file,
  label,
  onFileChange,
  onPreviewFile,
}: {
  file: File | null;
  label: string;
  onFileChange: (file: File | null) => void;
  onPreviewFile: (file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  function addFile(candidate?: File) {
    setError("");

    if (!candidate) return;

    if (!candidate.name.toLowerCase().endsWith(".xlsx")) {
      setError("Choose an .xlsx file.");
      return;
    }

    if (candidate.size > MAX_FILE_SIZE) {
      setError("This file is larger than 10 MB.");
      return;
    }

    onFileChange(candidate);
  }

  function openFilePicker() {
    if (!file) inputRef.current?.click();
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        className={
          file
            ? "relative flex items-center rounded-lg border border-transparent bg-muted px-2 py-2"
            : "relative flex min-h-22 flex-col items-center justify-center rounded-lg border border-dashed border-[#414343] px-3 py-3 text-center transition-colors data-[dragging=true]:border-[#777] data-[dragging=true]:bg-white/4"
        }
        data-dragging={isDragging || undefined}
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setIsDragging(false);
          }
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (!file) addFile(event.dataTransfer.files[0]);
        }}
      >
        <input
          ref={inputRef}
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          aria-label={`Choose ${label} XLSX file`}
          className="sr-only"
          disabled={Boolean(file)}
          onChange={(event) => {
            addFile(event.currentTarget.files?.[0]);
            event.currentTarget.value = "";
          }}
          type="file"
        />

        {file ? (
          <div className="flex w-full items-center gap-3 text-left">
            <button
              type="button"
              onClick={() => onPreviewFile(file)}
              aria-label={`Preview ${label} spreadsheet ${file.name}`}
              title={`Preview ${file.name}`}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <XlsxFileIcon />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.6px] font-semibold leading-[21.76px] text-[#e0e0e0]">
                  {file.name}
                </span>
                <span className="mt-0.5 block text-xs text-[#929595]">
                  {formatFileSize(file.size)}
                </span>
              </span>
            </button>
            <button
              type="button"
              aria-label={`Remove ${label} spreadsheet`}
              className="flex size-7 shrink-0 items-center justify-center rounded-md text-[#929595] transition-colors hover:bg-white/6 hover:text-[#e0e0e0] focus-visible:outline-2 focus-visible:outline-ring"
              onClick={() => {
                onFileChange(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={openFilePicker}
            className="flex w-full flex-col items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-white/20"
          >
            <span className="mb-1.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#383a3a] bg-[#252626] text-[#aeb1b1]">
              <Upload className="size-4" aria-hidden="true" />
            </span>
            <span className="text-[13px] font-medium text-[#d9dada]">
              Upload {label} spreadsheet
            </span>
            <span className="mt-1 text-xs text-[#939696]">
              Drop .xlsx here or browse · max. 10 MB
            </span>
          </button>
        )}
      </div>

      {error ? (
        <p className="text-xs text-red-300" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
