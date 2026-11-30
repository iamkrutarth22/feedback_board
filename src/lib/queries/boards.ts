import { db } from "@/db";
import { boards, requests, upvotes } from "@/db/schema";
import { and, eq, desc, count } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { BoardFilters } from "../validations/BoardFilters";

export async function getBoardRequests(
  boardId: string,
  filters: BoardFilters = {},
) {
  "use cache";
  cacheLife("minutes");
  cacheTag(`board-${boardId}`);

  const conditions = [
    eq(requests.boardId, boardId),
    ...(filters.type ? [eq(requests.type, filters.type)] : []),
    ...(filters.status ? [eq(requests.status, filters.status)] : []),
  ];

  return db
    .select({
      request: requests,
      voteCount: count(upvotes.requestId),
    })
    .from(requests)
    .leftJoin(upvotes, eq(requests.id, upvotes.requestId))
    .where(and(...conditions))
    .groupBy(requests.id)
    .orderBy(
      desc(count(upvotes.requestId)),
      desc(requests.createdAt),
      desc(requests.id),
    );
}

export async function getBoardBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("boards", `board-slug-${slug}`);

  const [board] = await db
    .select()
    .from(boards)
    .where(eq(boards.slug, slug))
    .limit(1);

  return board ?? null;
}

export async function getBoards() {
  "use cache";
  cacheLife("minutes");
  cacheTag("boards");

  return db
    .select({
      id: boards.id,
      title: boards.title,
      slug: boards.slug,
      description: boards.description,
      requestCount: count(requests.id),
    })
    .from(boards)
    .leftJoin(requests, eq(boards.id, requests.boardId))
    .groupBy(boards.id)
    .orderBy(desc(boards.createdAt));
}
