/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT, type ITranslate, type MessageKey } from '@/i18n'
import type { SyncStage } from '@/types'

export type SyncRunKind = 'pull' | 'sync'

export type SyncStepState = 'done' | 'active' | 'pending'

export interface ISyncStep {
  stage: SyncStage
  label: string
  state: SyncStepState
}

const STEPS: Record<SyncRunKind, Array<{ stage: SyncStage }>> = {
  pull: [{ stage: 'read' }, { stage: 'send' }],
  sync: [{ stage: 'fetch' }, { stage: 'check' }, { stage: 'write' }, { stage: 'record' }],
}

/** Steps of the progress screen for a pull or a sync, marked by the stage the plugin reported last. */
export class SyncProgress {
  static steps(kind: SyncRunKind, stage: SyncStage | null, { t }: ITranslate = CURRENT): ISyncStep[] {
    const steps = STEPS[kind]
    const current = Math.max(
      0,
      steps.findIndex((step) => step.stage === stage),
    )
    return steps.map((step, index) => ({
      ...step,
      label: t(`sync.steps.${step.stage}` as MessageKey),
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
}
