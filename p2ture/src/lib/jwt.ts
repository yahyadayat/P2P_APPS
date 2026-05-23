import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES || "15m";
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES || "30d";
const REGISTRATION_SECRET = process.env.JWT_REGISTRATION_SECRET || "temp_reg_secret";

export interface JWTPayload {
  userId: string;
  deviceId: string;
  email: string;
  username: string;
}

export interface RegistrationPayload {
  phoneNumber: string;
}

export function generateAccessToken(payload: JWTPayload): string {
  return jwt.sign(payload, ACCESS_SECRET, {
    expiresIn: ACCESS_EXPIRES as any,
  });
}

export function generateRefreshToken(payload: JWTPayload): string {
  return jwt.sign(payload, REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES as any,
  });
}

export function verifyAccessToken(token: string): JWTPayload {
  return jwt.verify(token, ACCESS_SECRET) as JWTPayload;
}

export function verifyRefreshToken(token: string): JWTPayload {
  return jwt.verify(token, REFRESH_SECRET) as JWTPayload;
}

export function generateDeviceToken(): string {
  return uuidv4() + "-" + Date.now().toString(36);
}

export function generateRegistrationToken(payload: RegistrationPayload): string {
  return jwt.sign(payload, REGISTRATION_SECRET, {
    expiresIn: "1h", // Token valid for 1 hour to complete registration
  });
}

export function verifyRegistrationToken(token: string): RegistrationPayload {
  return jwt.verify(token, REGISTRATION_SECRET) as RegistrationPayload;
}
