/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** A variable bound to one field of a layer. */
export interface IBinding {
  field: string
  variableId: string
}

interface IAlias {
  type: 'VARIABLE_ALIAS'
  id: string
}

const isAlias = (value: unknown): value is IAlias =>
  typeof value === 'object' &&
  value !== null &&
  (value as IAlias).type === 'VARIABLE_ALIAS' &&
  typeof (value as IAlias).id === 'string'

/**
 * Reads a layer's `boundVariables`: a field holds one alias (`itemSpacing`), a list (`fills`,
 * `fontSize` per text range) or a map (`componentProperties`). The field name is kept; the same
 * variable on the same field is listed once.
 */
export class BindingReader {
  static read(boundVariables: unknown): IBinding[] {
    if (typeof boundVariables !== 'object' || boundVariables === null) return []
    const out: IBinding[] = []
    const seen = new Set<string>()
    const visit = (field: string, value: unknown) => {
      if (isAlias(value)) {
        const key = `${field}:${value.id}`
        if (!seen.has(key)) {
          seen.add(key)
          out.push({ field, variableId: value.id })
        }
        return
      }
      if (Array.isArray(value)) for (const item of value) visit(field, item)
      else if (typeof value === 'object' && value !== null) for (const item of Object.values(value)) visit(field, item)
    }
    for (const [field, value] of Object.entries(boundVariables)) visit(field, value)
    return out
  }
}
