/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { SyncProgress } from '@/utils/sync/sync-progress'

const states = (kind: 'pull' | 'sync', stage: Parameters<typeof SyncProgress.steps>[1]) =>
  SyncProgress.steps(kind, stage).map((step) => `${step.stage}:${step.state}`)

describe('SyncProgress', () => {
  it('marks steps before the reported stage done and the stage itself active', () => {
    expect(states('sync', 'write')).toEqual(['fetch:done', 'check:done', 'write:active', 'record:pending'])
    expect(states('pull', 'send')).toEqual(['read:done', 'send:active'])
  })

  it('starts on the first step before any progress arrives', () => {
    expect(states('sync', null)).toEqual(['fetch:active', 'check:pending', 'write:pending', 'record:pending'])
    expect(states('pull', 'write')).toEqual(['read:active', 'send:pending'])
  })

  it('reports the share done, the count in a message and the elapsed time', () => {
    expect(SyncProgress.ratio(SyncProgress.steps('sync', 'write'))).toBeCloseTo(2.5 / 4)
    expect(SyncProgress.countOf('Writing 52 variables...')).toBe('52 variables')
    expect(SyncProgress.countOf('Sending 1141 variables and styles to UISqueezy...')).toBe('1141 variables and styles')
    expect(SyncProgress.countOf('Checking the Figma file...')).toBeNull()
    expect(SyncProgress.elapsed(65_400)).toBe('1:05')
  })
})
