import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { requireUser } from '@/lib/auth/session'
import { requestTypeConfig } from '@/lib/constants/boards'
import { getBoardRequests } from '@/lib/queries/boards'
import { getOwnedBoardBySlug } from '@/lib/queries/dashboard'
import { DeleteRequestButton } from './DeleteRequestButton'
import { StatusSelect } from './StatusSelect'
// import { DeleteRequestButton } from './DeleteRequestButton'
// import { StatusSelect } from './StatusSelect'

type Props = {
  params: Promise<{ slug: string }>
}

export default function ManageBoardPage ({ params }: Props) {
  return (
    <main className='mx-auto max-w-5xl p-8'>
      <Link
        href='/dashboard'
        className='text-sm text-gray-500 hover:text-blue-600'
      >
        ← Back to your boards
      </Link>

      <Suspense fallback={<p className='mt-8'>Loading board...</p>}>
        <ManageContent params={params} />
      </Suspense>
    </main>
  )
}

async function ManageContent ({ params }: Props) {
  // Checked here as well as in the proxy, next to the data it protects.
  const user = await requireUser()
  const { slug } = await params

  // Not found and not yours look identical: both are a plain 404.
  const board = await getOwnedBoardBySlug(user.id, slug)
  if (!board) notFound()

  // Same cached, tagged query the public page uses. The actions expire its
  // tag, so changes show up straight away.
  const requests = await getBoardRequests(board.id)

  return (
    <>
      <h1 className='mt-6 text-3xl font-bold'>Manage: {board.title}</h1>
      <p className='mt-2 text-sm text-gray-500'>
        {requests.length} {requests.length === 1 ? 'request' : 'requests'} ·{' '}
        <Link
          href={`/b/${board.slug}`}
          className='text-blue-600 hover:underline'
        >
          View public board
        </Link>
      </p>

      <div className='mt-8 space-y-4'>
        {requests.length === 0 && (
          <p className='text-gray-500'>No requests on this board yet.</p>
        )}

        {requests.map(({ request, voteCount }) => {
          const type = requestTypeConfig[request.type]
          return (
            <article key={request.id} className='rounded-xl border p-5'>
              <div className='flex flex-wrap items-center gap-2'>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${type.color}`}
                >
                  {type.label}
                </span>
                <span className='text-sm text-gray-500'>▲ {voteCount}</span>
              </div>

              <h2 className='mt-3 text-lg font-semibold'>{request.title}</h2>
              <p className='mt-2 text-sm text-gray-600'>
                {request.description}
              </p>

              <div className='mt-4 flex flex-wrap items-start gap-6'>
                <StatusSelect requestId={request.id} status={request.status} />
                <DeleteRequestButton requestId={request.id} />
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}
