import {
  AreaChart,
  Area,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ArrowDownRight, ArrowUpRight, PiggyBank } from 'lucide-react'
import type { FinanceState, Transaction } from '../finance/types'
import {
  CATEGORY_COLORS,
  fmtCurrency,
  monthKeysBack,
  net,
  pct,
  sumByType,
  toMonthKey,
} from '../finance/utils'
import { StatCard } from '../components/StatCard'

function monthLabel(monthKey: string) {
  const [y, m] = monthKey.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleString(undefined, { month: 'short' })
}

function recent(transactions: Transaction[], n: number) {
  return [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, n)
}

export function Dashboard({
  state,
  monthKey,
}: {
  state: FinanceState
  monthKey: string
}) {
  const monthTx = state.transactions.filter((t) => toMonthKey(t.date) === monthKey)
  const monthIncome = sumByType(monthTx, 'income')
  const monthExpense = sumByType(monthTx, 'expense')
  const monthNet = monthIncome - monthExpense
  const savingsRate = pct(monthNet, monthIncome)

  const expenseByCat = Object.entries(
    monthTx
      .filter((t) => t.type === 'expense')
      .reduce<Record<string, number>>((acc, t) => {
        acc[t.category] = (acc[t.category] ?? 0) + t.amount
        return acc
      }, {}),
  )
    .map(([category, value]) => ({
      category,
      value,
      fill: CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] ?? '#94a3b8',
    }))
    .sort((a, b) => b.value - a.value)

  const last6 = monthKeysBack(monthKey, 6)
  const lineData = last6.map((mk) => {
    const txs = state.transactions.filter((t) => toMonthKey(t.date) === mk)
    const income = sumByType(txs, 'income')
    const expense = sumByType(txs, 'expense')
    return {
      month: monthLabel(mk),
      income,
      expense,
    }
  })

  const totalBalance = net(state.transactions)

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="gridCards">
        <StatCard
          title="Total Balance"
          value={fmtCurrency(totalBalance)}
          icon={<PiggyBank size={18} />}
          trend="All-time net across accounts"
          tone={totalBalance >= 0 ? 'pos' : 'neg'}
        />
        <StatCard
          title="Monthly Income"
          value={fmtCurrency(monthIncome)}
          icon={<ArrowUpRight size={18} />}
          trend={`${monthLabel(monthKey)} income`}
          tone="pos"
        />
        <StatCard
          title="Monthly Expenses"
          value={fmtCurrency(monthExpense)}
          icon={<ArrowDownRight size={18} />}
          trend={`${monthLabel(monthKey)} spend`}
          tone="neg"
        />
        <StatCard
          title="Savings Rate"
          value={`${Math.round(savingsRate)}%`}
          icon={<PiggyBank size={18} />}
          trend={monthIncome > 0 ? `${fmtCurrency(monthNet)} net saved` : 'No income yet'}
          tone={savingsRate >= 20 ? 'pos' : savingsRate >= 10 ? 'warn' : 'neg'}
        />
      </div>

      <div className="twoCol">
        <div className="card">
          <div className="cardHeader">
            <div>
              <div className="cardTitle">Income vs Expenses (last 6 months)</div>
              <div className="subtle">Trend overview</div>
            </div>
          </div>
          <div style={{ height: 290 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={lineData} margin={{ left: 6, right: 10, top: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="gIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15,17,23,0.92)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 12,
                  }}
                  formatter={(v: any) => fmtCurrency(Number(v))}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#10b981"
                  fill="url(#gIncome)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#f43f5e"
                  fill="url(#gExpense)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="cardHeader">
            <div>
              <div className="cardTitle">Expense Breakdown</div>
              <div className="subtle">{monthLabel(monthKey)} by category</div>
            </div>
          </div>
          <div style={{ height: 290 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15,17,23,0.92)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 12,
                  }}
                  formatter={(v: any, n: any) => [fmtCurrency(Number(v)), String(n)]}
                />
                <Pie
                  data={expenseByCat}
                  dataKey="value"
                  nameKey="category"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={3}
                  stroke="rgba(255,255,255,0.08)"
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="kpiRow" style={{ marginTop: 8 }}>
            {expenseByCat.slice(0, 4).map((c) => (
              <span key={c.category} className="badge">
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 999,
                    background: c.fill,
                    display: 'inline-block',
                  }}
                />
                {c.category}: {fmtCurrency(c.value)}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="cardHeader">
          <div>
            <div className="cardTitle">Recent Transactions</div>
            <div className="subtle">Last 5 movements</div>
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
                <th className="th" style={{ textAlign: 'right' }}>
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {recent(state.transactions, 5).map((t) => (
                <tr key={t.id}>
                  <td className="td">{t.date}</td>
                  <td className="td">{t.description}</td>
                  <td className="td">{t.category}</td>
                  <td className="td">{t.account}</td>
                  <td className="td" style={{ textAlign: 'right' }}>
                    <span className={t.type === 'income' ? 'pos' : 'neg'}>
                      {t.type === 'income' ? '+' : '-'}
                      {fmtCurrency(t.amount)}
                    </span>
                  </td>
                </tr>
              ))}
              {state.transactions.length === 0 ? (
                <tr>
                  <td className="td muted" colSpan={5}>
                    No transactions yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

