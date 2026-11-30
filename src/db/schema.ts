import {
  pgTable,
  pgEnum,
  uuid,
  text,
  timestamp,
  primaryKey,
  index,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// --------------------------------------------------
// ENUMS
// --------------------------------------------------

export const requestTypeEnum = pgEnum("request_type", [
  "feature_request",
  "suggestion",
  "improvement",
]);

export const requestStatusEnum = pgEnum("request_status", [
  "open",
  "planned",
  "in_progress",
  "done",
]);

// --------------------------------------------------
// USERS
// --------------------------------------------------

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    username: text("username").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("users_email_lower_idx").on(sql`lower(${table.email})`),
    uniqueIndex("users_username_lower_idx").on(sql`lower(${table.username})`),
  ],
);

// --------------------------------------------------
// BOARDS
// --------------------------------------------------

export const boards = pgTable(
  "boards",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("boards_owner_id_idx").on(table.ownerId),
    check(
      "boards_title_length_check",
      sql`char_length(${table.title}) BETWEEN 3 AND 100`,
    ),
    check(
      "boards_description_length_check",
      sql`${table.description} IS NULL OR char_length(${table.description}) <= 1000`,
    ),
    check(
      "boards_slug_format_check",
      sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`,
    ),
  ],
);

// --------------------------------------------------
// REQUESTS
// --------------------------------------------------

export const requests = pgTable(
  "requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    boardId: uuid("board_id")
      .notNull()
      .references(() => boards.id, { onDelete: "cascade" }),
    authorId: uuid("author_id").references(() => users.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    type: requestTypeEnum("type").notNull(),
    status: requestStatusEnum("status").notNull().default("open"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("requests_board_id_idx").on(table.boardId),
    index("requests_author_id_idx").on(table.authorId),
    check(
      "requests_title_length_check",
      sql`char_length(${table.title}) BETWEEN 3 AND 120`,
    ),
    check(
      "requests_description_length_check",
      sql`char_length(${table.description}) BETWEEN 1 AND 5000`,
    ),
  ],
);

// --------------------------------------------------
// UPVOTES (junction table: users <-> requests)
// --------------------------------------------------

export const upvotes = pgTable(
  "upvotes",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    requestId: uuid("request_id")
      .notNull()
      .references(() => requests.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.requestId] }),
    index("upvotes_request_id_idx").on(table.requestId),
  ],
);

// --------------------------------------------------
// INFERRED TYPES (schema is the single source of truth)
// --------------------------------------------------

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Board = typeof boards.$inferSelect;
export type NewBoard = typeof boards.$inferInsert;

export type Request = typeof requests.$inferSelect;
export type NewRequest = typeof requests.$inferInsert;

export type Upvote = typeof upvotes.$inferSelect;
export type NewUpvote = typeof upvotes.$inferInsert;
