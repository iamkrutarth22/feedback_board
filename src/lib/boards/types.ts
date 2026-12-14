// Kept out of actions.ts: a 'use server' file may only export async functions.

export type BoardFormState =
  | {
      errors?: Record<string, string[] | undefined>
      message?: string
      success?: boolean
      createdSlug?: string
      values?: { title?: string; description?: string }
    }
  | undefined

export type ActionResult = { ok: true } | { ok: false; error: string }
