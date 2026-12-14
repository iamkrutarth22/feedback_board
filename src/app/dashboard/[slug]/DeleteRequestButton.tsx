'use client'

import { useState, useTransition } from 'react'
import { deleteRequest } from '@/lib/boards/actions'

export function DeleteRequestButton ({ requestId }: { requestId: string }) {
  const [confirming, setConfirming] = useState(false)
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function confirmDelete () {
    setError(null)
    startTransition(async () => {
      try {
        const result = await deleteRequest(requestId)
        if (!result.ok) {
          setError(result.error)
          setConfirming(false)
        }
        // On success the page re-renders without this request.
      } catch {
        setError('Could not delete the request. Try again.')
        setConfirming(false)
      }
    })
  }

  if (!confirming) {
    return (
      <div>
        <button
          type='button'
          onClick={() => setConfirming(true)}
          className='rounded-lg border px-3 py-2 text-sm text-red-600 hover:border-red-500'
        >
          Delete
        </button>
        {error && <p role='alert' className='mt-1 text-sm text-red-600'>{error}</p>}
      </div>
    )
  }

  return (
    <div className='flex items-center gap-2 text-sm'>
      <span className='text-gray-600'>Delete permanently, with its votes?</span>
      <button
        type='button'
        onClick={confirmDelete}
        disabled={pending}
        className='rounded-lg bg-red-600 px-3 py-2 text-white disabled:opacity-50'
      >
        {pending ? 'Deleting...' : 'Yes, delete'}
      </button>
      <button
        type='button'
        onClick={() => setConfirming(false)}
        disabled={pending}
        className='rounded-lg border px-3 py-2 disabled:opacity-50'
      >
        Cancel
      </button>
    </div>
  )
}
