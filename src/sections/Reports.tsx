import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Crown, TrendingUp } from 'lucide-react'
import { useMemo } from 'react'
import type { FinanceState } from '../finance/types'
import {
  CATEGORY_COLORS,
  CATEGORIES,
  fmtCurrency,
  net,
  sumByType,
  toMonthKey,
} from '../finance/utils'

function monthLabel(monthKey: string) {
  const [y, m] = monthKey.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleString(undefined, { month: 'long', year: 'numeric' })
}

export function Reports({
  state,
  monthKey,
  onMonthKey,
}: {
  state: FinanceState
  monthKey: string
  onMonthKey: (mk: string) => void
}) {
  const availableMonths = useMemo(() => {
    const set = new Set(state.transactions.map((t) => toMonthKey(t.date)))
    return [...set].sort((a, b) => b.localeCompare(a))
  }, [state.transactions])

  const monthTx = useMemo(
    () => state.transactions.filter((t) => toMonthKey(t.date) === monthKey),
    [monthKey, state.transactions],
  )

  const income = sumByType(monthTx, 'income')
  const expense = sumByType(monthTx, 'expense')
  const netSaved = income - expense

  const byCategory = useMemo(() => {
    return CATEGORIES.map((c) => {
      const spend = monthTx
        .filter((t) => t.type === 'expense' && t.category === c)
        .reduce((a, t) => a + t.amount, 0)
      return { category: c, spend, fill: CATEGORY_COLORS[c] }
    }).sort((a, b) => b.spend - a.spend)
  }, [monthTx])

  const topCats = byCategory.filter((c) => c.spend > 0).slice(0, 3)

  const netTrend = useMemo(() => {
    const monthsAsc = [...new Set(state.transactions.map((t) => toMonthKey(t.date)))].sort(
      (a, b) => a.localeCompare(b),
    )
    let cumulative = 0
    const data = monthsAsc.map((mk) => {
      const txs = state.transactions.filter((t) => toMonthKey(t.date) === mk)
      cumulative += net(txs)
      const [y, m] = mk.split('-').map(Number)
      const lbl = new Date(y, m - 1, 1).toLocaleString(undefined, { month: 'short' })
      return { month: lbl, netWorth: cumulative }
    })
    return data
  }, [state.transactions])

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="card">
        <div className="cardHeader">
          <div>
            <div className="cardTitle">Reports & Analytics</div>
            <div className="subtle">Monthly insights and trends</div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span className="subtle">Month</span>
            <select className="select" value={monthKey} onChange={(e) => onMonthKey(e.target.value)}>
              {availableMonths.map((mk) => (
                <option key={mk} value={mk}>
                  {monthLabel(mk)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="gridCards">
          <div className="card" style={{ gridColumn: 'span 4' }}>
            <div className="cardHeader">
              <div className="cardTitle">Income</div>
              <TrendingUp size={18} className="pos" />
            </div>
            <div className="statValue">{fmtCurrency(income)}</div>
            <div className="subtle">{monthLabel(monthKey)}</div>
          </div>
          <div className="card" style={{ gridColumn: 'span 4' }}>
            <div className="cardHeader">
              <div className="cardTitle">Expenses</div>
              <TrendingUp size={18} className="neg" />
            </div>
            <div className="statValue">{fmtCurrency(expense)}</div>
            <div className="subtle">{monthLabel(monthKey)}</div>
          </div>
          <div className="card" style={{ gridColumn: 'span 4' }}>
            <div className="cardHeader">
              <div className="cardTitle">Net Savings</div>
              <Crown size={18} className={netSaved >= 0 ? 'pos' : 'neg'} />
            </div>
            <div className="statValue">{fmtCurrency(netSaved)}</div>
            <div className="subtle">Income − expenses</div>
          </div>
        </div>
      </div>

      <div className="twoCol">
        <div className="card">
          <div className="cardHeader">
            <div>
              <div className="cardTitle">Monthly spending by category</div>
              <div className="subtle">Where your money went</div>
            </div>
          </div>
          <div style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory} margin={{ left: 10, right: 10, top: 10, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="category" stroke="rgba(255,255,255,0.55)" />
                <YAxis stroke="rgba(255,255,255,0.55)" />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15,17,23,0.92)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 12,
                  }}
                  formatter={(v: any) => fmtCurrency(Number(v))}
                />
                <Bar dataKey="spend" radius={[10, 10, 6, 6]} fill="rgba(244,63,94,0.75)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="cardHeader">
            <div>
              <div className="cardTitle">Net worth / savings trend</div>
              <div className="subtle">Cumulative net over time</div>
            </div>
          </div>
          <div style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={netTrend} margin={{ left: 10, right: 10, top: 10, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.55)" />
                <YAxis stroke="rgba(255,255,255,0.55)" />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15,17,23,0.92)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 12,
                  }}
                  formatter={(v: any) => fmtCurrency(Number(v))}
                />
                <Line
                  type="monotone"
                  dataKey="netWorth"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 3, stroke: 'rgba(255,255,255,0.4)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="cardHeader">
          <div>
            <div className="cardTitle">Top spending categories</div>
            <div className="subtle">Ranked for {monthLabel(monthKey)}</div>
          </div>
        </div>
        <div className="kpiRow">
          {topCats.length ? (
            topCats.map((c, idx) => (
              <span key={c.category} className="badge">
                <span style={{ fontWeight: 900, color: 'rgba(255,255,255,0.92)' }}>
                  #{idx + 1}
                </span>{' '}
                {c.category}:{' '}
                <span className="neg" style={{ fontWeight: 900 }}>
                  {fmtCurrency(c.spend)}
                </span>
              </span>
            ))
          ) : (
            <span className="badge">No expenses logged for this month.</span>
          )}
        </div>
      </div>
    </div>
  )
}

