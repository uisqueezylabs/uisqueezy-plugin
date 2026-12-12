/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { BindingReader, DevNames, DevValue, type IDevNames } from '@/shared/dev-mode'
import type {
  DevTokenType,
  IInspectNode,
  IInspectSelection,
  IInspectStyle,
  IInspectToken,
  InspectStyleKind,
} from '@/types'

const STYLE_FIELDS: Array<[InspectStyleKind, string]> = [
  ['text', 'textStyleId'],
  ['effect', 'effectStyleId'],
  ['fill', 'fillStyleId'],
  ['stroke', 'strokeStyleId'],
]

/** Reads the tokens and styles a layer uses (read only: works in Dev Mode). */
export class SelectionInspector {
  /** Layers read when many are selected. */
  static readonly MAX_NODES = 20

  static async selection(names: Map<string, IDevNames>): Promise<IInspectSelection> {
    const selected = figma.currentPage.selection
    const nodes = await Promise.all(
      selected.slice(0, SelectionInspector.MAX_NODES).map((node) => SelectionInspector.node(node, names)),
    )
    return { nodes, total: selected.length }
  }

  static async node(node: SceneNode, names: Map<string, IDevNames>): Promise<IInspectNode> {
    const collections = new Map<string, Promise<VariableCollection | null>>()
    const collectionName = async (id: string) => {
      let pending = collections.get(id)
      if (!pending) {
        pending = figma.variables.getVariableCollectionByIdAsync(id).catch(() => null)
        collections.set(id, pending)
      }
      return (await pending)?.name ?? ''
    }

    const tokens: IInspectToken[] = []
    const bound = 'boundVariables' in node ? node.boundVariables : undefined
    for (const binding of BindingReader.read(bound)) {
      const variable = await figma.variables.getVariableByIdAsync(binding.variableId).catch(() => null)
      if (!variable) continue
      let resolved: { value: VariableValue; resolvedType: VariableResolvedDataType } | null = null
      try {
        resolved = variable.resolveForConsumer(node)
      } catch {}
      const type = (resolved?.resolvedType ?? variable.resolvedType) as DevTokenType
      const value = resolved ? DevValue.text(type, resolved.value, binding.field) : ''
      const own = names.get(variable.id) ?? DevNames.fallback(variable.name, variable.codeSyntax?.WEB)
      tokens.push({
        field: binding.field,
        variableId: variable.id,
        name: variable.name,
        collectionName: await collectionName(variable.variableCollectionId),
        type,
        value,
        ...(type === 'COLOR' && value ? { swatch: value } : {}),
        cssName: own.css,
        scssName: own.scss,
        remote: variable.remote,
      })
    }

    const styles: IInspectStyle[] = []
    for (const [kind, key] of STYLE_FIELDS) {
      const id = (node as unknown as Record<string, unknown>)[key]
      if (typeof id !== 'string' || !id) continue
      const style = await figma.getStyleByIdAsync(id).catch(() => null)
      if (style) styles.push({ kind, name: style.name })
    }

    return { id: node.id, name: node.name, type: node.type, tokens, styles }
  }
}
