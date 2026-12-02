"use client";

import { useState } from "react";
import { BRAND_TILE_BACKGROUND } from "@/components/site/brands/brand-tile-background";
import { FadeInImage } from "@/components/site/fade-in-image";
import { cn } from "@/lib/utils";
import {
  DRAW_MS,
  type HistoryBrand,
  type HistoryPath,
  type HistoryStop,
} from "./history-path";
import { HistorySnake } from "./history-snake";

type StopState = "idle" | "past" | "active" | "future";

interface PathSize {
  track: number;
  line: number;
  pin: number;
}

const ROWS_SIZE: PathSize = { track: 12, line: 4, pin: 10 };
const COLUMN_SIZE: PathSize = { track: 9, line: 3, pin: 7 };
const START_DOT = 7;
const RING_WIDTH = 2;

function percent(value: number, total: number) {
  return `${(value / total) * 100}%`;
}

function delayStyle(stop: HistoryStop) {
  return { "--delay": `${stop.delay}ms` } as React.CSSProperties;
}

function stopStateOf(index: number, activeIndex: number | null): StopState {
  if (activeIndex === null) {
    return "idle";
  }

  if (index === activeIndex) {
    return "active";
  }

  return index < activeIndex ? "past" : "future";
}

function useActiveStop() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const stopHandlers = (index: number) => ({
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") {
        setActiveIndex(index);
      }
    },
    onPointerUp: (event: React.PointerEvent) => {
      if (event.pointerType !== "mouse") {
        setActiveIndex((current) => (current === index ? null : index));
      }
    },
  });

  const clearOnMouseLeave = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse") {
      setActiveIndex(null);
    }
  };

  return { activeIndex, stopHandlers, clearOnMouseLeave };
}

interface PathArtProps {
  path: HistoryPath;
  size: PathSize;
  activeIndex: number | null;
}

