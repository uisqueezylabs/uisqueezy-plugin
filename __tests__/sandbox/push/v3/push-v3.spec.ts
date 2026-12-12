/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import manifestFixture from '@contract/__fixtures__/push-manifest-v3.json'
import type { IFigmaPushManifestV3 } from '@contract/v3'
import { PLUGIN_DATA_KEYS } from '@sandbox/figma'
import { ManifestApplierV3, PendingAckStore, PushReviewerV3 } from '@sandbox/push'
import { clone, formatErrors, validatePushAckV3 } from '@tests/helpers/contract-validators'
import { FakeFigmaFile } from '@tests/helpers/fake-figma'
import { describe, expect, it, vi } from 'vitest'

const PROJECT = '47b1dffa-0341-4ad4-9721-03e21852d264'
const BRAND = '6f0c0000-0000-4000-8000-000000000500'
const LINK = '6f0c0000-0000-4000-8000-000000000501'
const GUTTER = '6f0c0000-0000-4000-8000-000000000600'
const GONE = '6f0c0000-0000-4000-8000-000000000999'

const manifest = () => clone(manifestFixture) as unknown as IFigmaPushManifestV3

/** The file as the backend last saw it: Theme (Light) with color/brand/500 and a variable deleted in UISqueezy. */
function linkedFile(brandLight = { r: 0.3882, g: 0.4, b: 0.9451, a: 1 }) {
  const file = new FakeFigmaFile()
  const theme = file.addCollection('Theme', [['1:0', 'Light']], 'VariableCollectionId:1:2')
  file.addVariable('color/brand/500', theme, 'COLOR', { '1:0': brandLight }, 'VariableID:1:10')
  file.addVariable('color/old', theme, 'COLOR', { '1:0': brandLight }, 'VariableID:1:99')
  return file
}

const statusOf = (ack: { results: Array<{ status: string; tokenId?: string }> }, tokenId: string) =>
  ack.results.find((result) => result.tokenId === tokenId)?.status

describe('ManifestApplierV3.apply', () => {
  it('writes collections, modes, values and aliases and returns a valid ack', async () => {
    const file = linkedFile()
    const result = await ManifestApplierV3.apply(manifest(), { projectId: PROJECT, api: file, fileKey: 'abc' })

    expect(result.failures).toEqual([])
    expect(validatePushAckV3(result.ack), formatErrors(validatePushAckV3.errors)).toBe(true)

    const theme = file.collections.find((item) => item.name === 'Theme')
    expect(theme?.modes.map((mode) => mode.name)).toEqual(['Light', 'Dark'])
    const spacing = file.collections.find((item) => item.name === 'UISqueezy/Spacing')
    expect(spacing).toBeDefined()

    const brand = file.byName('color/brand/500')
    const link = file.byName('color/link')
    const gutter = file.byName('space/gutter')
    expect(brand?.id).toBe('VariableID:1:10')
    expect(link?.valuesByMode['1:0']).toEqual({ type: 'VARIABLE_ALIAS', id: 'VariableID:1:10' })
    expect(Object.values(gutter?.valuesByMode ?? {})).toEqual([24])
    expect(gutter?.scopes).toEqual(['GAP'])
    expect(gutter?.getPluginData(PLUGIN_DATA_KEYS.tokenId)).toBe(GUTTER)

    expect(statusOf(result.ack, BRAND)).toBe('updated')
    expect(statusOf(result.ack, LINK)).toBe('created')
    expect(statusOf(result.ack, GUTTER)).toBe('created')
    expect(result.ack.file).toEqual({ uisqueezyFileId: manifest().file.uisqueezyFileId, key: 'abc' })
    expect(result.ack.collections.map((item) => item.collectionId).sort()).toEqual(
      manifest()
        .collections.map((item) => item.id)
        .sort(),
    )
  })

  it('skips a variable Figma changed since the last sync unless the user overwrites it', async () => {
    const changed = { r: 1, g: 0, b: 0, a: 1 }
    const skipped = await ManifestApplierV3.apply(manifest(), {
      projectId: PROJECT,
      api: linkedFile(changed),
      fileKey: null,
    })
    expect(statusOf(skipped.ack, BRAND)).toBe('skipped_conflict')
    expect(skipped.conflicts.map((item) => item.tokenId)).toEqual([BRAND])
    expect(statusOf(skipped.ack, LINK)).toBe('created')

    const file = linkedFile(changed)
    const overwritten = await ManifestApplierV3.apply(manifest(), {
      projectId: PROJECT,
      api: file,
      fileKey: null,
      overwriteTokenIds: new Set([BRAND]),
    })
    expect(statusOf(overwritten.ack, BRAND)).toBe('updated')
    expect(file.byName('color/brand/500')?.valuesByMode['1:0']).toMatchObject({ r: 0.3882 })
  })

  it('removes a variable deleted in UISqueezy only on request', async () => {
    const kept = linkedFile()
    const keep = await ManifestApplierV3.apply(manifest(), { projectId: PROJECT, api: kept, fileKey: null })
    expect(kept.byName('color/old')).toBeDefined()
    expect(statusOf(keep.ack, GONE)).toBeUndefined()

    const file = linkedFile()
    const removed = await ManifestApplierV3.apply(manifest(), {
      projectId: PROJECT,
      api: file,
      fileKey: null,
      deleteVariableIds: new Set(['VariableID:1:99']),
    })
    expect(file.byName('color/old')).toBeUndefined()
    expect(statusOf(removed.ack, GONE)).toBe('deleted')
    expect(removed.deleted).toBe(1)
    expect(validatePushAckV3(removed.ack), formatErrors(validatePushAckV3.errors)).toBe(true)
  })

  it('fails a variable whose type differs in Figma', async () => {
    const file = new FakeFigmaFile()
    const theme = file.addCollection('Theme', [['1:0', 'Light']], 'VariableCollectionId:1:2')
    file.addVariable('color/brand/500', theme, 'FLOAT', { '1:0': 4 }, 'VariableID:1:10')
    const result = await ManifestApplierV3.apply(manifest(), { projectId: PROJECT, api: file, fileKey: null })
    expect(statusOf(result.ack, BRAND)).toBe('failed')
    expect(result.failures[0]?.tokenId).toBe(BRAND)
  })
})

describe('PushReviewerV3', () => {
  it('lists Figma-side conflicts and deletions present in the file', async () => {
    const review = await PushReviewerV3.review(manifest(), linkedFile({ r: 1, g: 0, b: 0, a: 1 }))
    expect(review.review.conflicts.map((item) => item.tokenId)).toEqual([BRAND])
    expect(review.review.deletions.map((item) => item.figmaVariableId)).toContain('VariableID:1:99')
  })
})

describe('PendingAckStore', () => {
  it('keeps a v3 ack until it is cleared', async () => {
    const storage = new Map<string, unknown>()
    vi.stubGlobal('figma', {
      clientStorage: {
        getAsync: async (key: string) => storage.get(key),
        setAsync: async (key: string, value: unknown) => void storage.set(key, value),
        deleteAsync: async (key: string) => void storage.delete(key),
      },
    })
    try {
      const store = new PendingAckStore()
      const { ack } = await ManifestApplierV3.apply(manifest(), {
        projectId: PROJECT,
        api: linkedFile(),
        fileKey: null,
      })
      await store.save(PROJECT, ack)
      expect(await store.load(PROJECT)).toEqual(ack)
      await store.clear(PROJECT)
      expect(await store.load(PROJECT)).toBeNull()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
