export type TxType = 'income' | 'expense'

export interface CategoryInfo {
  id?: string;
  name: string;
  color?: string;
}

export type Category = string;

export type Account = 'Checking' | 'Savings' | 'Credit Card'

export type Transaction = {
  id: string
  date: string // YYYY-MM-DD
  description: string
  category: Category
  amount: number
  account: Account
  type: TxType
  notes?: string
}

export type BudgetByCategory = Record<Category, number>

export type SavingsGoal = {
  id: string
  name: string
  icon: string
  targetAmount: number
  savedAmount: number
  deadline: string // YYYY-MM-DD
}

export type FinanceState = {
  user: {
    name: string
  }
  transactions: Transaction[]
  budgets: Record<string, BudgetByCategory> // key: YYYY-MM
  goals: SavingsGoal[]
  categories: CategoryInfo[]
}

export type FinanceAction =
  | { type: 'transaction/add'; payload: Transaction }
  | { type: 'transaction/delete'; payload: { id: string } }
  | {
      type: 'budget/set'
      payload: { monthKey: string; category: Category; amount: number }
    }
  | { type: 'goal/add'; payload: SavingsGoal }
  | { type: 'goal/delete'; payload: { id: string } }
  | { type: 'goal/addFunds'; payload: { id: string; amount: number } }
  | { type: 'data/init'; payload: { transactions: any[], budgets: any, goals: any[], categories: CategoryInfo[] } }
  | { type: 'category/add'; payload: CategoryInfo }

