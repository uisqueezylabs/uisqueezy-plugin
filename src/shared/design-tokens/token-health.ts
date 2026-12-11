/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */
import type {
  IDesignTokensView,
  IDesignTokenVariableView,
  ITokenHealthIssue,
  ITokenHealthReport,
  TokenHealthCheck,
  TokenHealthSeverity,
} from '@/types'

const SEVERITY: Record<TokenHealthCheck, TokenHealthSeverity> = {
  'broken-alias': 'error',
  'circular-alias': 'error',
  'duplicate-name': 'error',
  'export-name-clash': 'warning',
  'invalid-name': 'warning',
  'missing-value': 'warning',
  unsupported: 'warning',
  'duplicate-value': 'info',
}

const RANK: Record<TokenHealthSeverity, number> = { error: 0, warning: 1, info: 2 }

/** Smallest group of tokens with the same literal value that is worth an alias. */
const DUPLICATE_MIN = 3

/** Checks the design tokens before an export: aliases, names, mode values and repeated values. */
export class TokenHealth {
  static check(view: IDesignTokensView): ITokenHealthReport {
    const issues: ITokenHealthIssue[] = []
    const variables = view.collections.flatMap((collection) =>
      collection.variables.map((variable) => ({ variable, collection })),
    )
    const byId = new Map(variables.map((entry) => [entry.variable.tokenId, entry]))
    const add = (check: TokenHealthCheck, entry: (typeof variables)[number] | null, detail: string, name?: string) =>
      issues.push({
        check,
        severity: SEVERITY[check],
        tokenId: entry?.variable.tokenId ?? null,
        collectionId: entry?.collection.id ?? null,
        name: name ?? entry?.variable.name ?? '',
        collectionName: entry?.collection.name ?? '',
        detail,
      })

    const cyclic = TokenHealth.cyclicTokens(variables.map((entry) => entry.variable))
    const exportNames = new Map<string, (typeof variables)[number][]>()

    for (const collection of view.collections) {
      const names = new Map<string, number>()
      for (const variable of collection.variables) names.set(variable.name, (names.get(variable.name) ?? 0) + 1)
      for (const variable of collection.variables) {
        const entry = { variable, collection }
        if ((names.get(variable.name) ?? 0) > 1)
          add('duplicate-name', entry, `Another token in ${collection.name} has the same name.`)
        const nameProblem = TokenHealth.nameProblem(variable.name)
        if (nameProblem) add('invalid-name', entry, nameProblem)
        const slug = TokenHealth.exportName(variable.name)
        exportNames.set(slug, [...(exportNames.get(slug) ?? []), entry])

        for (const mode of collection.modes) {
          const value = variable.values[mode.id]
          if (!value || value.kind === 'empty') {
            add('missing-value', entry, `No value in the ${mode.name} mode.`)
            continue
          }
          if (value.kind === 'alias' && value.broken)
            add('broken-alias', entry, `${mode.name} points to a token that no longer exists.`)
        }
        if (cyclic.has(variable.tokenId)) add('circular-alias', entry, 'Its aliases lead back to itself.')
      }
    }

    for (const [slug, entries] of exportNames) {
      const distinct = new Set(entries.map((entry) => entry.variable.name))
      if (distinct.size < 2) continue
      for (const entry of entries) {
        const others = [...distinct].filter((name) => name !== entry.variable.name)
        add('export-name-clash', entry, `Exports as --${slug}, like ${others.join(', ')}.`)
      }
    }

    for (const group of TokenHealth.duplicateValues(variables)) {
      for (const entry of group.entries)
        add(
          'duplicate-value',
          entry,
          `${group.entries.length} tokens use ${group.text}. One token with aliases keeps them in step.`,
        )
    }

    for (const item of view.unsupported) add('unsupported', null, item.message, item.name)

    issues.sort(
      (a, b) => RANK[a.severity] - RANK[b.severity] || a.check.localeCompare(b.check) || a.name.localeCompare(b.name),
    )
    return {
      issues,
      counts: {
        error: issues.filter((issue) => issue.severity === 'error').length,
        warning: issues.filter((issue) => issue.severity === 'warning').length,
        info: issues.filter((issue) => issue.severity === 'info').length,
      },
      checkedTokens: byId.size,
    }
  }

  /** Why a name breaks in Figma or in code, or null when it is fine. */
  static nameProblem(name: string): string | null {
    if (!name.trim()) return 'The name is empty.'
    if (name !== name.trim()) return 'The name starts or ends with a space.'
    if (/[.{}]/.test(name)) return 'Figma does not allow . { } in names.'
    if (name.startsWith('/') || name.endsWith('/') || name.includes('//')) return 'The name has an empty group.'
    if (name.split('/').some((part) => part !== part.trim())) return 'A group starts or ends with a space.'
    return null
  }

  /** The name a token gets in CSS, SCSS and LESS exports. */
  static exportName(name: string): string {
    return name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  private static cyclicTokens(variables: IDesignTokenVariableView[]): Set<string> {
    const edges = new Map<string, string[]>()
    for (const variable of variables) {
      const targets = Object.values(variable.values).flatMap((value) =>
        value.kind === 'alias' && !value.broken ? [value.aliasTokenId] : [],
      )
      edges.set(variable.tokenId, targets)
    }
    const cyclic = new Set<string>()
    const state = new Map<string, 'open' | 'done'>()
    const visit = (id: string, path: string[]) => {
      if (state.get(id) === 'done') return
      if (state.get(id) === 'open') {
        for (const member of path.slice(path.indexOf(id))) cyclic.add(member)
        return
      }
      state.set(id, 'open')
      for (const next of edges.get(id) ?? []) visit(next, [...path, id])
      state.set(id, 'done')
    }
    for (const id of edges.keys()) visit(id, [])
    return cyclic
  }

  private static duplicateValues<T extends { variable: IDesignTokenVariableView }>(entries: T[]) {
    const groups = new Map<string, { text: string; entries: T[] }>()
    for (const entry of entries) {
      const literals = Object.values(entry.variable.values)
      if (entry.variable.type !== 'COLOR' || literals.length !== 1) continue
      const value = literals[0]
      if (value?.kind !== 'color') continue
      const key = value.text.toLowerCase()
      const group = groups.get(key) ?? { text: value.text, entries: [] }
      group.entries.push(entry)
      groups.set(key, group)
    }
    return [...groups.values()].filter((group) => group.entries.length >= DUPLICATE_MIN)
  }
}
