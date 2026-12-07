import type { RequestHandler } from "express";
import {
  findCategories,
  findProductById,
  findProducts,
} from "../services/productService.js";
import type { ProductQuery } from "../validators/product.schema.js";

export const listProducts: RequestHandler = async (_req, res) => {
  const query = res.locals.validated?.query as ProductQuery;
  const result = await findProducts(query);

  res.status(200).json({
    success: true,
    data: result.items,
    meta: result.meta,
  });
};

export const getProduct: RequestHandler = async (_req, res) => {
  const params = res.locals.validated?.params as { id: number };
  const product = await findProductById(params.id);

  res.status(200).json({
    success: true,
    data: product,
  });
};

export const listCategories: RequestHandler = async (_req, res) => {
  const categories = await findCategories();

  res.status(200).json({
    success: true,
    data: categories,
  });
};
