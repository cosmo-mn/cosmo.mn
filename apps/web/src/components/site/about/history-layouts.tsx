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

interface PathSize {
  track: number;
  line: number;
  pin: number;
}

const ROWS_SIZE: PathSize = { track: 12, line: 4, pin: 10 };
const COLUMN_SIZE: PathSize = { track: 9, line: 3, pin: 7 };
const START_DOT = 7;

function percent(value: number, total: number) {
  return `${(value / total) * 100}%`;
}

function delayStyle(stop: HistoryStop) {
  return { "--delay": `${stop.delay}ms` } as React.CSSProperties;
}

interface PathArtProps {
  path: HistoryPath;
  size: PathSize;
}

function PathArt({ path, size }: PathArtProps) {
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
        className="history-progress fill-none stroke-brand"
      />
      <circle
        cx={path.start.x}
        cy={path.start.y}
        r={START_DOT}
        className="fill-brand"
      />
      {path.stops.map((stop) => (
        <g key={stop.year}>
          <circle
            cx={stop.x}
            cy={stop.y}
            r={size.pin}
            strokeWidth={size.line}
            className="fill-white stroke-brand"
          />
          <circle
            cx={stop.x}
            cy={stop.y}
            r={size.pin}
            style={delayStyle(stop)}
            className="history-pin fill-coral"
          />
        </g>
      ))}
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
}

function BrandTile({ brand, size }: BrandTileProps) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-[10px]",
        BRAND_TILE_BACKGROUND,
        BRAND_SIZES[size].tile,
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
  className?: string;
}

function BrandList({ stop, size, className }: BrandListProps) {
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
          <BrandTile brand={brand} size={size} />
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

const YEAR_CLASS =
  "font-display leading-none font-semibold text-brand tabular-nums";

export function RowsTimeline({ path }: { path: HistoryPath }) {
  return (
    <HistorySnake
      width={path.width}
      height={path.height}
      drawMs={DRAW_MS}
      className="mx-auto max-w-300 max-lg:hidden"
    >
      <PathArt path={path} size={ROWS_SIZE} />
      <ol aria-labelledby="history-title">
        {path.stops.map((stop) => (
          <li
            key={stop.year}
            style={{
              ...delayStyle(stop),
              left: percent(stop.x, path.width),
              top: percent(stop.y, path.height),
            }}
            className="absolute size-0"
          >
            <p
              className={cn(
                "history-label absolute w-max -translate-x-1/2 -translate-y-[calc(100%+22px)] text-[30px] tracking-[-0.02em]",
                YEAR_CLASS,
              )}
            >
              {stop.year}
            </p>
            <BrandList
              stop={stop}
              size="rows"
              className="history-label absolute -translate-x-1/2 translate-y-6.5"
            />
          </li>
        ))}
      </ol>
    </HistorySnake>
  );
}

export function ColumnTimeline({ path }: { path: HistoryPath }) {
  return (
    <HistorySnake
      width={path.width}
      height={path.height}
      drawMs={DRAW_MS}
      className="mx-auto max-w-sm lg:hidden"
    >
      <PathArt path={path} size={COLUMN_SIZE} />
      <ol aria-labelledby="history-title">
        {path.stops.map((stop, index) => {
          const isOnRight = index % 2 === 0;

          return (
            <li
              key={stop.year}
              style={{ ...delayStyle(stop), top: percent(stop.y, path.height) }}
              className="absolute left-1/2 size-0"
            >
              <div
                className={cn(
                  "history-label absolute -top-6 flex w-max flex-col gap-2.5",
                  isOnRight ? "left-6 items-start" : "right-6 items-end",
                )}
              >
                <p className={cn("text-xl", YEAR_CLASS)}>{stop.year}</p>
                <BrandList stop={stop} size="column" />
              </div>
            </li>
          );
        })}
      </ol>
    </HistorySnake>
  );
}
