'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { setRequestStatus } from '@/lib/boards/actions'
import { requestStatusConfig } from '@/lib/constants/boards'

type Status = keyof typeof requestStatusConfig

export function StatusSelect ({
  requestId,
  status
}: {
  requestId: string
  status: Status
}) {
  const [optimisticStatus, setOptimisticStatus] = useOptimistic<Status, Status>(
    status,
    (_current, next) => next
  )
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function onChange (event: React.ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value as Status
    setError(null)
    startTransition(async () => {
      setOptimisticStatus(next) // show it immediately
      try {
        const result = await setRequestStatus(requestId, next)
        // If the server refuses, the optimistic value is dropped when the
        // transition ends and the select goes back to the real status.
        if (!result.ok) setError(result.error)
      } catch {
        setError('Could not update the status. Try again.')
      }
    })
  }

  return (
    <div>
      <label className='block text-xs font-medium text-gray-500'>
        Status
        <select
          value={optimisticStatus}
          onChange={onChange}
          disabled={pending}
          className='mt-1 block rounded-lg border p-2 text-sm text-black disabled:opacity-60'
        >
          {Object.entries(requestStatusConfig).map(([value, config]) => (
            <option key={value} value={value}>
              {config.label}
            </option>
          ))}
        </select>
      </label>
      {error && <p role='alert' className='mt-1 text-sm text-red-600'>{error}</p>}
    </div>
  )
}
