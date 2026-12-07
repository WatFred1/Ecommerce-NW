import type { RequestHandler } from "express";
import { AppError } from "../errors/AppErrors.js";
import { verifyAccessToken } from "../lib/jwt.js";

export interface AuthContext {
  userId: number;
  email: string;
  role: string;
}

export const authenticate: RequestHandler = (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization) {
      throw new AppError(
        "Token de autorización no proporcionado",
        401,
        "AUTH_TOKEN_REQUIRED"
      );
    }

    const match = /^Bearer\s+(.+)$/i.exec(authorization);

    if (!match) {
      throw new AppError(
        "Formato de autenticación inválido",
        401,
        "AUTH_TOKEN_INVALID"
      );
    }

    let payload: ReturnType<typeof verifyAccessToken>;

    try {
      payload = verifyAccessToken(match[1]!);
    } catch (error) {
      if (error instanceof Error && error.name === "TokenExpiredError") {
        throw new AppError(
          "Token de acceso expirado",
          401,
          "AUTH_TOKEN_EXPIRED"
        );
      }
      throw new AppError(
        "Token de acceso inválido",
        401,
        "AUTH_TOKEN_INVALID"
      );
    }

    const userId = Number(payload.sub);

    if (!Number.isInteger(userId) || userId <= 0) {
      throw new AppError(
        "Token de acceso inválido",
        401,
        "AUTH_TOKEN_INVALID"
      );
    }

    const auth: AuthContext = {
      userId,
      email: payload.email,
      role: payload.role,
    };

    res.locals.auth = auth;
    next();
  } catch (error) {
    next(error);
  }
};

export function getAuth(res: {
  locals: Record<string, unknown>;
}): AuthContext {
  const auth = res.locals.auth as AuthContext | undefined;

  if (!auth) {
    throw new AppError(
      "Autenticación requerida",
      401,
      "AUTH_TOKEN_REQUIRED"
    );
  }

  return auth;
}
