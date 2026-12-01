"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { STAGGER_MS } from "@/components/site/reveal";

const COUNT_FROM = 1;
const COUNT_DURATION_SECONDS = 2;
const COUNT_EASE = [0.33, 1, 0.68, 1] as const;
const STRIP_DIGITS = [0, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

interface NumberPart {
  char: string;
  place: number;
  isDigit: boolean;
}

function splitNumber(text: string) {
  let place = text.replace(/\D/g, "").length;

  return [...text].map((char): NumberPart => {
    if (!/\d/.test(char)) {
      return { char, place, isDigit: false };
    }

    place -= 1;
    return { char, place, isDigit: true };
  });
}

function clamp01(value: number) {
  return Math.min(Math.max(value, 0), 1);
}

function reelPosition(count: number, place: number) {
  const unit = 10 ** place;
  const step = clamp01((count % unit) - (unit - 1));
  return (Math.floor(count / unit) + step) % 10;
}

function placeOpacity(count: number, place: number) {
  return place === 0 ? 1 : clamp01(count - (10 ** place - 1));
}

function stripOffset(position: number) {
  return `translateY(${position - 10}em)`;
}

interface StatCounterProps {
  value: number;
  locale: string;
  index?: number;
  unit?: string;
}

export function StatCounter({
  value,
  locale,
  index = 0,
  unit,
}: StatCounterProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const partRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const isInView = useInView(rootRef, { once: true, amount: 0.6 });
  const shouldReduceMotion = useReducedMotion();
  const text = new Intl.NumberFormat(locale).format(value);

  useEffect(() => {
    if (shouldReduceMotion) {
      return;
    }

    const parts = splitNumber(text);

    const render = (count: number) => {
      parts.forEach((part, partIndex) => {
        const element = partRefs.current[partIndex];

        if (!element) {
          return;
        }

        element.style.opacity = String(placeOpacity(count, part.place));

        if (part.isDigit && element.firstElementChild instanceof HTMLElement) {
          element.firstElementChild.style.transform = stripOffset(
            reelPosition(count, part.place),
          );
        }
      });
    };

    if (!isInView) {
      render(COUNT_FROM);
      return;
    }

    const controls = animate(COUNT_FROM, value, {
      duration: COUNT_DURATION_SECONDS,
      delay: (index * STAGGER_MS) / 1000,
      ease: COUNT_EASE,
      onUpdate: render,
    });

    return () => controls.stop();
  }, [isInView, shouldReduceMotion, text, value, index]);

  return (
    <span
      ref={rootRef}
      className="flex items-start font-display text-[clamp(40px,4.4vw,68px)] leading-none font-semibold tracking-[-0.025em] text-brand tabular-nums"
    >
      <span className="sr-only">
        {text}+{unit ? ` ${unit}` : ""}
      </span>
      <span aria-hidden className="inline-flex">
        {splitNumber(text).map((part, partIndex) => (
          <span
            key={partIndex}
            ref={(element) => {
              partRefs.current[partIndex] = element;
            }}
            className={
              part.isDigit
                ? "inline-block h-[1em] overflow-hidden mask-[linear-gradient(to_bottom,transparent,black_16%,black_90%,transparent)]"
                : undefined
            }
          >
            {part.isDigit ? (
              <span
                className="flex flex-col"
                style={{ transform: stripOffset(Number(part.char)) }}
              >
                {STRIP_DIGITS.map((digit, digitIndex) => (
                  <span key={digitIndex} className="block h-[1em]">
                    {digit}
                  </span>
                ))}
              </span>
            ) : (
              part.char
            )}
          </span>
        ))}
      </span>
      <span aria-hidden className="ml-0.5 text-[0.5em] leading-none text-coral">
        +
      </span>
      {unit && (
        <span
          aria-hidden
          className="ml-2 self-end text-[0.42em] leading-[1.5] tracking-normal"
        >
          {unit}
        </span>
      )}
    </span>
  );
}
