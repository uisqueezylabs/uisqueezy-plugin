/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { MutableRefObject } from 'react'
import { useRef } from 'react'

/**
 * Keeps a ref pointing at the latest rendered value, for event handlers that must not re-subscribe on every render.
 * Callers may also write the ref directly when a message has to see a value before React re-renders.
 */
export function useLatest<T>(value: T): MutableRefObject<T> {
  const ref = useRef(value)
  ref.current = value
  return ref
}
