"use client";

import { useInView } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  BanknoteIcon,
  BulletPointIcon,
  GraduationIcon,
  GrowthIcon,
  QualityIcon,
} from "@/components/site/brand-icons";
import { imageFrameStyle } from "@/lib/image-frame";
import { cn } from "@/lib/utils";
import type { PolicyKey } from "./policy-keys";

const POLICY_ICONS: Record<PolicyKey, typeof BulletPointIcon> = {
  open: BulletPointIcon,
  salary: BanknoteIcon,
  training: GraduationIcon,
  career: GrowthIcon,
  stability: QualityIcon,
};

const RING_BOX = 600;
const RING_CENTER = RING_BOX / 2;
const RING_RADIUS = 260;
const SPOKE_START = 158;
const SPOKE_END = 222;
const NODE_ANGLES = [-90, -18, 54, 126, 198];

const UPPER_TEXT =
  "xl:absolute xl:inset-x-0 xl:top-[calc(var(--orbit-size)*0.366-0.875rem)]";
const LOWER_TEXT =
  "xl:absolute xl:inset-x-0 xl:top-[calc(var(--orbit-size)*0.85-0.875rem)]";

function pointOnRing(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;

  return {
    x: RING_CENTER + radius * Math.cos(radians),
    y: RING_CENTER + radius * Math.sin(radians),
  };
}

function toPercent(value: number) {
  return `${(value / RING_BOX) * 100}%`;
}

function orderStyle(index: number) {
  return { "--i": index } as React.CSSProperties;
}

export interface PolicyItem {
  key: PolicyKey;
  title: string;
  text: string;
}

interface PolicyOrbitProps {
  imageUrl: string;
  imageAlt: string;
  items: PolicyItem[];
}

export function PolicyOrbit({ imageUrl, imageAlt, items }: PolicyOrbitProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(rootRef, { once: true, amount: 0.25 });
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    document.documentElement.dataset.revealReady = "true";
  }, []);

  const highlight = (index: number) => ({
    "data-current": activeIndex === index || undefined,
    "data-dim": (activeIndex !== null && activeIndex !== index) || undefined,
    onPointerEnter: () => setActiveIndex(index),
    onPointerLeave: () => setActiveIndex(null),
  });

  const renderText = (index: number, placement: string) => {
    const item = items[index];
    const Icon = POLICY_ICONS[item.key];

    return (
      <div
        {...highlight(index)}
        style={orderStyle(index)}
        className={cn("policy-text flex flex-col gap-3", placement)}
      >
        <span className="flex size-12 items-center justify-center rounded-control bg-brand-100 xl:hidden">
          <Icon className="h-7 w-8" />
        </span>
        <h2 className="type-h4 font-semibold text-balance text-ink md:min-h-[2.8em] lg:min-h-0">
          {item.title}
        </h2>
        <p className="text-[17px] leading-[1.7] text-pretty! text-ink-2 xl:text-base xl:leading-[1.65]">
          {item.text}
        </p>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      data-in={isInView || undefined}
      className="policy-orbit mt-10 grid gap-x-10 gap-y-10 md:mt-14 md:grid-cols-2 xl:mt-12 xl:grid-cols-[1fr_var(--orbit-size)_1fr] xl:gap-x-8 xl:gap-y-0 xl:pb-24 xl:[--orbit-size:clamp(28rem,36vw,36rem)]"
    >
      <div className="relative mx-auto aspect-square w-full max-w-90 md:col-span-2 md:max-w-105 xl:col-span-1 xl:col-start-2 xl:row-start-2 xl:w-(--orbit-size) xl:max-w-none">
        <svg
          viewBox={`0 0 ${RING_BOX} ${RING_BOX}`}
          aria-hidden
          className="absolute inset-0 size-full overflow-visible"
        >
          <circle
            cx={RING_CENTER}
            cy={RING_CENTER}
            r={RING_RADIUS}
            className="fill-none stroke-brand-200"
            strokeWidth={2}
          />
          {NODE_ANGLES.map((angle, index) => {
            const start = pointOnRing(angle, SPOKE_START);
            const end = pointOnRing(angle, SPOKE_END);

            return (
              <line
                key={angle}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                pathLength={1}
                style={orderStyle(index)}
                data-current={activeIndex === index || undefined}
                data-dim={
                  (activeIndex !== null && activeIndex !== index) || undefined
                }
                className="policy-spoke"
              />
            );
          })}
          <g className="policy-orbit-dot">
            <circle
              cx={RING_CENTER}
              cy={RING_CENTER - RING_RADIUS}
              r={6}
              className="fill-coral"
            />
          </g>
        </svg>

        <div className="policy-photo absolute inset-[26%] overflow-hidden rounded-full bg-surface">
          <Image
            src={imageUrl}
            style={imageFrameStyle(imageUrl)}
            alt={imageAlt}
            fill
            priority
            unoptimized
            sizes="(min-width: 1280px) 300px, 200px"
            className="object-cover"
          />
        </div>

        {items.map((item, index) => {
          const Icon = POLICY_ICONS[item.key];
          const point = pointOnRing(NODE_ANGLES[index], RING_RADIUS);

          return (
            <span
              key={item.key}
              aria-hidden
              {...highlight(index)}
              style={{
                ...orderStyle(index),
                left: toPercent(point.x),
                top: toPercent(point.y),
              }}
              className="policy-node absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white md:size-13 xl:size-17"
            >
              <Icon className="h-5 w-6 md:h-6 md:w-7 xl:h-8 xl:w-9" />
            </span>
          );
        })}
      </div>

      {renderText(
        0,
        "xl:col-start-2 xl:row-start-1 xl:mx-auto xl:max-w-lg xl:pb-8 xl:text-center xl:text-last-center",
      )}

      <div className="contents xl:relative xl:col-start-3 xl:row-start-2 xl:block xl:h-(--orbit-size)">
        {renderText(1, UPPER_TEXT)}
        {renderText(2, LOWER_TEXT)}
      </div>

      <div className="contents xl:relative xl:col-start-1 xl:row-start-2 xl:block xl:h-(--orbit-size) xl:text-right xl:text-last-right">
        {renderText(3, LOWER_TEXT)}
        {renderText(4, cn(UPPER_TEXT, "md:col-span-2 xl:col-span-1"))}
      </div>
    </div>
  );
}
