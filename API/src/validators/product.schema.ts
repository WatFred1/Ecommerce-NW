import { z } from "zod";

export const productIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const productQuerySchema = z
  .object({
    q: z.string().trim().min(1).max(100).optional(),
    category_id: z.coerce.number().int().positive().optional(),
    min_price: z.coerce.number().nonnegative().optional(),
    max_price: z.coerce.number().nonnegative().optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(12),
    sort: z
      .enum(["recent", "price_asc", "price_desc", "name_asc"])
      .default("recent"),
  })
  .refine(
    (value) =>
      value.min_price === undefined ||
      value.max_price === undefined ||
      value.min_price <= value.max_price,
    {
      message: "min_price no puede ser mayor que max_price",
      path: ["min_price"],
    }
  );

export type ProductQuery = z.infer<typeof productQuerySchema>;
