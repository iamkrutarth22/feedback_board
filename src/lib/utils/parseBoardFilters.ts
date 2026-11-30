// lib/utils/parseBoardFilters.ts
import { requestStatusConfig, requestTypeConfig } from '@/lib/constants/boards'
import type { BoardFilters } from '../validations/BoardFilters'

export type RawQuery = Record<string, string | string[] | undefined>

export const typeValues = Object.keys(requestTypeConfig)
export const statusValues = Object.keys(requestStatusConfig)

function pick (value: string | string[] | undefined, allowed: string[]) {
  if (typeof value !== 'string') return undefined // arrays and undefined
  return allowed.includes(value) ? value : undefined
}

export function parseBoardFilters (query: RawQuery): BoardFilters {
  return {
    type: pick(query.type, typeValues) as BoardFilters['type'],
    status: pick(query.status, statusValues) as BoardFilters['status']
  }
}