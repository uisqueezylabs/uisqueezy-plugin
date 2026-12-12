/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { FileIdentity, FileLink, type IPluginDataNode } from '@sandbox/figma'
import { describe, expect, it } from 'vitest'

function fakeNode(initial: Record<string, string> = {}): IPluginDataNode & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getPluginData: (key) => data.get(key) ?? '',
    setPluginData: (key, value) => {
      data.set(key, value)
    },
  }
}

describe('FileLink', () => {
  it('reads, writes and clears the project of the file', () => {
    const root = fakeNode()
    expect(FileLink.read(root)).toBeNull()

    FileLink.write('p1', root)
    expect(FileLink.read(root)).toBe('p1')

    FileLink.clear(root)
    expect(FileLink.read(root)).toBeNull()
  })

  it('links a file a push wrote collections for to that project', () => {
    const collections = [fakeNode(), fakeNode({ 'uisqueezy.projectId': 'p-push' })]

    expect(FileLink.earlierProject(collections, 'p-last', fakeNode())).toBe('p-push')
  })

  it('links a file UISqueezy already knows to the last project', () => {
    const root = fakeNode({ [FileIdentity.DATA_KEY]: FileIdentity.generate() })

    expect(FileLink.earlierProject([], 'p-last', root)).toBe('p-last')
  })

  it('leaves a file UISqueezy never saw unlinked', () => {
    expect(FileLink.earlierProject([fakeNode()], 'p-last', fakeNode())).toBeNull()
  })
})
