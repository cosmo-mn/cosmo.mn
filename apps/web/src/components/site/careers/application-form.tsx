"use client";

import {
  APPLICATION_DISTRICTS,
  APPLICATION_LANGUAGES,
  APPLICATION_SOFTWARE,
  GENDERS,
  LANGUAGE_LEVELS,
  MARITAL_STATUSES,
  MAX_TRAININGS,
  PLANNED_TENURES,
  START_OPTIONS,
  type ApplicationDistrict,
  type ApplicationLanguage,
  type ApplicationSoftware,
  type Gender,
  type JobApplicationInput,
  type LanguageLevel,
  type MaritalStatus,
  type PlannedTenure,
  type StartOption,
} from "@cosmo/shared";
import { ArrowRight, Check, Loader2, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  errorClass,
  formButtonClass,
  inputClass,
  labelClass,
} from "@/components/site/form-styles";
import { siteButtonClass } from "@/components/site/site-button";
import { Link } from "@/i18n/navigation";
import { apiUrl } from "@/lib/api";
import { JOBS_PATH } from "@/lib/site-links";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  Checkbox,
  ChipGroup,
  RadioChips,
  SelectField,
  TextField,
} from "./form-fields";
import { PhotoField, type Photo } from "./photo-field";

interface LanguageSkill {
  language: ApplicationLanguage;
  level: LanguageLevel | "";
  examScore: string;
}

interface Training {
  institution: string;
  country: string;
  field: string;
  certificateNumber: string;
  from: string;
  to: string;
}

interface PreviousJob {
  company: string;
  role: string;
  from: string;
  to: string;
  isCurrent: boolean;
  leaveReason: string;
}

interface Draft {
  expectedSalary: string;
  plannedTenure: PlannedTenure | "";
  lastName: string;
  firstName: string;
  age: string;
  gender: Gender | "";
  registerNumber: string;
  birthPlace: string;
  maritalStatus: MaritalStatus | "";
  phone: string;
  email: string;
  district: ApplicationDistrict | "";
  khoroo: string;
  building: string;
  unit: string;
  school: string;
  schoolLocation: string;
  degree: string;
  diplomaNumber: string;
  studyFrom: string;
  studyTo: string;
  isStudying: boolean;
  hasNoExperience: boolean;
  trainings: Training[];
  previousJobs: PreviousJob[];
  languages: LanguageSkill[];
  software: ApplicationSoftware[];
  otherSoftware: string;
  startOption: StartOption | "";
  startDate: string;
}

type TextKey = {
  [Key in keyof Draft]: Draft[Key] extends string ? Key : never;
}[keyof Draft];

const EMPTY_TRAINING: Training = {
  institution: "",
  country: "",
  field: "",
  certificateNumber: "",
  from: "",
  to: "",
};

const EMPTY_JOB: PreviousJob = {
  company: "",
  role: "",
  from: "",
  to: "",
  isCurrent: false,
  leaveReason: "",
};

const EMPTY_DRAFT: Draft = {
  expectedSalary: "",
  plannedTenure: "",
  lastName: "",
  firstName: "",
  age: "",
  gender: "",
  registerNumber: "",
  birthPlace: "",
  maritalStatus: "",
  phone: "",
  email: "",
  district: "",
  khoroo: "",
  building: "",
  unit: "",
  school: "",
  schoolLocation: "",
  degree: "",
  diplomaNumber: "",
  studyFrom: "",
  studyTo: "",
  isStudying: false,
  hasNoExperience: false,
  trainings: [],
  previousJobs: [EMPTY_JOB],
  languages: [],
  software: [],
  otherSoftware: "",
  startOption: "",
  startDate: "",
};

const MAX_PREVIOUS_JOBS = 2;
const PHONE_DIGITS = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const YEAR_MONTH_LENGTH = 7;
const YEAR_MONTH_PATTERN = /^(19|20)\d{2}\.(0[1-9]|1[0-2])$/;
const TOO_MANY_REQUESTS = 429;
const NOT_FOUND = 404;

const CHECKED_FIELDS = [
  "photo",
  "lastName",
  "firstName",
  "age",
  "gender",
  "phone",
  "email",
  "school",
  "degree",
  "studyFrom",
  "studyTo",
] as const;

function draftStorageKey(jobSlug: string) {
  return `anket-draft-v2:${jobSlug}`;
}

