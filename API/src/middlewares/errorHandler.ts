import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../errors/AppErrors.js";
import { env } from "../config/index.js";

function sendError(
  res: Parameters<ErrorRequestHandler>[2],
  status: number,
  code: string,
  message: string,
  details?: unknown
) {
  res.status(status).json({
    success: false,
    requestId: res.req.id,
    error: {
      code,
      message,
      ...(details === undefined ? {} : { details }),
    },
  });
}

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  req,
  res,
  next
) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ZodError) {
    sendError(
      res,
      400,
      "VALIDATION_ERROR",
      "Los datos enviados no son válidos",
      error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
    return;
  }

  if (error instanceof AppError) {
    sendError(res, error.statusCode, error.code, error.message, error.details);
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      sendError(
        res,
        409,
        "DUPLICATE_RESOURCE",
        "Ya existe un registro con esos datos"
      );
      return;
    }

    if (error.code === "P2025") {
      sendError(res, 404, "NOT_FOUND", "El registro no existe");
      return;
    }

    if (error.code === "P2003") {
      sendError(
        res,
        409,
        "RELATION_ERROR",
        "El registro está relacionado con otros datos"
      );
      return;
    }
  }

  if (error instanceof SyntaxError && "body" in error) {
    sendError(res, 400, "INVALID_JSON", "El cuerpo de la petición no es JSON válido");
    return;
  }

  req.log.error({ err: error }, "Error no controlado");

  sendError(
    res,
    500,
    "INTERNAL_SERVER_ERROR",
    env.NODE_ENV === "production"
      ? "Ocurrió un error inesperado"
      : error instanceof Error
        ? error.message
        : "Ocurrió un error inesperado"
  );
};
