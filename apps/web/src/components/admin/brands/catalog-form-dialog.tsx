"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { CreateCatalogInput } from "@cosmo/shared";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { FormField } from "@/components/admin/form-field";
import { TranslationTabs } from "@/components/admin/translation-tabs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSaveCatalog } from "@/lib/queries/catalogs";
import {
  emptyTranslations,
  formToTranslations,
  isTranslationFilled,
  translationsToForm,
} from "@/lib/translations";
import type { Catalog, Media } from "@/lib/types";
import { uploadMedia } from "@/lib/upload";
import { PdfField } from "./pdf-field";

type CatalogTranslationValues = {
  title: string;
};

const EMPTY_TRANSLATION: CatalogTranslationValues = { title: "" };

const translationSchema = z.object({
  title: z.string().trim().max(100, "100 тэмдэгтээс ихгүй"),
});

const catalogFormSchema = z.object({
  pdf: z
    .custom<File | Media | null>()
    .refine((pdf) => pdf !== null, "PDF файл сонгоно уу"),
  isVisible: z.boolean(),
  translations: z
    .object({
      mn: translationSchema,
      en: translationSchema,
      zh: translationSchema,
    })
    .superRefine((translations, context) => {
      if (translations.mn.title.trim() === "") {
        context.addIssue({
          code: "custom",
          path: ["mn", "title"],
          message: "Нэр заавал",
        });
      }
    }),
});

type CatalogFormInput = z.input<typeof catalogFormSchema>;
type CatalogFormValues = z.output<typeof catalogFormSchema>;

function defaultValues(catalog: Catalog | null): CatalogFormInput {
  if (!catalog) {
    return {
      pdf: null,
      isVisible: true,
      translations: emptyTranslations(EMPTY_TRANSLATION),
    };
  }

  return {
    pdf: catalog.file,
    isVisible: catalog.isVisible,
    translations: translationsToForm(catalog.translations, EMPTY_TRANSLATION),
  };
}

function toInput(
  values: CatalogFormValues,
  fileId: number,
): CreateCatalogInput {
  return {
    fileId,
    isVisible: values.isVisible,
    translations: formToTranslations(
      values.translations,
    ) as CreateCatalogInput["translations"],
  };
}

async function uploadIfNew(
  pdf: File | Media,
  onProgress: (percent: number) => void,
) {
  if (pdf instanceof File) {
    const uploaded = await uploadMedia(pdf, onProgress);
    return uploaded.id;
  }

  return pdf.id;
}

interface CatalogFormProps {
  catalog: Catalog | null;
  onDone: () => void;
}

function CatalogForm({ catalog, onDone }: CatalogFormProps) {
  const saveCatalog = useSaveCatalog();
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CatalogFormInput, unknown, CatalogFormValues>({
    resolver: zodResolver(catalogFormSchema),
    defaultValues: defaultValues(catalog),
  });

  const translations = useWatch({ control, name: "translations" });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const fileId = await uploadIfNew(values.pdf, setUploadProgress);
      setUploadProgress(null);

      await saveCatalog.mutateAsync({
        id: catalog?.id,
        input: toInput(values, fileId),
      });
      toast.success(catalog ? "Каталог хадгалагдлаа" : "Каталог нэмэгдлээ");
      onDone();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Алдаа гарлаа");
    } finally {
      setUploadProgress(null);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6">
      <FormField
        label="PDF файл"
        htmlFor="catalog-pdf"
        required
        error={errors.pdf?.message}
        hint="Сайтын цэснээс дарахад энэ файл ном шиг эргүүлдэг цонхонд нээгдэнэ"
      >
        <Controller
          control={control}
          name="pdf"
          render={({ field }) => (
            <PdfField
              id="catalog-pdf"
              value={field.value}
              onChange={field.onChange}
              invalid={Boolean(errors.pdf)}
            />
          )}
        />
      </FormField>

      <TranslationTabs
        hasError={(locale) => Boolean(errors.translations?.[locale])}
        isFilled={(locale) => isTranslationFilled(translations[locale])}
      >
        {(locale) => (
          <FormField
            label="Нэр"
            htmlFor={`catalog-title-${locale}`}
            required={locale === "mn"}
            hint={
              locale === "mn"
                ? "Цэсэнд харагдана. Жишээ нь: Ахуйн бүтээгдэхүүн, Хүнсний бүтээгдэхүүн"
                : "Хоосон бол монгол нэр нь харагдана"
            }
            error={errors.translations?.[locale]?.title?.message}
          >
            <Input
              id={`catalog-title-${locale}`}
              aria-invalid={Boolean(errors.translations?.[locale]?.title)}
              {...register(`translations.${locale}.title`)}
            />
          </FormField>
        )}
      </TranslationTabs>

      <Controller
        control={control}
        name="isVisible"
        render={({ field }) => (
          <div className="flex items-center gap-3">
            <Switch
              id="catalog-visible"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
            <Label htmlFor="catalog-visible">Сайт дээр харуулах</Label>
          </div>
        )}
      />

      <DialogFooter>
        <Button
          variant="outline"
          type="button"
          disabled={isSubmitting}
          onClick={onDone}
        >
          Болих
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {uploadProgress === null
            ? "Хадгалах"
            : `PDF оруулж байна ${uploadProgress}%`}
        </Button>
      </DialogFooter>
    </form>
  );
}

interface CatalogFormDialogProps {
  catalog: Catalog | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CatalogFormDialog({
  catalog,
  open,
  onOpenChange,
}: CatalogFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {catalog ? "Каталог засах" : "Шинэ каталог"}
          </DialogTitle>
        </DialogHeader>
        {open && (
          <CatalogForm
            key={catalog?.id ?? "new"}
            catalog={catalog}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
