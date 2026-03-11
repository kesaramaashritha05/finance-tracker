import { clamp } from '../finance/utils'

export function ProgressBar({
  value,
  max,
  showLabel,
}: {
  value: number
  max: number
  showLabel?: boolean
}) {
  const pct = max <= 0 ? 0 : clamp((value / max) * 100, 0, 140)
  const color = pct >= 100 ? 'var(--rose)' : pct >= 80 ? 'var(--warn)' : 'var(--emerald)'
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div className="progressTrack" aria-label="progress">
        <div className="progressFill" style={{ width: `${pct}%`, background: color }} />
      </div>
      {showLabel ? (
        <div className="subtle">
          {Math.round(pct)}% {pct >= 100 ? '— Over target' : ''}
        </div>
      ) : null}
    </div>
  )
}

