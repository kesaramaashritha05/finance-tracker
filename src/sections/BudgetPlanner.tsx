import { Pencil, Save } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ProgressBar } from '../components/ProgressBar'
import type { Category, FinanceAction, FinanceState } from '../finance/types'
import { CATEGORIES, fmtCurrency, toMonthKey } from '../finance/utils'

export function BudgetPlanner({
  state,
  dispatch,
  monthKey,
}: {
  state: FinanceState
  dispatch: React.Dispatch<FinanceAction>
  monthKey: string
}) {
  const [editing, setEditing] = useState<Category | null>(null)
  const [draft, setDraft] = useState<string>('')
  const [newCatName, setNewCatName] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const budgets = state.budgets[monthKey]

  const allCats = useMemo(() => {
    const custom = state.categories.map(c => c.name);
    return [...new Set([...CATEGORIES, ...custom])];
  }, [state.categories]);

  const spentByCat = useMemo(() => {
    const out: Record<string, number> = {}
    for (const t of state.transactions) {
      if (toMonthKey(t.date) !== monthKey) continue
      if (t.type !== 'expense') continue
      out[t.category] = (out[t.category] ?? 0) + t.amount
    }
    return out
  }, [monthKey, state.transactions])

  const totals = useMemo(() => {
    const totalBudget = allCats.reduce((a, c) => a + (budgets?.[c] ?? 0), 0)
    const totalSpent = allCats.reduce((a, c) => a + (spentByCat[c] ?? 0), 0)
    return { totalBudget, totalSpent }
  }, [budgets, spentByCat, allCats])

  const startEdit = (c: Category) => {
    setEditing(c)
    setDraft(String(budgets?.[c] ?? 0))
  }

  const saveEdit = (c: Category) => {
    const amt = Number(draft)
    if (!Number.isFinite(amt) || amt < 0) return
    dispatch({ type: 'budget/set', payload: { monthKey, category: c, amount: amt } })
    setEditing(null)
  }

  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    dispatch({ type: 'category/add', payload: { name: newCatName.trim() } });
    setNewCatName('');
    setIsAdding(false);
  }

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="card">
        <div className="cardHeader">
          <div>
            <div className="cardTitle">Monthly Budget Targets</div>
            <div className="subtle">
              Edit budgets inline. Warnings at 80% and danger at 100%.
            </div>
          </div>
          <div className="pillRow" style={{ justifyContent: 'flex-end', gap: '10px' }}>
            {isAdding ? (
              <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                  className="input" 
                  placeholder="Category Name" 
                  value={newCatName} 
                  onChange={(e) => setNewCatName(e.target.value)}
                  style={{ width: '160px' }}
                />
                <button className="btn btnPrimary" onClick={handleAddCategory}>Add</button>
                <button className="btn" onClick={() => setIsAdding(false)}>Cancel</button>
              </div>
            ) : (
              <button className="btn btnPrimary" onClick={() => setIsAdding(true)}>+ New Category</button>
            )}
            <span className="badge">
              Budgeted: <span style={{ fontWeight: 800 }}>{fmtCurrency(totals.totalBudget)}</span>
            </span>
            <span className="badge">
              Spent:{' '}
              <span className="neg" style={{ fontWeight: 800 }}>
                {fmtCurrency(totals.totalSpent)}
              </span>
            </span>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th className="th">Category</th>
                <th className="th" style={{ textAlign: 'right' }}>
                  Spent
                </th>
                <th className="th" style={{ textAlign: 'right' }}>
                  Budget
                </th>
                <th className="th">Progress</th>
                <th className="th" style={{ textAlign: 'right' }}>
                  Edit
                </th>
              </tr>
            </thead>
            <tbody>
              {allCats.map((c) => {
                const spent = spentByCat[c] ?? 0
                const budget = budgets?.[c] ?? 0
                const isEditing = editing === c
                return (
                  <tr key={c}>
                    <td className="td" style={{ fontWeight: 700 }}>
                      {c}
                    </td>
                    <td className="td" style={{ textAlign: 'right' }}>
                      <span className="neg">{fmtCurrency(spent)}</span>
                    </td>
                    <td className="td" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {isEditing ? (
                        <input
                          className="input"
                          style={{ width: 120, textAlign: 'right' }}
                          inputMode="decimal"
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                        />
                      ) : (
                        <span style={{ fontWeight: 800 }}>{fmtCurrency(budget)}</span>
                      )}
                    </td>
                    <td className="td" style={{ minWidth: 220 }}>
                      <ProgressBar value={spent} max={budget || 1} />
                    </td>
                    <td className="td" style={{ textAlign: 'right' }}>
                      {isEditing ? (
                        <button className="btn btnPrimary" type="button" onClick={() => saveEdit(c)}>
                          <Save size={16} /> Save
                        </button>
                      ) : (
                        <button className="btn" type="button" onClick={() => startEdit(c)}>
                          <Pencil size={16} /> Edit
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="cardHeader">
          <div>
            <div className="cardTitle">Summary</div>
            <div className="subtle">This month’s budget health</div>
          </div>
        </div>
        <ProgressBar value={totals.totalSpent} max={totals.totalBudget || 1} showLabel />
      </div>
    </div>
  )
}

