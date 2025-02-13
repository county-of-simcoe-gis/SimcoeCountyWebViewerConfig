import { z } from "zod";

export const searchSettingsSchema = z.object({
  hideSearch: z.boolean().optional(),
  placeHolder: z.string().optional(),
  hideTypes: z.boolean().optional(),
  municipality: z.string().min(1, "Municipality is required").optional(),
  defaultSearchType: z
    .object({
      label: z.string(),
      value: z.string(),
    })
    .optional(),
});
