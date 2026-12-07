/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { initial } from '@/utils'

interface IAvatarProps {
  /** The first letter is shown; `?` when empty. */
  name: string | null | undefined
  size: number
  fontSize: number
  round?: boolean
}

export function Avatar({ name, size, fontSize, round = false }: IAvatarProps) {
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: round ? 999 : Math.round(size / 4),
        flexShrink: 0,
        background: 'var(--primary)',
        color: 'var(--on-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize,
        fontWeight: 700,
      }}
    >
      {initial(name)}
    </span>
  )
}
