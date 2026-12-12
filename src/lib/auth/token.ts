// src/lib/auth/token.ts  (no next/headers, safe to import in proxy.ts)
import { SignJWT, jwtVerify } from "jose";
import { env } from "@/env";

const key = new TextEncoder().encode(env?.SESSION_SECRET);
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export async function signToken(userId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS)
    .sign(key);
}

export async function verifyToken(token?: string) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return typeof payload.sub === "string" ? { userId: payload.sub } : null;
  } catch {
    return null; // expired, tampered, malformed: all the same to the caller
  }
}
//  http://localhost:4200