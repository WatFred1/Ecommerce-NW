import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/index.js";

export interface AccessTokenPayload extends JwtPayload {
  sub: string;
  email: string;
  role: string;
}

export const ACCESS_TOKEN_EXPIRES_IN =
  env.ACCESS_TOKEN_EXPIRES_IN as jwt.SignOptions["expiresIn"];

function getJwtSecret(): string {
  return env.JWT_SECRET;
}

export function signAccessToken(
  payload: AccessTokenPayload,
  expiresIn: jwt.SignOptions["expiresIn"] = ACCESS_TOKEN_EXPIRES_IN
): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, getJwtSecret()) as AccessTokenPayload;
}
