// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Contract and plugin logic tests; the Figma sandbox and UI iframe are not simulated.
    environment: 'node',
    include: ['src/**/*.spec.ts'],
    exclude: ['node_modules/**', 'dist/**', 'figma-test-variables/**'],
    // Fail instead of silently passing when a pattern matches no tests.
    passWithNoTests: false,
    restoreMocks: true,
  },
})
