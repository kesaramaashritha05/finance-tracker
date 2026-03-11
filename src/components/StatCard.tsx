import type React from 'react'

export function StatCard({
  title,
  value,
  icon,
  trend,
  tone,
}: {
  title: string
  value: string
  icon: React.ReactNode
  trend?: string
  tone?: 'pos' | 'neg' | 'warn' | 'neutral'
}) {
  const cls =
    tone === 'pos' ? 'pos' : tone === 'neg' ? 'neg' : tone === 'warn' ? 'warn' : 'muted'
  return (
    <div className="card" style={{ gridColumn: 'span 3' }}>
      <div className="cardHeader">
        <div className="cardTitle">{title}</div>
        <div className={cls}>{icon}</div>
      </div>
      <div className="statValue">{value}</div>
      {trend ? (
        <div className="trend">
          <span className={cls} style={{ fontWeight: 700 }}>
            •
          </span>
          <span>{trend}</span>
        </div>
      ) : (
        <div className="trend" style={{ opacity: 0.6 }}>
          <span> </span>
        </div>
      )}
    </div>
  )
}