function readDraft(jobSlug: string): Draft {
  try {
    const saved = sessionStorage.getItem(draftStorageKey(jobSlug));
    return saved ? { ...EMPTY_DRAFT, ...JSON.parse(saved) } : EMPTY_DRAFT;
  } catch {
    return EMPTY_DRAFT;
  }
}

function saveDraft(jobSlug: string, draft: Draft | null) {
  try {
    if (draft) {
      sessionStorage.setItem(draftStorageKey(jobSlug), JSON.stringify(draft));
    } else {
      sessionStorage.removeItem(draftStorageKey(jobSlug));
    }
  } catch {
    return;
  }
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function formatPhone(phone: string) {
  const digits = digitsOnly(phone);
  return `${digits.slice(0, 4)} ${digits.slice(4)}`;
}

function isValidAge(value: string) {
  const age = Number(value.trim());
  return Number.isInteger(age) && age > 0;
}

function isValidYearMonth(value: string) {
  return YEAR_MONTH_PATTERN.test(value);
}

function toggleValue<T extends string>(list: T[], value: T) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function toInput(draft: Draft, locale: Locale): JobApplicationInput {
  return {
    locale,
    expectedSalary: draft.expectedSalary.trim(),
    plannedTenure: draft.plannedTenure || null,
    lastName: draft.lastName.trim(),
    firstName: draft.firstName.trim(),
    age: Number(draft.age.trim()),
    gender: draft.gender as Gender,
    registerNumber: draft.registerNumber.trim(),
    birthPlace: draft.birthPlace.trim(),
    maritalStatus: draft.maritalStatus || null,
    phone: digitsOnly(draft.phone),
    email: draft.email.trim(),
    district: draft.district || null,
    khoroo: draft.khoroo,
    building: draft.building,
    unit: draft.unit,
    education: {
      school: draft.school,
      location: draft.schoolLocation,
      degree: draft.degree,
      diplomaNumber: draft.diplomaNumber,
      from: draft.studyFrom,
      to: draft.isStudying ? "" : draft.studyTo,
      isStudying: draft.isStudying,
    },
    trainings: draft.trainings.filter((training) =>
      Object.values(training).some((value) => value.trim() !== ""),
    ),
    hasNoExperience: draft.hasNoExperience,
    previousJobs: draft.hasNoExperience
      ? []
      : draft.previousJobs.map((job) => ({
          ...job,
          to: job.isCurrent ? "" : job.to,
          leaveReason: job.isCurrent ? "" : job.leaveReason,
        })),
    languages: draft.languages.map((skill) => ({
      ...skill,
      level: skill.level || null,
    })),
    software: draft.software,
    otherSoftware: draft.otherSoftware,
    startOption: draft.startOption || null,
    startDate: draft.startOption === "custom" ? draft.startDate : "",
  };
}

interface FormSectionProps {
  id: string;
  number: number;
  title: string;
  note?: string;
  children: React.ReactNode;
}

function FormSection({ id, number, title, note, children }: FormSectionProps) {
  const headingId = `anket-section-${id}`;

  return (
    <section aria-labelledby={headingId} className="grid gap-6">
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-control bg-brand-100 px-5 py-3">
        <h2
          id={headingId}
          className="font-display text-[15px] font-semibold tracking-[0.06em] text-brand-700 uppercase"
        >
          {number}. {title}
        </h2>
        {note && <span className="text-[13px] text-ink-2">{note}</span>}
      </div>
      {children}
    </section>
  );
}

interface ApplicationFormProps {
  jobSlug: string;
  jobTitle: string;
  contactPhone: string | null;
}

const subscribeToNothing = () => () => {};

export function ApplicationForm(props: ApplicationFormProps) {
  const isBrowser = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  if (!isBrowser) {
    return <div aria-hidden className="min-h-[70vh]" />;
  }

  return <ApplicationFormContent {...props} />;
}

function ApplicationFormContent({
  jobSlug,
  jobTitle,
  contactPhone,
}: ApplicationFormProps) {
  const t = useTranslations("careers.form");
  const locale = useLocale() as Locale;
  const doneHeadingRef = useRef<HTMLHeadingElement>(null);

  const [draft, setDraft] = useState<Draft>(() => readDraft(jobSlug));
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (!isDone) {
      saveDraft(jobSlug, draft);
    }
  }, [jobSlug, draft, isDone]);

  useEffect(() => {
    if (isDone) {
      doneHeadingRef.current?.focus();
    }
  }, [isDone]);

  const errors = {
    photo: photo ? null : t("errors.photo"),
    lastName: draft.lastName.trim() ? null : t("errors.lastName"),
    firstName: draft.firstName.trim() ? null : t("errors.firstName"),
    age: isValidAge(draft.age) ? null : t("errors.age"),
    gender: draft.gender ? null : t("errors.gender"),
    phone:
      digitsOnly(draft.phone).length === PHONE_DIGITS
        ? null
        : t("errors.phone"),
    email:
      draft.email.trim() === "" || EMAIL_PATTERN.test(draft.email.trim())
        ? null
        : t("errors.email"),
    school: draft.school.trim() ? null : t("errors.school"),
    degree: draft.degree.trim() ? null : t("errors.degree"),
    studyFrom: isValidYearMonth(draft.studyFrom) ? null : t("errors.studyFrom"),
    studyTo:
      draft.isStudying || isValidYearMonth(draft.studyTo)
        ? null
        : t("errors.studyTo"),
  };
  const invalidFields = CHECKED_FIELDS.filter((field) => errors[field]);
  const visibleError = (key: keyof typeof errors) =>
    showErrors ? errors[key] : null;
  const summaryError =
    showErrors && invalidFields.length > 0
      ? t("errors.summary", { count: invalidFields.length })
      : null;

  const updateDraft = (patch: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...patch }));
  };

  const updateText = (name: string, value: string) => {
    updateDraft({ [name as TextKey]: value });
  };

  const updateTraining = (index: number, patch: Partial<Training>) => {
    setDraft((current) => ({
      ...current,
      trainings: current.trainings.map((training, trainingIndex) =>
        trainingIndex === index ? { ...training, ...patch } : training,
      ),
    }));
  };

  const toggleLanguage = (language: ApplicationLanguage) => {
    setDraft((current) => ({
      ...current,
      languages: current.languages.some(
        (skill) => skill.language === language,
      )
        ? current.languages.filter((skill) => skill.language !== language)
        : [...current.languages, { language, level: "", examScore: "" }],
    }));
  };

  const updateLanguage = (
    language: ApplicationLanguage,
    patch: Partial<LanguageSkill>,
  ) => {
    setDraft((current) => ({
      ...current,
      languages: current.languages.map((skill) =>
        skill.language === language ? { ...skill, ...patch } : skill,
      ),
    }));
  };

  const updateJob = (index: number, patch: Partial<PreviousJob>) => {
    setDraft((current) => ({
      ...current,
      previousJobs: current.previousJobs.map((job, jobIndex) =>
        jobIndex === index ? { ...job, ...patch } : job,
      ),
    }));
  };

  const sendErrorMessage = (status: number | undefined) => {
    if (status === TOO_MANY_REQUESTS) {
      return t("errors.tooMany");
    }

    if (status === NOT_FOUND) {
      return t("errors.closed");
    }

    return contactPhone
      ? t("errors.failedCall", { phone: contactPhone })
      : t("errors.failed");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSendError(null);

    if (invalidFields.length > 0 || !photo) {
      setShowErrors(true);
      document.getElementById(`anket-${invalidFields[0]}`)?.focus();
      return;
    }

    setIsSubmitting(true);

    const body = new FormData();
    body.append("data", JSON.stringify(toInput(draft, locale)));
    body.append("photo", photo.blob, "photo.jpg");

    const response = await fetch(
      apiUrl(`/public/jobs/${encodeURIComponent(jobSlug)}/apply`),
      { method: "POST", body },
    ).catch(() => null);

    setIsSubmitting(false);

    if (response?.ok) {
      saveDraft(jobSlug, null);
      setIsDone(true);
      return;
    }

    setSendError(sendErrorMessage(response?.status));
  };

  if (isDone) {
    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 grid justify-items-start gap-5 rounded-card bg-brand-100 px-6 py-12 duration-500 ease-(--ease-out) md:px-12 md:py-14">
        <span className="flex size-14 items-center justify-center rounded-full bg-brand text-white">
          <Check className="size-7" strokeWidth={2.5} />
        </span>
        <h2
          ref={doneHeadingRef}
          tabIndex={-1}
          className="type-h2 text-ink outline-none"
        >
          {t("thanksTitle", { name: draft.firstName.trim() })}
        </h2>
        <p className="max-w-130 text-base leading-relaxed text-ink-2">
          {t("thanksText", { job: jobTitle, phone: formatPhone(draft.phone) })}
        </p>
        <Link href={JOBS_PATH} className={formButtonClass}>
          {t("otherJobs")}
          <ArrowRight className="size-4.5" />
        </Link>
      </div>
    );
  }

  const isCountryside = draft.district === "countryside";

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-12">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name="expectedSalary"
          label={t("fields.expectedSalary")}
          maxLength={11}
          isNumeric
          format="thousands"
          value={draft.expectedSalary}
          onChange={updateText}
        />
        <SelectField
          name="plannedTenure"
          label={t("fields.plannedTenure")}
          emptyLabel={t("choose")}
          value={draft.plannedTenure}
          onChange={(value) =>
            updateDraft({ plannedTenure: value as PlannedTenure | "" })
          }
          options={PLANNED_TENURES.map((key) => ({
            value: key,
            label: t(`plannedTenures.${key}`),
          }))}
        />
      </div>

      <FormSection id="basic" number={1} title={t("steps.basic")}>
        <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
          <PhotoField
            id="anket-photo"
            photo={photo}
            onChange={setPhoto}
            error={visibleError("photo")}
          />
          <div className="grid content-start gap-5 sm:grid-cols-2">
            <TextField
              name="lastName"
              label={t("fields.lastName")}
              autoComplete="family-name"
              isRequired
              value={draft.lastName}
              onChange={updateText}
              error={visibleError("lastName")}
            />
            <TextField
              name="firstName"
              label={t("fields.firstName")}
              autoComplete="given-name"
              isRequired
              value={draft.firstName}
              onChange={updateText}
              error={visibleError("firstName")}
            />
            <TextField
              name="age"
              label={t("fields.age")}
              maxLength={2}
              isRequired
              isNumeric
              value={draft.age}
              onChange={updateText}
              error={visibleError("age")}
            />
            <RadioChips
              id="anket-gender"
              name="gender"
              label={t("fields.gender")}
              options={GENDERS.map((key) => ({
                value: key,
                label: t(`genders.${key}`),
              }))}
              value={draft.gender}
              onChange={(value) => updateDraft({ gender: value as Gender })}
              isRequired
              error={visibleError("gender")}
            />
            <TextField
              name="registerNumber"
              label={t("fields.registerNumber")}
              maxLength={20}
              value={draft.registerNumber}
              onChange={updateText}
            />
            <TextField
              name="birthPlace"
              label={t("fields.birthPlace")}
              maxLength={100}
              value={draft.birthPlace}
              onChange={updateText}
            />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
          <SelectField
            name="maritalStatus"
            label={t("fields.maritalStatus")}
            emptyLabel={t("choose")}
            value={draft.maritalStatus}
            onChange={(value) =>
              updateDraft({ maritalStatus: value as MaritalStatus | "" })
            }
            options={MARITAL_STATUSES.map((key) => ({
              value: key,
              label: t(`maritalStatuses.${key}`),
            }))}
            className="sm:col-span-2 md:col-span-1"
          />
          <TextField
            name="phone"
            type="tel"
            label={t("fields.phone")}
            autoComplete="tel-national"
            maxLength={PHONE_DIGITS}
            isRequired
            isNumeric
            value={draft.phone}
            onChange={updateText}
            error={visibleError("phone")}
          />
          <TextField
            name="email"
            type="email"
            label={t("fields.email")}
            autoComplete="email"
            maxLength={200}
            value={draft.email}
            onChange={updateText}
            error={visibleError("email")}
          />
        </div>
        <fieldset className="grid gap-2.5">
          <legend className={cn(labelClass, "mb-2.5")}>
            {t("fields.addressGroup")}
          </legend>
          <div
            className={cn(
              "grid grid-cols-6 gap-5",
              isCountryside
                ? "md:grid-cols-[13rem_minmax(0,1fr)_minmax(0,1fr)_7rem]"
                : "md:grid-cols-[13rem_8rem_minmax(0,1fr)_7rem]",
            )}
          >
            <SelectField
              name="district"
              label={t("fields.district")}
              emptyLabel={t("choose")}
              value={draft.district}
              onChange={(value) => {
                const district = value as ApplicationDistrict | "";
                const switchesArea =
                  (district === "countryside") !== isCountryside;
                updateDraft(
                  switchesArea ? { district, khoroo: "" } : { district },
                );
              }}
              options={APPLICATION_DISTRICTS.map((key) => ({
                value: key,
                label: t(`districts.${key}`),
              }))}
              className="col-span-3 md:col-span-1"
            />
            <TextField
              name="khoroo"
              label={isCountryside ? t("fields.soum") : t("fields.khoroo")}
              maxLength={isCountryside ? 200 : 2}
              isNumeric={!isCountryside}
              value={draft.khoroo}
              onChange={updateText}
              className="col-span-3 md:col-span-1"
            />
            <TextField
              name="building"
              label={t("fields.building")}
              autoComplete="address-line1"
              value={draft.building}
              onChange={updateText}
              className="col-span-4 md:col-span-1"
            />
            <TextField
              name="unit"
              label={t("fields.unit")}
              maxLength={6}
              isNumeric
              value={draft.unit}
              onChange={updateText}
              className="col-span-2 md:col-span-1"
            />
          </div>
        </fieldset>
      </FormSection>

      <FormSection id="education" number={2} title={t("steps.education")}>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            name="school"
            label={t("fields.school")}
            maxLength={200}
            isRequired
            value={draft.school}
            onChange={updateText}
            error={visibleError("school")}
          />
          <TextField
            name="schoolLocation"
            label={t("fields.schoolLocation")}
            maxLength={200}
            value={draft.schoolLocation}
            onChange={updateText}
          />
          <TextField
            name="degree"
            label={t("fields.degree")}
            maxLength={200}
            isRequired
            value={draft.degree}
            onChange={updateText}
            error={visibleError("degree")}
          />
          <TextField
            name="diplomaNumber"
            label={t("fields.diplomaNumber")}
            maxLength={100}
            value={draft.diplomaNumber}
            onChange={updateText}
          />
          <TextField
            name="studyFrom"
            label={t("fields.studyFrom")}
            maxLength={YEAR_MONTH_LENGTH}
            format="yearMonth"
            isRequired
            isNumeric
            value={draft.studyFrom}
            onChange={updateText}
            error={visibleError("studyFrom")}
          />
          <TextField
            name="studyTo"
            label={t("fields.studyTo")}
            placeholder={
              draft.isStudying ? t("placeholders.studying") : undefined
            }
            maxLength={YEAR_MONTH_LENGTH}
            format="yearMonth"
            isRequired={!draft.isStudying}
            isNumeric
            disabled={draft.isStudying}
            value={draft.isStudying ? "" : draft.studyTo}
            onChange={updateText}
            error={visibleError("studyTo")}
          />
        </div>
        <Checkbox
          label={t("fields.isStudying")}
          checked={draft.isStudying}
          onChange={(isStudying) => updateDraft({ isStudying })}
        />
        <div className="grid gap-5 pt-6">
          <div className="grid gap-1">
            <h3 className="font-display text-base font-semibold text-ink">
              {t("trainingsTitle")}
            </h3>
            <p className="no-justify text-[13px] text-balance text-ink-2">
              {t("trainingsNote")}
            </p>
          </div>
          {draft.trainings.map((training, index) => (
            <TrainingFields
              key={index}
              index={index}
              training={training}
              onChange={(patch) => updateTraining(index, patch)}
              onRemove={() =>
                updateDraft({
                  trainings: draft.trainings.filter(
                    (_, trainingIndex) => trainingIndex !== index,
                  ),
                })
              }
            />
          ))}
          {draft.trainings.length < MAX_TRAININGS && (
            <button
              type="button"
              onClick={() =>
                updateDraft({
                  trainings: [...draft.trainings, EMPTY_TRAINING],
                })
              }
              className={siteButtonClass(
                "secondary",
                "h-12 w-fit justify-start gap-2.5",
              )}
            >
              <Plus className="size-4.5" />
              {t("addTraining")}
            </button>
          )}
        </div>
      </FormSection>

      <FormSection
        id="experience"
        number={3}
        title={t("steps.experience")}
      >
        <Checkbox
          label={t("fields.noExperience")}
          checked={draft.hasNoExperience}
          onChange={(hasNoExperience) => updateDraft({ hasNoExperience })}
        />
        {!draft.hasNoExperience && (
          <>
            {draft.previousJobs.map((job, index) => (
              <ExperienceFields
                key={index}
                index={index}
                job={job}
                onChange={(patch) => updateJob(index, patch)}
                onRemove={
                  index > 0
                    ? () =>
                        updateDraft({
                          previousJobs: draft.previousJobs.slice(0, index),
                        })
                    : undefined
                }
              />
            ))}
            {draft.previousJobs.length < MAX_PREVIOUS_JOBS && (
              <button
                type="button"
                onClick={() =>
                  updateDraft({
                    previousJobs: [...draft.previousJobs, EMPTY_JOB],
                  })
                }
                className={siteButtonClass(
                  "secondary",
                  "h-12 w-fit justify-start gap-2.5",
                )}
              >
                <Plus className="size-4.5" />
                {t("addJob")}
              </button>
            )}
          </>
        )}
      </FormSection>

      <FormSection id="skills" number={4} title={t("steps.skills")}>
        <div className="grid gap-5">
          <ChipGroup
            label={t("fields.languages")}
            options={APPLICATION_LANGUAGES.map((key) => ({
              value: key,
              label: t(`languages.${key}`),
            }))}
            selected={draft.languages.map((skill) => skill.language)}
            onToggle={(value) => toggleLanguage(value as ApplicationLanguage)}
          />
          {draft.languages.map((skill) => (
            <LanguageFields
              key={skill.language}
              skill={skill}
              onChange={(patch) => updateLanguage(skill.language, patch)}
            />
          ))}
        </div>
        <div className="grid gap-2.5">
          <ChipGroup
            label={t("fields.software")}
            options={APPLICATION_SOFTWARE.map((name) => ({
              value: name,
              label: name,
            }))}
            selected={draft.software}
            onToggle={(value) =>
              updateDraft({
                software: toggleValue(
                  draft.software,
                  value as ApplicationSoftware,
                ),
              })
            }
          />
          <TextField
            name="otherSoftware"
            label={t("fields.otherSoftware")}
            value={draft.otherSoftware}
            onChange={updateText}
          />
        </div>
        <div className="grid gap-2.5">
          <RadioChips
            id="anket-start"
            name="startOption"
            label={t("fields.startDate")}
            options={START_OPTIONS.map((key) => ({
              value: key,
              label: t(`startOptions.${key}`),
            }))}
            value={draft.startOption}
            onChange={(value) =>
              updateDraft({ startOption: value as StartOption })
            }
          />
          {draft.startOption === "custom" && (
            <input
              type="date"
              aria-label={t("fields.startDate")}
              value={draft.startDate}
              onChange={(event) =>
                updateDraft({ startDate: event.target.value })
              }
              className={cn(inputClass, "h-13 max-w-70 py-0")}
            />
          )}
        </div>
      </FormSection>

      <div className="grid justify-items-start gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className={formButtonClass}
        >
          {isSubmitting ? t("sending") : t("submit")}
          {isSubmitting ? (
            <Loader2 className="size-4.5 animate-spin" />
          ) : (
            <ArrowRight className="size-4.5" />
          )}
        </button>
        <div role="alert">
          {(summaryError ?? sendError) && (
            <p className={errorClass}>{summaryError ?? sendError}</p>
          )}
        </div>
      </div>
    </form>
  );
}

