import { z } from "zod";
import { idSchema, translationsSchema } from "./common";
import { localeSchema } from "./locales";

export const contactSchema = z.object({
  departmentId: idSchema.optional(),
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  phone: z.string().trim().max(30).optional(),
  message: z.string().trim().min(10).max(2000),
  locale: localeSchema,
});

const contactDepartmentFields = z.object({
  email: z.email(),
  isActive: z.boolean(),
  translations: translationsSchema({
    name: z.string().trim().min(1).max(100),
  }),
});

export const createContactDepartmentSchema = contactDepartmentFields.extend({
  isActive: z.boolean().default(true),
});

export const updateContactDepartmentSchema = contactDepartmentFields.partial();

export const WHATSAPP_NUMBER_MESSAGE =
  "Улсын кодтойгоор оруулна уу, жишээ нь +976 9911 2233";

const WHATSAPP_MIN_DIGITS = 8;
const WHATSAPP_MAX_DIGITS = 15;

export function whatsappDigits(number: string) {
  return number.replace(/\D/g, "");
}

export function isWhatsappNumber(value: string) {
  const digitCount = whatsappDigits(value).length;

  return (
    /^\+[\d\s-]+$/.test(value) &&
    digitCount >= WHATSAPP_MIN_DIGITS &&
    digitCount <= WHATSAPP_MAX_DIGITS
  );
}

const whatsappContactFields = z.object({
  number: z
    .string()
    .trim()
    .max(32)
    .refine(isWhatsappNumber, WHATSAPP_NUMBER_MESSAGE),
  isActive: z.boolean(),
  translations: translationsSchema({
    name: z.string().trim().min(1).max(100),
  }),
});

export const createWhatsappContactSchema = whatsappContactFields.extend({
  isActive: z.boolean().default(true),
});

export const updateWhatsappContactSchema = whatsappContactFields.partial();

export type ContactInput = z.infer<typeof contactSchema>;
export type CreateContactDepartmentInput = z.infer<typeof createContactDepartmentSchema>;
export type UpdateContactDepartmentInput = z.infer<typeof updateContactDepartmentSchema>;
export type CreateWhatsappContactInput = z.infer<typeof createWhatsappContactSchema>;
export type UpdateWhatsappContactInput = z.infer<typeof updateWhatsappContactSchema>;
