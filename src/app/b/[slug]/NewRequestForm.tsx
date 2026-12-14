'use client'

import { useActionState } from 'react'
import { createRequest } from '@/lib/requests/actions'
import { requestTypeConfig } from '@/lib/constants/boards'

export function NewRequestForm ({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState(createRequest, undefined)

  return (
    <form action={action} className='mt-8 space-y-4 rounded-xl border p-5'>
      <h2 className='text-lg font-semibold'>New request</h2>
      <input type='hidden' name='slug' value={slug} />

      <fieldset>
        <legend className='block text-sm font-medium'>Type</legend>
        <div className='mt-2 flex flex-wrap gap-3'>
          {Object.entries(requestTypeConfig).map(([value, config]) => (
            <label key={value} className='flex cursor-pointer items-center gap-2'>
              <input
                type='radio'
                name='type'
                value={value}
                defaultChecked={state?.values?.type === value}
              />
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${config.color}`}>
                {config.label}
              </span>
            </label>
          ))}
        </div>
        {state?.errors?.type && (
          <p className='mt-1 text-sm text-red-600'>{state.errors.type[0]}</p>
        )}
      </fieldset>

      <div>
        <label htmlFor='title' className='block text-sm font-medium'>Title</label>
        <input
          id='title'
          name='title'
          type='text'
          maxLength={120}
          defaultValue={state?.values?.title}
          className='mt-1 w-full rounded-lg border p-2'
        />
        {state?.errors?.title && (
          <p className='mt-1 text-sm text-red-600'>{state.errors.title[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor='description' className='block text-sm font-medium'>Description</label>
        <textarea
          id='description'
          name='description'
          rows={4}
          maxLength={5000}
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
      {state?.success && (
        <p role='status' className='text-sm text-green-700'>Request posted.</p>
      )}

      <button
        disabled={pending}
        className='rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50'
      >
        {pending ? 'Posting...' : 'Post request'}
      </button>
    </form>
  )
}
