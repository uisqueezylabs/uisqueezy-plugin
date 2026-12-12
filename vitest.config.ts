/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

/** Absolute path with forward slashes, so alias targets look the same on Windows and POSIX. */
const fromRoot = (dir: string) => fileURLToPath(new URL(dir, import.meta.url)).replace(/\\/g, '/')

const resolve = {
  alias: [
    { find: /^@tests\//, replacement: fromRoot('./__tests__/') },
    { find: /^@sandbox\//, replacement: fromRoot('./src/sandbox/') },
    { find: /^@contract$/, replacement: fromRoot('./contract/index.ts') },
    { find: /^@contract\//, replacement: fromRoot('./contract/') },
    { find: /^@\//, replacement: fromRoot('./src/') },
  ],
}

export default defineConfig({
  resolve,
  // Build-time constants webpack's DefinePlugin injects (src/sandbox/env); test values here.
  define: {
    __DEV__: 'true',
    __API_PROD_URL__: JSON.stringify('https://api.test'),
    __API_STG_URL__: JSON.stringify('https://api.test'),
    __API_LOCAL_URL__: JSON.stringify(''),
    __WEB_URL__: JSON.stringify('https://web.test'),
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
    // Node by default; hook specs opt into happy-dom with a `@vitest-environment` docblock.
    environment: 'node',
    include: ['__tests__/**/*.spec.ts'],
    exclude: ['node_modules/**', 'dist/**', 'figma-test-variables/**'],
    // Fail instead of silently passing when a pattern matches no tests.
    passWithNoTests: false,
    restoreMocks: true,
  },
})
