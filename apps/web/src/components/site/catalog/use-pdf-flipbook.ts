"use client";

import type { PageFlip } from "page-flip";
import type { PDFDocumentProxy } from "pdfjs-dist/legacy/build/pdf.mjs";
import { useCallback, useEffect, useRef, useState } from "react";

const PAGE_OFFSETS_TO_PREPARE = [0, 1, 2, 3, 4, 5, -1, -2];
const MAX_RENDER_WIDTH = 2400;
const MIN_PIXEL_RATIO = 2;
const MAX_PIXEL_RATIO = 3;
const IMAGE_TYPE = "image/webp";
const IMAGE_QUALITY = 0.92;
const SWIPE_DISTANCE = 40;

export type FlipbookStatus = "loading" | "ready" | "error";

let pdfWorker: Worker | null = null;

async function loadPdfJs() {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

  if (!pdfWorker) {
    pdfWorker = new Worker(
      new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url),
      { type: "module" },
    );
    pdfjs.GlobalWorkerOptions.workerPort = pdfWorker;
  }

  return pdfjs;
}

function canvasToBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Empty page"))),
      IMAGE_TYPE,
      IMAGE_QUALITY,
    );
  });
}

export function renderPixelRatio() {
  return Math.min(
    Math.max(window.devicePixelRatio, MIN_PIXEL_RATIO),
    MAX_PIXEL_RATIO,
  );
}

async function renderPageImage(
  pdf: PDFDocumentProxy,
  pageNumber: number,
  width: number,
) {
  const page = await pdf.getPage(pageNumber);
  const scale = width / page.getViewport({ scale: 1 }).width;
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);

  await page.render({ canvas, viewport }).promise;
  const blob = await canvasToBlob(canvas);
  page.cleanup();
  canvas.width = 0;
  canvas.height = 0;

  return URL.createObjectURL(blob);
}

function createPageElement() {
  const page = document.createElement("div");
  page.className = "overflow-hidden bg-white";

  const spinner = document.createElement("span");
  spinner.className =
    "absolute inset-0 m-auto size-7 animate-spin rounded-full border-2 border-brand-200 border-t-brand";
  page.append(spinner);

  return page;
}

function showPageImage(pageElement: HTMLElement, src: string) {
  const image = document.createElement("img");
  image.alt = "";
  image.draggable = false;
  image.className =
    "size-full object-contain opacity-0 transition-opacity duration-300";
  image.onload = () => {
    image.classList.remove("opacity-0");
    pageElement.firstElementChild?.remove();
  };
  image.src = src;
  pageElement.append(image);
}

function renderWidthFor(container: HTMLElement, pageRatio: number) {
  const fittedWidth = Math.min(
    container.clientWidth,
    container.clientHeight * pageRatio,
  );
  return Math.min(
    MAX_RENDER_WIDTH,
    Math.ceil(fittedWidth * renderPixelRatio()),
  );
}

function bookShiftFor(book: PageFlip, pageIndex: number, pageCount: number) {
  if (book.getOrientation() === "portrait") {
    return 0;
  }

  const halfPage = book.getBoundsRect().pageWidth / 2;
  const isLastPageAlone = pageCount % 2 === 0 && pageIndex === pageCount - 1;

  if (pageIndex === 0) {
    return -halfPage;
  }

  return isLastPageAlone ? halfPage : 0;
}

function visibleBookWidth(book: PageFlip) {
  const { pageWidth } = book.getBoundsRect();
  return book.getOrientation() === "portrait" ? pageWidth : pageWidth * 2;
}

function turnPage(book: PageFlip, direction: "next" | "previous") {
  const settings = book.getSettings();
  settings.disableFlipByClick = false;

  if (direction === "next") {
    book.flipNext();
  } else {
    book.flipPrev();
  }

  settings.disableFlipByClick = true;
}

