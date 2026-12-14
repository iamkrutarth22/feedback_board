'use server'

import { z } from 'zod'
import { and, eq } from 'drizzle-orm'
import { revalidatePath, updateTag } from 'next/cache'
import { db } from '@/db'
import { boards, requests, upvotes } from '@/db/schema'
import { requireUser } from '@/lib/auth/session'
import {
  createRequestSchema,
  deleteOwnRequestSchema,
  setUpvoteSchema,
  updateOwnRequestSchema
} from '@/lib/validations/request'
import type { RequestFormState, VoteResult } from './types'

const NOT_ALLOWED = 'Request not found, or you do not have permission.'
const LOCKED =
  'This request can no longer be changed because the board owner has updated its status.'

export async function createRequest (
  _prev: RequestFormState,
  formData: FormData
): Promise<RequestFormState> {
  // 1. Authentication is the first line. The proxy never covers this action.
  const user = await requireUser()

  // 2. Validate. Every field from the client is untrusted.
  const input = {
    slug: formData.get('slug'),
    title: formData.get('title'),
    description: formData.get('description'),
    type: formData.get('type')
  }
  const values = {
    title: String(input.title ?? ''),
    description: String(input.description ?? ''),
    type: String(input.type ?? '')
  }
  const parsed = createRequestSchema.safeParse(input)
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors
    return {
      errors,
      message: errors.slug ? 'That board could not be found.' : undefined,
      values
    }
  }
  const { slug, title, description, type } = parsed.data

  // 3. Resolve the board on the server, uncached on purpose (a cached lookup
  //    could be stale, for example a cached "not found" for a new board).
  const [board] = await db
    .select({ id: boards.id })
    .from(boards)
    .where(eq(boards.slug, slug))
    .limit(1)
  if (!board) return { message: 'That board could not be found.', values }

  // 4. The author comes from the session, never from the form.
  await db.insert(requests).values({
    boardId: board.id,
    authorId: user.id,
    title,
    description,
    type
  })

  // 5. updateTag expires the cache immediately, so the poster sees their own
  //    post on the next render. The home page shows request counts too.
  updateTag(`board-${board.id}`)
  updateTag('boards')

  return { success: true }
}

// Idempotent by design: the client says which state it wants (voted or not),
// so a double click or a retry cannot flip the vote the wrong way.
export async function setUpvote (
  requestId: string,
  voted: boolean
): Promise<VoteResult> {
  const user = await requireUser()

  const parsed = setUpvoteSchema.safeParse({ requestId, voted })
  if (!parsed.success) return { ok: false, error: 'Invalid request.' }
  const { requestId: id, voted: wantVoted } = parsed.data

  // The board id comes from the DB, not from the client, so the client
  // cannot make us invalidate (or skip invalidating) the wrong cache entry.
  const [target] = await db
    .select({ boardId: requests.boardId })
    .from(requests)
    .where(eq(requests.id, id))
    .limit(1)
  if (!target) return { ok: false, error: 'That request no longer exists.' }

  if (wantVoted) {
    // The composite primary key (user_id, request_id) is the real guarantee:
    // a duplicate vote is physically impossible, even with concurrent clicks.
    await db
      .insert(upvotes)
      .values({ userId: user.id, requestId: id })
      .onConflictDoNothing()
  } else {
    await db
      .delete(upvotes)
      .where(and(eq(upvotes.userId, user.id), eq(upvotes.requestId, id)))
  }

  updateTag(`board-${target.boardId}`)
  return { ok: true }
}

// When an author-only write matches nothing, work out why. The lookup is
// itself limited to the caller's own requests, so it never reveals anything
// about other people's requests: "locked" is only ever said to the author.
async function explainRefusal (userId: string, requestId: string) {
  const [own] = await db
    .select({ status: requests.status })
    .from(requests)
    .where(and(eq(requests.id, requestId), eq(requests.authorId, userId)))
    .limit(1)
  return own && own.status !== 'open' ? LOCKED : NOT_ALLOWED
}

export async function updateOwnRequest (
  formData: FormData
): Promise<RequestFormState> {
  const user = await requireUser()

  const input = {
    requestId: formData.get('requestId'),
    title: formData.get('title'),
    description: formData.get('description'),
    type: formData.get('type')
  }
  const values = {
    title: String(input.title ?? ''),
    description: String(input.description ?? ''),
    type: String(input.type ?? '')
  }
  const parsed = updateOwnRequestSchema.safeParse(input)
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors
    return {
      errors,
      message: errors.requestId ? NOT_ALLOWED : undefined,
      values
    }
  }
  const { requestId, title, description, type } = parsed.data

  // One statement is both the permission check and the write: the row is only
  // updated if I wrote it AND its status is still "open". There is no gap
  // between "checked" and "changed" for the status to move in.
  const updated = await db
    .update(requests)
    .set({ title, description, type })
    .where(
      and(
        eq(requests.id, requestId),
        eq(requests.authorId, user.id),
        eq(requests.status, 'open')
      )
    )
    .returning({ boardId: requests.boardId })

  if (updated.length === 0) {
    return { message: await explainRefusal(user.id, requestId), values }
  }

  updateTag(`board-${updated[0].boardId}`) // the public board page
  revalidatePath('/profile')
  return { success: true, values }
}

export async function deleteOwnRequest (
  requestId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await requireUser()

  const parsed = deleteOwnRequestSchema.safeParse({ requestId })
  if (!parsed.success) return { ok: false, error: 'Invalid request.' }

  // Same pattern: mine AND still open, decided inside the DELETE itself.
  // The request's votes go with it (ON DELETE CASCADE on upvotes.request_id).
  const deleted = await db
    .delete(requests)
    .where(
      and(
        eq(requests.id, parsed.data.requestId),
        eq(requests.authorId, user.id),
        eq(requests.status, 'open')
      )
    )
    .returning({ boardId: requests.boardId })

  if (deleted.length === 0) {
    return { ok: false, error: await explainRefusal(user.id, parsed.data.requestId) }
  }

  updateTag(`board-${deleted[0].boardId}`)
  updateTag('boards') // the home page shows request counts
  revalidatePath('/profile')
  return { ok: true }
}
