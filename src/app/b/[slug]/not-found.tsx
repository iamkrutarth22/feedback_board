// app/b/[slug]/not-found.tsx
import Link from 'next/link'

export default function BoardNotFound () {
  return (
    <main className='mx-auto max-w-5xl p-8'>
      <h1 className='text-2xl font-bold'>Board not found</h1>
      <p className='mt-2 text-gray-500'>
        That board doesn&apos;t exist or may have been removed.
      </p>
      <Link
        href='/'
        className='mt-6 inline-block text-blue-600 hover:underline'
      >
        ← Back to all boards
      </Link>
    </main>
  )
}
