import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Joins class names and lets a later Tailwind class win over an earlier one, as the 21st components expect. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
