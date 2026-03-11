import { CalendarDays, Sparkles, WalletMinimal } from 'lucide-react'
import { fmtCurrency } from '../finance/utils'

export function HeaderBar({
  userName,
  dateLabel,
  totalBalance,
}: {
  userName: string
  dateLabel: string
  totalBalance: number
}) {
  return (
    <div className="headerBar">
      <div className="headerTitle">
        <h1 className="h1">
          Hi, {userName} <span style={{ opacity: 0.85 }}>—</span>{' '}
          <span style={{ color: 'rgba(16,185,129,0.9)' }}>welcome back</span>
        </h1>
        <div className="subtle">Your money, crystal clear.</div>
      </div>

      <div className="pillRow">
        <div className="pill">
          <CalendarDays size={18} style={{ color: 'rgba(255,255,255,0.72)' }} />
          <div style={{ display: 'grid', lineHeight: 1.1 }}>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Today</div>
            <div style={{ fontWeight: 700 }}>{dateLabel}</div>
          </div>
        </div>
        <div className="pill">
          <WalletMinimal size={18} style={{ color: 'rgba(16,185,129,0.9)' }} />
          <div style={{ display: 'grid', lineHeight: 1.1 }}>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Total balance</div>
            <div style={{ fontWeight: 800 }}>{fmtCurrency(totalBalance)}</div>
          </div>
        </div>
        <div className="pill">
          <Sparkles size={18} style={{ color: 'rgba(244,63,94,0.9)' }} />
          <div style={{ display: 'grid', lineHeight: 1.1 }}>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Tip</div>
            <div style={{ fontWeight: 700 }}>Review spending weekly</div>
          </div>
        </div>
      </div>
    </div>
  )
}