function listenForSwipes(element: HTMLElement, book: PageFlip) {
  let start: { x: number; y: number } | null = null;

  const handleTouchStart = (event: TouchEvent) => {
    event.stopPropagation();
    const touch = event.touches[0];
    start =
      event.touches.length === 1
        ? { x: touch.clientX, y: touch.clientY }
        : null;
  };

  const handleTouchEnd = (event: TouchEvent) => {
    const touch = event.changedTouches[0];

    if (!start || !touch) {
      return;
    }

    const distanceX = touch.clientX - start.x;
    const distanceY = touch.clientY - start.y;
    start = null;

    if (
      Math.abs(distanceX) < SWIPE_DISTANCE ||
      Math.abs(distanceX) < Math.abs(distanceY)
    ) {
      return;
    }

    turnPage(book, distanceX > 0 ? "previous" : "next");
  };

  element.addEventListener("touchstart", handleTouchStart, { capture: true });
  element.addEventListener("touchend", handleTouchEnd);

  return () => {
    element.removeEventListener("touchstart", handleTouchStart, {
      capture: true,
    });
    element.removeEventListener("touchend", handleTouchEnd);
  };
}

function visiblePageIndexesFor(
  pageIndex: number,
  pageCount: number,
  isPortrait: boolean,
) {
  const isAlone = isPortrait || pageIndex === 0 || pageIndex === pageCount - 1;
  return isAlone ? [pageIndex] : [pageIndex, pageIndex + 1];
}

