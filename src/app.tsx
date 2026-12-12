/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { AppRouter } from '@/routes'
import { TooltipProvider } from '@/ui'

export default function App() {
  return (
    <TooltipProvider>
      <AppRouter />
    </TooltipProvider>
  )
}
