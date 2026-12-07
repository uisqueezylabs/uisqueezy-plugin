/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useEffect, useRef, useState } from 'react'
import { postToPlugin } from '@/utils'

/** Asks the plugin sandbox to copy `text` and exposes it as `copiedValue` for `resetAfterMs`. */
export function useCopyToClipboard(resetAfterMs = 1500) {
  const [copiedValue, setCopiedValue] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const copy = (text: string) => {
    clearTimeout(timerRef.current)
    setCopiedValue(text)
    timerRef.current = setTimeout(() => setCopiedValue(null), resetAfterMs)
    postToPlugin({ type: 'copy', text })
  }

  return { copiedValue, copy }
}
