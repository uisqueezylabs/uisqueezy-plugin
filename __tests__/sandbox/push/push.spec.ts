/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPushAck, IFigmaPushAckResult } from '@contract'
import ackFixture from '@contract/__fixtures__/push-ack.json'
import manifestFixture from '@contract/__fixtures__/push-manifest.json'
import type { IPendingAckStore } from '@sandbox/push'
import { type IPushTransport, LINK_FIRST_MESSAGE, PushService } from '@sandbox/push'
import { clone } from '@tests/helpers/contract-validators'
import { FakeFigmaFile } from '@tests/helpers/fake-figma'
import { describe, expect, it, vi } from 'vitest'
import { ApiError, NetworkError } from '@/api/errors'

const PROJECT = '0b6a3f2e-1111-4111-8111-111111111111'
const ack = () => clone(ackFixture) as IFigmaPushAck
const okResult: IFigmaPushAckResult = {
  applied: 2,
  noop: 1,
  failed: [],
  skippedConflict: [],
  stale: [],
  rejected: [],
  deleted: [],
  charged: true,
}

class MemoryAcks implements IPendingAckStore {
  stored = new Map<string, IFigmaPushAck>()
  async load(projectId: string) {
    return this.stored.get(projectId) ?? null
  }
  async save(projectId: string, value: IFigmaPushAck) {
    this.stored.set(projectId, value)
  }
  async clear(projectId: string) {
    this.stored.delete(projectId)
  }
}

/** Routes requests by path; a handler may throw to simulate an API error. */
function transport(routes: Record<string, (body: unknown) => unknown>): IPushTransport & { calls: string[] } {
  const calls: string[] = []
  return {
    calls,
    request: (async (path: string, options?: { body?: unknown }) => {
      calls.push(path)
      const handler = routes[path]
      if (!handler) throw new Error(`Unexpected request ${path}`)
      return handler(options?.body)
    }) as IPushTransport['request'],
  }
}

const ACK_PATH = `/plugin/push/${PROJECT}/ack`
const MANIFEST_PATH = `/plugin/tokens/${PROJECT}?schemaVersion=2`
const credits402 = () => {
  throw new ApiError(402, 'Not enough credits', 'INSUFFICIENT_CREDITS')
}

describe('PushService.sendAck', () => {
  it('records the ack and clears any stored copy', async () => {
    const store = new MemoryAcks()
    store.stored.set(PROJECT, ack())

    const outcome = await PushService.sendAck(PROJECT, ack(), transport({ [ACK_PATH]: () => okResult }), store)

    expect(outcome).toEqual({ state: 'recorded', result: okResult })
    expect(store.stored.size).toBe(0)
  })

  it('keeps the ack when credits run out (402), for a later retry', async () => {
    const store = new MemoryAcks()

    const outcome = await PushService.sendAck(PROJECT, ack(), transport({ [ACK_PATH]: credits402 }), store)

    expect(outcome.state).toBe('pending_credits')
    expect(store.stored.get(PROJECT)).toEqual(ack())
  })

  it.each([
    [
      'offline',
      () => {
        throw new NetworkError()
      },
    ],
    [
      'rate limited',
      () => {
        throw new ApiError(429, 'Too many', 'RATE_LIMITED')
      },
    ],
    [
      'server error',
      () => {
        throw new ApiError(503, 'Down')
      },
    ],
  ])('keeps the ack when %s', async (_name, fail) => {
    const store = new MemoryAcks()

    await expect(PushService.sendAck(PROJECT, ack(), transport({ [ACK_PATH]: fail }), store)).resolves.toEqual({
      state: 'pending_retry',
    })
    expect(store.stored.has(PROJECT)).toBe(true)
  })

  it('does not keep an ack the backend refused (403 viewer)', async () => {
    const store = new MemoryAcks()
    const refuse = () => {
      throw new ApiError(403, 'Access denied')
    }

    await expect(PushService.sendAck(PROJECT, ack(), transport({ [ACK_PATH]: refuse }), store)).rejects.toBeInstanceOf(
      ApiError,
    )
    expect(store.stored.size).toBe(0)
  })
})

describe('PushService.flushPendingAck', () => {
  it('does nothing without a stored ack', async () => {
    const t = transport({})
    await expect(PushService.flushPendingAck(PROJECT, t, new MemoryAcks())).resolves.toBeNull()
    expect(t.calls).toEqual([])
  })

  it('sends the stored ack again once credits are back', async () => {
    const store = new MemoryAcks()
    store.stored.set(PROJECT, ack())
    let body: unknown
    const outcome = await PushService.flushPendingAck(
      PROJECT,
      transport({
        [ACK_PATH]: (sent) => {
          body = sent
          return okResult
        },
      }),
      store,
    )

    expect(outcome?.state).toBe('recorded')
    expect(body).toEqual(ack())
    expect(store.stored.size).toBe(0)
  })

  it('drops a stored ack the backend refuses for good', async () => {
    const store = new MemoryAcks()
    store.stored.set(PROJECT, ack())
    const invalid = () => {
      throw new ApiError(422, 'Invalid ack', 'INVALID_ACK')
    }
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    await expect(PushService.flushPendingAck(PROJECT, transport({ [ACK_PATH]: invalid }), store)).resolves.toBeNull()
    expect(store.stored.size).toBe(0)
  })
})

