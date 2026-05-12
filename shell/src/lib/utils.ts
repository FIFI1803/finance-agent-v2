import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const format = {
  date: (d: string) =>
    new Date(d).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' }),
  currency: (amount: number, currency = 'EUR') =>
    new Intl.NumberFormat('en-IE', { style: 'currency', currency }).format(amount),
}