/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { DesignTokensTreeRow } from '../types'

interface INode<T> {
  path: string
  label: string
  count: number
  children: Map<string, INode<T>>
  leaves: Array<{ key: string; label: string; item: T }>
  order: Array<{ kind: 'group'; name: string } | { kind: 'leaf'; index: number }>
}

const node = <T>(path: string, label: string): INode<T> => ({
  path,
  label,
  count: 0,
  children: new Map(),
  leaves: [],
  order: [],
})

/** Builds the rows of a token tree from "/" separated names, like the client tables. */
export class DesignTokensTree {
  /**
   * Groups keep the order in which their first token appears. A collapsed group hides everything
   * under it; pass an empty set to show the whole tree (search results).
   */
  static rows<T>(
    items: readonly T[],
    pathOf: (item: T) => string[],
    keyOf: (item: T) => string,
    collapsed: ReadonlySet<string>,
  ): DesignTokensTreeRow<T>[] {
    const root = node<T>('', '')
    for (const item of items) {
      const segments = pathOf(item).filter(Boolean)
      const label = segments.pop() ?? keyOf(item)
      let current = root
      current.count += 1
      for (const segment of segments) {
        let child = current.children.get(segment)
        if (!child) {
          child = node<T>(current.path ? `${current.path}/${segment}` : segment, segment)
          current.children.set(segment, child)
          current.order.push({ kind: 'group', name: segment })
        }
        child.count += 1
        current = child
      }
      current.order.push({ kind: 'leaf', index: current.leaves.length })
      current.leaves.push({ key: keyOf(item), label, item })
    }

    const rows: DesignTokensTreeRow<T>[] = []
    const walk = (parent: INode<T>, depth: number) => {
      for (const entry of parent.order) {
        if (entry.kind === 'leaf') {
          const leaf = parent.leaves[entry.index]
          if (leaf) rows.push({ kind: 'leaf', key: leaf.key, label: leaf.label, depth, item: leaf.item })
          continue
        }
        const child = parent.children.get(entry.name)
        if (!child) continue
        const open = !collapsed.has(child.path)
        rows.push({ kind: 'group', key: child.path, label: child.label, depth, count: child.count, open })
        if (open) walk(child, depth + 1)
      }
    }
    walk(root, 0)
    return rows
  }
}
