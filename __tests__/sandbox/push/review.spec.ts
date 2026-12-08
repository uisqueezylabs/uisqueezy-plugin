/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPushAck, IFigmaPushAckResult, IFigmaPushManifest } from '@contract'
import manifestFixture from '@contract/__fixtures__/push-manifest.json'
import type { IPendingAckStore } from '@sandbox/push'
import { type IPushContext, LINK_FIRST_MESSAGE, PushReviewer, PushService } from '@sandbox/push'
import { clone, formatErrors, validatePushAck } from '@tests/helpers/contract-validators'
import { alias, FakeFigmaFile } from '@tests/helpers/fake-figma'
import { describe, expect, it } from 'vitest'

const PROJECT = '0b6a3f2e-1111-4111-8111-111111111111'
const SPACE = '8b3e2c74-ad30-4e85-9c9c-4dbe9f302133'
const DELETED = 'VariableID:2:9'
const manifest = () => clone(manifestFixture) as IFigmaPushManifest

/** Spacing as last synced, plus the variable UISqueezy has deleted since and one aliasing it. */
function file(spaceM = 16, withDeleted = true) {
  const f = new FakeFigmaFile()
  const spacing = f.addCollection('Spacing', [['2:0', 'Value']], 'VariableCollectionId:2:0')
  f.addVariable('space-m', spacing, 'FLOAT', { '2:0': spaceM }, 'VariableID:2:1')
  if (withDeleted) {
    f.addVariable('space-old', spacing, 'FLOAT', { '2:0': 4 }, DELETED)
    f.addVariable('space-legacy-alias', spacing, 'FLOAT', { '2:0': alias(DELETED) })
  }
  return f
}

class MemoryAcks implements IPendingAckStore {
  async load() {
    return null
  }
  async save() {}
  async clear() {}
}

function context(f: FakeFigmaFile, sent: IFigmaPushAck[] = []): IPushContext {
  const result: IFigmaPushAckResult = {
    applied: 1,
    noop: 0,
    failed: [],
    skippedConflict: [],
    stale: [],
    rejected: [],
    deleted: [],
    charged: false,
  }
  return {
    projectId: PROJECT,
    figmaApi: f,
    pendingAcks: new MemoryAcks(),
    transport: {
      request: (async (path: string, options?: { body?: unknown }) => {
        if (path.includes('/ack')) {
          sent.push(options?.body as IFigmaPushAck)
          return result
        }
        return manifest()
      }) as IPushContext['transport']['request'],
    },
  }
}

describe('push review', () => {
  it('treats variables of a collection deleted in Figma as gone, not as conflicts', async () => {
    const f = file(20)
    f.deleteInPanel(f.collections[0])

    const { review, goneVariableIds } = await PushReviewer.review(manifest(), f)

    expect(review.conflicts).toEqual([])
    expect(review.deletions).toEqual([])
    expect(goneVariableIds).toEqual([DELETED])
  })

  it('lists conflicts with both values and deletions with what refers to them, without writing', async () => {
    const f = file(20)

    const { review, goneVariableIds } = await PushReviewer.review(manifest(), f)

    expect(review.conflicts).toEqual([
      { tokenId: SPACE, name: 'space-m', module: 'spacing', figmaValue: '20px', uisqueezyValue: '24px' },
    ])
    expect(review.deletions).toEqual([
      {
        figmaVariableId: DELETED,
        name: 'space-old',
        collectionName: 'Spacing',
        since: '2026-11-25T14:00:00.000Z',
        referencedBy: 1,
      },
    ])
    expect(goneVariableIds).toEqual([])
    expect(PushReviewer.needed(review)).toBe(true)
    expect(f.collections).toHaveLength(1)
    expect(f.byName('space-m')?.valuesByMode['2:0']).toBe(20)
  })

  it('needs no review when nothing conflicts and the deleted variable is already gone', async () => {
    const { review, goneVariableIds } = await PushReviewer.review(manifest(), file(16, false))

    expect(PushReviewer.needed(review)).toBe(false)
    expect(goneVariableIds).toEqual([DELETED])
  })
})

