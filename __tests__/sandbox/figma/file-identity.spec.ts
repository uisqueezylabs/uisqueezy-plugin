/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { FileIdentity, type IPluginDataNode } from '@sandbox/figma'
import { describe, expect, it } from 'vitest'

function fakeRoot(initial: Record<string, string> = {}): IPluginDataNode & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getPluginData: (key) => data.get(key) ?? '',
    setPluginData: (key, value) => {
      data.set(key, value)
    },
  }
}

describe('FileIdentity', () => {
  it('generates RFC 4122 v4 ids that the v3 contract accepts', () => {
    const ids = new Set(Array.from({ length: 50 }, () => FileIdentity.generate()))
    expect(ids.size).toBe(50)
    for (const id of ids) expect(FileIdentity.isValid(id)).toBe(true)
    expect(FileIdentity.generate(() => 0)).toBe('00000000-0000-4000-8000-000000000000')
    expect(FileIdentity.generate(() => 0.999)).toBe('ffffffff-ffff-4fff-bfff-ffffffffffff')
  })

  it('creates the id once and then keeps returning it', () => {
    const root = fakeRoot()
    expect(FileIdentity.read(root)).toBeNull()
    const first = FileIdentity.ensure(root)
    expect(root.data.get(FileIdentity.DATA_KEY)).toBe(first)
    expect(FileIdentity.ensure(root)).toBe(first)
    expect(FileIdentity.read(root)).toBe(first)
  })

  it('replaces a stored value that is not a valid id', () => {
    const root = fakeRoot({ [FileIdentity.DATA_KEY]: 'not-a-uuid' })
    expect(FileIdentity.read(root)).toBeNull()
    expect(FileIdentity.isValid(FileIdentity.ensure(root))).toBe(true)
  })

  it('renew gives the file a new identity (a copy introduced as a new file)', () => {
    const root = fakeRoot()
    const first = FileIdentity.ensure(root)
    const renewed = FileIdentity.renew(root)
    expect(renewed).not.toBe(first)
    expect(FileIdentity.read(root)).toBe(renewed)
  })
})
