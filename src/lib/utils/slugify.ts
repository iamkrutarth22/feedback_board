// Output always matches the DB check on boards.slug: ^[a-z0-9]+(-[a-z0-9]+)*$
export function slugify (input: string, maxLength = 50): string {
  const slug = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-') // anything else becomes a hyphen
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength)
    .replace(/-+$/g, '') // the cut may have left a trailing hyphen
  // A title with no latin letters or digits would otherwise give an empty slug.
  return slug || 'board'
}
