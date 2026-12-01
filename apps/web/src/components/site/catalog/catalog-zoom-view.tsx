"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { renderPixelRatio } from "./use-pdf-flipbook";

const MAX_ZOOM_RENDER_WIDTH = 3200;

const PAGE_PADDING = 16;

export interface CatalogPageSize {
  width: number;
  height: number;
}

export interface ZoomFocus {
  x: number;
  y: number;
}

interface DragStart {
  x: number;
  y: number;
  left: number;
  top: number;
}

interface CatalogZoomViewProps {
  pageIndexes: number[];
  pageSize: CatalogPageSize;
  zoom: number;
  focus: ZoomFocus | null;
  pageImage: (index: number) => string | null;
  renderPage: (index: number, width: number) => Promise<string>;
  onDoubleClick: () => void;
}

export function CatalogZoomView({
  pageIndexes,
  pageSize,
  zoom,
  focus,
  pageImage,
  renderPage,
  onDoubleClick,
}: CatalogZoomViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragStart | null>(null);
  const [images, setImages] = useState(
    () => new Map(pageIndexes.map((index) => [index, pageImage(index)])),
  );
  const width = Math.round(pageSize.width * zoom);
  const height = Math.round(pageSize.height * zoom);
  const pageKey = pageIndexes.join(",");
  const contentWidth = width * pageIndexes.length;

  useLayoutEffect(() => {
    const scroller = scrollRef.current;

    if (!scroller) {
      return;
    }

    if (!focus) {
      scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
      scroller.scrollTop = (scroller.scrollHeight - scroller.clientHeight) / 2;
      return;
    }

    scroller.scrollLeft =
      PAGE_PADDING + focus.x * contentWidth - scroller.clientWidth / 2;
    scroller.scrollTop =
      PAGE_PADDING + focus.y * height - scroller.clientHeight / 2;
  }, [focus, contentWidth, height]);

  useEffect(() => {
    let isCancelled = false;
    const sharpImages: string[] = [];
    const renderWidth = Math.min(
      MAX_ZOOM_RENDER_WIDTH,
      Math.ceil(width * renderPixelRatio()),
    );

    for (const index of pageKey.split(",").map(Number)) {
      renderPage(index, renderWidth)
        .then((src) => {
          if (isCancelled) {
            URL.revokeObjectURL(src);
            return;
          }

          sharpImages.push(src);
          setImages((current) => new Map(current).set(index, src));
        })
        .catch(() => {});
    }

    return () => {
      isCancelled = true;
      sharpImages.forEach((src) => URL.revokeObjectURL(src));
    };
  }, [pageKey, renderPage, width]);

  const stopDragging = () => {
    dragRef.current = null;
  };

  return (
    <div
      ref={scrollRef}
      onPointerDown={(event) => {
        const scroller = scrollRef.current;

        if (event.pointerType !== "mouse" || !scroller) {
          return;
        }

        dragRef.current = {
          x: event.clientX,
          y: event.clientY,
          left: scroller.scrollLeft,
          top: scroller.scrollTop,
        };
        scroller.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current;
        const scroller = scrollRef.current;

        if (!drag || !scroller) {
          return;
        }

        scroller.scrollLeft = drag.left - (event.clientX - drag.x);
        scroller.scrollTop = drag.top - (event.clientY - drag.y);
      }}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      onDoubleClick={onDoubleClick}
      className="absolute inset-0 cursor-grab overflow-auto overscroll-contain select-none active:cursor-grabbing"
    >
      <div
        style={{ padding: PAGE_PADDING }}
        className="flex min-h-full w-max min-w-full items-center justify-center"
      >
        {pageIndexes.map((index) => {
          const src = images.get(index);

          return (
            <div
              key={index}
              style={{ width, height }}
              className="relative shrink-0 bg-white"
            >
              {src ? (
                <Image
                  src={src}
                  alt=""
                  fill
                  unoptimized
                  draggable={false}
                  className="object-contain select-none"
                />
              ) : (
                <span className="absolute inset-0 m-auto size-7 animate-spin rounded-full border-2 border-brand-200 border-t-brand" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
