"use client";

import {
  CV_FILE_EXTENSIONS,
  MAX_CV_BYTES,
  type CvApplicationInput,
} from "@cosmo/shared";
import { Check, FileText, FileUp, Loader2, Upload, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import {
  errorClass,
  formButtonClass,
  labelClass,
} from "@/components/site/form-styles";
import { siteButtonClass } from "@/components/site/site-button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { apiUrl } from "@/lib/api";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";
import { RequiredMark, TextField } from "./form-fields";

const PHONE_LENGTH = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOO_MANY_REQUESTS = 429;
const NOT_FOUND = 404;
const PAYLOAD_TOO_LARGE = 413;
const FILE_INPUT_ID = "cv-file";

type TextKey = "name" | "phone" | "email";
type ErrorKey = TextKey | "file";
type FileProblem = "fileType" | "fileSize";

const EMPTY_DRAFT: Record<TextKey, string> = { name: "", phone: "", email: "" };

interface CvDialogProps {
  jobSlug: string;
  jobTitle: string;
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function hasCvExtension(file: File) {
  const name = file.name.toLowerCase();
  return CV_FILE_EXTENSIONS.some((extension) => name.endsWith(extension));
}

function fileProblemOf(file: File): FileProblem | null {
  if (!hasCvExtension(file)) {
    return "fileType";
  }

  return file.size > MAX_CV_BYTES ? "fileSize" : null;
}

function formatFileSize(bytes: number) {
  const megabytes = bytes / (1024 * 1024);
  return megabytes >= 1
    ? `${megabytes.toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function toInput(
  draft: Record<TextKey, string>,
  locale: Locale,
): CvApplicationInput {
  return {
    locale,
    name: draft.name.trim(),
    phone: digitsOnly(draft.phone),
    email: draft.email.trim(),
  };
}

export function CvDialog({ jobSlug, jobTitle }: CvDialogProps) {
  const t = useTranslations("careers.cv");
  const locale = useLocale() as Locale;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [file, setFile] = useState<File | null>(null);
  const [fileProblem, setFileProblem] = useState<FileProblem | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  const email = draft.email.trim();
  const errors: Record<ErrorKey, string | null> = {
    name: draft.name.trim() ? null : t("errors.name"),
    phone:
      digitsOnly(draft.phone).length === PHONE_LENGTH
        ? null
        : t("errors.phone"),
    email: !email
      ? t("errors.emailEmpty")
      : EMAIL_PATTERN.test(email)
        ? null
        : t("errors.email"),
    file: fileProblem
      ? t(`errors.${fileProblem}`)
      : file
        ? null
        : t("errors.file"),
  };
  const invalidKeys = (Object.keys(errors) as ErrorKey[]).filter(
    (key) => errors[key],
  );

  const visibleError = (key: ErrorKey) => {
    if (key === "file" && fileProblem) {
      return errors.file;
    }

    return showErrors ? errors[key] : null;
  };

  const updateText = (name: string, value: string) => {
    setDraft((current) => ({ ...current, [name]: value }));
  };

  const chooseFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];

    if (!chosen) {
      return;
    }

    const problem = fileProblemOf(chosen);
    setFileProblem(problem);
    setFile(problem ? null : chosen);
    event.target.value = "";
  };

  const removeFile = () => {
    setFile(null);
    setFileProblem(null);
    fileInputRef.current?.focus();
  };

  const reset = () => {
    setDraft(EMPTY_DRAFT);
    setFile(null);
    setFileProblem(null);
    setShowErrors(false);
    setSendError(null);
    setIsDone(false);
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen && isDone) {
      reset();
    }
  };

  const sendErrorMessage = (status: number | undefined) => {
    if (status === TOO_MANY_REQUESTS) {
      return t("errors.tooMany");
    }

    if (status === NOT_FOUND) {
      return t("errors.closed");
    }

    if (status === PAYLOAD_TOO_LARGE) {
      return t("errors.fileSize");
    }

    return t("errors.failed");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSendError(null);

    if (invalidKeys.length > 0 || !file) {
      setShowErrors(true);
      const firstKey = invalidKeys[0];
      document
        .getElementById(
          firstKey === "file" ? FILE_INPUT_ID : `anket-${firstKey}`,
        )
        ?.focus();
      return;
    }

    setIsSubmitting(true);

    const body = new FormData();
    body.append("data", JSON.stringify(toInput(draft, locale)));
    body.append("cv", file, file.name);

    const response = await fetch(
      apiUrl(`/public/jobs/${encodeURIComponent(jobSlug)}/cv`),
      { method: "POST", body },
    ).catch(() => null);

    setIsSubmitting(false);

    if (response?.ok) {
      setIsDone(true);
      return;
    }

    setSendError(sendErrorMessage(response?.status));
  };

  const fileError = visibleError("file");

  return (
    <Dialog onOpenChange={handleOpenChange}>
      <DialogTrigger
        className={siteButtonClass(
          "secondary",
          "justify-center gap-2.5 text-base font-medium",
        )}
      >
        <FileUp className="size-4.5" />
        {t("button")}
      </DialogTrigger>

      <DialogContent className="max-h-[calc(100svh-2rem)] gap-0 overflow-y-auto rounded-card bg-white p-6 text-ink shadow-[0_32px_64px_-32px_rgb(11_31_51/0.45)] ring-0 sm:max-w-lg sm:p-9">
        {isDone ? (
          <div className="grid justify-items-start gap-4">
            <span className="flex size-12 items-center justify-center rounded-full bg-brand text-white">
              <Check className="size-6" strokeWidth={2.5} />
            </span>
            <DialogTitle className="type-h3 font-display leading-tight font-semibold text-ink">
              {t("thanksTitle", { name: draft.name.trim() })}
            </DialogTitle>
            <DialogDescription className="text-base leading-relaxed text-ink-2">
              {t("thanksText", { job: jobTitle })}
            </DialogDescription>
            <DialogClose className={cn(formButtonClass, "mt-2")}>
              {t("close")}
            </DialogClose>
          </div>
        ) : (
          <>
            <DialogTitle className="type-h3 pr-8 font-display leading-tight font-semibold text-ink">
              {t("title")}
            </DialogTitle>
            <DialogDescription className="mt-2.5 text-[15px] leading-relaxed text-ink-2">
              {t("intro", { job: jobTitle })}
            </DialogDescription>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-8 grid gap-5 sm:grid-cols-2"
            >
              <TextField
                name="name"
                label={t("fields.name")}
                autoComplete="name"
                isRequired
                value={draft.name}
                onChange={updateText}
                error={visibleError("name")}
                className="sm:col-span-2"
              />
              <TextField
                name="phone"
                label={t("fields.phone")}
                type="tel"
                autoComplete="tel-national"
                isNumeric
                isRequired
                maxLength={PHONE_LENGTH}
                value={draft.phone}
                onChange={updateText}
                error={visibleError("phone")}
              />
              <TextField
                name="email"
                label={t("fields.email")}
                type="email"
                autoComplete="email"
                isRequired
                value={draft.email}
                onChange={updateText}
                error={visibleError("email")}
              />

              <div className="grid gap-2 sm:col-span-2">
                <label htmlFor={FILE_INPUT_ID} className={labelClass}>
                  {t("fields.file")}
                  <RequiredMark />
                </label>
                <input
                  ref={fileInputRef}
                  id={FILE_INPUT_ID}
                  type="file"
                  tabIndex={file ? -1 : undefined}
                  accept={CV_FILE_EXTENSIONS.join(",")}
                  aria-required
                  aria-invalid={fileError ? true : undefined}
                  aria-describedby={
                    fileError
                      ? `${FILE_INPUT_ID}-error`
                      : `${FILE_INPUT_ID}-hint`
                  }
                  onChange={chooseFile}
                  className="peer sr-only"
                />
                {file ? (
                  <div className="flex items-center gap-3 rounded-control bg-paper py-2.5 pr-2.5 pl-4">
                    <FileText
                      className="size-5 shrink-0 text-brand"
                      strokeWidth={1.5}
                    />
                    <span className="grid min-w-0 flex-1">
                      <span className="truncate text-[15px] font-medium text-ink">
                        {file.name}
                      </span>
                      <span className="text-[13px] text-ink-3 tabular-nums">
                        {formatFileSize(file.size)}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={removeFile}
                      aria-label={t("removeFile")}
                      className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors duration-150 hover:bg-ink/7 hover:text-ink"
                    >
                      <X className="size-4.5" />
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor={FILE_INPUT_ID}
                    className={cn(
                      "flex cursor-pointer items-center gap-3.5 rounded-control bg-paper px-4 py-3.5 transition-colors duration-150 hover:bg-brand-100 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
                      fileError &&
                        "shadow-[inset_0_0_0_1px_var(--color-danger)]",
                    )}
                  >
                    <Upload
                      className="size-5 shrink-0 text-brand"
                      strokeWidth={1.5}
                    />
                    <span className="grid">
                      <span className="text-[15px] font-medium text-brand-700">
                        {t("chooseFile")}
                      </span>
                      <span
                        id={`${FILE_INPUT_ID}-hint`}
                        className="text-[13px] text-ink-3"
                      >
                        {t("fileHint")}
                      </span>
                    </span>
                  </label>
                )}
                {fileError && (
                  <span id={`${FILE_INPUT_ID}-error`} className={errorClass}>
                    {fileError}
                  </span>
                )}
              </div>

              <div className="grid gap-3 sm:col-span-2">
                {sendError && (
                  <p role="alert" className={errorClass}>
                    {sendError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={siteButtonClass(
                    "primary",
                    "justify-center gap-2.5 text-base font-medium disabled:opacity-70",
                  )}
                >
                  {isSubmitting && (
                    <Loader2 className="size-4.5 animate-spin" />
                  )}
                  {isSubmitting ? t("sending") : t("submit")}
                </button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
