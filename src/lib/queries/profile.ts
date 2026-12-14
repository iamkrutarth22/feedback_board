import 'server-only'
import { count, desc, eq } from 'drizzle-orm'
import { db } from '@/db'
import { boards, requests, upvotes } from '@/db/schema'

// Deliberately NOT cached: it is per-user data.
export async function getMyRequests (userId: string) {
  return db
    .select({
      request: requests,
      boardTitle: boards.title,
      boardSlug: boards.slug,
      voteCount: count(upvotes.requestId)
    })
    .from(requests)
    .innerJoin(boards, eq(requests.boardId, boards.id))
    .leftJoin(upvotes, eq(upvotes.requestId, requests.id))
    .where(eq(requests.authorId, userId))
    .groupBy(requests.id, boards.id)
    .orderBy(desc(requests.createdAt), desc(requests.id))
}
