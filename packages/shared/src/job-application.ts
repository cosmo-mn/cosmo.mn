import { z } from "zod";
import { localeSchema } from "./locales";

export const GENDERS = ["male", "female"] as const;

export const MARITAL_STATUSES = ["single", "married"] as const;

export const PLANNED_TENURES = [
  "lessThanYear",
  "oneToThree",
  "threeToFive",
  "overFive",
] as const;

export const APPLICATION_DISTRICTS = [
  "bayangol",
  "bayanzurkh",
  "songinokhairkhan",
  "sukhbaatar",
  "khanUul",
  "chingeltei",
  "nalaikh",
  "baganuur",
  "bagakhangai",
  "countryside",
] as const;

export const APPLICATION_LANGUAGES = [
  "english",
  "russian",
  "chinese",
  "korean",
  "japanese",
  "german",
] as const;

export const LANGUAGE_LEVELS = ["beginner", "intermediate", "advanced"] as const;

export const APPLICATION_SOFTWARE = [
  "MS Word",
  "Excel",
  "PowerPoint",
  "1С / ERP",
  "Photoshop",
  "AutoCAD",
] as const;

export const START_OPTIONS = ["now", "twoWeeks", "oneMonth", "custom"] as const;

export const MAX_PHOTO_BYTES = 1024 * 1024;
export const PHOTO_MIME_TYPES = ["image/jpeg", "image/png"] as const;

const text = (max: number) => z.string().trim().max(max);

export const MAX_TRAININGS = 3;

const trainingSchema = z.object({
  institution: text(200),
  country: text(100),
  field: text(200),
  certificateNumber: text(100),
  from: text(10),
  to: text(10),
});

const languageSkillSchema = z.object({
  language: z.enum(APPLICATION_LANGUAGES),
  level: z.enum(LANGUAGE_LEVELS).nullable(),
  examScore: text(100),
});

const previousJobSchema = z.object({
  company: text(200),
  role: text(200),
  from: text(10),
  to: text(10),
  isCurrent: z.boolean(),
  leaveReason: text(500),
});

export const jobApplicationSchema = z.object({
  locale: localeSchema,
  expectedSalary: text(100),
  plannedTenure: z.enum(PLANNED_TENURES).nullable(),
  lastName: text(100).min(1),
  firstName: text(100).min(1),
  age: z.number().int().positive().max(99),
  gender: z.enum(GENDERS),
  registerNumber: text(20),
  birthPlace: text(100),
  maritalStatus: z.enum(MARITAL_STATUSES).nullable(),
  phone: z.string().regex(/^\d{8}$/),
  email: z.union([z.literal(""), z.email().max(200)]),
  district: z.enum(APPLICATION_DISTRICTS).nullable(),
  khoroo: text(200),
  building: text(200),
  unit: text(50),
  education: z
    .object({
      school: text(200).min(1),
      location: text(200),
      degree: text(200).min(1),
      diplomaNumber: text(100),
      from: text(10).min(1),
      to: text(10),
      isStudying: z.boolean(),
    })
    .refine((education) => education.isStudying || education.to !== ""),
  trainings: z.array(trainingSchema).max(MAX_TRAININGS),
  hasNoExperience: z.boolean(),
  previousJobs: z.array(previousJobSchema).max(2),
  languages: z.array(languageSkillSchema).max(APPLICATION_LANGUAGES.length),
  software: z.array(z.enum(APPLICATION_SOFTWARE)).max(APPLICATION_SOFTWARE.length),
  otherSoftware: text(300),
  startOption: z.enum(START_OPTIONS).nullable(),
  startDate: z.union([z.literal(""), z.iso.date()]),
});

export type JobApplicationInput = z.infer<typeof jobApplicationSchema>;

export const MAX_CV_BYTES = 10 * 1024 * 1024;
export const CV_FILE_EXTENSIONS = [".pdf", ".doc", ".docx"] as const;

export const cvApplicationSchema = z.object({
  locale: localeSchema,
  name: text(200).min(1),
  phone: z.string().regex(/^\d{8}$/),
  email: z.email().max(200),
});

export type CvApplicationInput = z.infer<typeof cvApplicationSchema>;
export type CvFileExtension = (typeof CV_FILE_EXTENSIONS)[number];
export type Gender = (typeof GENDERS)[number];
export type MaritalStatus = (typeof MARITAL_STATUSES)[number];
export type PlannedTenure = (typeof PLANNED_TENURES)[number];
export type ApplicationDistrict = (typeof APPLICATION_DISTRICTS)[number];
export type ApplicationLanguage = (typeof APPLICATION_LANGUAGES)[number];
export type LanguageLevel = (typeof LANGUAGE_LEVELS)[number];
export type ApplicationSoftware = (typeof APPLICATION_SOFTWARE)[number];
export type StartOption = (typeof START_OPTIONS)[number];
