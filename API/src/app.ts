import express from "express";
import cors from "cors";
import helmet from "helmet";
import { corsOptions } from "./config/cors.js";
import { requestlogger } from "./middlewares/requestLoggr.js";
import authRoutes from "./routes/authroutes.js";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import { apiRateLimiter } from "./middlewares/rateLimiter.js";
import { env } from "./config/index.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { notFoundHandler } from "./middlewares/notFoundhandler.js";

const app = express();

app.disable("x-powered-by");

app.set("trust proxy", env.TRUST_PROXY === "loopback" ? 1 : 0);

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(requestlogger);
app.use(apiRateLimiter);

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "webstore-api",
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (_req, res) => {
  res.status(200).json({
    mensaje: "API TiendaWeb funcionando correctamente",
    service: "webstore-api",
    endpoints: {
      auth: ["/api/auth/register", "/api/auth/login", "/api/auth/me"],
      productos: ["/api/productos", "/api/productos/:id"],
      categorias: ["/api/categorias"],
      carrito: [
        "GET /api/carrito",
        "POST /api/carrito/items",
        "PATCH /api/carrito/items/:productId",
        "DELETE /api/carrito/items/:productId",
        "DELETE /api/carrito",
      ],
    },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/productos", productRoutes);
app.use("/api/categorias", categoryRoutes);
app.use("/api/carrito", cartRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
