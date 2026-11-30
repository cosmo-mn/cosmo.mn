"use client";

import { FileText, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/format";
import type { Media, MediaType } from "@/lib/types";
import { acceptAttribute, validateFile } from "@/lib/upload";

const PDF_TYPES: MediaType[] = ["DOCUMENT"];

interface PdfFieldProps {
  id: string;
  value: File | Media | null;
  onChange: (file: File) => void;
  invalid?: boolean;
}

function PdfName({ value }: { value: File | Media }) {
  if (value instanceof File) {
    return <span className="truncate text-sm font-medium">{value.name}</span>;
  }

  return (
    <a
      href={value.url}
      target="_blank"
      rel="noopener noreferrer"
      className="truncate text-sm font-medium underline-offset-4 hover:underline"
    >
      {value.originalName}
    </a>
  );
}

export function PdfField({
  id,
  value,
  onChange,
  invalid = false,
}: PdfFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const choose = (file: File | undefined) => {
    if (!file) {
      return;
    }

    const validationError = validateFile(file, PDF_TYPES);
    setError(validationError);

    if (!validationError) {
      onChange(file);
    }
  };

  return (
    <div className="grid gap-2">
      <div
        data-invalid={invalid || undefined}
        className="flex items-center gap-3 rounded-lg border p-3 data-invalid:border-destructive"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <FileText className="size-5" />
        </span>

        <div className="grid min-w-0 flex-1 gap-0.5">
          {value ? (
            <>
              <PdfName value={value} />
              <span className="text-xs text-muted-foreground">
                {formatBytes(value.size)}
                {value instanceof File && " · «Хадгалах» дарахад оруулна"}
              </span>
            </>
          ) : (
            <span className="text-sm text-muted-foreground">
              PDF файл, 60MB хүртэл
            </span>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
        >
          <Upload />
          {value ? "Солих" : "PDF сонгох"}
        </Button>

        <input
          id={id}
          ref={inputRef}
          type="file"
          accept={acceptAttribute(PDF_TYPES)}
          className="sr-only"
          onChange={(event) => {
            choose(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
