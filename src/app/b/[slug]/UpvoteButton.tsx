'use client'

import Link from 'next/link'
import { useOptimistic, useState, useTransition } from 'react'
import { setUpvote } from '@/lib/requests/actions'

type Props = {
  requestId: string
  count: number
  voted: boolean
  loggedIn: boolean
}

export function UpvoteButton ({ requestId, count, voted, loggedIn }: Props) {
  const [optimistic, setOptimistic] = useOptimistic(
    { count, voted },
    (_current, next: { count: number; voted: boolean }) => next
  )
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  // UI hint only. setUpvote() calls requireUser() and is the real gate.
  if (!loggedIn) {
    return (
      <Link
        href='/login'
        className='inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-sm hover:border-blue-500'
      >
        ▲ {count} <span className='text-gray-500'>Log in to vote</span>
      </Link>
    )
  }

  function toggle () {
    const nextVoted = !optimistic.voted
    setError(null)
    startTransition(async () => {
      // Show the result immediately...
      setOptimistic({
        voted: nextVoted,
        count: optimistic.count + (nextVoted ? 1 : -1)
      })
      try {
        const result = await setUpvote(requestId, nextVoted)
        // ...and if the server refuses, the optimistic value is dropped when
        // the transition ends, so the UI rolls back by itself.
        if (!result.ok) setError(result.error)
      } catch {
        setError('Could not save your vote. Try again.')
      }
    })
  }

  return (
    <div className='flex items-center gap-3'>
      <button
        type='button'
        onClick={toggle}
        disabled={pending}
        aria-pressed={optimistic.voted}
        className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-sm transition disabled:opacity-60 ${
          optimistic.voted
            ? 'border-blue-600 bg-blue-600 text-white'
            : 'hover:border-blue-500'
        }`}
      >
        ▲ {optimistic.count}
      </button>
      {error && <span role='alert' className='text-sm text-red-600'>{error}</span>}
    </div>
  )
}
