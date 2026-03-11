import { X } from 'lucide-react'
import { useEffect } from 'react'
import type React from 'react'

export function Modal({
  title,
  open,
  onClose,
  children,
  footer,
}: {
  title: string
  open: boolean
  onClose: () => void
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="modalOverlay"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal">
        <div className="modalTop">
          <div>
            <div className="cardTitle">{title}</div>
          </div>
          <button className="btn" onClick={onClose} type="button">
            <X size={18} />
          </button>
        </div>
        <div className="modalBody">{children}</div>
        {footer ? (
          <div className="modalTop" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}

