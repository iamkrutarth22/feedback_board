// src/app/login/page.tsx
import Link from 'next/link'
import { Suspense } from 'react'
import { safeRedirectPath } from '@/lib/utils/safeRedirect'
import { LoginForm } from './LoginForm'

type Props = {
  searchParams: Promise<{ next?: string | string[] }>
}

export default function LoginPage ({ searchParams }: Props) {
  return (
    <main className='mx-auto max-w-sm p-8'>
      <h1 className='mb-6 text-2xl font-bold'>Log in</h1>
      {/* searchParams is runtime data, so reading it must happen inside Suspense */}
      <Suspense fallback={<div className='h-48 animate-pulse rounded-lg bg-gray-100' />}>
        <LoginFormWithNext searchParams={searchParams} />
      </Suspense>
      <p className='mt-4 text-sm text-gray-500'>
        No account? <Link href='/signup' className='text-blue-600'>Sign up</Link>
      </p>
    </main>
  )
}

async function LoginFormWithNext ({ searchParams }: Props) {
  const { next } = await searchParams
  // Validated here for display, and validated AGAIN in the login action,
  // because a hidden form field can be edited by anyone.
  return <LoginForm next={safeRedirectPath(next)} />
}
