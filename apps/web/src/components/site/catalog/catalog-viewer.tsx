"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  LoaderCircle,
  Maximize,
  Minimize,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { PublicCatalog } from "@/lib/public-api";
import { cn } from "@/lib/utils";
import {
  type CatalogPageSize,
  CatalogZoomView,
  type ZoomFocus,
} from "./catalog-zoom-view";
import { useFullscreen } from "./use-fullscreen";
import { usePdfFlipbook } from "./use-pdf-flipbook";

const ZOOM_LEVELS = [1, 1.5, 2, 3];
const DOUBLE_CLICK_ZOOM_STEP = 2;

function clampToUnit(value: number) {
  return Math.min(Math.max(value, 0), 1);
}

const TOOL_CLASS =
  "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-control px-3 text-sm font-semibold text-white/85 transition-[background-color,color,opacity] duration-150 hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-35";

const ARROW_CLASS =
  "absolute top-1/2 z-10 hidden size-13 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-[0_10px_30px_-12px_rgb(0_0_0/0.5)] transition-[background-color,color,opacity] duration-150 hover:bg-brand-100 hover:text-brand-700 active:scale-96 disabled:pointer-events-none disabled:opacity-0 md:flex";

function spreadLabel(
  pageIndex: number,
  pageCount: number,
  isPortrait: boolean,
) {
  const firstPage = pageIndex + 1;

  if (isPortrait || pageIndex === 0 || firstPage >= pageCount) {
    return String(firstPage);
  }

  return `${firstPage}–${firstPage + 1}`;
}

interface CatalogViewerContentProps {
  catalog: PublicCatalog;
}

