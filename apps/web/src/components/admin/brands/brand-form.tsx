"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  BRAND_CATEGORIES,
  COUNTRY_CODES,
  MAX_BRAND_IMAGES,
  slugify,
  slugSchema,
  type CreateBrandInput,
} from "@cosmo/shared";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { FormField } from "@/components/admin/form-field";
import { DEFAULT_FRAME_PREVIEWS } from "@/components/admin/media/image-frame-dialog";
import { MediaField } from "@/components/admin/media/media-field";
import { MediaListField } from "@/components/admin/media/media-list-field";
import { SaveBar } from "@/components/admin/save-bar";
import { TranslationTabs } from "@/components/admin/translation-tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import { BRAND_CATEGORY_LABELS } from "@/lib/brand-categories";
import { useCreateBrand, useUpdateBrand } from "@/lib/queries/brands";
import {
  emptyTranslations,
  formToTranslations,
  isTranslationFilled,
  translationsToForm,
} from "@/lib/translations";
import type { Brand, BrandCategory, Media } from "@/lib/types";
import { CountrySelect } from "./country-select";

type BrandTranslationValues = {
  name: string;
  productTypes: string;
  summary: string;
};

const MIN_COVER_WIDTH = 1200;

function isLowResolution(media: Media) {
  return media.width !== null && media.width < MIN_COVER_WIDTH;
}

const EMPTY_TRANSLATION: BrandTranslationValues = {
  name: "",
  productTypes: "",
  summary: "",
};

const translationSchema = z.object({
  name: z.string().trim().max(200),
  productTypes: z.string().trim().max(300),
  summary: z.string().trim().max(1000),
});

const brandFormSchema = z.object({
  slug: slugSchema,
  categories: z
    .array(z.enum(BRAND_CATEGORIES))
    .min(1, "Дор хаяж нэг ангилал сонгоно уу"),
  logo: z.custom<Media | null>(),
  cover: z.custom<Media | null>(),
  images: z.custom<Media[]>(),
  originCountry: z.union([z.literal(""), z.enum(COUNTRY_CODES)]),
  isPublished: z.boolean(),
  translations: z
    .object({
      mn: translationSchema,
      en: translationSchema,
      zh: translationSchema,
    })
    .superRefine((translations, context) => {
      for (const locale of ["mn", "en", "zh"] as const) {
        const values = translations[locale];
        const isRequired = locale === "mn" || isTranslationFilled(values);

        if (isRequired && values.name.trim() === "") {
          context.addIssue({
            code: "custom",
            path: [locale, "name"],
            message: locale === "mn" ? "Нэр заавал" : "Нэр бичнэ үү",
          });
        }
      }
    }),
});

type BrandFormValues = z.infer<typeof brandFormSchema>;

function defaultValues(brand: Brand | null): BrandFormValues {
  if (!brand) {
    return {
      slug: "",
      categories: [],
      logo: null,
      cover: null,
      images: [],
      originCountry: "",
      isPublished: false,
      translations: emptyTranslations(EMPTY_TRANSLATION),
    };
  }

  return {
    slug: brand.slug,
    categories: brand.categories,
    logo: brand.logo,
    cover: brand.cover,
    images: brand.images.map((image) => image.media),
    originCountry: brand.originCountry ?? "",
    isPublished: brand.isPublished,
    translations: translationsToForm(brand.translations, EMPTY_TRANSLATION),
  };
}

function toInput(values: BrandFormValues): CreateBrandInput {
  return {
    slug: values.slug,
    categories: values.categories,
    logoId: values.logo?.id ?? null,
    coverId: values.cover?.id ?? null,
    imageIds: values.images.map((media) => media.id),
    originCountry: values.originCountry || null,
    isPublished: values.isPublished,
    translations: formToTranslations(
      values.translations,
    ) as CreateBrandInput["translations"],
  };
}

function toggleCategory(
  categories: BrandCategory[],
  category: BrandCategory,
  checked: boolean,
) {
  const next = checked
    ? [...categories, category]
    : categories.filter((item) => item !== category);

  return BRAND_CATEGORIES.filter((item) => next.includes(item));
}

