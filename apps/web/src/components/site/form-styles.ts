import type { FormEvent } from "react";

export const inputClass =
  "peer block h-15 w-full rounded-control border border-ink/25 bg-white px-4 pt-6 pb-2 text-base text-ink outline-none transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-ink-3 hover:border-ink/45 focus:border-brand focus:ring-3 focus:ring-brand/16 aria-invalid:border-danger aria-invalid:bg-danger/4 aria-invalid:shadow-[inset_0_0_0_1px_var(--color-danger)] focus:aria-invalid:ring-danger/14 disabled:cursor-not-allowed disabled:border-ink/12 disabled:bg-paper disabled:text-ink-3";

export const floatingLabelClass =
  "pointer-events-none absolute top-4.25 left-4.25 max-w-[calc(100%-2.125rem)] -translate-y-1/2 truncate text-xs font-medium text-ink-2 transition-[top,font-size,color] duration-200 ease-(--ease-out) peer-focus:text-brand peer-aria-invalid:text-danger motion-reduce:transition-none";

export const floatingLabelRestClass =
  "peer-[:placeholder-shown:not(:focus)]:top-7.5 peer-[:placeholder-shown:not(:focus)]:text-base peer-[:placeholder-shown:not(:focus)]:font-normal";

export const textareaClass =
  "block h-auto min-h-30 resize-none overflow-hidden pt-7.5 pb-3 leading-normal";

export const darkInputClass =
  "w-full rounded-control border-0 bg-white/8 px-4 text-[17px] text-white caret-white shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-white)_20%,transparent)] scheme-dark transition-[background-color,box-shadow] duration-150 placeholder:text-night-text hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-white)_36%,transparent)] focus-visible:bg-white/12 focus-visible:shadow-[inset_0_0_0_2px_var(--color-white)] focus-visible:outline-none aria-invalid:shadow-[inset_0_0_0_2px_color-mix(in_srgb,var(--color-coral)_60%,var(--color-white))] disabled:text-night-text";

export const darkTextareaClass =
  "block min-h-36 resize-none overflow-y-auto py-3 leading-normal";

export const labelClass = "text-[13px] font-medium text-ink-2";

export const darkLabelClass = "text-[13px] font-medium text-night-text";

export const requiredMarkClass = "text-danger";

export const darkRequiredMarkClass = "text-danger-light";

export const errorClass = "text-[13px] font-semibold text-danger";

export const darkErrorClass = "text-[13px] font-semibold text-danger-light";

export const formButtonClass =
  "inline-flex h-13 items-center gap-2.5 rounded-full bg-brand px-7 text-base font-medium text-white outline-offset-3 outline-brand transition-[background-color,scale] duration-200 ease-out hover:bg-brand-600 focus-visible:outline-2 disabled:opacity-70 motion-safe:active:scale-[0.97]";

export const whiteButtonClass =
  "inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6.5 text-base font-medium text-brand transition-[background-color,scale] duration-200 ease-out hover:bg-brand-100 disabled:opacity-70 motion-safe:active:scale-[0.97]";

export function growTextarea(event: FormEvent<HTMLTextAreaElement>) {
  const textarea = event.currentTarget;
  textarea.style.height = "auto";
  textarea.style.height = `${textarea.scrollHeight}px`;
}
