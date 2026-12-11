/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IPushStyleApi } from '@sandbox/push'

type Alias = { type: 'VARIABLE_ALIAS'; id: string }

/** In-memory text and effect styles implementing the calls push v3 makes. */
export class FakeFigmaStyles implements IPushStyleApi {
  textStyles: TextStyle[] = []
  effectStyles: EffectStyle[] = []
  readonly loadedFonts: string[] = []
  private nextId = 1

  constructor(private readonly missingFonts: readonly string[] = []) {}

  addText(name: string, fields: Partial<TextStyle> = {}, id = `S:t${this.nextId++},1:0`): TextStyle {
    const file = this
    const pluginData: Record<string, string> = {}
    const style = {
      type: 'TEXT',
      id,
      key: `key-${id}`,
      name,
      description: '',
      remote: false,
      fontName: { family: 'Inter', style: 'Regular' },
      fontSize: 12,
      lineHeight: { unit: 'AUTO' },
      letterSpacing: { unit: 'PERCENT', value: 0 },
      paragraphSpacing: 0,
      paragraphIndent: 0,
      textCase: 'ORIGINAL',
      textDecoration: 'NONE',
      leadingTrim: 'NONE',
      boundVariables: {} as Record<string, Alias>,
      ...fields,
      getPluginData: (key: string) => pluginData[key] ?? '',
      setPluginData: (key: string, value: string) => {
        pluginData[key] = value
      },
      setBoundVariable(field: string, variable: Variable | null) {
        const bound = this.boundVariables as Record<string, Alias>
        if (variable) bound[field] = { type: 'VARIABLE_ALIAS', id: variable.id }
        else delete bound[field]
      },
      remove() {
        file.textStyles = file.textStyles.filter((other) => other !== (this as unknown))
      },
    }
    this.textStyles.push(style as unknown as TextStyle)
    return style as unknown as TextStyle
  }

  addEffect(name: string, effects: Effect[] = [], id = `S:e${this.nextId++},1:0`): EffectStyle {
    const file = this
    const pluginData: Record<string, string> = {}
    const style = {
      type: 'EFFECT',
      id,
      key: `key-${id}`,
      name,
      description: '',
      remote: false,
      effects,
      getPluginData: (key: string) => pluginData[key] ?? '',
      setPluginData: (key: string, value: string) => {
        pluginData[key] = value
      },
      remove() {
        file.effectStyles = file.effectStyles.filter((other) => other !== (this as unknown))
      },
    }
    this.effectStyles.push(style as unknown as EffectStyle)
    return style as unknown as EffectStyle
  }

  async getLocalTextStyles() {
    return [...this.textStyles]
  }

  async getLocalEffectStyles() {
    return [...this.effectStyles]
  }

  createTextStyle() {
    return this.addText('Text style')
  }

  createEffectStyle() {
    return this.addEffect('Effect style')
  }

  async loadFont(font: FontName) {
    const name = `${font.family} ${font.style}`
    if (this.missingFonts.includes(name)) throw new Error(`Font not found: ${name}`)
    this.loadedFonts.push(name)
  }

  bindEffect(effect: Effect, field: VariableBindableEffectField, variable: Variable | null): Effect {
    const bound = { ...((effect as { boundVariables?: Record<string, Alias> }).boundVariables ?? {}) }
    if (variable) bound[field] = { type: 'VARIABLE_ALIAS', id: variable.id }
    else delete bound[field]
    return { ...effect, boundVariables: bound } as Effect
  }
}
