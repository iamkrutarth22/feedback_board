import "server-only";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .url("DATABASE_URL must be a valid URL"),
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET must be at least 32 chars"),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    "SESSION_SECRET:",
    typeof process.env.SESSION_SECRET,
    "length:",
    process.env.SESSION_SECRET?.length,
  );
  console.error(
    "Invalid environment variables:\n" + z.prettifyError(parsedEnv.error),
  );
  // throw new Error("Environment variable validation failed");
}

export const env = parsedEnv.data;