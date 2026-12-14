import Link from 'next/link'
import { Suspense } from 'react'
import { requireUser } from '@/lib/auth/session'
import { getOwnedBoards } from '@/lib/queries/dashboard'
import { BoardSearch } from './BoardSearch'
import { NewBoardForm } from './NewBoardForm'

type Props = {
  searchParams: Promise<{ q?: string | string[] }>
}

export default function DashboardPage ({ searchParams }: Props) {
  return (
    <main className='mx-auto max-w-5xl p-8'>
      <h1 className='text-3xl font-bold'>Your boards</h1>

      <Suspense fallback={<p className='mt-8'>Loading your boards...</p>}>
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function DashboardContent ({ searchParams }: Props) {
  // The proxy already redirects logged-out visitors, but a page must not rely
  // on that alone: check again here, next to the data it protects.
  const user = await requireUser()

  const { q } = await searchParams
  // Untrusted input: only a single string is accepted, trimmed and capped.
  const term = typeof q === 'string' ? q.trim().slice(0, 100) : ''

  const boards = await getOwnedBoards(user.id, term)

  return (
    <>
      <NewBoardForm />
      <BoardSearch term={term} />

      <div className='mt-6 grid gap-4 sm:grid-cols-2'>
        {boards.length === 0 && (
          <p className='text-gray-500 sm:col-span-2'>
            {term
              ? `No boards match "${term}".`
              : 'You have not created a board yet. Create one above.'}
          </p>
        )}

        {boards.map(board => (
          <article key={board.id} className='rounded-xl border p-5'>
            <h2 className='text-xl font-semibold'>{board.title}</h2>
            <p className='mt-2 text-sm text-gray-500'>
              {board.description ?? 'No description.'}
            </p>
            <p className='mt-4 text-sm font-medium'>{board.requestCount} requests</p>
            <div className='mt-3 flex gap-4 text-sm'>
              <Link
                href={`/dashboard/${board.slug}`}
                className='font-medium text-blue-600 hover:underline'
              >
                Manage
              </Link>
              <Link
                href={`/b/${board.slug}`}
                className='text-gray-500 hover:text-blue-600'
              >
                View public board →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
