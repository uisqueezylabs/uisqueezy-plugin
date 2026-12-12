/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT, type ITranslate, type MessageKey } from '@/i18n/i18n'
import type { IInspectNode, IInspectToken } from '@/types'
import { exportSlug } from '../export/local/export-source.builder'

export type DevCodegenLanguage = 'css' | 'scss'

/** A section of the Dev Mode code panel (Figma `CodegenResult`). */
export interface IDevCodegenSection {
  title: string
  code: string
  language: 'CSS' | 'PLAINTEXT'
}

const FIELD_CSS: Record<string, string> = {
  width: 'width',
  height: 'height',
  minWidth: 'min-width',
  maxWidth: 'max-width',
  minHeight: 'min-height',
  maxHeight: 'max-height',
  itemSpacing: 'gap',
  counterAxisSpacing: 'row-gap',
  gridRowGap: 'row-gap',
  gridColumnGap: 'column-gap',
  paddingLeft: 'padding-left',
  paddingRight: 'padding-right',
  paddingTop: 'padding-top',
  paddingBottom: 'padding-bottom',
  topLeftRadius: 'border-top-left-radius',
  topRightRadius: 'border-top-right-radius',
  bottomLeftRadius: 'border-bottom-left-radius',
  bottomRightRadius: 'border-bottom-right-radius',
  strokeWeight: 'border-width',
  strokeTopWeight: 'border-top-width',
  strokeRightWeight: 'border-right-width',
  strokeBottomWeight: 'border-bottom-width',
  strokeLeftWeight: 'border-left-width',
  strokes: 'border-color',
  opacity: 'opacity',
  fontFamily: 'font-family',
  fontSize: 'font-size',
  fontWeight: 'font-weight',
  fontStyle: 'font-style',
  letterSpacing: 'letter-spacing',
  lineHeight: 'line-height',
  textRangeFills: 'color',
}

/** Code for the Dev Mode code panel: the layer's token-bound properties as CSS or SCSS. */
export class DevCodegen {
  /** CSS property a bound field becomes, or null (effects, text content, visibility…). */
  static cssProperty(field: string, nodeType: string): string | null {
    if (field === 'fills') return nodeType === 'TEXT' ? 'color' : 'background-color'
    return FIELD_CSS[field] ?? null
  }

  static sections(node: IInspectNode, language: DevCodegenLanguage, i18n: ITranslate = CURRENT): IDevCodegenSection[] {
    const title = i18n.t('devMode.codegen.title')
    if (!node.tokens.length && !node.styles.length) {
      return [{ title, code: i18n.t('devMode.codegen.noTokens'), language: 'PLAINTEXT' }]
    }
    const ref = (token: IInspectToken) => (language === 'scss' ? token.scssName : `var(${token.cssName})`)
    const comment = (text: string) => (language === 'scss' ? `// ${text}` : `/* ${text} */`)

    const lines: string[] = node.styles.map((style) =>
      comment(`${i18n.t(`devMode.styleKinds.${style.kind}`)}: ${style.name}`),
    )
    const written = new Set<string>()
    for (const token of node.tokens) {
      const property = DevCodegen.cssProperty(token.field, node.type)
      if (!property) {
        lines.push(comment(`${DevCodegen.fieldLabel(token.field, i18n)}: ${token.name}`))
        continue
      }
      if (written.has(property)) continue
      written.add(property)
      lines.push(`${property}: ${ref(token)};`)
    }
    const rule = `.${exportSlug(node.name)} {\n${lines.map((line) => `  ${line}`).join('\n')}\n}`
    const sections: IDevCodegenSection[] = [{ title, code: rule, language: 'CSS' }]

    const values = DevCodegen.values(node.tokens, language)
    if (values) sections.push({ title: i18n.t('devMode.codegen.values'), code: values, language: 'CSS' })
    return sections
  }

  /** The used tokens with this layer's values, so the snippet works on its own. */
  static values(tokens: IInspectToken[], language: DevCodegenLanguage): string {
    const seen = new Set<string>()
    const lines: string[] = []
    for (const token of tokens) {
      if (!token.value || seen.has(token.variableId)) continue
      seen.add(token.variableId)
      lines.push(language === 'scss' ? `${token.scssName}: ${token.value};` : `  ${token.cssName}: ${token.value};`)
    }
    if (!lines.length) return ''
    return language === 'scss' ? lines.join('\n') : `:root {\n${lines.join('\n')}\n}`
  }

  /** Field label in the plugin language (`itemSpacing` → Gap); unknown fields as Figma names them. */
  static fieldLabel(field: string, i18n: ITranslate = CURRENT): string {
    const key = `devMode.fields.${field}`
    const label = i18n.t(key as MessageKey)
    return label === key ? field : label
  }
}
