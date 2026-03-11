import { useMemo, useReducer, useState, useEffect, useCallback } from 'react'
import { Sidebar, type Section } from './components/Sidebar'
import { HeaderBar } from './components/HeaderBar'
import { financeReducer } from './finance/reducer'
import { DEFAULT_MONTH_KEY, initialFinanceState } from './finance/seed'
import { net } from './finance/utils'
import { Dashboard } from './sections/Dashboard'
import { Transactions } from './sections/Transactions'
import { BudgetPlanner } from './sections/BudgetPlanner'
import { SavingsGoals } from './sections/SavingsGoals'
import { Reports } from './sections/Reports'
import { useAuth } from './context/AuthContext'
import LoginPage from './components/LoginPage'
import RegisterPage from './components/RegisterPage'
import { financeService } from './services/financeService'
import type { FinanceAction } from './finance/types'

function todayLabel() {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export default function App() {
  const { user, loading, logout } = useAuth()
  const [authView, setAuthView] = useState<'login' | 'register'>('login')
  const [active, setActive] = useState<Section>('dashboard')
  const [monthKey, setMonthKey] = useState(DEFAULT_MONTH_KEY)
  const [state, dispatch] = useReducer(financeReducer, initialFinanceState)

  const totalBalance = useMemo(() => net(state.transactions), [state.transactions])

  // Load data from backend
  useEffect(() => {
    if (user) {
      const loadInitialData = async () => {
        try {
          const [transactions, budgetsRaw, goals, categories] = await Promise.all([
            financeService.getTransactions(),
            financeService.getBudgets(),
            financeService.getGoals(),
            financeService.getCategories()
          ]);

          // Transform budgets array to Record<string, BudgetByCategory>
          const budgets = budgetsRaw.reduce((acc: any, b: any) => {
            if (!acc[b.monthKey]) acc[b.monthKey] = {};
            acc[b.monthKey][b.category] = b.amount;
            return acc;
          }, {});

          dispatch({ 
            type: 'data/init', 
            payload: { 
              transactions: transactions.map((t: any) => ({ ...t, id: t._id })), 
              budgets, 
              goals: goals.map((g: any) => ({ ...g, id: g._id })),
              categories: categories.map((c: any) => ({ ...c, id: c._id }))
            } 
          });
        } catch (err) {
          console.error('Failed to load data:', err);
        }
      };
      loadInitialData();
    }
  }, [user]);

  // Wrapped dispatch to handle persistence
  const persistentDispatch = useCallback(async (action: FinanceAction) => {
    try {
      switch (action.type) {
        case 'transaction/add': {
          const newTx = await financeService.addTransaction(action.payload);
          dispatch({ type: 'transaction/add', payload: { ...newTx, id: newTx._id } });
          break;
        }
        case 'transaction/delete': {
          await financeService.deleteTransaction(action.payload.id);
          dispatch(action);
          break;
        }
        case 'budget/set': {
          await financeService.setBudget(action.payload.monthKey, action.payload.category, action.payload.amount);
          dispatch(action);
          break;
        }
        case 'goal/add': {
          const newGoal = await financeService.addGoal(action.payload);
          dispatch({ type: 'goal/add', payload: { ...newGoal, id: newGoal._id } });
          break;
        }
        case 'goal/delete': {
          await financeService.deleteGoal(action.payload.id);
          dispatch(action);
          break;
        }
        case 'goal/addFunds': {
          await financeService.addGoalFunds(action.payload.id, action.payload.amount);
          dispatch(action);
          break;
        }
        case 'category/add': {
          const newCat = await financeService.addCategory(action.payload.name, action.payload.color);
          dispatch({ type: 'category/add', payload: { ...newCat, id: newCat._id } });
          break;
        }
        default:
          dispatch(action);
      }
    } catch (err) {
      console.error('Persistence failed:', err);
      dispatch(action);
    }
  }, []);

  if (loading) {
    return (
      <div className="authContainer">
        <div className="authTitle">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return authView === 'login' ? (
      <LoginPage onRegisterClick={() => setAuthView('register')} />
    ) : (
      <RegisterPage onLoginClick={() => setAuthView('login')} />
    )
  }

  return (
    <div className="appRoot">
      <div className="shell">
        <Sidebar active={active} onChange={setActive} onLogout={logout} />
        <main className="main">
          <HeaderBar
            userName={user.username}
            dateLabel={todayLabel()}
            totalBalance={totalBalance}
          />

          {active === 'dashboard' ? <Dashboard state={state} monthKey={monthKey} /> : null}
          {active === 'transactions' ? <Transactions state={state} dispatch={persistentDispatch} /> : null}
          {active === 'budget' ? (
            <BudgetPlanner state={state} dispatch={persistentDispatch} monthKey={monthKey} />
          ) : null}
          {active === 'goals' ? <SavingsGoals state={state} dispatch={persistentDispatch} /> : null}
          {active === 'reports' ? (
            <Reports state={state} monthKey={monthKey} onMonthKey={setMonthKey} />
          ) : null}
        </main>
      </div>
    </div>
  )
}
