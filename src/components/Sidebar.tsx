import {
  BarChart3,
  Gauge,
  Landmark,
  LogOut,
  PiggyBank,
  Receipt,
  Wallet,
} from 'lucide-react'
import type React from 'react'

export type Section = 'dashboard' | 'transactions' | 'budget' | 'goals' | 'reports'

const items: Array<{
  key: Section
  label: string
  icon: React.ReactNode
}> = [
  { key: 'dashboard', label: 'Dashboard', icon: <Gauge size={18} /> },
  { key: 'transactions', label: 'Transactions', icon: <Receipt size={18} /> },
  { key: 'budget', label: 'Budget Planner', icon: <Wallet size={18} /> },
  { key: 'goals', label: 'Savings Goals', icon: <PiggyBank size={18} /> },
  { key: 'reports', label: 'Reports', icon: <BarChart3 size={18} /> },
]

export function Sidebar({
  active,
  onChange,
  onLogout,
}: {
  active: Section
  onChange: (s: Section) => void
  onLogout: () => void
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brandMark" />
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
          <div className="brandName">FinGlass</div>
          <div className="subtle" style={{ fontSize: 12 }}>
            Personal tracker
          </div>
        </div>
        <div style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.65)' }}>
          <Landmark size={18} />
        </div>
      </div>

      <nav className="nav" aria-label="Sections">
        {items.map((it) => {
          const isActive = it.key === active
          return (
            <button
              key={it.key}
              className={`navItem ${isActive ? 'navItemActive' : ''}`}
              onClick={() => onChange(it.key)}
              type="button"
            >
              <span>{it.icon}</span>
              <span className="navLabel">{it.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="sidebarFooter">
        <button className="navItem logoutBtn" onClick={onLogout} type="button">
          <span><LogOut size={18} /></span>
          <span className="navLabel">Sign Out</span>
        </button>
      </div>
    </aside>
  )
}

