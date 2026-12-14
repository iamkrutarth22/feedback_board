type PgErr = { code?: string; constraint?: string; constraint_name?: string }

// Postgres error 23505 = unique violation. Drizzle may wrap the driver error
// in `.cause`, so check both layers. Returns the constraint name (possibly an
// empty string if the driver does not expose it), or null if it is some other
// kind of error.
export function uniqueViolation (err: unknown): string | null {
  const layers = [err, (err as { cause?: unknown } | null)?.cause] as PgErr[]
  for (const e of layers) {
    if (e?.code === '23505') return e.constraint ?? e.constraint_name ?? ''
  }
  return null
}
