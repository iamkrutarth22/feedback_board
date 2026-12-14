// Kept out of actions.ts: a 'use server' file may only export async functions.

export type RequestFormState =
  | {
      errors?: Record<string, string[] | undefined>
      message?: string
      success?: boolean
      values?: { title?: string; description?: string; type?: string }
    }
  | undefined

export type VoteResult = { ok: true } | { ok: false; error: string }
