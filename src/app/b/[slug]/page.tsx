import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { requestStatusConfig, requestTypeConfig } from '@/lib/constants/boards'
import { getBoardBySlug, getBoardRequests } from '@/lib/queries/boards'
import { getUserVotedRequestIds } from '@/lib/queries/votes'
import { getCurrentUser } from '@/lib/auth/session'
import { parseBoardFilters } from '@/lib/utils/parseBoardFilters'
import { FilterLinks } from './FilterLinks'
import { NewRequestForm } from './NewRequestForm'
import { UpvoteButton } from './UpvoteButton'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ type?: string; status?: string }>
}

export default function BoardPage ({ params, searchParams }: Props) {
  return (
    <main className='mx-auto max-w-5xl p-8'>
      <Link href='/' className='text-sm text-gray-500 hover:text-blue-600'>
        ← Back to boards
      </Link>

      <Suspense fallback={<p className='mt-8'>Loading board...</p>}>
        <BoardContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function BoardContent ({
  params,
  searchParams
}: Pick<Props, 'params' | 'searchParams'>) {
  const { slug } = await params
  const query = await searchParams

  const board = await getBoardBySlug(slug)
  if (!board) notFound()

  const filters = parseBoardFilters(query)

  // Cached, shared data (requests) and per-user runtime data (the session)
  // are fetched side by side but kept separate.
  const [requests, user] = await Promise.all([
    getBoardRequests(board.id, filters),
    getCurrentUser()
  ])
  const votedIds = new Set(
    user ? await getUserVotedRequestIds(user.id, board.id) : []
  )

  return (
    <>
      <h1 className='mt-6 text-3xl font-bold'>{board.title}</h1>
      <p className='mt-2 text-gray-500'>{board.description}</p>

      {user ? (
        <NewRequestForm slug={slug} />
      ) : (
        <p className='mt-8 rounded-xl border p-5 text-sm text-gray-600'>
          <Link href='/login' className='text-blue-600 hover:underline'>
            Log in
          </Link>{' '}
          to post a request or vote.
        </p>
      )}

      <FilterLinks slug={slug} filters={filters} />

      <div className='mt-8 space-y-4'>
        {requests.length === 0 && (
          <p className='text-gray-500'>
            No requests match yet. Be the first to post one.
          </p>
        )}
        {requests.map(({ request, voteCount }) => {
          const type = requestTypeConfig[request.type]
          const status = requestStatusConfig[request.status]

          return (
            <article key={request.id} className='rounded-xl border p-5'>
              <div className='flex flex-wrap items-center gap-2'>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${type.color}`}
                >
                  {type.label}
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${status.color}`}
                >
                  {status.label}
                </span>
              </div>

              <h2 className='mt-3 text-lg font-semibold'>{request.title}</h2>
              <p className='mt-2 text-sm text-gray-600'>
                {request.description}
              </p>

              <div className='mt-4'>
                <UpvoteButton
                  requestId={request.id}
                  count={voteCount}
                  voted={votedIds.has(request.id)}
                  loggedIn={!!user}
                />
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}
