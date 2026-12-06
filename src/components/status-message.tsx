import type React from 'react'

interface IProps {
  type: 'success' | 'error' | 'progress' | null
  message: string
}

export default function StatusMessage({ type, message }: IProps) {
  if (!type || !message) return null

  const styles: Record<string, React.CSSProperties> = {
    success: { background: 'var(--moss-soft)', color: 'var(--moss)', border: '1px solid var(--moss-soft)' },
    error: { background: 'var(--accent-2)', color: 'var(--accent)', border: '1px solid var(--accent-2)' },
    progress: { background: 'var(--accent-2)', color: 'var(--moss)', border: '1px solid var(--line-2)' },
  }

  const icons: Record<string, string> = {
    success: '✓',
    error: '✕',
    progress: '⟳',
  }

  return (
    <div
      style={{
        ...styles[type],
        padding: '8px 12px',
        borderRadius: 8,
        fontSize: 11,
        lineHeight: 1.5,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 7,
        marginTop: 12,
      }}
    >
      <span
        style={{
          fontWeight: 600,
          fontSize: 12,
          animation: type === 'progress' ? 'spin 1s linear infinite' : 'none',
        }}
      >
        {icons[type]}
      </span>
      <span>{message}</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
