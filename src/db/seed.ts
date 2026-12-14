
import { loadEnvConfig } from "@next/env";
import { hash } from "bcryptjs";
import {
  users,
  boards,
  requests,
  upvotes,
} from "./schema";



loadEnvConfig(process.cwd());

// Production safety guard
if (
  process.env.NODE_ENV === "production" ||
  process.env.VERCEL_ENV === "production"
) {
  throw new Error("Database seeding is disabled in production.");
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. Check your .env.local file.");
}

// --------------------------------------------------
// 2. FIXED UUIDS
// --------------------------------------------------

const USER_1 = "11111111-1111-4111-8111-111111111111";
const USER_2 = "22222222-2222-4222-8222-222222222222";

const BOARD_1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const BOARD_2 = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

// --------------------------------------------------
// 3. SEED FUNCTION
// --------------------------------------------------

async function seed() {
  // Import DB only after loading environment variables.
  const { db } = await import("./index");

  console.log("Starting database seeding...\n");

  // --------------------------------------------------
  // USERS
  // --------------------------------------------------

  const passwordHash = await hash("Password@123", 12);

  await db
    .insert(users)
    .values([
      {
        id: USER_1,
        username: "krutarth",
        email: "krutarth@example.com",
        passwordHash,
      },
      {
        id: USER_2,
        username: "alex",
        email: "alex@example.com",
        passwordHash,
      },
    ])
    .onConflictDoNothing({ target: users.id });

  console.log("✓ Users seeded");

  // --------------------------------------------------
  // BOARDS
  // --------------------------------------------------

  await db
    .insert(boards)
    .values([
      {
        id: BOARD_1,
        ownerId: USER_1,
        title: "FeedbackBoard",
        slug: "feedbackboard",
        description: "Product feedback and feature requests.",
      },
      {
        id: BOARD_2,
        ownerId: USER_2,
        title: "DevConnect",
        slug: "devconnect",
        description: "Ideas to improve the developer community.",
      },
    ])
    .onConflictDoNothing({ target: boards.id });

  console.log("✓ Boards seeded");

  // --------------------------------------------------
  // REQUESTS
  // --------------------------------------------------

  const requestData = [
    {
      id: "10000001-0000-4000-8000-000000000001",
      boardId: BOARD_1,
      authorId: USER_1,
      title: "Add dark mode",
      description: "Allow users to switch between light and dark themes.",
      type: "feature_request" as const,
      status: "open" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000002",
      boardId: BOARD_1,
      authorId: USER_2,
      title: "Export feedback as CSV",
      description: "Allow board owners to export feedback and votes.",
      type: "feature_request" as const,
      status: "planned" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000003",
      boardId: BOARD_1,
      authorId: USER_1,
      title: "Improve mobile layout",
      description: "Make the feedback board responsive on smaller screens.",
      type: "improvement" as const,
      status: "in_progress" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000004",
      boardId: BOARD_1,
      authorId: USER_2,
      title: "Add email notifications",
      description: "Notify users when their requests receive updates.",
      type: "suggestion" as const,
      status: "done" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000005",
      boardId: BOARD_1,
      authorId: USER_1,
      title: "Allow request filtering",
      description: "Filter requests by status and category.",
      type: "feature_request" as const,
      status: "open" as const,
    },
    { 
      id: "10000001-0000-4000-8000-000000000006",
      boardId: BOARD_1,
      authorId: USER_2,
      title: "Add request sorting",
      description: "Sort requests by newest, oldest, and most votes.",
      type: "improvement" as const,
      status: "planned" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000007",
      boardId: BOARD_1,
      authorId: USER_1,
      title: "Support markdown descriptions",
      description: "Support basic markdown formatting in descriptions.",
      type: "suggestion" as const,
      status: "in_progress" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000008",
      boardId: BOARD_2,
      authorId: USER_2,
      title: "Add GitHub authentication",
      description: "Allow users to sign in using GitHub accounts.",
      type: "feature_request" as const,
      status: "done" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000009",
      boardId: BOARD_2,
      authorId: USER_1,
      title: "Improve loading performance",
      description: "Reduce initial page loading time.",
      type: "improvement" as const,
      status: "open" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000010",
      boardId: BOARD_2,
      authorId: USER_2,
      title: "Add user profiles",
      description: "Allow users to manage their public profiles.",
      type: "feature_request" as const,
      status: "planned" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000011",
      boardId: BOARD_2,
      authorId: USER_1,
      title: "Improve search experience",
      description: "Make it easier to find feedback using keywords.",
      type: "improvement" as const,
      status: "in_progress" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000012",
      boardId: BOARD_2,
      authorId: USER_2,
      title: "Add board descriptions",
      description: "Provide more context about each feedback board.",
      type: "suggestion" as const,
      status: "done" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000013",
      boardId: BOARD_2,
      authorId: USER_1,
      title: "Add pagination",
      description: "Paginate feedback when boards contain many requests.",
      type: "feature_request" as const,
      status: "open" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000014",
      boardId: BOARD_1,
      authorId: USER_2,
      title: "Add request activity history",
      description: "Show a timeline of status changes for each request.",
      type: "suggestion" as const,
      status: "planned" as const,
    },
    {
      id: "10000001-0000-4000-8000-000000000015",
      boardId: BOARD_2,
      authorId: USER_1,
      title: "Improve accessibility",
      description: "Improve keyboard navigation and screen reader support.",
      type: "improvement" as const,
      status: "done" as const,
    },
  ];

  await db
    .insert(requests)
    .values(requestData)
    .onConflictDoNothing({ target: requests.id });

  console.log("✓ 15 Requests seeded");

  // --------------------------------------------------
  // UPVOTES
  // --------------------------------------------------

  const voteData = [
    // Request 1: 0 votes

    // Request 2: 1 vote
    {
      userId: USER_1,
      requestId: requestData[1].id,
    },

    // Request 3: 2 votes (author self-vote)
    {
      userId: USER_1,
      requestId: requestData[2].id,
    },
    {
      userId: USER_2,
      requestId: requestData[2].id,
    },

    // Request 4: 1 vote
    {
      userId: USER_2,
      requestId: requestData[3].id,
    },

    // Request 5: 1 vote
    {
      userId: USER_2,
      requestId: requestData[4].id,
    },

    // Request 6: 2 votes
    {
      userId: USER_1,
      requestId: requestData[5].id,
    },
    {
      userId: USER_2,
      requestId: requestData[5].id,
    },

    // Request 7: 1 vote
    {
      userId: USER_1,
      requestId: requestData[6].id,
    },

    // Request 8: 2 votes (author self-vote)
    {
      userId: USER_2,
      requestId: requestData[7].id,
    },
    {
      userId: USER_1,
      requestId: requestData[7].id,
    },

    // Request 9: 0 votes

    // Request 10: 1 vote
    {
      userId: USER_2,
      requestId: requestData[9].id,
    },

    // Request 11: 2 votes
    {
      userId: USER_1,
      requestId: requestData[10].id,
    },
    {
      userId: USER_2,
      requestId: requestData[10].id,
    },

    // Request 12: 1 vote
    {
      userId: USER_1,
      requestId: requestData[11].id,
    },

    // Request 13: 0 votes

    // Request 14: 2 votes
    {
      userId: USER_1,
      requestId: requestData[13].id,
    },
    {
      userId: USER_2,
      requestId: requestData[13].id,
    },

    // Request 15: 1 vote
    {
      userId: USER_1,
      requestId: requestData[14].id,
    },
  ];

  await db
    .insert(upvotes)
    .values(voteData)
    .onConflictDoNothing({
      target: [upvotes.userId, upvotes.requestId],
    });

  console.log(`✓ ${voteData.length} Upvotes seeded`);

  console.log("\nDatabase seeding completed successfully!");
}

// --------------------------------------------------
// 4. EXECUTION
// --------------------------------------------------

seed().catch((error) => {
  console.error("\nDatabase seeding failed:", error);
  process.exitCode = 1;
});
