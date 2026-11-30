import { z } from "zod";
import { idSchema, translationsSchema } from "./common";

const catalogFields = z.object({
  fileId: idSchema,
  isVisible: z.boolean(),
  translations: translationsSchema({
    title: z.string().trim().min(1).max(100),
  }),
});

export const createCatalogSchema = catalogFields.extend({
  isVisible: z.boolean().default(true),
});

export const updateCatalogSchema = catalogFields.partial();

export type CreateCatalogInput = z.infer<typeof createCatalogSchema>;
export type UpdateCatalogInput = z.infer<typeof updateCatalogSchema>;
