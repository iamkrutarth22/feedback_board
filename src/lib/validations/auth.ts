// src/lib/validations/auth.ts
import { z } from 'zod'

const email = z.string().trim().toLowerCase().email('Enter a valid email')

const password = z
  .string()
  .min(8, 'At least 8 characters')
  .max(128, 'At most 128 characters')

export const signupSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'At least 3 characters')
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers and underscores only'),
  email,
  password
})

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password') // don't re-apply rules at login
})