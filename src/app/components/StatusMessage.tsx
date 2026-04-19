import React from 'react'

interface Props {
  type: 'success' | 'error' | 'progress' | null
  message: string
}

export default function StatusMessage({ type, message }: Props) {
  if (!type || !message) return null

  const styles: Record<string, React.CSSProperties> = {
    success: { background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0' },
    error:   { background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' },
    progress:{ background: '#eef2ff', color: '#4338ca', border: '1px solid #c7d2fe' },
  }

  const icons: Record<string, string> = {
    success: '✓',
    error: '✕',
    progress: '⟳',
  }

  return (
    <div style={{
      ...styles[type],
      padding: '8px 12px',
      borderRadius: 8,
      fontSize: 11,
      lineHeight: 1.5,
      display: 'flex',
      alignItems: 'flex-start',
      gap: 7,
      marginTop: 12,
    }}>
      <span style={{
        fontWeight: 600,
        fontSize: 12,
        animation: type === 'progress' ? 'spin 1s linear infinite' : 'none',
      }}>
        {icons[type]}
      </span>
      <span>{message}</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}