interface TrainingFieldsProps {
  index: number;
  training: Training;
  onChange: (patch: Partial<Training>) => void;
  onRemove: () => void;
}

function TrainingFields({
  index,
  training,
  onChange,
  onRemove,
}: TrainingFieldsProps) {
  const t = useTranslations("careers.form");
  const number = index + 1;
  const trainingLabel = t("trainingLabel", { number });
  const fieldName = (field: string) => `training${number}-${field}`;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 grid gap-5 duration-500 ease-(--ease-out)">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold tracking-[0.06em] text-brand uppercase">
          {trainingLabel}
        </span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${t("remove")}: ${trainingLabel}`}
          className={siteButtonClass("ghost", "min-h-11 text-[13px]")}
        >
          {t("remove")}
        </button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name={fieldName("institution")}
          label={t("fields.school")}
          maxLength={200}
          value={training.institution}
          onChange={(_, institution) => onChange({ institution })}
        />
        <TextField
          name={fieldName("country")}
          label={t("fields.trainingCountry")}
          maxLength={100}
          value={training.country}
          onChange={(_, country) => onChange({ country })}
        />
        <TextField
          name={fieldName("field")}
          label={t("fields.trainingField")}
          maxLength={200}
          value={training.field}
          onChange={(_, field) => onChange({ field })}
        />
        <TextField
          name={fieldName("certificate")}
          label={t("fields.certificateNumber")}
          maxLength={100}
          value={training.certificateNumber}
          onChange={(_, certificateNumber) => onChange({ certificateNumber })}
        />
        <TextField
          name={fieldName("from")}
          label={t("fields.studyFrom")}
          maxLength={YEAR_MONTH_LENGTH}
          format="yearMonth"
          isNumeric
          value={training.from}
          onChange={(_, from) => onChange({ from })}
        />
        <TextField
          name={fieldName("to")}
          label={t("fields.studyTo")}
          maxLength={YEAR_MONTH_LENGTH}
          format="yearMonth"
          isNumeric
          value={training.to}
          onChange={(_, to) => onChange({ to })}
        />
      </div>
    </div>
  );
}

interface LanguageFieldsProps {
  skill: LanguageSkill;
  onChange: (patch: Partial<LanguageSkill>) => void;
}

function LanguageFields({ skill, onChange }: LanguageFieldsProps) {
  const t = useTranslations("careers.form");
  const languageName = t(`languages.${skill.language}`);

  return (
    <div
      role="group"
      aria-label={languageName}
      className="animate-in fade-in slide-in-from-bottom-2 grid grid-cols-2 gap-x-3 gap-y-2.5 duration-500 ease-(--ease-out) sm:grid-cols-[7rem_1fr_1fr] sm:items-center sm:gap-5"
    >
      <span className="col-span-2 text-[15px] font-semibold text-ink sm:col-span-1">
        {languageName}
      </span>
      <SelectField
        name={`${skill.language}-level`}
        label={t("fields.languageLevel")}
        emptyLabel={t("choose")}
        value={skill.level}
        onChange={(level) => onChange({ level: level as LanguageLevel | "" })}
        options={LANGUAGE_LEVELS.map((key) => ({
          value: key,
          label: t(`languageLevels.${key}`),
        }))}
      />
      <TextField
        name={`${skill.language}-exam-score`}
        label={t("fields.examScore")}
        maxLength={100}
        value={skill.examScore}
        onChange={(_, examScore) => onChange({ examScore })}
      />
    </div>
  );
}

interface ExperienceFieldsProps {
  index: number;
  job: PreviousJob;
  onChange: (patch: Partial<PreviousJob>) => void;
  onRemove?: () => void;
}

function ExperienceFields({
  index,
  job,
  onChange,
  onRemove,
}: ExperienceFieldsProps) {
  const t = useTranslations("careers.form");
  const number = index + 1;
  const jobLabel = t("jobLabel", { number });
  const fieldName = (field: string) => `job${number}-${field}`;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 grid gap-5 pt-2 duration-500 ease-(--ease-out)">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold tracking-[0.06em] text-brand uppercase">
          {jobLabel}
        </span>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`${t("remove")}: ${jobLabel}`}
            className={siteButtonClass("ghost", "min-h-11 text-[13px]")}
          >
            {t("remove")}
          </button>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name={fieldName("company")}
          label={t("fields.company")}
          value={job.company}
          onChange={(_, company) => onChange({ company })}
        />
        <TextField
          name={fieldName("role")}
          label={t("fields.role")}
          value={job.role}
          onChange={(_, role) => onChange({ role })}
        />
        <TextField
          name={fieldName("from")}
          label={t("fields.from")}
          maxLength={YEAR_MONTH_LENGTH}
          format="yearMonth"
          isNumeric
          value={job.from}
          onChange={(_, from) => onChange({ from })}
        />
        <TextField
          name={fieldName("to")}
          label={t("fields.to")}
          placeholder={job.isCurrent ? t("placeholders.now") : undefined}
          maxLength={YEAR_MONTH_LENGTH}
          format="yearMonth"
          isNumeric
          disabled={job.isCurrent}
          value={job.isCurrent ? "" : job.to}
          onChange={(_, to) => onChange({ to })}
        />
      </div>
      <Checkbox
        label={t("fields.isCurrentJob")}
        checked={job.isCurrent}
        onChange={(isCurrent) => onChange({ isCurrent })}
      />
      {!job.isCurrent && (
        <TextField
          name={fieldName("leave-reason")}
          label={t("fields.leaveReason")}
          maxLength={500}
          value={job.leaveReason}
          onChange={(_, leaveReason) => onChange({ leaveReason })}
        />
      )}
    </div>
  );
}
