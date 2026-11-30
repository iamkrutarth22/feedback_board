// src/lib/auth/actions.ts
"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
// import { hash, verify } from "@node-rs/argon2";
import { hash, compare } from "bcryptjs"; // replaces the @node-rs/argon2 i
import { db } from "@/db";
import { users } from "@/db/schema";
import { loginSchema, signupSchema } from "@/lib/validations/auth";
import { createSession, deleteSession } from "./session";

export type FormState =
  | {
      errors?: Record<string, string[] | undefined>;
      message?: string;
      values?: { username?: string; email?: string };
    }
  | undefined;

type PgErr = { code?: string; constraint?: string; constraint_name?: string };

// Drizzle may wrap the driver error in `.cause`, so check both layers
function uniqueViolation(err: unknown): string | null {
  const layers = [err, (err as { cause?: unknown } | null)?.cause] as PgErr[];
  for (const e of layers) {
    if (e?.code === "23505") return e.constraint ?? e.constraint_name ?? "";
  }
  return null;
}

const BCRYPT_COST = 12; // same cost as your seed

// Computed once, used to burn equal time when the email doesn't exist
const DUMMY_HASH = hash("dummy-password-for-timing", BCRYPT_COST);

export async function signup(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const input = {
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
  };
  const parsed = signupSchema.safeParse(input);
  const values = {
    username: String(input.username ?? ""),
    email: String(input.email ?? ""),
  };
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const { username, email, password } = parsed.data;
  const passwordHash = await hash(password, BCRYPT_COST);

  let userId: string;
  try {
    const [user] = await db
      .insert(users)
      .values({ username, email, passwordHash })
      .returning({ id: users.id });
    userId = user.id;
  } catch (err) {
    const constraint = uniqueViolation(err);
    if (constraint !== null) {
      if (constraint.includes("email")) {
        return {
          errors: { email: ["That email is already registered"] },
          values,
        };
      }
      if (constraint.includes("username")) {
        return { errors: { username: ["That username is taken"] }, values };
      }
    }
    throw err;
  }

  await createSession(userId);
  redirect("/"); // throws internally, so keep it outside try/catch
}

export async function login(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const input = {
    email: formData.get("email"),
    password: formData.get("password"),
  };
  const parsed = loginSchema.safeParse(input);
  const values = { email: String(input.email ?? "") };
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const { email, password } = parsed.data;

  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(sql`lower(${users.email})`, email)) // matches your lower() index
    .limit(1);

  let ok = false;
  try {
    ok = await compare(password, user?.passwordHash ?? (await DUMMY_HASH));
  } catch {
    ok = false;
  }

  if (!user || !ok) {
    return { message: "Invalid email or password", values };
  }

  await createSession(user.id);
  redirect("/");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
