'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { createBoard } from '@/lib/boards/actions'

export function NewBoardForm () {
  const [state, action, pending] = useActionState(createBoard, undefined)

  return (
    <form action={action} className='mt-8 space-y-4 rounded-xl border p-5'>
      <h2 className='text-lg font-semibold'>Create a board</h2>

      <div>
        <label htmlFor='title' className='block text-sm font-medium'>
          Product or project name
        </label>
        <input
          id='title'
          name='title'
          type='text'
          maxLength={100}
          defaultValue={state?.values?.title}
          className='mt-1 w-full rounded-lg border p-2'
        />
        {state?.errors?.title && (
          <p className='mt-1 text-sm text-red-600'>{state.errors.title[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor='description' className='block text-sm font-medium'>
          Description (optional)
        </label>
        <textarea
          id='description'
          name='description'
          rows={3}
          maxLength={1000}
          defaultValue={state?.values?.description}
          className='mt-1 w-full rounded-lg border p-2'
        />
        {state?.errors?.description && (
          <p className='mt-1 text-sm text-red-600'>{state.errors.description[0]}</p>
        )}
      </div>

      {state?.message && (
        <p role='alert' className='text-sm text-red-600'>{state.message}</p>
      )}
      {state?.success && state.createdSlug && (
        <p role='status' className='text-sm text-green-700'>
          Board created.{' '}
          <Link href={`/b/${state.createdSlug}`} className='underline'>
            View it
          </Link>
        </p>
      )}

      <button
        disabled={pending}
        className='rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50'
      >
        {pending ? 'Creating...' : 'Create board'}
      </button>
    </form>
  )
}
