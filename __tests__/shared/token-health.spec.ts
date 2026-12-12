import { describe, expect, it } from 'vitest'
import { TokenHealth } from '@/shared/design-tokens/token-health'
import type { DesignTokenValueView, IDesignTokensView, IDesignTokenVariableView } from '@/types'

const color = (text: string): DesignTokenValueView => ({ kind: 'color', text, css: text })
const alias = (aliasTokenId: string, broken = false): DesignTokenValueView => ({
  kind: 'alias',
  text: aliasTokenId,
  aliasTokenId,
  ...(broken ? { broken: true } : {}),
})

const variable = (
  tokenId: string,
  name: string,
  values: Record<string, DesignTokenValueView>,
  type: IDesignTokenVariableView['type'] = 'COLOR',
): IDesignTokenVariableView => ({
  tokenId,
  collectionId: 'c',
  name,
  type,
  description: '',
  scopes: [],
  tags: [],
  syncState: 'unchanged',
  values,
})

const view = (variables: IDesignTokenVariableView[], modes = [{ id: 'm', name: 'Light' }]): IDesignTokensView => ({
  projectId: 'p',
  source: 'uisqueezy',
  generatedAt: '',
  collections: [{ id: 'c', name: 'Primitives', hiddenFromPublishing: false, linked: true, modes, variables }],
  textStyles: [],
  effectStyles: [],
  unsupported: [],
  deletedInUISqueezy: 0,
  variableCount: variables.length,
  styleCount: 0,
})

const checks = (report: ReturnType<typeof TokenHealth.check>) =>
  report.issues.map((issue) => `${issue.check}:${issue.name}`)

describe('TokenHealth', () => {
  it('reports nothing for healthy tokens', () => {
    const report = TokenHealth.check(
      view([variable('a', 'color/blue', { m: color('#0000ff') }), variable('b', 'color/link', { m: alias('a') })]),
    )
    expect(report.issues).toEqual([])
    expect(report.checkedTokens).toBe(2)
  })

  it('finds broken and circular aliases as errors', () => {
    const report = TokenHealth.check(
      view([
        variable('a', 'a', { m: alias('b') }),
        variable('b', 'b', { m: alias('a') }),
        variable('c', 'c', { m: alias('gone', true) }),
      ]),
    )
    expect(checks(report)).toEqual(['broken-alias:c', 'circular-alias:a', 'circular-alias:b'])
    expect(report.counts.error).toBe(3)
  })

  it('finds missing mode values, bad names, same names and export name clashes', () => {
    const report = TokenHealth.check(
      view(
        [
          variable('a', 'color/primary', { m: color('#111111'), d: color('#222222') }),
          variable('b', 'color/primary', { m: color('#111111'), d: color('#222222') }),
          variable('c', 'Color/Primary 2', { m: color('#333333') }),
          variable('d', 'color-primary-2', { m: color('#444444'), d: color('#555555') }),
          variable('e', 'space//4', { m: { kind: 'number', text: '4' }, d: { kind: 'number', text: '4' } }, 'FLOAT'),
        ],
        [
          { id: 'm', name: 'Light' },
          { id: 'd', name: 'Dark' },
        ],
      ),
    )
    expect(checks(report)).toEqual([
      'duplicate-name:color/primary',
      'duplicate-name:color/primary',
      'export-name-clash:color-primary-2',
      'export-name-clash:Color/Primary 2',
      'invalid-name:space//4',
      'missing-value:Color/Primary 2',
    ])
  })

  it('suggests aliases when three or more color tokens share a value', () => {
    const report = TokenHealth.check(
      view([
        variable('a', 'brand', { m: color('#FF0000') }),
        variable('b', 'danger', { m: color('#ff0000') }),
        variable('c', 'error', { m: color('#ff0000') }),
        variable('d', 'other', { m: color('#00ff00') }),
      ]),
    )
    expect(report.issues.every((issue) => issue.check === 'duplicate-value' && issue.severity === 'info')).toBe(true)
    expect(report.issues).toHaveLength(3)
  })

  it('turns names into export names like the CSS export', () => {
    expect(TokenHealth.exportName(' Color/Primary 500 ')).toBe('color-primary-500')
    expect(TokenHealth.nameProblem('a.b')).toBe('Figma does not allow . { } in names.')
    expect(TokenHealth.nameProblem('color/ primary')).toBe('A group starts or ends with a space.')
  })
})