function CatalogViewerContent({ catalog }: CatalogViewerContentProps) {
  const t = useTranslations("catalog");
  const {
    containerRef,
    status,
    progress,
    pageCount,
    pageIndex,
    isPortrait,
    bookShift,
    bookWidth,
    nextPageIndex,
    previousPageIndex,
    visiblePageIndexes,
    flipNext,
    flipPrev,
    goToPage,
    renderPage,
    pageImage,
    pageSize,
    pagesRect,
  } = usePdfFlipbook(catalog.fileUrl);
  const { isFullscreen, isSupported, toggleFullscreen } = useFullscreen();
  const [zoomStep, setZoomStep] = useState(0);
  const [zoomPageSize, setZoomPageSize] = useState<CatalogPageSize | null>(
    null,
  );
  const [zoomFocus, setZoomFocus] = useState<ZoomFocus | null>(null);

  const isReady = status === "ready";
  const zoom = ZOOM_LEVELS[zoomStep];
  const isZoomed = zoom > 1 && zoomPageSize !== null;
  const pagesInView = visiblePageIndexes.length;
  const isAtStart = pageIndex === 0;
  const isAtEnd = pageIndex + pagesInView >= pageCount;

  const changeZoom = (direction: 1 | -1) => {
    const nextStep = Math.min(
      Math.max(zoomStep + direction, 0),
      ZOOM_LEVELS.length - 1,
    );

    if (zoomStep === 0) {
      setZoomPageSize(pageSize());
    }

    setZoomFocus(null);
    setZoomStep(nextStep);
  };

  const zoomInAt = (event: React.MouseEvent) => {
    const rect = pagesRect(visiblePageIndexes);
    const size = pageSize();

    if (!isReady || isZoomed || !rect || !size) {
      return;
    }

    setZoomFocus({
      x: clampToUnit((event.clientX - rect.left) / rect.width),
      y: clampToUnit((event.clientY - rect.top) / rect.height),
    });
    setZoomPageSize(size);
    setZoomStep(DOUBLE_CLICK_ZOOM_STEP);
  };

  const zoomOut = () => {
    setZoomFocus(null);
    setZoomStep(0);
  };

  const showNext = () => (isZoomed ? goToPage(nextPageIndex) : flipNext());

  const showPrevious = () =>
    isZoomed ? goToPage(previousPageIndex) : flipPrev();

  return (
    <div
      className="flex h-full flex-col"
      onKeyDown={(event) => {
        if (event.target instanceof HTMLInputElement || !isReady) {
          return;
        }

        if (event.key === "ArrowRight") {
          showNext();
        }

        if (event.key === "ArrowLeft") {
          showPrevious();
        }

        if (event.key === "+" || event.key === "=") {
          changeZoom(1);
        }

        if (event.key === "-") {
          changeZoom(-1);
        }
      }}
    >
      <div className="flex h-12 shrink-0 items-center gap-1 pr-2 pl-4 md:pr-4 md:pl-6">
        <Dialog.Title className="min-w-0 flex-1 truncate font-display text-base font-semibold text-white md:text-lg">
          {catalog.title}
        </Dialog.Title>
        <button
          type="button"
          onClick={() => changeZoom(-1)}
          disabled={!isReady || zoomStep === 0}
          aria-label={t("zoomOut")}
          className={cn(TOOL_CLASS, "w-10 px-0")}
        >
          <ZoomOut aria-hidden className="size-5" />
        </button>
        <span className="w-11 text-center text-sm font-semibold text-white/70 tabular-nums max-sm:hidden">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => changeZoom(1)}
          disabled={!isReady || zoomStep === ZOOM_LEVELS.length - 1}
          aria-label={t("zoomIn")}
          className={cn(TOOL_CLASS, "w-10 px-0")}
        >
          <ZoomIn aria-hidden className="size-5" />
        </button>
        {isSupported && (
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? t("exitFullscreen") : t("fullscreen")}
            className={cn(TOOL_CLASS, "w-10 px-0")}
          >
            {isFullscreen ? (
              <Minimize aria-hidden className="size-5" />
            ) : (
              <Maximize aria-hidden className="size-5" />
            )}
          </button>
        )}
        <a
          href={catalog.fileUrl}
          download={`${catalog.title}.pdf`}
          className={cn(TOOL_CLASS, "ml-2")}
        >
          <Download aria-hidden className="size-4.5" />
          <span className="max-sm:sr-only">{t("download")}</span>
        </a>
        <Dialog.Close
          aria-label={t("close")}
          className={cn(TOOL_CLASS, "w-10 px-0")}
        >
          <X aria-hidden className="size-5" />
        </Dialog.Close>
      </div>

      <div className="relative min-h-0 flex-1">
        <div
          ref={containerRef}
          onDoubleClick={zoomInAt}
          style={{ translate: `${bookShift}px 0` }}
          className={cn(
            "absolute inset-x-3 inset-y-0 touch-none transition-[opacity,translate] duration-500 ease-(--ease-out) select-none motion-reduce:transition-opacity md:inset-x-24",
            !isReady && "opacity-0",
            isZoomed && "invisible",
          )}
        />

        {isZoomed && (
          <CatalogZoomView
            key={`${visiblePageIndexes.join("-")}@${zoom}`}
            pageIndexes={visiblePageIndexes}
            pageSize={zoomPageSize}
            zoom={zoom}
            focus={zoomFocus}
            onDoubleClick={zoomOut}
            pageImage={pageImage}
            renderPage={renderPage}
          />
        )}

        {status === "loading" && (
          <div
            role="status"
            className="absolute inset-0 grid place-content-center justify-items-center gap-3 text-sm text-white/80"
          >
            <LoaderCircle aria-hidden className="size-7 animate-spin" />
            <span className="tabular-nums">
              {t("loading")}
              {progress !== null && ` ${progress}%`}
            </span>
          </div>
        )}

        {status === "error" && (
          <div
            role="alert"
            className="absolute inset-0 grid place-content-center justify-items-center gap-4 px-6 text-center"
          >
            <span className="text-base text-white/85">{t("error")}</span>
            <a
              href={catalog.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center rounded-control bg-white px-5 text-sm font-semibold text-brand transition-colors duration-150 hover:bg-brand-100"
            >
              {t("openPdf")}
            </a>
          </div>
        )}

        <button
          type="button"
          onClick={showPrevious}
          disabled={!isReady || isAtStart}
          aria-label={t("previous")}
          className={cn(ARROW_CLASS, "left-5")}
        >
          <ChevronLeft aria-hidden className="size-6" />
        </button>
        <button
          type="button"
          onClick={showNext}
          disabled={!isReady || isAtEnd}
          aria-label={t("next")}
          className={cn(ARROW_CLASS, "right-5")}
        >
          <ChevronRight aria-hidden className="size-6" />
        </button>
      </div>

      <div className="flex h-11 shrink-0 items-center justify-center px-3">
        {isReady && (
          <div
            style={{ width: bookWidth }}
            className="relative flex max-w-full items-center gap-3"
          >
            <span className="shrink-0 text-sm font-semibold whitespace-nowrap text-white tabular-nums md:absolute md:right-full md:mr-4">
              {spreadLabel(pageIndex, pageCount, isPortrait)} / {pageCount}
            </span>
            <input
              type="range"
              min={0}
              max={pageCount - 1}
              value={pageIndex}
              onChange={(event) => goToPage(Number(event.target.value))}
              aria-label={t("choosePage")}
              className="h-1.5 min-w-0 flex-1 cursor-pointer accent-white"
            />
          </div>
        )}
      </div>
    </div>
  );
}

interface CatalogViewerProps {
  catalog: PublicCatalog | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CatalogViewer({
  catalog,
  open,
  onOpenChange,
}: CatalogViewerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-brand-night/85 backdrop-blur-sm transition-opacity duration-200 ease-(--ease-out) data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-0 z-50 outline-none transition-[opacity,scale] duration-200 ease-(--ease-out) data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0 motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100">
          {catalog && (
            <CatalogViewerContent key={catalog.id} catalog={catalog} />
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function useCatalogViewer() {
  const [catalog, setCatalog] = useState<PublicCatalog | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const openCatalog = (nextCatalog: PublicCatalog) => {
    setCatalog(nextCatalog);
    setIsOpen(true);
  };

  return { catalog, isOpen, setIsOpen, openCatalog };
}
