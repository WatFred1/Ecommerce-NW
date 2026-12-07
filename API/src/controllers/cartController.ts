import type { RequestHandler } from "express";
import { getAuth } from "../middlewares/autenticate.js";
import {
  addCartItem,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "../services/cartService.js";
import type { AddCartItemInput, UpdateCartItemInput } from "../validators/cart.schema.js";

export const showCart: RequestHandler = async (_req, res) => {
  const auth = getAuth(res);
  const cart = await getCart(auth.userId);

  res.status(200).json({
    success: true,
    data: cart,
  });
};

export const storeCartItem: RequestHandler = async (_req, res) => {
  const auth = getAuth(res);
  const body = res.locals.validated?.body as AddCartItemInput;
  const cart = await addCartItem(auth.userId, body.product_id, body.quantity);

  res.status(201).json({
    success: true,
    data: cart,
  });
};

export const patchCartItem: RequestHandler = async (_req, res) => {
  const auth = getAuth(res);
  const params = res.locals.validated?.params as { productId: number };
  const body = res.locals.validated?.body as UpdateCartItemInput;
  const cart = await updateCartItem(auth.userId, params.productId, body.quantity);

  res.status(200).json({
    success: true,
    data: cart,
  });
};

export const destroyCartItem: RequestHandler = async (_req, res) => {
  const auth = getAuth(res);
  const params = res.locals.validated?.params as { productId: number };
  const cart = await removeCartItem(auth.userId, params.productId);

  res.status(200).json({
    success: true,
    data: cart,
  });
};

export const destroyCart: RequestHandler = async (_req, res) => {
  const auth = getAuth(res);
  const cart = await clearCart(auth.userId);

  res.status(200).json({
    success: true,
    data: cart,
  });
};
