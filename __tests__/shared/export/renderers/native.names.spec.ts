/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { NativeNames } from '@/shared/export/renderers'

describe('NativeNames', () => {
  it('turns a DTCG path into a lowerCamelCase property without repeated words', () => {
    expect(NativeNames.property(['color', 'palette', 'blue', '500'], 'color')).toBe('paletteBlue500')
    expect(NativeNames.property(['typography', 'font-size', 'heading', 'font-size-heading-xs'], 'typography')).toBe(
      'fontSizeHeadingXs',
    )
    expect(NativeNames.property(['spacing', 'core', 'xs'], 'spacing')).toBe('xs')
    expect(NativeNames.property(['color', 'custom', 'Custom'], 'color')).toBe('custom')
    expect(NativeNames.property(['color'], 'color')).toBe('color')
  })

  it('starts a name that would begin with a digit with the module word', () => {
    expect(NativeNames.property(['spacing', '2xl'], 'spacing')).toBe('spacing2xl')
    expect(NativeNames.property(['size', 'core', '40'], 'size')).toBe('size40')
  })

  it('keeps two numbers apart with an underscore', () => {
    expect(NativeNames.property(['spacing', '1_5'], 'spacing')).toBe('spacing1_5')
  })

  it('escapes reserved words for each language', () => {
    expect(NativeNames.identifier('default', 'swift')).toBe('`default`')
    expect(NativeNames.identifier('default', 'kotlin')).toBe('default')
    expect(NativeNames.identifier('object', 'kotlin')).toBe('`object`')
  })

  it('names the file type and the mode types', () => {
    expect(NativeNames.namespace('acme-web')).toBe('AcmeWebTokens')
    expect(NativeNames.namespace('2026 kit')).toBe('Design2026KitTokens')
    expect(NativeNames.modeType('theme', 'dark')).toBe('ThemeDark')
  })

  it('writes numbers short and converts rem to points', () => {
    expect(NativeNames.number(0.123456)).toBe('0.1235')
    expect(NativeNames.number(-0)).toBe('0')
    expect(NativeNames.points({ value: 1.5, unit: 'rem' })).toBe(24)
  })
})