interface BrandFormProps {
  brand: Brand | null;
  onCreated?: (brand: Brand) => void;
}

export function BrandForm({ brand, onCreated }: BrandFormProps) {
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const isPending = createBrand.isPending || updateBrand.isPending;
  const {
    control,
    register,
    handleSubmit,
    setError,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<BrandFormValues>({
    resolver: zodResolver(brandFormSchema),
    defaultValues: defaultValues(brand),
  });

  const translations = useWatch({ control, name: "translations" });
  const slug = useWatch({ control, name: "slug" });

  const onError = (error: Error) => {
    if (error instanceof ApiError && error.status === 409) {
      setError("slug", { message: "Ийм нэртэй брэнд аль хэдийн байна" });
    }

    toast.error(error.message);
  };

  const submit = handleSubmit((values) => {
    const input = toInput(values);

    if (brand) {
      updateBrand.mutate(
        { id: brand.id, input },
        {
          onSuccess: () => {
            reset(values);
            toast.success("Брэнд хадгалагдлаа");
          },
          onError,
        },
      );
      return;
    }

    createBrand.mutate(input, {
      onSuccess: (createdBrand) => {
        toast.success("Брэнд үүслээ. Одоо бүтээгдэхүүн, хэсгүүдээ нэмнэ үү");
        onCreated?.(createdBrand);
      },
      onError,
    });
  });

  return (
    <form onSubmit={submit} noValidate className="grid max-w-3xl gap-8">
      <TranslationTabs
        hasError={(locale) =>
          Boolean(errors.translations?.[locale]) ||
          (locale === "mn" && Boolean(errors.slug))
        }
        isFilled={(locale) => isTranslationFilled(translations[locale])}
      >
        {(locale) => (
          <>
            <FormField
              label="Брэндийн нэр"
              htmlFor={`brand-name-${locale}`}
              required={locale === "mn"}
              error={
                errors.translations?.[locale]?.name?.message ??
                (locale === "mn" ? errors.slug?.message : undefined)
              }
            >
              <Input
                id={`brand-name-${locale}`}
                aria-invalid={Boolean(errors.translations?.[locale]?.name)}
                {...register(`translations.${locale}.name`, {
                  onChange: (event) => {
                    if (locale === "mn" && brand === null) {
                      setValue("slug", slugify(event.target.value));
                    }
                  },
                })}
              />
            </FormField>
            <FormField
              label="Бүтээгдэхүүний төрөл"
              htmlFor={`brand-product-types-${locale}`}
              hint="Брэндүүдийн хуудсанд нэрийн доор гарна. Жишээ: Соус, кетчуп, нөөшилсөн ногоо"
              error={errors.translations?.[locale]?.productTypes?.message}
            >
              <Input
                id={`brand-product-types-${locale}`}
                aria-invalid={Boolean(
                  errors.translations?.[locale]?.productTypes,
                )}
                {...register(`translations.${locale}.productTypes`)}
              />
            </FormField>
            <FormField
              label="Товч танилцуулга"
              htmlFor={`brand-summary-${locale}`}
              hint="Брэндийн хуудасны эхэнд гарна. 1–3 өгүүлбэр"
              error={errors.translations?.[locale]?.summary?.message}
            >
              <Textarea
                id={`brand-summary-${locale}`}
                rows={3}
                aria-invalid={Boolean(errors.translations?.[locale]?.summary)}
                {...register(`translations.${locale}.summary`)}
              />
            </FormField>
          </>
        )}
      </TranslationTabs>

      <FormField
        label="Ангилал"
        htmlFor="brand-category-FOOD"
        required
        hint="Нэг брэнд хэд хэдэн ангилалд багтаж болно"
        error={errors.categories?.message}
      >
        <Controller
          control={control}
          name="categories"
          render={({ field }) => (
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              {BRAND_CATEGORIES.map((category) => (
                <div key={category} className="flex items-center gap-2">
                  <Checkbox
                    id={`brand-category-${category}`}
                    checked={field.value.includes(category)}
                    aria-invalid={Boolean(errors.categories)}
                    onCheckedChange={(checked) =>
                      field.onChange(
                        toggleCategory(field.value, category, checked),
                      )
                    }
                  />
                  <Label htmlFor={`brand-category-${category}`}>
                    {BRAND_CATEGORY_LABELS[category]}
                  </Label>
                </div>
              ))}
            </div>
          )}
        />
      </FormField>

      <FormField
        label="Гарал үүслийн улс"
        htmlFor="brand-country"
        hint="Нүүр хуудасны газрын зураг дээр энэ улсаас Монгол руу шугам татагдана"
      >
        <Controller
          control={control}
          name="originCountry"
          render={({ field }) => (
            <CountrySelect
              id="brand-country"
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </FormField>

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField
          label="Лого"
          htmlFor="brand-logo"
          hint="Тунгалаг дэвсгэртэй PNG тохиромжтой"
        >
          <Controller
            control={control}
            name="logo"
            render={({ field }) => (
              <MediaField
                value={field.value}
                onChange={field.onChange}
                pickerTitle="Лого сонгох"
                removable
              />
            )}
          />
        </FormField>
        <FormField
          label="Бүх бүтээгдэхүүний зураг"
          htmlFor="brand-cover"
          hint="Брэндийн бүх бүтээгдэхүүн нэг дор байгаа зураг. Брэндүүд хуудасны баннерт болон брэндийн хуудсанд бүтнээрээ гарна. Бүх брэндэд ижил 16:9 харьцаатай (жишээ нь 1920×1080) зураг оруулбал баннер жигд харагдана"
        >
          <Controller
            control={control}
            name="cover"
            render={({ field }) => (
              <>
                <MediaField
                  value={field.value}
                  onChange={field.onChange}
                  pickerTitle="Бүх бүтээгдэхүүний зураг сонгох"
                  removable
                  framePreviews={DEFAULT_FRAME_PREVIEWS}
                />
                {field.value && isLowResolution(field.value) && (
                  <p className="text-sm text-amber-700 dark:text-amber-400">
                    Зураг жижиг байна ({field.value.width}×{field.value.height}
                    ). Сайтад бүдэг харагдана, {MIN_COVER_WIDTH}px-ээс өргөн
                    зураг оруулна уу.
                  </p>
                )}
              </>
            )}
          />
        </FormField>
      </div>

      <FormField
        label="Нэмэлт зургууд"
        htmlFor="brand-images"
        hint={`Брэндийн хуудсанд «Бүх бүтээгдэхүүний зураг»-ийн дараа хажуу тийш гулсаж харагдана. Тэр зурагтай ижил харьцаатай зураг оруулбал тайрагдахгүй. Хамгийн ихдээ ${MAX_BRAND_IMAGES} зураг, сумаар дарааллыг нь солино`}
      >
        <Controller
          control={control}
          name="images"
          render={({ field }) => (
            <MediaListField
              value={field.value}
              onChange={field.onChange}
              max={MAX_BRAND_IMAGES}
              pickerTitle="Нэмэлт зураг сонгох"
            />
          )}
        />
      </FormField>

      <Controller
        control={control}
        name="isPublished"
        render={({ field }) => (
          <div className="flex items-start gap-3">
            <Switch
              id="brand-published"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
            <div className="grid gap-1">
              <Label htmlFor="brand-published">Сайт дээр нийтлэх</Label>
              <p className="text-sm text-muted-foreground">
                Унтраалттай үед ноорог хэвээр үлдэнэ.{" "}
                {slug &&
                  `Нийтэлсний дараа cosmo.mn/brands/${slug} хаягаар харагдана.`}
              </p>
            </div>
          </div>
        )}
      />

      <SaveBar
        isNew={brand === null}
        isDirty={isDirty}
        isPending={isPending}
        createLabel="Брэнд үүсгэх"
      />
    </form>
  );
}
