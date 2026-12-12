/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { VARIABLE_SCOPES } from '@contract/v3'
import type { IPullSourceV3 } from '@sandbox/pull'
import { FakeFigmaFile } from './fake-figma'
import type { FakeFigmaStyles } from './fake-figma-styles'

type DtcgNode = { [key: string]: unknown }

interface IDtcgLeaf {
  name: string
  node: DtcgNode
}

/** A Figma DTCG export (`*.tokens.json`): one file per mode, `com.figma.*` extensions. */
export class DtcgFigma {
  static leaves(root: DtcgNode): IDtcgLeaf[] {
    const leaves: IDtcgLeaf[] = []
    const walk = (node: unknown, path: string[]) => {
      if (!node || typeof node !== 'object') return
      const record = node as DtcgNode
      if ('$type' in record) {
        leaves.push({ name: path.join('/'), node: record })
        return
      }
      for (const [key, child] of Object.entries(record)) if (!key.startsWith('$')) walk(child, [...path, key])
    }
    walk(root, [])
    return leaves
  }

  static modeName(root: DtcgNode): string {
    const extensions = root.$extensions as { 'com.figma.modeName'?: string } | undefined
    return extensions?.['com.figma.modeName'] ?? 'Value'
  }

  static typeOf(node: DtcgNode): VariableResolvedDataType {
    const figmaType = (node.$extensions as Record<string, unknown> | undefined)?.['com.figma.type']
    if (figmaType === 'boolean' || node.$type === 'boolean') return 'BOOLEAN'
    if (figmaType === 'string' || node.$type === 'string') return 'STRING'
    if (node.$type === 'color') return 'COLOR'
    return 'FLOAT'
  }

  static idOf(leaf: IDtcgLeaf): string {
    return String((leaf.node.$extensions as Record<string, unknown>)['com.figma.variableId'])
  }

  /**
   * Builds the file Figma would have after importing these modes into one collection. Aliases
   * Figma refuses (missing target, other type) are left out and scopes Figma does not know
   * (`STROKE`) are dropped, as Figma's import does.
   */
  static build(name: string, modes: DtcgNode[], file = new FakeFigmaFile()): FakeFigmaFile {
    const modeNames = modes.map((root) => DtcgFigma.modeName(root))
    const collection = file.addCollection(name, modeNames)
    const leaves = modes.map((root) => DtcgFigma.leaves(root))
    const first = leaves[0] ?? []
    const byPath = new Map(first.map((leaf) => [leaf.name, leaf]))
    const refused = new Set<string>()
    for (const leaf of first) {
      const target = DtcgFigma.aliasPath(leaf.node.$value)
      if (!target) continue
      const hit = byPath.get(target)
      if (!hit || DtcgFigma.typeOf(hit.node) !== DtcgFigma.typeOf(leaf.node)) refused.add(leaf.name)
    }
    let changed = true
    while (changed) {
      changed = false
      for (const leaf of first) {
        const target = DtcgFigma.aliasPath(leaf.node.$value)
        if (target && refused.has(target) && !refused.has(leaf.name)) {
          refused.add(leaf.name)
          changed = true
        }
      }
    }

    for (const leaf of first) {
      if (refused.has(leaf.name)) continue
      const variable = file.addVariable(leaf.name, collection, DtcgFigma.typeOf(leaf.node), {}, DtcgFigma.idOf(leaf))
      DtcgFigma.writeMeta(variable, leaf.node)
    }
    collection.modes.forEach((mode, index) => {
      for (const leaf of leaves[index] ?? []) {
        const variable = file.variables.find((item) => item.id === DtcgFigma.idOf(leaf))
        if (!variable) continue
        variable.valuesByMode[mode.modeId] = DtcgFigma.valueOf(leaf.node, byPath)
      }
    })
    return file
  }

  /** Applies a later export of the same collection: values, names, new and removed variables. */
  static update(file: FakeFigmaFile, collection: VariableCollection, root: DtcgNode): void {
    const leaves = DtcgFigma.leaves(root)
    const byPath = new Map(leaves.map((leaf) => [leaf.name, leaf]))
    const ids = new Set(leaves.map((leaf) => DtcgFigma.idOf(leaf)))
    for (const variable of [...file.variables]) {
      if (variable.variableCollectionId === collection.id && !ids.has(variable.id)) variable.remove()
    }
    const modeId = collection.modes[0]?.modeId as string
    for (const leaf of leaves) {
      let variable = file.variables.find((item) => item.id === DtcgFigma.idOf(leaf))
      if (!variable) {
        variable = file.addVariable(leaf.name, collection, DtcgFigma.typeOf(leaf.node), {}, DtcgFigma.idOf(leaf))
      }
      if (variable.name !== leaf.name) variable.name = leaf.name
      DtcgFigma.writeMeta(variable, leaf.node)
    }
    for (const leaf of leaves) {
      const variable = file.variables.find((item) => item.id === DtcgFigma.idOf(leaf)) as Variable
      variable.valuesByMode[modeId] = DtcgFigma.valueOf(leaf.node, byPath)
    }
  }

  static source(file: FakeFigmaFile, styles?: FakeFigmaStyles): IPullSourceV3 {
    return {
      collections: file.collections,
      variables: file.variables,
      textStyles: styles?.textStyles ?? [],
      effectStyles: styles?.effectStyles ?? [],
      getVariableById: (id) => file.getVariableById(id),
    }
  }

  private static writeMeta(variable: Variable, node: DtcgNode): void {
    const extensions = (node.$extensions ?? {}) as Record<string, unknown>
    const writable = variable as unknown as Record<string, unknown>
    const scopes = (extensions['com.figma.scopes'] as string[] | undefined) ?? ['ALL_SCOPES']
    writable.scopes = scopes.filter((scope) => (VARIABLE_SCOPES as readonly string[]).includes(scope))
    writable.description = typeof node.$description === 'string' ? node.$description : ''
    writable.hiddenFromPublishing = extensions['com.figma.hiddenFromPublishing'] === true
    const codeSyntax = (extensions['com.figma.codeSyntax'] ?? {}) as Record<string, string>
    for (const [platform, value] of Object.entries(codeSyntax)) {
      variable.setVariableCodeSyntax(platform as CodeSyntaxPlatform, value)
    }
  }

  private static aliasPath(value: unknown): string | null {
    return typeof value === 'string' && /^\{.+\}$/.test(value) ? value.slice(1, -1).split('.').join('/') : null
  }

  private static valueOf(node: DtcgNode, byPath: ReadonlyMap<string, IDtcgLeaf>): VariableValue {
    const target = DtcgFigma.aliasPath(node.$value)
    if (target) {
      const leaf = byPath.get(target)
      return { type: 'VARIABLE_ALIAS', id: leaf ? DtcgFigma.idOf(leaf) : 'missing' }
    }
    const value = node.$value
    const type = DtcgFigma.typeOf(node)
    if (type === 'COLOR') {
      const color = value as { components: number[]; alpha?: number }
      return {
        r: color.components[0] ?? 0,
        g: color.components[1] ?? 0,
        b: color.components[2] ?? 0,
        a: color.alpha ?? 1,
      }
    }
    if (type === 'FLOAT') return Number(value)
    if (type === 'BOOLEAN') return value === true || value === 'true'
    return String(value)
  }
}