describe('PushService.run', () => {
  function linkedFile() {
    const file = new FakeFigmaFile()
    const spacing = file.addCollection('Spacing', [['2:0', 'Value']], 'VariableCollectionId:2:0')
    file.addVariable('space-m', spacing, 'FLOAT', { '2:0': 16 }, 'VariableID:2:1')
    return file
  }

  it('writes the file and records the ack, summarizing the manifest notes', async () => {
    const file = linkedFile()
    const store = new MemoryAcks()
    let sentAck: IFigmaPushAck | undefined
    const t = transport({
      [MANIFEST_PATH]: () => clone(manifestFixture),
      [ACK_PATH]: (body) => {
        sentAck = body as IFigmaPushAck
        return okResult
      },
    })

    const { summary } = await PushService.run({ projectId: PROJECT, transport: t, figmaApi: file, pendingAcks: store })

    expect(t.calls).toEqual([MANIFEST_PATH, ACK_PATH])
    // Three variables written, plus the deleted-in-UISqueezy variable that is not in this file.
    expect(sentAck?.results).toHaveLength(4)
    expect(sentAck?.results).toContainEqual({ status: 'deleted', figmaVariableId: 'VariableID:2:9' })
    expect(summary).toMatchObject({
      created: 2,
      updated: 1,
      unchanged: 0,
      deleted: 1,
      ack: 'recorded',
      charged: true,
      unsupportedCount: 1,
      deletedInUISqueezy: 0,
      unmapped: { tokens: 1, modeValues: 0 },
    })
  })

  it('sends the manifest time with the ack, for the order check', async () => {
    let sentAck: IFigmaPushAck | undefined
    const t = transport({
      [MANIFEST_PATH]: () => clone(manifestFixture),
      [ACK_PATH]: (body) => {
        sentAck = body as IFigmaPushAck
        return okResult
      },
    })

    await PushService.run({ projectId: PROJECT, transport: t, figmaApi: linkedFile(), pendingAcks: new MemoryAcks() })

    expect(sentAck?.manifestGeneratedAt).toBe(manifestFixture.generatedAt)
  })

  it('reports OUTDATED_ACK apart from other refusals, with plugin text', async () => {
    const result: IFigmaPushAckResult = {
      ...okResult,
      rejected: [
        {
          code: 'OUTDATED_ACK',
          tokenId: 't1',
          figmaVariableId: 'VariableID:2:1',
          message: 'The link was updated after this manifest was generated; push again',
        },
        { code: 'FIGMA_VARIABLE_TAKEN', tokenId: 't2', message: 'server text' },
      ],
    }
    const t = transport({ [MANIFEST_PATH]: () => clone(manifestFixture), [ACK_PATH]: () => result })

    const { summary } = await PushService.run({
      projectId: PROJECT,
      transport: t,
      figmaApi: linkedFile(),
      pendingAcks: new MemoryAcks(),
    })

    expect(summary.outdated).toBe(1)
    expect(summary.rejected).toEqual([
      {
        code: 'FIGMA_VARIABLE_TAKEN',
        message: 'This Figma variable is already linked to another token in the project.',
      },
    ])
  })

  it('still writes Figma without credits and keeps the ack', async () => {
    const file = linkedFile()
    const store = new MemoryAcks()
    const t = transport({ [MANIFEST_PATH]: () => clone(manifestFixture), [ACK_PATH]: credits402 })

    const { summary } = await PushService.run({ projectId: PROJECT, transport: t, figmaApi: file, pendingAcks: store })

    expect(summary.ack).toBe('pending_credits')
    expect(file.byName('space-m')?.valuesByMode['2:0']).toBe(24)
    expect(store.stored.has(PROJECT)).toBe(true)
  })

  it('sends a waiting ack before asking for a new manifest', async () => {
    const store = new MemoryAcks()
    store.stored.set(PROJECT, ack())
    const t = transport({ [MANIFEST_PATH]: () => clone(manifestFixture), [ACK_PATH]: () => okResult })

    await PushService.run({ projectId: PROJECT, transport: t, figmaApi: linkedFile(), pendingAcks: store })

    expect(t.calls).toEqual([ACK_PATH, MANIFEST_PATH, ACK_PATH])
  })

  it('stops before writing when a v1 sync left unlinked variables in the file', async () => {
    const file = new FakeFigmaFile()
    file.addCollection('UISqueezy - Acme (0b6a3f2e)', ['Mode 1'])
    const unlinked = clone(manifestFixture) as typeof manifestFixture
    unlinked.collections.forEach((collection) => {
      ;(collection as { figmaCollectionId: string | null }).figmaCollectionId = null
    })
    unlinked.variables.forEach((item) => {
      ;(item as { figmaVariableId: string | null }).figmaVariableId = null
    })
    const t = transport({ [MANIFEST_PATH]: () => unlinked })

    await expect(
      PushService.run({ projectId: PROJECT, transport: t, figmaApi: file, pendingAcks: new MemoryAcks() }),
    ).rejects.toThrow(LINK_FIRST_MESSAGE)
    expect(file.collections).toHaveLength(1)
  })
})
