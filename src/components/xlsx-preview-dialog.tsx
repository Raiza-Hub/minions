"use client";

import "@/lib/xlsx-wasm";
import {
  useXlsxViewerController,
  XlsxViewer,
  type XlsxViewerProps,
} from "@extend-ai/react-xlsx";
import { Download, LoaderCircle, X } from "lucide-react";
import { XlsxFileIcon } from "@/components/xlsx-file-icon";
import { useCallback, useEffect, useRef, useState } from "react";

function WorkbookViewer({ bytes, fileName }: { bytes: ArrayBuffer; fileName: string }) {
  const removeStrikeThrough = useCallback<
    NonNullable<XlsxViewerProps["getCellStyle"]>
  >(({ resolvedStyle }) => {
    const decoration = resolvedStyle.textDecoration;
    if (typeof decoration !== "string" || !decoration.includes("line-through")) {
      return undefined;
    }

    const remainingDecoration = decoration
      .split(/\s+/)
      .filter((value) => value !== "line-through")
      .join(" ");

    return { textDecoration: remainingDecoration || "none" };
  }, []);

  const controller = useXlsxViewerController({
    file: bytes,
    fileName,
    readOnly: true,
    useWorker: false,
  });

  return (
    <div className="relative h-full min-h-0 w-full overflow-hidden bg-[#151616]">
      <XlsxViewer
        controller={controller}
        className="h-full w-full"
        height="100%"
        showDefaultToolbar={false}
        getCellStyle={removeStrikeThrough}
      />
      {controller.isLoading ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#151616] text-[#aaa]" role="status">
          <LoaderCircle className="size-5 animate-spin text-emerald-400 motion-reduce:animate-none" aria-hidden="true" />
          <span className="text-xs">Opening spreadsheet…</span>
        </div>
      ) : controller.error ? (
        <div className="absolute inset-0 flex items-center justify-center bg-[#151616] p-5" role="alert">
          <div className="max-w-sm rounded-lg border border-white/10 bg-[#202121] px-5 py-4 text-center">
            <p className="text-[16.8px] font-semibold leading-[26.88px] text-[#e0e0e0]">
              Unable to open spreadsheet
            </p>
            <p className="mt-1.5 text-[13.6px] leading-[21.76px] text-[#aaa]">
              {controller.error.message}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function XlsxPreviewDialog({
  file,
  onClose,
}: {
  file: File;
  onClose: () => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [loaded, setLoaded] = useState<{
    file: File;
    bytes?: ArrayBuffer;
    error?: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    void file.arrayBuffer().then(
      (nextBytes) => {
        if (!cancelled) setLoaded({ file, bytes: nextBytes });
      },
      () => {
        if (!cancelled) {
          setLoaded({ file, error: "Minion could not read this XLSX file." });
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [file]);

  const current = loaded?.file === file ? loaded : null;

  useEffect(() => {
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function downloadFile() {
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = file.name;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div
      className="fixed inset-0 z-70 flex flex-col bg-[#151616] text-[#e0e0e0]"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${file.name}`}
    >
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-white/8 bg-[#1b1c1c] px-3 sm:px-5">
        <XlsxFileIcon size={28} />
        <h2
          className="min-w-0 flex-1 truncate text-[13.6px] font-semibold leading-[21.76px] text-[#e0e0e0]"
          title={file.name}
        >
          {file.name}
        </h2>
        <span className="hidden text-[13.6px] font-normal leading-[21.76px] text-[#aaa] sm:inline">
          Read-only preview
        </span>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={downloadFile}
            aria-label={`Download ${file.name}`}
            title="Download spreadsheet"
            className="flex size-8 items-center justify-center rounded-md text-[#a5a8a8] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            <Download className="size-4" aria-hidden="true" />
          </button>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close spreadsheet preview"
            title="Close preview"
            className="flex size-8 items-center justify-center rounded-md text-[#a5a8a8] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="min-h-0 flex-1">
        {current?.error ? (
          <div className="flex h-full items-center justify-center p-5" role="alert">
            <div className="rounded-lg border border-white/10 bg-[#202121] px-5 py-4 text-center">
              <p className="text-[16.8px] font-semibold leading-[26.88px]">
                Unable to open spreadsheet
              </p>
              <p className="mt-1 text-[13.6px] leading-[21.76px] text-[#aaa]">
                {current.error}
              </p>
            </div>
          </div>
        ) : current?.bytes ? (
          <WorkbookViewer bytes={current.bytes} fileName={file.name} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-[#aaa]" role="status">
            <LoaderCircle className="size-5 animate-spin text-emerald-400 motion-reduce:animate-none" aria-hidden="true" />
            <span className="text-[13.6px] leading-[21.76px]">Reading spreadsheet…</span>
          </div>
        )}
      </main>
    </div>
  );
}
