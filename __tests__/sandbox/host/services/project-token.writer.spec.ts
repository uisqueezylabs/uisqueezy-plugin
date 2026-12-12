/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api'
import type { HostContext } from '@/sandbox/host/host.context'
import type { ProjectService } from '@/sandbox/host/services/project.service'
import { ProjectTokenWriter } from '@/sandbox/host/services/project-token.writer'

let messages: Array<Record<string, unknown>>
let request: ReturnType<typeof vi.fn>
let gate: ReturnType<typeof vi.fn>

function writer(): ProjectTokenWriter {
  const ctx = { api: { request } } as unknown as HostContext
  const projects = {
    assertActionAllowed: gate,
    explainForbidden: async (err: unknown) => err,
    fetchProjectsAndCapabilities: async () => undefined,
  } as unknown as ProjectService
  return new ProjectTokenWriter(ctx, projects)
}

describe('ProjectTokenWriter', () => {
  beforeEach(() => {
    messages = []
    request = vi.fn()
    gate = vi.fn(async () => ({}))
    ;(globalThis as unknown as { figma: unknown }).figma = {
      ui: { postMessage: (message: Record<string, unknown>) => messages.push(message) },
      notify: () => undefined,
    }
  })

  it('creates a token with one batch and answers with its new id', async () => {
    request.mockResolvedValue({ variables: [], deleted: [], refs: { new: 'tok-9' } })
    await writer().save('r1', 'p1', {
      collectionId: 'c1',
      name: 'color/new',
      type: 'COLOR',
      description: '',
      values: { m1: { kind: 'color', text: '#000' } },
    })
    expect(gate).toHaveBeenCalledWith('p1', 'tokenCreate')
    expect(request).toHaveBeenCalledWith('/tokens/p1/variables/batch', expect.objectContaining({ method: 'POST' }))
    expect(messages).toEqual([{ type: 'token-write-done', requestId: 'r1', variableId: 'tok-9' }])
  })

  it('deletes with detachReference when asked', async () => {
    request.mockResolvedValue(undefined)
    await writer().remove('r2', 'p1', 'tok-1', true)
    expect(gate).toHaveBeenCalledWith('p1', 'tokenDelete')
    expect(request).toHaveBeenCalledWith('/tokens/p1/variables/tok-1?detachReference=true', { method: 'DELETE' })
    expect(messages).toEqual([{ type: 'token-write-done', requestId: 'r2' }])
  })

  it('explains known UISqueezy errors in the user language and passes the code on', async () => {
    request.mockRejectedValue(new ApiError(409, 'Variable başka variable tarafından kullanılıyor', 'TOKEN_REFERENCED'))
    await writer().remove('r3', 'p1', 'tok-1')
    expect(messages).toEqual([
      {
        type: 'token-write-error',
        requestId: 'r3',
        message: 'Other tokens reference this token.',
        code: 'TOKEN_REFERENCED',
      },
    ])
  })

  it('stops before the request when the gate refuses (no credits)', async () => {
    gate.mockRejectedValue(new Error('You need 20 credits'))
    await writer().save('r4', 'p1', {
      variableId: 'tok-1',
      collectionId: 'c1',
      name: 'a',
      type: 'STRING',
      description: '',
      values: {},
    })
    expect(request).not.toHaveBeenCalled()
    expect(messages[0]).toMatchObject({ type: 'token-write-error', requestId: 'r4', message: 'You need 20 credits' })
  })
})
