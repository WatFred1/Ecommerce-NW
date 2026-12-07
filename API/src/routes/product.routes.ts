import { Router } from "express";
import { validateRequest } from "../middlewares/valideteRequest.js";
import {
  getProduct,
  listProducts,
} from "../controllers/productController.js";
import {
  productIdSchema,
  productQuerySchema,
} from "../validators/product.schema.js";

const router = Router();

router.get("/", validateRequest({ query: productQuerySchema }), listProducts);

router.get("/:id", validateRequest({ params: productIdSchema }), getProduct);

export default router;
