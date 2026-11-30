// src/app/login/page.tsx  (server component, static)
import Link from 'next/link'
import { LoginForm } from './LoginForm'

export default function LoginPage () {
  return (
    <main className='mx-auto max-w-sm p-8'>
      <h1 className='mb-6 text-2xl font-bold'>Log in</h1>
      <LoginForm />
      <p className='mt-4 text-sm text-gray-500'>
        No account? <Link href='/signup' className='text-blue-600'>Sign up</Link>
      </p>
    </main>
  )
}