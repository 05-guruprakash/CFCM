import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { isAxiosError } from 'axios'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

/** Turns a NestJS/axios error into a readable message. */
export function errorMessage(e: unknown, fallback = 'Something went wrong') {
  if (isAxiosError(e)) {
    const m = e.response?.data?.message
    return Array.isArray(m) ? m.join(', ') : (m ?? fallback)
  }
  return e instanceof Error ? e.message : fallback
}