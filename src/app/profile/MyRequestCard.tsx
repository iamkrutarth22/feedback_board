'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import {
  deleteOwnRequest,
  updateOwnRequest
} from '@/lib/requests/actions'
import type { RequestFormState } from '@/lib/requests/types'
import {
  requestStatusConfig,
  requestTypeConfig
} from '@/lib/constants/boards'

type Type = keyof typeof requestTypeConfig
type Status = keyof typeof requestStatusConfig

type Props = {
  requestId: string
  title: string
  description: string
  type: Type
  status: Status
  boardTitle: string
  boardSlug: string
  voteCount: number
}

export function MyRequestCard (props: Props) {
  const { requestId, title, description, type, status, boardTitle, boardSlug, voteCount } = props

  const [editing, setEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [result, setResult] = useState<RequestFormState>(undefined)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  // UI hint only. updateOwnRequest and deleteOwnRequest re-check "mine and
  // still open" inside the database statement, so hiding the buttons is not
  // what protects anything.
  const canChange = status === 'open'

  function onSubmit (event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    startTransition(async () => {
      try {
        const outcome = await updateOwnRequest(formData)
        if (outcome?.success) {
          setEditing(false)
          setResult(undefined)
        } else {
          setResult(outcome)
        }
      } catch {
        setResult({ message: 'Could not save your changes. Try again.' })
      }
    })
  }

  function onDelete () {
    setDeleteError(null)
    startTransition(async () => {
      try {
        const outcome = await deleteOwnRequest(requestId)
        if (!outcome.ok) {
          setDeleteError(outcome.error)
          setConfirmingDelete(false)
        }
        // On success the page re-renders without this card.
      } catch {
        setDeleteError('Could not delete the request. Try again.')
        setConfirmingDelete(false)
      }
    })
  }

  const typeBadge = requestTypeConfig[type]
  const statusBadge = requestStatusConfig[status]

  if (editing) {
    return (
      <form onSubmit={onSubmit} className='space-y-4 rounded-xl border p-5'>
        <input type='hidden' name='requestId' value={requestId} />

        <fieldset>
          <legend className='block text-sm font-medium'>Type</legend>
          <div className='mt-2 flex flex-wrap gap-3'>
            {Object.entries(requestTypeConfig).map(([value, config]) => (
              <label key={value} className='flex cursor-pointer items-center gap-2'>
                <input
                  type='radio'
                  name='type'
                  value={value}
                  defaultChecked={(result?.values?.type ?? type) === value}
                />
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${config.color}`}>
                  {config.label}
                </span>
              </label>
            ))}
          </div>
          {result?.errors?.type && (
            <p className='mt-1 text-sm text-red-600'>{result.errors.type[0]}</p>
          )}
        </fieldset>

        <div>
          <label htmlFor={`title-${requestId}`} className='block text-sm font-medium'>Title</label>
          <input
            id={`title-${requestId}`}
            name='title'
            type='text'
            maxLength={120}
            defaultValue={result?.values?.title ?? title}
            className='mt-1 w-full rounded-lg border p-2'
          />
          {result?.errors?.title && (
            <p className='mt-1 text-sm text-red-600'>{result.errors.title[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor={`desc-${requestId}`} className='block text-sm font-medium'>Description</label>
          <textarea
            id={`desc-${requestId}`}
            name='description'
            rows={4}
            maxLength={5000}
            defaultValue={result?.values?.description ?? description}
            className='mt-1 w-full rounded-lg border p-2'
          />
          {result?.errors?.description && (
            <p className='mt-1 text-sm text-red-600'>{result.errors.description[0]}</p>
          )}
        </div>

        {result?.message && (
          <p role='alert' className='text-sm text-red-600'>{result.message}</p>
        )}

        <div className='flex gap-2'>
          <button
            disabled={pending}
            className='rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50'
          >
            {pending ? 'Saving...' : 'Save changes'}
          </button>
          <button
            type='button'
            disabled={pending}
            onClick={() => {
              setEditing(false)
              setResult(undefined)
            }}
            className='rounded-lg border px-4 py-2 disabled:opacity-50'
          >
            Cancel
          </button>
        </div>
      </form>
    )
  }

  return (
    <article className='rounded-xl border p-5'>
      <div className='flex flex-wrap items-center gap-2'>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${typeBadge.color}`}>
          {typeBadge.label}
        </span>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusBadge.color}`}>
          {statusBadge.label}
        </span>
        <span className='text-sm text-gray-500'>▲ {voteCount}</span>
      </div>

      <h2 className='mt-3 text-lg font-semibold'>{title}</h2>
      <p className='mt-2 text-sm text-gray-600'>{description}</p>
      <p className='mt-3 text-sm text-gray-500'>
        On{' '}
        <Link href={`/b/${boardSlug}`} className='text-blue-600 hover:underline'>
          {boardTitle}
        </Link>
      </p>

      <div className='mt-4'>
        {!canChange && (
          <p className='text-sm text-gray-500'>
            Locked: the board owner has moved this request on, so it can no longer be changed.
          </p>
        )}

        {canChange && !confirmingDelete && (
          <div className='flex gap-2'>
            <button
              type='button'
              onClick={() => setEditing(true)}
              className='rounded-lg border px-3 py-2 text-sm hover:border-blue-500'
            >
              Edit
            </button>
            <button
              type='button'
              onClick={() => setConfirmingDelete(true)}
              className='rounded-lg border px-3 py-2 text-sm text-red-600 hover:border-red-500'
            >
              Delete
            </button>
          </div>
        )}

        {canChange && confirmingDelete && (
          <div className='flex flex-wrap items-center gap-2 text-sm'>
            <span className='text-gray-600'>Delete permanently, with its votes?</span>
            <button
              type='button'
              onClick={onDelete}
              disabled={pending}
              className='rounded-lg bg-red-600 px-3 py-2 text-white disabled:opacity-50'
            >
              {pending ? 'Deleting...' : 'Yes, delete'}
            </button>
            <button
              type='button'
              onClick={() => setConfirmingDelete(false)}
              disabled={pending}
              className='rounded-lg border px-3 py-2 disabled:opacity-50'
            >
              Cancel
            </button>
          </div>
        )}

        {deleteError && (
          <p role='alert' className='mt-2 text-sm text-red-600'>{deleteError}</p>
        )}
      </div>
    </article>
  )
}