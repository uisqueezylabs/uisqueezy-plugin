// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { useEffect, useRef, useState } from 'react'
import { postToPlugin } from '@/app/utils/plugin-bridge'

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
