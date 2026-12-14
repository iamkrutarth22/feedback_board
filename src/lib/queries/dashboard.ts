import 'server-only'
import { and, count, desc, eq, ilike } from 'drizzle-orm'
import { db } from '@/db'
import { boards, requests } from '@/db/schema'

// Deliberately NOT cached: it is per-user data, and the owner should see a
// board they just created immediately.
export async function getOwnedBoards (ownerId: string, term = '') {
  // In LIKE patterns % and _ are wildcards and \ is the escape character, so
  // escape them or a search for "100%" would match everything.
  const escaped = term.replace(/[\\%_]/g, '\\$&')

  return db
    .select({
      id: boards.id,
      title: boards.title,
      slug: boards.slug,
      description: boards.description,
      createdAt: boards.createdAt,
      requestCount: count(requests.id)
    })
    .from(boards)
    .leftJoin(requests, eq(boards.id, requests.boardId))
    .where(
      and(
        eq(boards.ownerId, ownerId),
        term ? ilike(boards.title, `%${escaped}%`) : undefined
      )
    )
    .groupBy(boards.id)
    .orderBy(desc(boards.createdAt), desc(boards.id))
}

// "This board, but only if I own it". A board that does not exist and a board
// owned by someone else both give null, so callers cannot tell them apart.
export async function getOwnedBoardBySlug (ownerId: string, slug: string) {
  const [board] = await db
    .select({
      id: boards.id,
      title: boards.title,
      slug: boards.slug,
      description: boards.description
    })
    .from(boards)
    .where(and(eq(boards.ownerId, ownerId), eq(boards.slug, slug)))
    .limit(1)
  return board ?? null
}