describe('completePush with decisions', () => {
  it('by default keeps Figma changes and deleted variables', async () => {
    const f = file(20)
    const sent: IFigmaPushAck[] = []
    const ctx = context(f, sent)

    const summary = await PushService.complete(ctx, await PushService.prepare(ctx))

    expect(f.byName('space-m')?.valuesByMode['2:0']).toBe(20)
    expect(f.byName('space-old')).toBeDefined()
    expect(summary).toMatchObject({ conflictCount: 1, deleted: 0, deletedInUISqueezy: 1 })
    expect(sent[0].results.some((result) => result.status === 'deleted')).toBe(false)
  })

  it('overwrites and deletes what the user ticked, and acks the deletion', async () => {
    const f = file(20)
    const sent: IFigmaPushAck[] = []
    const ctx = context(f, sent)
    const prepared = await PushService.prepare(ctx)

    const summary = await PushService.complete(ctx, prepared, {
      overwriteTokenIds: [SPACE],
      deleteVariableIds: [DELETED],
      allowUnlinked: false,
    })

    expect(f.byName('space-m')?.valuesByMode['2:0']).toBe(24)
    expect(f.byName('space-old')).toBeUndefined()
    expect(summary).toMatchObject({ conflictCount: 0, deleted: 1, deletedInUISqueezy: 0 })
    expect(sent[0].results).toContainEqual({ status: 'deleted', figmaVariableId: DELETED })
    expect(validatePushAck(sent[0]), formatErrors(validatePushAck.errors)).toBe(true)
  })

  it('ignores decisions about variables the review did not offer', async () => {
    const f = file(16)
    const bystander = f.byName('space-legacy-alias')!
    const ctx = context(f)

    await PushService.complete(ctx, await PushService.prepare(ctx), {
      overwriteTokenIds: [],
      deleteVariableIds: [bystander.id],
      allowUnlinked: false,
    })

    expect(f.byName('space-legacy-alias')).toBeDefined()
  })

  it('reports a variable already gone from the file as deleted, without asking', async () => {
    const sent: IFigmaPushAck[] = []
    const ctx = context(file(16, false), sent)

    const prepared = await PushService.prepare(ctx)
    expect(PushReviewer.needed(prepared.review)).toBe(false)
    await PushService.complete(ctx, prepared)

    expect(sent[0].results).toContainEqual({ status: 'deleted', figmaVariableId: DELETED })
  })

  it('creates a second set only when the user allows it', async () => {
    const f = new FakeFigmaFile()
    f.addCollection('UISqueezy - Acme (0b6a3f2e)', ['Mode 1'])
    const unlinked = manifest()
    unlinked.collections.forEach((collection) => {
      collection.figmaCollectionId = null
    })
    unlinked.variables.forEach((item) => {
      item.figmaVariableId = null
      delete item.figmaBaseline
    })
    unlinked.deletedInUISqueezy = []
    const ctx = context(f)
    ctx.transport.request = (async (path: string) =>
      path.includes('/ack')
        ? { applied: 0, noop: 0, failed: [], skippedConflict: [], stale: [], rejected: [], deleted: [], charged: false }
        : unlinked) as IPushContext['transport']['request']

    const prepared = await PushService.prepare(ctx)
    expect(prepared.review.needsLinking).toBe(true)
    await expect(PushService.complete(ctx, prepared)).rejects.toThrow(LINK_FIRST_MESSAGE)
    expect(f.collections).toHaveLength(1)

    const summary = await PushService.complete(ctx, prepared, {
      overwriteTokenIds: [],
      deleteVariableIds: [],
      allowUnlinked: true,
    })
    expect(summary.created).toBe(3)
  })
})
