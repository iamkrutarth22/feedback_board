// src/app/signup/SignupForm.tsx
'use client'

import { useActionState } from 'react'
import { signup } from '@/lib/auth/actions'

export function SignupForm () {
  const [state, action, pending] = useActionState(signup, undefined)

  return (
    <form action={action} className='space-y-4'>
      <div>
        <label htmlFor='username' className='block text-sm font-medium'>Username</label>
        <input id='username' name='username' type='text' autoComplete='username'
          defaultValue={state?.values?.username}
          className='mt-1 w-full rounded-lg border p-2' />
        {state?.errors?.username && (
          <p className='mt-1 text-sm text-red-600'>{state.errors.username[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor='email' className='block text-sm font-medium'>Email</label>
        <input id='email' name='email' type='email' autoComplete='email'
          defaultValue={state?.values?.email}
          className='mt-1 w-full rounded-lg border p-2' />
        {state?.errors?.email && (
          <p className='mt-1 text-sm text-red-600'>{state.errors.email[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor='password' className='block text-sm font-medium'>Password</label>
        <input id='password' name='password' type='password' autoComplete='new-password'
          className='mt-1 w-full rounded-lg border p-2' />
        {state?.errors?.password && (
          <p className='mt-1 text-sm text-red-600'>{state.errors.password[0]}</p>
        )}
      </div>

      {state?.message && (
        <p role='alert' className='text-sm text-red-600'>{state.message}</p>
      )}

      <button disabled={pending}
        className='w-full rounded-lg bg-blue-600 p-2 text-white disabled:opacity-50'>
        {pending ? 'Creating account...' : 'Sign up'}
      </button>
    </form>
  )
}