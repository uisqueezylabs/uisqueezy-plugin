/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import { useState } from 'react'

/** Sign-in progress text and a one-off notice for the sign in card (e.g. the stored project API key was removed). */
export function useAuthState() {
  const [authMessage, setAuthMessage] = useState<string | null>(null)
  const [signInNotice, setSignInNotice] = useState<string | null>(null)

  return { authMessage, setAuthMessage, signInNotice, setSignInNotice }
}
