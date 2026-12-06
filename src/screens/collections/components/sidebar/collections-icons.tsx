// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'

interface IIconProps {
  color: string
}

export function FolderIcon({ color }: IIconProps) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.5 4.8c0-.72.58-1.3 1.3-1.3h2.45c.34 0 .66.14.9.38l.75.75c.24.24.56.37.9.37h4.3c.72 0 1.3.58 1.3 1.3v5.4c0 .72-.58 1.3-1.3 1.3H3.8c-.72 0-1.3-.58-1.3-1.3z"
        stroke={color}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DatabaseIcon({ color }: IIconProps) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <ellipse cx="8" cy="3.5" rx="5.5" ry="2" stroke={color} strokeWidth="1.3" />
      <path d="M2.5 3.5v4c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2v-4" stroke={color} strokeWidth="1.3" />
      <path d="M2.5 7.5v4c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2v-4" stroke={color} strokeWidth="1.3" />
    </svg>
  )
}
