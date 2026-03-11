import type { BudgetByCategory, FinanceAction, FinanceState } from './types'

export function financeReducer(
  state: FinanceState,
  action: FinanceAction,
): FinanceState {
  switch (action.type) {
    case 'transaction/add': {
      const next = [action.payload, ...state.transactions].sort((a, b) =>
        a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date),
      )
      return { ...state, transactions: next }
    }
    case 'transaction/delete': {
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload.id),
      }
    }
    case 'budget/set': {
      const { monthKey, category, amount } = action.payload
      const prevMonth: BudgetByCategory = state.budgets[monthKey] ?? ({} as BudgetByCategory)
      return {
        ...state,
        budgets: {
          ...state.budgets,
          [monthKey]: {
            ...prevMonth,
            [category]: amount,
          },
        },
      }
    }
    case 'goal/add': {
      return { ...state, goals: [action.payload, ...state.goals] }
    }
    case 'goal/delete': {
      return { ...state, goals: state.goals.filter((g) => g.id !== action.payload.id) }
    }
    case 'goal/addFunds': {
      const { id, amount } = action.payload
      return {
        ...state,
        goals: state.goals.map((g) =>
          g.id === id ? { ...g, savedAmount: g.savedAmount + amount } : g,
        ),
      }
    }
    case 'category/add': {
      return { ...state, categories: [...state.categories, action.payload] }
    }
    case 'data/init': {
      return {
        ...state,
        transactions: action.payload.transactions,
        budgets: action.payload.budgets,
        goals: action.payload.goals,
        categories: action.payload.categories
      }
    }
    default:
      return state
  }
}

