/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useState } from 'react'

/** Sign-in progress text and a one-off notice for the sign in card (e.g. the stored project API key was removed). */
export function useAuthState() {
  const [authMessage, setAuthMessage] = useState<string | null>(null)
  const [signInNotice, setSignInNotice] = useState<string | null>(null)

  return { authMessage, setAuthMessage, signInNotice, setSignInNotice }
}
