'use server'

import { z } from 'zod'
import { and, eq, inArray } from 'drizzle-orm'
import { revalidatePath, updateTag } from 'next/cache'
import { db } from '@/db'
import { boards, requests } from '@/db/schema'
import { requireUser } from '@/lib/auth/session'
import {
  createBoardSchema,
  deleteRequestSchema,
  setRequestStatusSchema
} from '@/lib/validations/board'
import { slugify } from '@/lib/utils/slugify'
import { uniqueViolation } from '@/lib/utils/dbErrors'
import type { ActionResult, BoardFormState } from './types'

const MAX_SLUG_ATTEMPTS = 5
const NOT_ALLOWED = 'Request not found, or you do not have permission.'

// A subquery: "the ids of the boards this user owns". It is not run on its
// own. It is embedded in the UPDATE / DELETE below, so the ownership check and
// the write happen in ONE statement, with no gap between "checked" and "changed".
function ownedBoardIds (userId: string) {
  return db.select({ id: boards.id }).from(boards).where(eq(boards.ownerId, userId))
}

export async function createBoard (
  _prev: BoardFormState,
  formData: FormData
): Promise<BoardFormState> {
  // Any logged-in user may create a board and becomes its owner.
  const user = await requireUser()

  const input = {
    title: formData.get('title'),
    description: formData.get('description')
  }
  const values = {
    title: String(input.title ?? ''),
    description: String(input.description ?? '')
  }
  const parsed = createBoardSchema.safeParse(input)
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values }
  }
  const { title, description } = parsed.data

  // The slug is generated on the server, never taken from the client.
  // We do NOT check "is this slug free?" first, because two requests could
  // both pass that check. Instead we insert and let the UNIQUE constraint
  // be the referee, and retry with a short suffix if we lose.
  const base = slugify(title)
  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    const slug =
      attempt === 0 ? base : `${base}-${crypto.randomUUID().slice(0, 4)}`
    try {
      await db
        .insert(boards)
        .values({ ownerId: user.id, title, slug, description })

      // The home page lists boards, and getBoardBySlug may have cached a
      // "not found" for this slug, so both tags must be expired.
      updateTag('boards')
      updateTag(`board-slug-${slug}`)
      return { success: true, createdSlug: slug }
    } catch (err) {
      // The only unique constraints on boards are the primary key (a random
      // uuid, which will not collide) and the slug. So any unique violation
      // here means the slug is taken: try again with a suffix.
      if (uniqueViolation(err) !== null) continue
      throw err
    }
  }

  return {
    message: 'Could not create a unique address for this board. Try a different title.',
    values
  }
}

export async function setRequestStatus (
  requestId: string,
  status: string
): Promise<ActionResult> {
  const user = await requireUser()

  const parsed = setRequestStatusSchema.safeParse({ requestId, status })
  if (!parsed.success) return { ok: false, error: 'Invalid request.' }

  // Authorization lives HERE, in the write itself: the row is only updated if
  // its board is owned by the signed-in user. If nothing matches we cannot
  // (and should not) say whether the request exists or belongs to someone else.
  const updated = await db
    .update(requests)
    .set({ status: parsed.data.status })
    .where(
      and(
        eq(requests.id, parsed.data.requestId),
        inArray(requests.boardId, ownedBoardIds(user.id))
      )
    )
    .returning({ boardId: requests.boardId })

  if (updated.length === 0) return { ok: false, error: NOT_ALLOWED }

  updateTag(`board-${updated[0].boardId}`) // the public board page
  revalidatePath('/dashboard/[slug]', 'page') // the manage page re-renders
  return { ok: true }
}

export async function deleteRequest (requestId: string): Promise<ActionResult> {
  const user = await requireUser()

  const parsed = deleteRequestSchema.safeParse({ requestId })
  if (!parsed.success) return { ok: false, error: 'Invalid request.' }

  // Same pattern as above. The request's votes are removed by the database
  // (ON DELETE CASCADE on upvotes.request_id).
  const deleted = await db
    .delete(requests)
    .where(
      and(
        eq(requests.id, parsed.data.requestId),
        inArray(requests.boardId, ownedBoardIds(user.id))
      )
    )
    .returning({ boardId: requests.boardId })

  if (deleted.length === 0) return { ok: false, error: NOT_ALLOWED }

  updateTag(`board-${deleted[0].boardId}`)
  updateTag('boards') // the home page shows request counts
  revalidatePath('/dashboard/[slug]', 'page')
  revalidatePath('/dashboard') // the board cards show request counts too
  return { ok: true }
}
