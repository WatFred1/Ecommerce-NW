import { describe, expect, it } from "vitest";
import request from "supertest";

import app from "../app.js";

describe("API", () => {
  it("GET /health responde 200 con el estado del servicio", async () => {
    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.service).toBe("webstore-api");
    expect(typeof res.body.timestamp).toBe("string");
  });

  it("GET / devuelve la información básica de la API", async () => {
    const res = await request(app).get("/");

    expect(res.status).toBe(200);
    expect(res.body.service).toBe("webstore-api");
    expect(res.body.endpoints.auth).toContain("/api/auth/login");
  });

  it("una ruta inexistente responde 404 con el formato de error", async () => {
    const res = await request(app).get("/no-existe");

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("ROUTE_NOT_FOUND");
  });

  it("POST /api/auth/login con datos inválidos responde 400", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "no-es-un-correo" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("GET /api/carrito sin token responde 401", async () => {
    const res = await request(app).get("/api/carrito");

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("AUTH_TOKEN_REQUIRED");
  });
});
