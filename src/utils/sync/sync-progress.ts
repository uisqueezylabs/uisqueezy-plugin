/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { SyncStage } from '@/types'

export type SyncRunKind = 'pull' | 'sync'

export type SyncStepState = 'done' | 'active' | 'pending'

export interface ISyncStep {
  stage: SyncStage
  label: string
  state: SyncStepState
}

const STEPS: Record<SyncRunKind, Array<{ stage: SyncStage; label: string }>> = {
  pull: [
    { stage: 'read', label: 'Read variables and styles in this file' },
    { stage: 'send', label: 'Send them to UISqueezy' },
  ],
  sync: [
    { stage: 'fetch', label: 'Fetch tokens from UISqueezy' },
    { stage: 'check', label: 'Check this Figma file' },
    { stage: 'write', label: 'Write variables and styles' },
    { stage: 'record', label: 'Record the sync in UISqueezy' },
  ],
}

/** Steps of the progress screen for a pull or a sync, marked by the stage the plugin reported last. */
export class SyncProgress {
  static steps(kind: SyncRunKind, stage: SyncStage | null): ISyncStep[] {
    const steps = STEPS[kind]
    const current = Math.max(
      0,
      steps.findIndex((step) => step.stage === stage),
    )
    return steps.map((step, index) => ({
      ...step,
      state: index < current ? 'done' : index === current ? 'active' : 'pending',
    }))
  }

  /** Share of the run done, for the progress bar: finished steps plus half of the active one. */
  static ratio(steps: readonly ISyncStep[]): number {
    if (!steps.length) return 0
    const done = steps.filter((step) => step.state === 'done').length
    return (done + 0.5) / steps.length
  }

  /** "Writing 52 variables..." → "52 variables"; null when the message names no count. */
  static countOf(message: string): string | null {
    const match = /(\d[\d,.]*)\s+(variables and styles|variables|styles)/i.exec(message)
    return match ? `${match[1]} ${match[2]}` : null
  }

  /** Elapsed time as m:ss. */
  static elapsed(ms: number): string {
    const seconds = Math.max(0, Math.floor(ms / 1000))
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  }
}
