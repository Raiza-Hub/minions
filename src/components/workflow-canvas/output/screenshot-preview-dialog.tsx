"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { WorkflowScreenshot } from "../types";

export function ScreenshotPreviewDialog({
  screenshots,
  initialIndex,
  onClose,
}: {
  screenshots: readonly WorkflowScreenshot[];
  initialIndex: number;
  onClose: () => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    closeButtonRef.current?.focus();

    const previousBodyOverflow = document.body.style.overflow;
    const previousRootOverflow = document.documentElement.style.overflow;
    const previousBodyOverscroll = document.body.style.overscrollBehavior;
    const previousRootOverscroll =
      document.documentElement.style.overscrollBehavior;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    document.documentElement.style.overscrollBehavior = "none";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousRootOverflow;
      document.body.style.overscrollBehavior = previousBodyOverscroll;
      document.documentElement.style.overscrollBehavior =
        previousRootOverscroll;
    };
  }, [onClose]);

  useEffect(() => {
    if (!carouselApi) return;

    const updateCurrentIndex = () =>
      setCurrentIndex(carouselApi.selectedScrollSnap());
    updateCurrentIndex();
    carouselApi.on("select", updateCurrentIndex);
    carouselApi.on("reInit", updateCurrentIndex);

    return () => {
      carouselApi.off("select", updateCurrentIndex);
      carouselApi.off("reInit", updateCurrentIndex);
    };
  }, [carouselApi]);

  const currentScreenshot =
    screenshots[currentIndex] ?? screenshots[initialIndex] ?? screenshots[0];

  if (!currentScreenshot) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-[#151616]/95 text-[#e0e0e0] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Screenshot preview"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-white/[0.08] bg-[#1b1c1c] px-3 sm:px-5">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[13.6px] font-semibold leading-[21.76px] [text-shadow:0_1px_1px_rgba(0,0,0,0.45)]">
            {currentScreenshot.label}
          </h2>
          <p className="text-[11px] leading-4 text-[#9a9d9d]">
            {currentIndex + 1} of {screenshots.length}
          </p>
        </div>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close screenshot preview"
          title="Close preview"
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-[#a5a8a8] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </header>

      <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 p-3 sm:p-6">
        <Carousel
          aria-label="Workflow screenshots"
          className="relative w-full max-w-6xl px-14"
          opts={{ startIndex: initialIndex }}
          setApi={setCarouselApi}
        >
          <CarouselContent className="ms-0 items-center">
            {screenshots.map((item) => (
              <CarouselItem
                key={item.id ?? item.label}
                className="flex items-center justify-center px-0"
              >
                {item.url ? (
                  <img
                    src={item.url}
                    alt={item.label}
                    className="max-h-[calc(100dvh-8rem)] max-w-full rounded-lg border border-white/10 object-contain shadow-2xl"
                  />
                ) : (
                  <div className="flex h-56 w-full max-w-3xl items-center justify-center rounded-lg bg-[#202121] text-sm text-[#aaa]">
                    Screenshot unavailable.
                  </div>
                )}
              </CarouselItem>
            ))}
          </CarouselContent>
          {screenshots.length > 1 ? (
            <>
              <CarouselPrevious
                aria-label="Previous screenshot"
                title="Previous screenshot"
                variant="secondary"
                size="icon-md"
                className="start-0 z-10 border-transparent bg-[#343838] text-white shadow-lg hover:bg-[#454a4a] hover:text-white focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#151616]"
              />
              <CarouselNext
                aria-label="Next screenshot"
                title="Next screenshot"
                variant="secondary"
                size="icon-md"
                className="end-0 z-10 border-transparent bg-[#343838] text-white shadow-lg hover:bg-[#454a4a] hover:text-white focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#151616]"
              />
            </>
          ) : null}
        </Carousel>
      </main>
    </div>
  );
}
