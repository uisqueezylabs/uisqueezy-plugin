/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useEffect } from 'react'
import { useLatest } from '@/hooks/useLatest'
import type { UIMessage } from '@/types'

/** Subscribes once to messages from the plugin sandbox and always calls the latest `onMessage`. */
export function usePluginMessage(onMessage: (message: UIMessage) => void): void {
  const onMessageRef = useLatest(onMessage)

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const message = event.data?.pluginMessage as UIMessage | undefined
      if (message) onMessageRef.current(message)
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [onMessageRef])
}
