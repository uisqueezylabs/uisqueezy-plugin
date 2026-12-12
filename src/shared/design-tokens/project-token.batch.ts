/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type IBatchRequest, PRESETS, type PresetKey, type VariableScope, type VariableValue } from '@contract/v3'
import { ColorFormat } from '@/shared/export/renderers/color.format'
import type { ITokenDraft, TokenDraftValue } from '@/types'

/** `ref` of the token a batch creates, to find its id in `refs` of the answer. */
export const NEW_TOKEN_REF = 'new'

/**
 * Turns an editor draft into one atomic UISqueezy batch request (one credit charge): create with
 * all values, or update name and description and set every mode's value.
 */
export class ProjectTokenBatch {
  static save(draft: ITokenDraft): IBatchRequest {
    const name = draft.name.trim()
    const description = draft.description.trim()
    const valuesByMode = Object.fromEntries(
      Object.entries(draft.values).map(([modeId, value]) => [modeId, ProjectTokenBatch.value(value)]),
    )
    if (!draft.variableId) {
      const unitHint = draft.preset ? PRESETS[draft.preset as PresetKey]?.defaults.unitHint : undefined
      return {
        operations: [
          {
            op: 'create',
            ref: NEW_TOKEN_REF,
            data: {
              collectionId: draft.collectionId,
              name,
              resolvedType: draft.type,
              description,
              valuesByMode,
              ...(draft.scopes ? { scopes: draft.scopes as VariableScope[] } : {}),
              ...(draft.tags ? { tags: draft.tags } : {}),
              ...(unitHint ? { unitHint } : {}),
            },
          },
        ],
      }
    }
    const id = draft.variableId
    return {
      operations: [
        { op: 'update', id, data: { name, description } },
        ...Object.entries(valuesByMode).map(([modeId, value]) => ({ op: 'setValue' as const, id, modeId, value })),
      ],
    }
  }

  /** An editor value as UISqueezy stores it (colors as 0–1 channels, like Figma). */
  static value(value: TokenDraftValue): VariableValue {
    if (value.kind === 'alias') return { kind: 'alias', variableId: value.variableId }
    if (value.kind === 'color') {
      const color = ColorFormat.parse(value.text)
      if (!color) throw new Error(`Invalid color: ${value.text}`)
      return { kind: 'literal', value: { r: color.r, g: color.g, b: color.b, a: color.a } }
    }
    if (value.kind === 'number') return { kind: 'literal', value: Number(value.text.trim()) }
    if (value.kind === 'boolean') return { kind: 'literal', value: value.value }
    return { kind: 'literal', value: value.text }
  }
}
