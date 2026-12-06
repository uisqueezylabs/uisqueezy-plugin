// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { useEffect } from 'react'
import type { UIMessage } from '@/app/types'
import { useLatest } from '@/app/hooks/useLatest'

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
