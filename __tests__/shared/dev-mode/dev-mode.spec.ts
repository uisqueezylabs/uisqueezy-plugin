/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { EXPORT_FILE_NAME, EXPORT_SETS, exportSetPayload } from '@tests/helpers/export-sets'
import { describe, expect, it } from 'vitest'
import { translatorFor } from '@/i18n/i18n'
import { BindingReader, DevCodegen, DevNames, DevValue } from '@/shared/dev-mode'
import { LocalExporter } from '@/shared/export/local'
import type { IInspectNode, IInspectToken } from '@/types'

const alias = (id: string) => ({ type: 'VARIABLE_ALIAS', id })

const token = (over: Partial<IInspectToken>): IInspectToken => ({
  field: 'fills',
  variableId: 'v1',
  name: 'color/primary/500',
  collectionName: 'Primitives',
  type: 'COLOR',
  value: '#3b82f6',
  swatch: '#3b82f6',
  cssName: '--color-primary-500',
  scssName: '$color-primary-500',
  remote: false,
  ...over,
})

const node = (over: Partial<IInspectNode> = {}): IInspectNode => ({
  id: '1:2',
  name: 'Button / Primary',
  type: 'FRAME',
  tokens: [],
  styles: [],
  ...over,
})

const en = translatorFor('en-US')

describe('BindingReader', () => {
  it('reads single, list and map fields, once per field and variable', () => {
    expect(
      BindingReader.read({
        itemSpacing: alias('v1'),
        fills: [alias('v2'), alias('v2')],
        fontSize: [alias('v3'), alias('v4')],
        componentProperties: { label: alias('v5') },
        strokes: [],
        unrelated: 'x',
      }),
    ).toEqual([
      { field: 'itemSpacing', variableId: 'v1' },
      { field: 'fills', variableId: 'v2' },
      { field: 'fontSize', variableId: 'v3' },
      { field: 'fontSize', variableId: 'v4' },
      { field: 'componentProperties', variableId: 'v5' },
    ])
    expect(BindingReader.read(undefined)).toEqual([])
  })
})

describe('DevValue', () => {
  it('writes colors as hex, sizes in px, and unitless numbers as they are', () => {
    expect(DevValue.text('COLOR', { r: 1, g: 0, b: 0, a: 1 }, 'fills')).toBe('#ff0000')
    expect(DevValue.text('COLOR', { r: 0, g: 0, b: 0, a: 0.5 }, 'fills')).toBe('#00000080')
    expect(DevValue.text('FLOAT', 16, 'paddingLeft')).toBe('16px')
    expect(DevValue.text('FLOAT', 600, 'fontWeight')).toBe('600')
    expect(DevValue.text('STRING', 'Inter', 'fontFamily')).toBe('Inter')
    expect(DevValue.text('BOOLEAN', true, 'visible')).toBe('true')
  })
})

describe('DevNames', () => {
  it('uses the Web code syntax, otherwise the name like the CSS export', () => {
    expect(DevNames.fallback('Color/Brand Blue/500')).toEqual({
      css: '--color-brand-blue-500',
      scss: '$color-brand-blue-500',
    })
    expect(DevNames.fallback('x', 'var(--brand-primary)')).toEqual({ css: '--brand-primary', scss: '$brand-primary' })
  })
})

describe('DevCodegen', () => {
  it('writes token-bound properties as a CSS rule plus the values it uses', () => {
    const sections = DevCodegen.sections(
      node({
        tokens: [
          token({}),
          token({
            field: 'topLeftRadius',
            variableId: 'v2',
            name: 'radius/md',
            type: 'FLOAT',
            value: '8px',
            cssName: '--radius-md',
            scssName: '$radius-md',
          }),
          token({
            field: 'effects',
            variableId: 'v3',
            name: 'shadow/color',
            cssName: '--shadow-color',
            scssName: '$shadow-color',
            value: '#0000001a',
          }),
        ],
        styles: [{ kind: 'effect', name: 'shadow/md' }],
      }),
      'css',
      en,
    )
    expect(sections).toEqual([
      {
        title: 'UISqueezy tokens',
        language: 'CSS',
        code: [
          '.button-primary {',
          '  /* Effect style: shadow/md */',
          '  background-color: var(--color-primary-500);',
          '  border-top-left-radius: var(--radius-md);',
          '  /* Effect: shadow/color */',
          '}',
        ].join('\n'),
      },
      {
        title: 'Token values',
        language: 'CSS',
        code: [
          ':root {',
          '  --color-primary-500: #3b82f6;',
          '  --radius-md: 8px;',
          '  --shadow-color: #0000001a;',
          '}',
        ].join('\n'),
      },
    ])
  })

  it('writes SCSS variables, text fills as color, and says so when nothing is bound', () => {
    const [rule, values] = DevCodegen.sections(node({ type: 'TEXT', tokens: [token({})] }), 'scss', en)
    expect(rule?.code).toBe('.button-primary {\n  color: $color-primary-500;\n}')
    expect(values?.code).toBe('$color-primary-500: #3b82f6;')
    expect(DevCodegen.sections(node(), 'css', en)).toEqual([
      { title: 'UISqueezy tokens', code: 'This layer uses no tokens or styles.', language: 'PLAINTEXT' },
    ])
    expect(DevCodegen.fieldLabel('itemSpacing', en)).toBe('Gap')
    expect(DevCodegen.fieldLabel('somethingNew', en)).toBe('somethingNew')
  })
})

describe('LocalExporter.names', () => {
  it('gives every variable the CSS export writes the same CSS name and an SCSS name', async () => {
    const payload = await exportSetPayload(EXPORT_SETS[0] as (typeof EXPORT_SETS)[number])
    const exporter = new LocalExporter(payload, { name: EXPORT_FILE_NAME })
    const names = exporter.names()
    const css = exporter.export({ format: 'css', modes: null, resetDefaults: false, packageName: '' }).content
    expect(names.size).toBeGreaterThan(0)
    for (const [id, own] of names) {
      expect(payload.variables.some((variable) => variable.id === id) || id.startsWith('S:')).toBe(true)
      expect(css).toContain(`${own.css}:`)
      expect(own.scss.startsWith('$')).toBe(true)
    }
  })
})
