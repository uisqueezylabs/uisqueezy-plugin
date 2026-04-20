import React from 'react'

interface NavItemProps {
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
  badge?: number
}

export function NavItem({ icon, label, active, onClick, badge }: NavItemProps) {
  return (
    <button onClick={onClick} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '10px 0', width: '100%', background: 'none', border: 'none', cursor: 'pointer', position: 'relative' }}>
      {active && <div style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: 2, height: 24, background: '#6C63FF', borderRadius: '0 2px 2px 0' }} />}
      <div style={{ width: 32, height: 32, borderRadius: 8, background: active ? '#eef2ff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.15s', position: 'relative' }}>
        {icon}
        {badge !== undefined && badge > 0 && (
          <div style={{ position: 'absolute', top: -2, right: -2, background: '#6C63FF', color: '#fff', fontSize: 8, fontWeight: 700, borderRadius: 10, padding: '1px 4px', lineHeight: 1.4 }}>{badge}</div>
        )}
      </div>
      <span style={{ fontSize: 9, color: active ? '#6C63FF' : '#9ca3af', fontWeight: active ? 600 : 400 }}>{label}</span>
    </button>
  )
}