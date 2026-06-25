import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | string | null | undefined): string {
  const n = Number(amount)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(isNaN(n) ? 0 : n)
}

export function formatNumber(n: number | string | null | undefined): string {
  const num = Number(n)
  return new Intl.NumberFormat('en-IN').format(isNaN(num) ? 0 : num)
}

function toLocalDate(dateStr: string): Date {
  // API returns UTC timestamps without Z — append it so the browser parses as UTC
  const normalized = dateStr.endsWith('Z') ? dateStr : dateStr + 'Z'
  return new Date(normalized)
}

export function formatDate(dateStr: string): string {
  try {
    return format(toLocalDate(dateStr), 'dd MMM yyyy, hh:mm a')
  } catch {
    return dateStr
  }
}

export function formatDateShort(dateStr: string): string {
  try {
    return format(toLocalDate(dateStr), 'dd MMM yyyy')
  } catch {
    return dateStr
  }
}

export function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const axiosError = error as { response?: { data?: { error?: string; details?: string; message?: string } } }
    const data = axiosError.response?.data
    if (data?.details) return data.details
    if (data?.error) return data.error
    if (data?.message) return data.message
  }
  if (error instanceof Error) return error.message
  return 'Something went wrong. Please try again.'
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
