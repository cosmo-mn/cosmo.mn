"use client";

import { Check, CircleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  errorClass,
  floatingLabelClass,
  floatingLabelRestClass,
  growTextarea,
  inputClass,
  requiredMarkClass,
  textareaClass,
} from "@/components/site/form-styles";
import { LineSelect } from "@/components/site/line-select";
import { cn } from "@/lib/utils";

const CHIP_CLASS =
  "inline-flex h-11 cursor-pointer items-center gap-2 rounded-control border px-4 text-sm font-semibold transition-colors duration-200";
const CHIP_IDLE_CLASS = "border-ink-3 bg-white text-ink hover:bg-brand-100";
const CHIP_SELECTED_CLASS = "border-brand bg-brand text-white";
const CHIP_FOCUS_CLASS =
  "outline-brand outline-offset-2 focus-visible:outline-2";

export type NumberFormat = "thousands" | "yearMonth";

const FORMAT_SEPARATORS: Record<NumberFormat, RegExp> = {
  thousands: /,/g,
  yearMonth: /\./g,
};

function formatDigits(digits: string, format: NumberFormat | undefined) {
  if (format === "thousands") {
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  if (format === "yearMonth" && digits.length > 4) {
    return `${digits.slice(0, 4)}.${digits.slice(4, 6)}`;
  }

  return digits;
}

export function RequiredMark() {
  return (
    <span aria-hidden className={requiredMarkClass}>
      {" "}
      *
    </span>
  );
}

interface FieldErrorProps {
  id: string;
  message: string;
}

export function FieldError({ id, message }: FieldErrorProps) {
  return (
    <span id={id} className={cn(errorClass, "flex items-center gap-1.5")}>
      <CircleAlert aria-hidden className="size-4 shrink-0" />
      {message}
    </span>
  );
}

interface FieldProps {
  id: string;
  label: string;
  error?: string | null;
  isRequired?: boolean;
  isLabelRaised?: boolean;
  className?: string;
  children: React.ReactNode;
}

function Field({
  id,
  label,
  error,
  isRequired = false,
  isLabelRaised = false,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <div className="relative">
        {children}
        <label
          htmlFor={id}
          className={cn(
            floatingLabelClass,
            !isLabelRaised && floatingLabelRestClass,
          )}
        >
          {label}
          {isRequired && <RequiredMark />}
        </label>
      </div>
      {error && <FieldError id={`${id}-error`} message={error} />}
    </div>
  );
}

interface TextFieldProps {
  name: string;
  label: string;
  value: string;
  onChange: (name: string, value: string) => void;
  placeholder?: string;
  error?: string | null;
  type?: "text" | "tel" | "email";
  autoComplete?: string;
  maxLength?: number;
  isRequired?: boolean;
  isNumeric?: boolean;
  format?: NumberFormat;
  isMultiline?: boolean;
  disabled?: boolean;
  className?: string;
}

export function TextField({
  name,
  label,
  value,
  onChange,
  placeholder,
  error,
  type = "text",
  autoComplete,
  maxLength,
  isRequired = false,
  isNumeric = false,
  format,
  isMultiline = false,
  disabled = false,
  className,
}: TextFieldProps) {
  const t = useTranslations("careers.form");
  const [hasRejectedInput, setHasRejectedInput] = useState(false);
  const id = `anket-${name}`;
  const shownError = hasRejectedInput ? t("errors.digitsOnly") : error;
  const mask = format === "yearMonth" ? t("yearMonthMask") : undefined;

  const handleNumericChange = (raw: string) => {
    const typed = format ? raw.replace(FORMAT_SEPARATORS[format], "") : raw;
    const digits = typed.replace(/\D/g, "");
    setHasRejectedInput(digits !== typed);
    onChange(name, formatDigits(digits, format));
  };

  const sharedProps = {
    id,
    name,
    value,
    placeholder: placeholder ?? mask ?? " ",
    disabled,
    maxLength,
    "aria-required": isRequired || undefined,
    "aria-invalid": shownError ? true : undefined,
    "aria-describedby": shownError ? `${id}-error` : undefined,
  };

  return (
    <Field
      id={id}
      label={label}
      error={shownError}
      isRequired={isRequired}
      isLabelRaised={Boolean(placeholder)}
      className={className}
    >
      {isMultiline ? (
        <textarea
          {...sharedProps}
          rows={1}
          onChange={(event) => onChange(name, event.target.value)}
          onInput={growTextarea}
          className={cn(inputClass, textareaClass)}
        />
      ) : (
        <input
          {...sharedProps}
          type={type}
          autoComplete={autoComplete}
          inputMode={isNumeric ? "numeric" : undefined}
          onChange={(event) =>
            isNumeric
              ? handleNumericChange(event.target.value)
              : onChange(name, event.target.value)
          }
          onBlur={() => setHasRejectedInput(false)}
          className={cn(
            inputClass,
            mask &&
              !placeholder &&
              "placeholder:text-transparent focus:placeholder:text-ink-3",
          )}
        />
      )}
    </Field>
  );
}

interface Option {
  value: string;
  label: string;
}

interface SelectFieldProps {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  emptyLabel: string;
  className?: string;
}

export function SelectField({
  name,
  label,
  value,
  onChange,
  options,
  emptyLabel,
  className,
}: SelectFieldProps) {
  const id = `anket-${name}`;

  return (
    <Field id={id} label={label} isLabelRaised className={className}>
      <LineSelect
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(value === "" && "text-ink-3")}
      >
        <option value="">{emptyLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </LineSelect>
    </Field>
  );
}

interface ChipGroupProps {
  label: string;
  options: Option[];
  selected: string[];
  onToggle: (value: string) => void;
}

export function ChipGroup({
  label,
  options,
  selected,
  onToggle,
}: ChipGroupProps) {
  return (
    <fieldset className="grid gap-2.5">
      <legend className="mb-2.5 text-[13px] font-medium text-ink-2">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selected.includes(option.value);

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggle(option.value)}
              className={cn(
                CHIP_CLASS,
                CHIP_FOCUS_CLASS,
                isSelected ? CHIP_SELECTED_CLASS : CHIP_IDLE_CLASS,
              )}
            >
              {isSelected && <Check aria-hidden className="size-4" />}
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

interface RadioChipsProps {
  id: string;
  name: string;
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  isRequired?: boolean;
  error?: string | null;
}

export function RadioChips({
  id,
  name,
  label,
  options,
  value,
  onChange,
  isRequired = false,
  error,
}: RadioChipsProps) {
  const errorId = `${id}-error`;

  return (
    <fieldset
      className="grid gap-2.5"
      aria-describedby={error ? errorId : undefined}
    >
      <legend className="mb-2.5 text-[13px] font-medium text-ink-2">
        {label}
        {isRequired && <RequiredMark />}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option, index) => {
          const isChecked = value === option.value;

          return (
            <label key={option.value}>
              <input
                id={index === 0 ? id : undefined}
                type="radio"
                name={name}
                value={option.value}
                checked={isChecked}
                required={isRequired}
                onChange={() => onChange(option.value)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  CHIP_CLASS,
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
                  isChecked ? CHIP_SELECTED_CLASS : CHIP_IDLE_CLASS,
                  error && !isChecked && "border-danger",
                )}
              >
                <span
                  aria-hidden
                  className="flex size-4 items-center justify-center rounded-full border-[1.5px] border-current"
                >
                  {isChecked && (
                    <span className="size-1.5 rounded-full bg-current" />
                  )}
                </span>
                {option.label}
              </span>
            </label>
          );
        })}
      </div>
      {error && <FieldError id={errorId} message={error} />}
    </fieldset>
  );
}

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Checkbox({ label, checked, onChange }: CheckboxProps) {
  return (
    <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4.5 accent-brand"
      />
      {label}
    </label>
  );
}
