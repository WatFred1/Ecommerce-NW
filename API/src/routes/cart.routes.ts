import { Router } from "express";
import { authenticate } from "../middlewares/autenticate.js";
import { validateRequest } from "../middlewares/valideteRequest.js";
import {
  destroyCart,
  destroyCartItem,
  patchCartItem,
  showCart,
  storeCartItem,
} from "../controllers/cartController.js";
import {
  addCartItemSchema,
  cartProductParamsSchema,
  updateCartItemSchema,
} from "../validators/cart.schema.js";

const router = Router();

router.use(authenticate);

router.get("/", showCart);

router.post(
  "/items",
  validateRequest({ body: addCartItemSchema }),
  storeCartItem
);

router.patch(
  "/items/:productId",
  validateRequest({ params: cartProductParamsSchema, body: updateCartItemSchema }),
  patchCartItem
);

router.delete(
  "/items/:productId",
  validateRequest({ params: cartProductParamsSchema }),
  destroyCartItem
);

router.delete("/", destroyCart);

export default router;
