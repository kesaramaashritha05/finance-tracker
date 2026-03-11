import { Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Modal } from '../components/Modal'
import { TransactionRow } from '../components/TransactionRow'
import type { Account, Category, FinanceAction, FinanceState, TxType } from '../finance/types'
import { CATEGORIES, fmtCurrency, inDateRange, uid } from '../finance/utils'

const ACCOUNTS: Account[] = ['Checking', 'Savings', 'Credit Card']

type TxDraft = {
  description: string
  amount: string
  category: Category
  date: string
  account: Account
  type: TxType
  notes: string
}

function todayISO() {
  const d = new Date()
  const yyyy = String(d.getFullYear())
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function Transactions({
  state,
  dispatch,
}: {
  state: FinanceState
  dispatch: React.Dispatch<FinanceAction>
}) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState<TxType | 'all'>('all')
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [account, setAccount] = useState<Account | 'all'>('all')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')

  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<TxDraft>({
    description: '',
    amount: '',
    category: 'Food',
    date: todayISO(),
    account: 'Credit Card',
    type: 'expense',
    notes: '',
  })

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.transactions
      .filter((t) => (type === 'all' ? true : t.type === type))
      .filter((t) => (category === 'all' ? true : t.category === category))
      .filter((t) => (account === 'all' ? true : t.account === account))
      .filter((t) => inDateRange(t, start || undefined, end || undefined))
      .filter((t) => {
        if (!q) return true
        return (
          t.description.toLowerCase().includes(q) ||
          (t.notes ?? '').toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.account.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [account, category, end, query, start, state.transactions, type])

  const totalIncome = filtered.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0)
  const totalExpense = filtered
    .filter((t) => t.type === 'expense')
    .reduce((a, t) => a + t.amount, 0)

  const submit = () => {
    const amount = Number(draft.amount)
    if (!draft.description.trim()) return
    if (!Number.isFinite(amount) || amount <= 0) return
    dispatch({
      type: 'transaction/add',
      payload: {
        id: uid('tx'),
        description: draft.description.trim(),
        amount,
        category: draft.category,
        date: draft.date,
        account: draft.account,
        type: draft.type,
        notes: draft.notes.trim() || undefined,
      },
    })
    setOpen(false)
    setDraft((d) => ({ ...d, description: '', amount: '', notes: '' }))
  }

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="card">
        <div className="cardHeader" style={{ alignItems: 'flex-start' }}>
          <div style={{ display: 'grid', gap: 6 }}>
            <div className="cardTitle">All Transactions</div>
            <div className="subtle">Filter, search, and add new items</div>
            <div className="kpiRow" style={{ marginTop: 8 }}>
              <span className="badge">
                Income: <span className="pos" style={{ fontWeight: 800 }}>{fmtCurrency(totalIncome)}</span>
              </span>
              <span className="badge">
                Expenses:{' '}
                <span className="neg" style={{ fontWeight: 800 }}>
                  {fmtCurrency(totalExpense)}
                </span>
              </span>
            </div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btnPrimary" type="button" onClick={() => setOpen(true)}>
              <Plus size={18} /> Add Transaction
            </button>
          </div>
        </div>

        <div className="fieldRow" style={{ marginBottom: 10 }}>
          <div className="field" style={{ flex: '2 1 220px' }}>
            <div className="label">Search</div>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 10, top: 10, opacity: 0.7 }}>
                <Search size={18} />
              </span>
              <input
                className="input"
                style={{ paddingLeft: 36 }}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Description, notes, category…"
              />
            </div>
          </div>
          <div className="field">
            <div className="label">Type</div>
            <select className="select" value={type} onChange={(e) => setType(e.target.value as any)}>
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div className="field">
            <div className="label">Category</div>
            <select
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
            >
              <option value="all">All</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <div className="label">Account</div>
            <select
              className="select"
              value={account}
              onChange={(e) => setAccount(e.target.value as any)}
            >
              <option value="all">All</option>
              {ACCOUNTS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <div className="label">From</div>
            <input className="input" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="field">
            <div className="label">To</div>
            <input className="input" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th className="th">Date</th>
                <th className="th">Description</th>
                <th className="th">Category</th>
                <th className="th">Account</th>
                <th className="th">Type</th>
                <th className="th" style={{ textAlign: 'right' }}>
                  Amount
                </th>
                <th className="th" style={{ textAlign: 'right' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <TransactionRow
                  key={t.id}
                  tx={t}
                  onDelete={(id) => dispatch({ type: 'transaction/delete', payload: { id } })}
                />
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td className="td muted" colSpan={7}>
                    No results.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        title="Add Transaction"
        open={open}
        onClose={() => setOpen(false)}
        footer={
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', width: '100%' }}>
            <button className="btn" type="button" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button className="btn btnPrimary" type="button" onClick={submit}>
              Add
            </button>
          </div>
        }
      >
        <div className="fieldRow">
          <div className="field" style={{ flex: '2 1 240px' }}>
            <div className="label">Description</div>
            <input
              className="input"
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              placeholder="e.g., Grocery run"
            />
          </div>
          <div className="field">
            <div className="label">Amount</div>
            <input
              className="input"
              inputMode="decimal"
              value={draft.amount}
              onChange={(e) => setDraft((d) => ({ ...d, amount: e.target.value }))}
              placeholder="0.00"
            />
          </div>
          <div className="field">
            <div className="label">Date</div>
            <input
              className="input"
              type="date"
              value={draft.date}
              onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
            />
          </div>
        </div>
        <div className="fieldRow" style={{ marginTop: 10 }}>
          <div className="field">
            <div className="label">Type</div>
            <select
              className="select"
              value={draft.type}
              onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value as TxType }))}
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div className="field">
            <div className="label">Category</div>
            <select
              className="select"
              value={draft.category}
              onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value as Category }))}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <div className="label">Account</div>
            <select
              className="select"
              value={draft.account}
              onChange={(e) => setDraft((d) => ({ ...d, account: e.target.value as Account }))}
            >
              {ACCOUNTS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field" style={{ marginTop: 10 }}>
          <div className="label">Notes</div>
          <textarea
            className="textarea"
            value={draft.notes}
            onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
            placeholder="Optional"
          />
        </div>
        <div className="subtle" style={{ marginTop: 10 }}>
          Amounts are always stored as positive numbers and color-coded by type.
        </div>
      </Modal>
    </div>
  )
}

