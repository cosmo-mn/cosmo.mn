"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  type CreateWhatsappContactInput,
  isWhatsappNumber,
  WHATSAPP_NUMBER_MESSAGE,
} from "@cosmo/shared";
import { Loader2 } from "lucide-react";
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
import { useSaveWhatsappContact } from "@/lib/queries/whatsapp-contacts";
import {
  emptyTranslations,
  formToTranslations,
  isTranslationFilled,
  translationsToForm,
} from "@/lib/translations";
import type { WhatsappContact } from "@/lib/types";

type ContactTranslationValues = {
  name: string;
};

const EMPTY_TRANSLATION: ContactTranslationValues = { name: "" };

const translationSchema = z.object({ name: z.string().trim().max(100) });

const contactFormSchema = z.object({
  number: z
    .string()
    .trim()
    .max(32)
    .refine(isWhatsappNumber, WHATSAPP_NUMBER_MESSAGE),
  isActive: z.boolean(),
  translations: z
    .object({
      mn: translationSchema,
      en: translationSchema,
      zh: translationSchema,
    })
    .superRefine((translations, context) => {
      if (translations.mn.name.trim() === "") {
        context.addIssue({
          code: "custom",
          path: ["mn", "name"],
          message: "Нэр заавал",
        });
      }
    }),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

function defaultValues(contact: WhatsappContact | null): ContactFormValues {
  if (!contact) {
    return {
      number: "",
      isActive: true,
      translations: emptyTranslations(EMPTY_TRANSLATION),
    };
  }

  return {
    number: contact.number,
    isActive: contact.isActive,
    translations: translationsToForm(contact.translations, EMPTY_TRANSLATION),
  };
}

function toInput(values: ContactFormValues): CreateWhatsappContactInput {
  return {
    number: values.number,
    isActive: values.isActive,
    translations: formToTranslations(
      values.translations,
    ) as CreateWhatsappContactInput["translations"],
  };
}

interface WhatsappContactFormProps {
  contact: WhatsappContact | null;
  onDone: () => void;
}

function WhatsappContactForm({ contact, onDone }: WhatsappContactFormProps) {
  const saveContact = useSaveWhatsappContact();
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: defaultValues(contact),
  });

  const translations = useWatch({ control, name: "translations" });

  const onSubmit = handleSubmit((values) => {
    saveContact.mutate(
      { id: contact?.id, input: toInput(values) },
      {
        onSuccess: () => {
          toast.success(
            contact
              ? "WhatsApp дугаар хадгалагдлаа"
              : "WhatsApp дугаар нэмэгдлээ",
          );
          onDone();
        },
        onError: (error) => toast.error(error.message),
      },
    );
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6">
      <TranslationTabs
        hasError={(locale) => Boolean(errors.translations?.[locale])}
        isFilled={(locale) => isTranslationFilled(translations[locale])}
      >
        {(locale) => (
          <FormField
            label="Албаны нэр"
            htmlFor={`whatsapp-name-${locale}`}
            required={locale === "mn"}
            hint={
              locale === "mn"
                ? "Сайт дээр дугаарын дээр харагдана. Жишээ нь: Борлуулалт, Хүний нөөц"
                : undefined
            }
            error={errors.translations?.[locale]?.name?.message}
          >
            <Input
              id={`whatsapp-name-${locale}`}
              aria-invalid={Boolean(errors.translations?.[locale]?.name)}
              {...register(`translations.${locale}.name`)}
            />
          </FormField>
        )}
      </TranslationTabs>

      <FormField
        label="WhatsApp дугаар"
        htmlFor="whatsapp-number"
        required
        hint="Улсын кодтойгоор. Дарахад энэ дугаартай WhatsApp чат нээгдэнэ"
        error={errors.number?.message}
      >
        <Input
          id="whatsapp-number"
          type="tel"
          placeholder="+976 9911 2233"
          aria-invalid={Boolean(errors.number)}
          {...register("number")}
        />
      </FormField>

      <Controller
        control={control}
        name="isActive"
        render={({ field }) => (
          <div className="flex items-center gap-3">
            <Switch
              id="whatsapp-active"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
            <Label htmlFor="whatsapp-active">Сайт дээр харуулах</Label>
          </div>
        )}
      />

      <DialogFooter>
        <Button variant="outline" type="button" onClick={onDone}>
          Болих
        </Button>
        <Button type="submit" disabled={saveContact.isPending}>
          {saveContact.isPending && <Loader2 className="animate-spin" />}
          Хадгалах
        </Button>
      </DialogFooter>
    </form>
  );
}

interface WhatsappContactFormDialogProps {
  contact: WhatsappContact | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WhatsappContactFormDialog({
  contact,
  open,
  onOpenChange,
}: WhatsappContactFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {contact ? "WhatsApp дугаар засах" : "Шинэ WhatsApp дугаар"}
          </DialogTitle>
        </DialogHeader>
        {open && (
          <WhatsappContactForm
            key={contact?.id ?? "new"}
            contact={contact}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
