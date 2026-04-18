/*
 * -----------------------------------------------------------------
 * Copyright © 2026 Anystation Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import React from 'react'

interface Props {
  type: 'success' | 'error' | 'progress' | null
  message: string
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '10px 12px',
    borderRadius: 6,
    fontSize: 11,
    lineHeight: 1.6,
    marginTop: 12,
  },
  success: {
    background: '#E1F5EE',
    color: '#085041',
  },
  error: {
    background: '#FCEBEB',
    color: '#791F1F',
  },
  progress: {
    background: '#EEEDFE',
    color: '#3C3489',
  },
}

export default function StatusMessage({ type, message }: Props) {
  if (!type || !message) return null

  return (
    <div style={{ ...styles.container, ...styles[type] }}>
      {type === 'progress' && (
        <span style={{ marginRight: 6 }}>⏳</span>
      )}
      {message}
    </div>
  )
}