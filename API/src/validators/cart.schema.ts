import { z } from "zod";

export const addCartItemSchema = z.strictObject({
  product_id: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(99).default(1),
});

export const updateCartItemSchema = z.strictObject({
  quantity: z.coerce.number().int().min(0).max(99),
});

export const cartProductParamsSchema = z.object({
  productId: z.coerce.number().int().positive(),
});

export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