export function usePdfFlipbook(fileUrl: string) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<PageFlip | null>(null);
  const pdfRef = useRef<PDFDocumentProxy | null>(null);
  const pageImagesRef = useRef(new Map<number, string>());
  const pageElementsRef = useRef<HTMLElement[]>([]);
  const preparePagesRef = useRef<(pageIndex: number) => void>(() => {});
  const shiftBookRef = useRef<(pageIndex: number) => void>(() => {});
  const [status, setStatus] = useState<FlipbookStatus>("loading");
  const [progress, setProgress] = useState<number | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const [isPortrait, setIsPortrait] = useState(false);
  const [bookShift, setBookShift] = useState(0);
  const [bookWidth, setBookWidth] = useState(0);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    let isCancelled = false;
    let book: PageFlip | null = null;
    let cancelLoading: (() => void) | null = null;
    let stopResizeListener: (() => void) | null = null;
    let stopSwipeListener: (() => void) | null = null;
    const pageImages = pageImagesRef.current;

    const open = async () => {
      const [pdfjs, { PageFlip }] = await Promise.all([
        loadPdfJs(),
        import("page-flip"),
      ]);

      if (isCancelled) {
        return;
      }

      const loadingTask = pdfjs.getDocument({ url: fileUrl });
      cancelLoading = () => void loadingTask.destroy();
      loadingTask.onProgress = ({
        loaded,
        total,
      }: {
        loaded: number;
        total: number;
      }) => {
        if (total > 0) {
          setProgress(Math.min(100, Math.round((loaded / total) * 100)));
        }
      };

      const pdf = await loadingTask.promise;
      pdfRef.current = pdf;
      const firstPage = await pdf.getPage(1);
      const pageSize = firstPage.getViewport({ scale: 1 });

      if (isCancelled) {
        return;
      }

      const renderWidth = renderWidthFor(
        container,
        pageSize.width / pageSize.height,
      );
      const pages = Array.from({ length: pdf.numPages }, createPageElement);
      const root = document.createElement("div");
      root.className = "h-full";
      container.append(root);

      const pageFlip = new PageFlip(root, {
        width: pageSize.width,
        height: pageSize.height,
        size: "stretch",
        minWidth: 260,
        maxWidth: 2400,
        minHeight: 260,
        maxHeight: 3200,
        autoSize: false,
        showCover: true,
        usePortrait: true,
        maxShadowOpacity: 0.35,
        flippingTime: 800,
        mobileScrollSupport: false,
        showPageCorners: false,
        disableFlipByClick: true,
      });
      pageFlip.loadFromHTML(pages);
      pageFlip.getPage(0).setDensity("soft");
      book = pageFlip;
      bookRef.current = pageFlip;
      pageElementsRef.current = pages;

      shiftBookRef.current = (index) =>
        setBookShift(bookShiftFor(pageFlip, index, pages.length));

      const handleResize = () => {
        shiftBookRef.current(pageFlip.getCurrentPageIndex());
        setBookWidth(visibleBookWidth(pageFlip));
      };
      window.addEventListener("resize", handleResize);
      stopResizeListener = () =>
        window.removeEventListener("resize", handleResize);
      stopSwipeListener = listenForSwipes(container, pageFlip);

      const preparedPages = new Set<number>();
      let renderQueue = Promise.resolve();

      const preparePage = async (index: number) => {
        const src = await renderPageImage(pdf, index + 1, renderWidth);

        if (isCancelled) {
          URL.revokeObjectURL(src);
          return;
        }

        pageImages.set(index, src);
        showPageImage(pages[index], src);

        if (index === 0) {
          setStatus("ready");
        }
      };

      preparePagesRef.current = (currentIndex) => {
        for (const offset of PAGE_OFFSETS_TO_PREPARE) {
          const index = currentIndex + offset;

          if (index < 0 || index >= pages.length || preparedPages.has(index)) {
            continue;
          }

          preparedPages.add(index);
          renderQueue = renderQueue
            .then(() => preparePage(index))
            .catch(() => {
              preparedPages.delete(index);

              if (index === 0 && !isCancelled) {
                setStatus("error");
              }
            });
        }
      };

      pageFlip.on("flip", (event) => {
        setPageIndex(event.data);
        shiftBookRef.current(event.data);
        preparePagesRef.current(event.data);
      });
      pageFlip.on("changeOrientation", (event) => {
        setIsPortrait(event.data === "portrait");
        shiftBookRef.current(pageFlip.getCurrentPageIndex());
        setBookWidth(visibleBookWidth(pageFlip));
      });

      setPageCount(pages.length);
      setIsPortrait(pageFlip.getOrientation() === "portrait");
      setBookWidth(visibleBookWidth(pageFlip));
      shiftBookRef.current(0);
      preparePagesRef.current(0);
    };

    open().catch(() => {
      if (!isCancelled) {
        setStatus("error");
      }
    });

    return () => {
      isCancelled = true;
      preparePagesRef.current = () => {};
      shiftBookRef.current = () => {};
      bookRef.current = null;
      pdfRef.current = null;
      pageElementsRef.current = [];
      stopResizeListener?.();
      stopSwipeListener?.();
      book?.destroy();
      cancelLoading?.();
      container.replaceChildren();
      pageImages.forEach((url) => URL.revokeObjectURL(url));
      pageImages.clear();
    };
  }, [fileUrl]);

  const lastIndex = Math.max(pageCount - 1, 0);
  const nextPageIndex = Math.min(
    isPortrait || pageIndex === 0 ? pageIndex + 1 : pageIndex + 2,
    lastIndex,
  );
  const previousPageIndex = Math.max(
    isPortrait ? pageIndex - 1 : pageIndex - 2,
    0,
  );
  const visiblePageIndexes = visiblePageIndexesFor(
    pageIndex,
    pageCount,
    isPortrait,
  );

  const flipNext = () => {
    const book = bookRef.current;

    if (book) {
      shiftBookRef.current(nextPageIndex);
      turnPage(book, "next");
    }
  };

  const flipPrev = () => {
    const book = bookRef.current;

    if (book) {
      shiftBookRef.current(previousPageIndex);
      turnPage(book, "previous");
    }
  };

  const renderPage = useCallback(async (index: number, width: number) => {
    const pdf = pdfRef.current;

    if (!pdf) {
      throw new Error("Catalog is not loaded");
    }

    return renderPageImage(pdf, index + 1, width);
  }, []);

  const pageImage = useCallback(
    (index: number) => pageImagesRef.current.get(index) ?? null,
    [],
  );

  const pageSize = useCallback(() => {
    const book = bookRef.current;

    if (!book) {
      return null;
    }

    const { pageWidth, height } = book.getBoundsRect();
    return { width: pageWidth, height };
  }, []);

  const pagesRect = useCallback((indexes: number[]) => {
    const rects = indexes
      .map((index) => pageElementsRef.current[index]?.getBoundingClientRect())
      .filter((rect): rect is DOMRect => rect !== undefined && rect.width > 0);

    if (rects.length === 0) {
      return null;
    }

    const left = Math.min(...rects.map((rect) => rect.left));
    const top = Math.min(...rects.map((rect) => rect.top));
    const right = Math.max(...rects.map((rect) => rect.right));
    const bottom = Math.max(...rects.map((rect) => rect.bottom));

    return { left, top, width: right - left, height: bottom - top };
  }, []);

  const goToPage = (index: number) => {
    const book = bookRef.current;

    if (!book) {
      return;
    }

    book.turnToPage(index);
    const currentIndex = book.getCurrentPageIndex();
    setPageIndex(currentIndex);
    shiftBookRef.current(currentIndex);
    preparePagesRef.current(currentIndex);
  };

  return {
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
  };
}
