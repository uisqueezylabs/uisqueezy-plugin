// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Same aliases as tsconfig.test.json "paths"
  resolve: {
    alias: {
      '@/': fileURLToPath(new URL('./src/', import.meta.url)),
      '@tests/': fileURLToPath(new URL('./__tests__/', import.meta.url)),
    },
  },
  // Build-time constants webpack's DefinePlugin injects (src/app/plugin/env.ts); test values here.
  define: {
    __DEV__: 'true',
    __API_PROD_URL__: JSON.stringify('https://api.test'),
    __API_STG_URL__: JSON.stringify('https://api.test'),
    __API_LOCAL_URL__: JSON.stringify(''),
    __STORAGE_KEY__: JSON.stringify('uisqueezy_config'),
    __PLUGIN_NAME__: JSON.stringify('UISqueezy'),
    __PLUGIN_VERSION__: JSON.stringify('test'),
    __PLUGIN_WIDTH__: '720',
    __PLUGIN_HEIGHT__: '520',
    __PLUGIN_MIN_WIDTH__: '720',
    __PLUGIN_MIN_HEIGHT__: '520',
    __PLUGIN_MAX_WIDTH__: '1440',
    __PLUGIN_MAX_HEIGHT__: '960',
  },
  test: {
    // Contract and plugin logic tests; the Figma sandbox and UI iframe are not simulated.
    environment: 'node',
    include: ['__tests__/**/*.spec.ts'],
    exclude: ['node_modules/**', 'dist/**', 'figma-test-variables/**'],
    // Fail instead of silently passing when a pattern matches no tests.
    passWithNoTests: false,
    restoreMocks: true,
  },
})
