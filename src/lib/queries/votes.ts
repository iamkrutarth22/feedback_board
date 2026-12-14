import 'server-only'
import { and, eq } from 'drizzle-orm'
import { db } from '@/db'
import { requests, upvotes } from '@/db/schema'

// Deliberately NOT cached. This is per-user data. Putting it inside the cached
// getBoardRequests would serve one user's votes to everyone.
export async function getUserVotedRequestIds (userId: string, boardId: string) {
  const rows = await db
    .select({ requestId: upvotes.requestId })
    .from(upvotes)
    .innerJoin(requests, eq(requests.id, upvotes.requestId))
    .where(and(eq(upvotes.userId, userId), eq(requests.boardId, boardId)))
  return rows.map(r => r.requestId)
}
