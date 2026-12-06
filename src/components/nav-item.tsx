import type React from 'react'

interface INavItemProps {
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
  badge?: number
}

export function NavItem({ icon, label, active, onClick, badge }: INavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className="uq-nav"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        padding: '6px 0',
        width: '100%',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        color: active ? 'var(--ink)' : 'var(--mid)',
      }}
    >
      <span
        style={{
          width: 34,
          height: 30,
          borderRadius: 8,
          background: active ? 'var(--bg-elevated)' : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'background 0.15s',
          position: 'relative',
        }}
      >
        {icon}
        {badge !== undefined && badge > 0 && (
          <span
            style={{
              position: 'absolute',
              top: -4,
              right: -6,
              minWidth: 16,
              height: 14,
              padding: '0 4px',
              borderRadius: 7,
              background: 'var(--bg)',
              border: '1px solid var(--border-accented)',
              color: 'var(--ink)',
              fontSize: 8.5,
              fontWeight: 700,
              lineHeight: '12px',
              textAlign: 'center',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {badge}
          </span>
        )}
      </span>
      <span style={{ fontSize: 9.5, fontWeight: active ? 700 : 500 }}>{label}</span>
    </button>
  )
}
