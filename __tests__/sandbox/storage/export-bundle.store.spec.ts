/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ExportBundleStore } from '@sandbox/storage/export-bundle.store'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('ExportBundleStore', () => {
  const data = new Map<string, string>()

  beforeEach(() => {
    data.clear()
    vi.stubGlobal('figma', {
      root: {
        getPluginData: (key: string) => data.get(key) ?? '',
        setPluginData: (key: string, value: string) => data.set(key, value),
      },
    })
  })

  afterEach(() => vi.unstubAllGlobals())

  it('keeps the picked formats in the Figma file', () => {
    expect(ExportBundleStore.read()).toBeNull()
    ExportBundleStore.write(['css', 'kotlin'])
    expect(ExportBundleStore.read()).toEqual(['css', 'kotlin'])
  })

  it('drops unknown formats and broken data', () => {
    data.set(ExportBundleStore.KEY, '["css","compose"]')
    expect(ExportBundleStore.read()).toEqual(['css'])
    data.set(ExportBundleStore.KEY, '{')
    expect(ExportBundleStore.read()).toBeNull()
  })
})
