import Form from 'next/form'
import Link from 'next/link'

// A server component on purpose: a GET form needs no client JavaScript.
// Submitting it navigates to /dashboard?q=term, so the search term lives in
// the URL (shareable, back-button friendly) and the server does the filtering.
export function BoardSearch ({ term }: { term: string }) {
  return (
    <Form action='/dashboard' className='mt-8 flex gap-2'>
      <input
        key={term} // resets the field when the term changes (for example "Clear")
        type='search'
        name='q'
        defaultValue={term}
        maxLength={100}
        placeholder='Search your boards by title'
        aria-label='Search your boards'
        className='w-full rounded-lg border p-2'
      />
      <button className='rounded-lg border px-4 py-2 hover:border-blue-500'>
        Search
      </button>
      {term && (
        <Link
          href='/dashboard'
          className='flex items-center px-2 text-sm text-gray-500 hover:text-blue-600'
        >
          Clear
        </Link>
      )}
    </Form>
  )
}
