import type { RequestHandler } from "express";
import { AppError } from "../errors/AppErrors.js";
import { loginSchema } from "../validators/loginSchema.js";
import { registerSchema } from "../validators/registerSchema.js";
import {
  getAuthenticatedUser,
  loginUser,
  registerCustomer,
} from "../services/authservice.js";

export const register: RequestHandler = async (req, res) => {
  const input = registerSchema.parse(req.body);
  const user = await registerCustomer(input);

  res.status(201).json({
    success: true,
    data: user,
  });
};

export const login: RequestHandler = async (req, res) => {
  const input = loginSchema.parse(req.body);
  const result = await loginUser(input);

  if (!result) {
    throw new AppError(
      "Correo electrónico o contraseña incorrectos",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  res.status(200).json({
    success: true,
    data: result,
  });
};

export const me: RequestHandler = async (_req, res) => {
  const auth = res.locals.auth as { userId: number } | undefined;

  if (!auth) {
    throw new AppError(
      "Autenticación requerida",
      401,
      "AUTH_TOKEN_REQUIRED"
    );
  }

  const user = await getAuthenticatedUser(auth.userId);

  if (!user) {
    throw new AppError(
      "Usuario no disponible",
      404,
      "USER_NOT_AVAILABLE"
    );
  }

  res.status(200).json({
    success: true,
    data: user,
  });
};
