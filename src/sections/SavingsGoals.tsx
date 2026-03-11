import { Plus, Trash2, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Modal } from '../components/Modal'
import { ProgressBar } from '../components/ProgressBar'
import type { FinanceAction, FinanceState, SavingsGoal } from '../finance/types'
import { fmtCurrency, pct, uid } from '../finance/utils'

const EMOJIS = ['🛟', '🌴', '💻', '🏠', '🚗', '🎓', '🧳', '🧱', '📈', '🪙', '🎁']

type GoalDraft = {
  name: string
  icon: string
  targetAmount: string
  savedAmount: string
  deadline: string
}

function todayISOPlus(days: number) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  const yyyy = String(d.getFullYear())
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function SavingsGoals({
  state,
  dispatch,
}: {
  state: FinanceState
  dispatch: React.Dispatch<FinanceAction>
}) {
  const [openAdd, setOpenAdd] = useState(false)
  const [openFunds, setOpenFunds] = useState<null | SavingsGoal>(null)
  const [fundsAmount, setFundsAmount] = useState('')

  const [draft, setDraft] = useState<GoalDraft>({
    name: '',
    icon: '🪙',
    targetAmount: '',
    savedAmount: '',
    deadline: todayISOPlus(120),
  })

  const completedCount = useMemo(
    () => state.goals.filter((g) => g.savedAmount >= g.targetAmount).length,
    [state.goals],
  )

  const addGoal = () => {
    const target = Number(draft.targetAmount)
    const saved = Number(draft.savedAmount || '0')
    if (!draft.name.trim()) return
    if (!Number.isFinite(target) || target <= 0) return
    if (!Number.isFinite(saved) || saved < 0) return
    dispatch({
      type: 'goal/add',
      payload: {
        id: uid('goal'),
        name: draft.name.trim(),
        icon: draft.icon,
        targetAmount: target,
        savedAmount: saved,
        deadline: draft.deadline,
      },
    })
    setOpenAdd(false)
    setDraft((d) => ({ ...d, name: '', targetAmount: '', savedAmount: '' }))
  }

  const addFunds = () => {
    if (!openFunds) return
    const amt = Number(fundsAmount)
    if (!Number.isFinite(amt) || amt <= 0) return
    dispatch({ type: 'goal/addFunds', payload: { id: openFunds.id, amount: amt } })
    setFundsAmount('')
    setOpenFunds(null)
  }

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="card">
        <div className="cardHeader">
          <div>
            <div className="cardTitle">Savings Goals</div>
            <div className="subtle">
              {completedCount > 0
                ? `${completedCount} goal${completedCount === 1 ? '' : 's'} completed — keep going.`
                : 'Set targets and track progress.'}
            </div>
          </div>
          <button className="btn btnPrimary" type="button" onClick={() => setOpenAdd(true)}>
            <Plus size={18} /> Add Goal
          </button>
        </div>
      </div>

      <div className="gridCards">
        {state.goals.map((g) => {
          const p = pct(g.savedAmount, g.targetAmount)
          const done = g.savedAmount >= g.targetAmount
          return (
            <div key={g.id} className="card" style={{ gridColumn: 'span 4' }}>
              <div className="cardHeader">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 14,
                      display: 'grid',
                      placeItems: 'center',
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.12)',
                    }}
                  >
                    <span style={{ fontSize: 18 }}>{g.icon}</span>
                  </div>
                  <div style={{ display: 'grid', gap: 2 }}>
                    <div style={{ fontFamily: '"Sora"', fontWeight: 700 }}>{g.name}</div>
                    <div className="subtle">Deadline: {g.deadline}</div>
                  </div>
                </div>
                <button
                  className="btn btnDanger"
                  type="button"
                  onClick={() => dispatch({ type: 'goal/delete', payload: { id: g.id } })}
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="kpiRow" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
                <span className="badge">
                  Saved:{' '}
                  <span style={{ fontWeight: 900, color: done ? 'var(--emerald)' : 'var(--text)' }}>
                    {fmtCurrency(g.savedAmount)}
                  </span>
                </span>
                <span className="badge">
                  Target: <span style={{ fontWeight: 900 }}>{fmtCurrency(g.targetAmount)}</span>
                </span>
                <span className="badge">
                  {Math.min(100, Math.round(p))}% complete
                </span>
              </div>

              <ProgressBar value={g.savedAmount} max={g.targetAmount} showLabel />

              {done ? (
                <div style={{ marginTop: 10 }} className="pos">
                  Goal achieved — celebrate and set your next target.
                </div>
              ) : (
                <div style={{ marginTop: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button className="btn btnPrimary" type="button" onClick={() => setOpenFunds(g)}>
                    <Wallet size={18} /> Add Funds
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <Modal
        title="Add Goal"
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        footer={
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', width: '100%' }}>
            <button className="btn" type="button" onClick={() => setOpenAdd(false)}>
              Cancel
            </button>
            <button className="btn btnPrimary" type="button" onClick={addGoal}>
              Add Goal
            </button>
          </div>
        }
      >
        <div className="fieldRow">
          <div className="field" style={{ flex: '2 1 240px' }}>
            <div className="label">Goal Name</div>
            <input
              className="input"
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              placeholder="e.g., Emergency Fund"
            />
          </div>
          <div className="field">
            <div className="label">Icon/Emoji</div>
            <select
              className="select"
              value={draft.icon}
              onChange={(e) => setDraft((d) => ({ ...d, icon: e.target.value }))}
            >
              {EMOJIS.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="fieldRow" style={{ marginTop: 10 }}>
          <div className="field">
            <div className="label">Target Amount</div>
            <input
              className="input"
              inputMode="decimal"
              value={draft.targetAmount}
              onChange={(e) => setDraft((d) => ({ ...d, targetAmount: e.target.value }))}
              placeholder="0.00"
            />
          </div>
          <div className="field">
            <div className="label">Current Savings</div>
            <input
              className="input"
              inputMode="decimal"
              value={draft.savedAmount}
              onChange={(e) => setDraft((d) => ({ ...d, savedAmount: e.target.value }))}
              placeholder="0.00"
            />
          </div>
          <div className="field">
            <div className="label">Deadline</div>
            <input
              className="input"
              type="date"
              value={draft.deadline}
              onChange={(e) => setDraft((d) => ({ ...d, deadline: e.target.value }))}
            />
          </div>
        </div>
      </Modal>

      <Modal
        title={openFunds ? `Add Funds — ${openFunds.name}` : 'Add Funds'}
        open={!!openFunds}
        onClose={() => setOpenFunds(null)}
        footer={
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', width: '100%' }}>
            <button className="btn" type="button" onClick={() => setOpenFunds(null)}>
              Cancel
            </button>
            <button className="btn btnPrimary" type="button" onClick={addFunds}>
              Add
            </button>
          </div>
        }
      >
        <div className="fieldRow">
          <div className="field">
            <div className="label">Amount</div>
            <input
              className="input"
              inputMode="decimal"
              value={fundsAmount}
              onChange={(e) => setFundsAmount(e.target.value)}
              placeholder="0.00"
            />
          </div>
        </div>
        {openFunds ? (
          <div className="subtle" style={{ marginTop: 10 }}>
            {fmtCurrency(openFunds.savedAmount)} saved of {fmtCurrency(openFunds.targetAmount)} target.
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