function PathArt({ path, size, activeIndex }: PathArtProps) {
  const activeShare =
    activeIndex === null ? null : path.stops[activeIndex].share;

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${path.width} ${path.height}`}
      className="absolute inset-0 size-full overflow-visible"
    >
      <path
        d={path.line}
        strokeWidth={size.track}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="fill-none stroke-brand-100"
      />
      <path
        d={path.line}
        pathLength={1}
        strokeWidth={size.line}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          "history-progress fill-none stroke-brand transition-[stroke] duration-300 motion-reduce:transition-none",
          activeShare !== null && "stroke-brand-200",
        )}
      />
      <path
        d={path.line}
        pathLength={1}
        strokeWidth={size.line}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ strokeDasharray: `${activeShare ?? 1} 1` }}
        className={cn(
          "fill-none stroke-brand opacity-0 transition-[stroke-dasharray,opacity] duration-500 ease-(--ease-out) motion-reduce:transition-none",
          activeShare !== null && "opacity-100",
        )}
      />
      <circle
        cx={path.start.x}
        cy={path.start.y}
        r={START_DOT}
        className="fill-brand"
      />
      {path.stops.map((stop, index) => {
        const state = stopStateOf(index, activeIndex);

        return (
          <g
            key={stop.year}
            className={cn(
              "origin-center transition-[scale] duration-400 ease-(--ease-out) [transform-box:fill-box] motion-reduce:transition-none",
              state === "active" && "scale-140",
            )}
          >
            {state === "active" && (
              <circle
                cx={stop.x}
                cy={stop.y}
                r={size.pin}
                strokeWidth={RING_WIDTH}
                className="history-ring fill-none stroke-coral"
              />
            )}
            <circle
              cx={stop.x}
              cy={stop.y}
              r={size.pin}
              strokeWidth={size.line}
              className={cn(
                "fill-white stroke-brand transition-[stroke] duration-300",
                state === "future" && "stroke-brand-200",
              )}
            />
            <circle
              cx={stop.x}
              cy={stop.y}
              r={size.pin}
              style={delayStyle(stop)}
              className={cn(
                "history-pin fill-coral transition-[scale] duration-300",
                state === "future" && "scale-0",
              )}
            />
          </g>
        );
      })}
    </svg>
  );
}

const BRAND_SIZES = {
  rows: {
    list: "gap-1.5 xl:gap-2",
    item: "w-16 xl:w-21",
    tile: "h-11 w-16 xl:h-14 xl:w-21",
    image: "p-1.5 xl:p-2",
    title: "text-xs xl:text-[13px]",
  },
  column: {
    list: "gap-1.5",
    item: "w-16",
    tile: "h-11 w-16",
    image: "p-1.5",
    title: "text-xs",
  },
};

type BrandSize = keyof typeof BRAND_SIZES;

interface BrandTileProps {
  brand: HistoryBrand;
  size: BrandSize;
  isActive: boolean;
}

function BrandTile({ brand, size, isActive }: BrandTileProps) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-[10px] transition-[translate,box-shadow] duration-300 ease-(--ease-out) motion-reduce:transition-none",
        BRAND_TILE_BACKGROUND,
        BRAND_SIZES[size].tile,
        isActive &&
          "-translate-y-1 shadow-[0_18px_30px_-18px_rgb(19_54_89/0.45)]",
      )}
    >
      {brand.imageUrl && (
        <FadeInImage
          src={brand.imageUrl}
          alt=""
          fill
          unoptimized
          sizes="84px"
          className={cn(
            "object-contain mix-blend-multiply",
            BRAND_SIZES[size].image,
          )}
        />
      )}
    </div>
  );
}

interface BrandListProps {
  stop: HistoryStop;
  size: BrandSize;
  isActive: boolean;
  className?: string;
}

function BrandList({ stop, size, isActive, className }: BrandListProps) {
  return (
    <ul className={cn("flex w-max", BRAND_SIZES[size].list, className)}>
      {stop.brands.map((brand) => (
        <li
          key={brand.id}
          className={cn(
            "flex flex-col items-center gap-1.5",
            BRAND_SIZES[size].item,
          )}
        >
          <BrandTile brand={brand} size={size} isActive={isActive} />
          {brand.title && (
            <p
              className={cn(
                "text-center leading-[1.3] text-ink-2",
                BRAND_SIZES[size].title,
              )}
            >
              {brand.title}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function stopClass(state: StopState) {
  return cn(
    "absolute size-0 transition-opacity duration-300 motion-reduce:transition-none",
    state === "active" && "z-10",
    state === "future" && "opacity-30",
  );
}

function yearClass(state: StopState) {
  return cn(
    "font-display leading-none font-semibold text-brand tabular-nums transition-[scale,color] duration-300 ease-(--ease-out) motion-reduce:transition-none",
    state === "active" && "scale-110 text-brand-700",
  );
}

export function RowsTimeline({ path }: { path: HistoryPath }) {
  const { activeIndex, stopHandlers, clearOnMouseLeave } = useActiveStop();

  return (
    <HistorySnake
      width={path.width}
      height={path.height}
      drawMs={DRAW_MS}
      className="mx-auto max-w-300 max-lg:hidden"
      onPointerLeave={clearOnMouseLeave}
    >
      <PathArt path={path} size={ROWS_SIZE} activeIndex={activeIndex} />
      <ol aria-labelledby="history-title">
        {path.stops.map((stop, index) => {
          const state = stopStateOf(index, activeIndex);

          return (
            <li
              key={stop.year}
              style={{
                ...delayStyle(stop),
                left: percent(stop.x, path.width),
                top: percent(stop.y, path.height),
              }}
              className={stopClass(state)}
              {...stopHandlers(index)}
            >
              <span
                aria-hidden
                className="absolute -top-17 -left-21 h-44 w-42 xl:-left-25 xl:w-50"
              />
              <p
                className={cn(
                  "history-label absolute w-max origin-bottom -translate-x-1/2 -translate-y-[calc(100%+22px)] text-[30px] tracking-[-0.02em]",
                  yearClass(state),
                )}
              >
                {stop.year}
              </p>
              <BrandList
                stop={stop}
                size="rows"
                isActive={state === "active"}
                className="history-label absolute -translate-x-1/2 translate-y-6.5"
              />
            </li>
          );
        })}
      </ol>
    </HistorySnake>
  );
}

export function ColumnTimeline({ path }: { path: HistoryPath }) {
  const { activeIndex, stopHandlers, clearOnMouseLeave } = useActiveStop();

  return (
    <HistorySnake
      width={path.width}
      height={path.height}
      drawMs={DRAW_MS}
      className="mx-auto max-w-sm lg:hidden"
      onPointerLeave={clearOnMouseLeave}
    >
      <PathArt path={path} size={COLUMN_SIZE} activeIndex={activeIndex} />
      <ol aria-labelledby="history-title">
        {path.stops.map((stop, index) => {
          const state = stopStateOf(index, activeIndex);
          const isOnRight = index % 2 === 0;

          return (
            <li
              key={stop.year}
              style={{ ...delayStyle(stop), top: percent(stop.y, path.height) }}
              className={cn(stopClass(state), "left-1/2")}
              {...stopHandlers(index)}
            >
              <span
                aria-hidden
                className="absolute -top-10 -left-48 h-30 w-96"
              />
              <div
                className={cn(
                  "history-label absolute -top-6 flex w-max flex-col gap-2.5",
                  isOnRight ? "left-6 items-start" : "right-6 items-end",
                )}
              >
                <p
                  className={cn(
                    "text-xl",
                    isOnRight ? "origin-bottom-left" : "origin-bottom-right",
                    yearClass(state),
                  )}
                >
                  {stop.year}
                </p>
                <BrandList
                  stop={stop}
                  size="column"
                  isActive={state === "active"}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </HistorySnake>
  );
}
