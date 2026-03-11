import type { Category, Transaction, TxType } from './types'

export const CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Housing',
  'Entertainment',
  'Health',
  'Shopping',
  'Utilities',
  'Other',
]

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#22c55e',
  Transport: '#38bdf8',
  Housing: '#a78bfa',
  Entertainment: '#fb7185',
  Health: '#34d399',
  Shopping: '#f472b6',
  Utilities: '#fbbf24',
  Other: '#94a3b8',
}

export function fmtCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(amount)
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

export function toMonthKey(isoDate: string): string {
  // YYYY-MM-DD -> YYYY-MM
  return isoDate.slice(0, 7)
}

export function startOfMonthKey(monthKey: string): string {
  return `${monthKey}-01`
}

export function endOfMonthKey(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number)
  const dt = new Date(y, m, 0)
  const yyyy = String(dt.getFullYear())
  const mm = String(dt.getMonth() + 1).padStart(2, '0')
  const dd = String(dt.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function inDateRange(tx: Transaction, start?: string, end?: string) {
  if (start && tx.date < start) return false
  if (end && tx.date > end) return false
  return true
}

export function sumByType(transactions: Transaction[], type: TxType): number {
  return transactions
    .filter((t) => t.type === type)
    .reduce((acc, t) => acc + t.amount, 0)
}

export function net(transactions: Transaction[]): number {
  const income = sumByType(transactions, 'income')
  const expenses = sumByType(transactions, 'expense')
  return income - expenses
}

export function pct(numer: number, denom: number): number {
  if (!Number.isFinite(numer) || !Number.isFinite(denom) || denom === 0) return 0
  return (numer / denom) * 100
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`
}

export function monthKeysBack(fromMonthKey: string, count: number): string[] {
  const [y, m] = fromMonthKey.split('-').map(Number)
  const keys: string[] = []
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1)
    const yyyy = String(d.getFullYear())
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    keys.push(`${yyyy}-${mm}`)
  }
  return keys
}

