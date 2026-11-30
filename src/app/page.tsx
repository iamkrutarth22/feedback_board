import Link from 'next/link'
import { Suspense } from 'react'
import { getBoards } from '@/lib/queries/boards'

export default function HomePage () {
  return (
    <main className='mx-auto max-w-5xl p-8'>
      <h1 className='mb-2 text-3xl font-bold'>FeedbackBoard</h1>
      <p className='mb-8 text-gray-500'>Browse boards and share your feedback.</p>

      <Suspense fallback={<BoardsSkeleton />}>
        <BoardList />
      </Suspense>
    </main>
  )
}

async function BoardList () {
  const boards = await getBoards()
  return (
    <div className='grid gap-4 sm:grid-cols-2'>
      {boards.map(board => (
        <Link key={board.id} href={`/b/${board.slug}`}
          className='rounded-xl border p-5 transition hover:border-blue-500 hover:shadow-md'>
          <h2 className='text-xl font-semibold'>{board.title}</h2>
          <p className='mt-2 text-sm text-gray-500'>
            {board.description ?? 'No description available.'}
          </p>
          <p className='mt-4 text-sm font-medium'>{board.requestCount} requests</p>
        </Link>
      ))}
    </div>
  )
}

function BoardsSkeleton () {
  return (
    <div className='grid gap-4 sm:grid-cols-2'>
      {[0, 1, 2, 3].map(i => (
        <div key={i} className='h-32 animate-pulse rounded-xl bg-gray-100' />
      ))}
    </div>
  )
}