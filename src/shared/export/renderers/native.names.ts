/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { TokenModule } from '../local/interfaces/graph'
import type { NativeLanguage } from './interfaces/output'

/** Module → group (enum / object) name. Plural names, so `Colors` does not hide SwiftUI's `Color`. */
const GROUPS: Record<TokenModule, string> = {
  color: 'Colors',
  typography: 'Typography',
  spacing: 'Spacing',
  size: 'Sizes',
  radii: 'Radius',
  shadow: 'Shadows',
  zIndex: 'ZIndex',
  breakpoint: 'Breakpoints',
}

/** Word put in front of a name that would start with a digit (`size40`). */
const MODULE_WORDS: Record<TokenModule, string> = {
  color: 'color',
  typography: 'type',
  spacing: 'spacing',
  size: 'size',
  radii: 'radius',
  shadow: 'shadow',
  zIndex: 'z',
  breakpoint: 'breakpoint',
}

const RESERVED: Record<NativeLanguage, ReadonlySet<string>> = {
  swift: new Set(
    (
      'associatedtype class deinit enum extension fileprivate func import init inout internal let open operator ' +
      'private precedencegroup protocol public rethrows static struct subscript typealias var break case catch ' +
      'continue default defer do else fallthrough for guard if in repeat return throw switch where while as any ' +
      'false is nil self super throws true try some'
    ).split(' '),
  ),
  kotlin: new Set(
    (
      'as break class continue do else false for fun if in interface is null object package return super this ' +
      'throw true try typealias typeof val var when while'
    ).split(' '),
  ),
}

/** 1 rem in points / dp (the default root font size on the web). */
const REM = 16

const capitalize = (word: string) => (word ? word[0].toUpperCase() + word.slice(1) : word)
const startsWithDigit = (text: string) => /^\d/.test(text)

/**
 * Names of the Swift and Kotlin exports, made from DTCG paths. The module becomes the group
 * (`Colors`, `Spacing`...) and the rest of the path a lowerCamelCase property; repeated words and
 * `core` segments are left out:
 *   color.palette.blue.500                            → Colors.paletteBlue500
 *   typography.font-size.heading.font-size-heading-xs → Typography.fontSizeHeadingXs
 *   spacing.core.xs                                   → Spacing.xs
 */
export class NativeNames {
  static group(module: TokenModule): string {
    return GROUPS[module]
  }

  /** Reserved words are written in backticks (both languages accept them). */
  static identifier(name: string, language: NativeLanguage): string {
    return RESERVED[language].has(name) ? `\`${name}\`` : name
  }

  /** A short, stable number: at most 4 decimals, no `-0`. */
  static number(value: number): string {
    const rounded = Number(value.toFixed(4))
    return Object.is(rounded, -0) ? '0' : String(rounded)
  }

  /** px and pt/dp are the same; rem is 16. */
  static points(dimension: { value: number; unit: string }): number {
    return dimension.unit === 'rem' ? dimension.value * REM : dimension.value
  }

  static property(path: string[], module: TokenModule): string {
    const words: string[] = []
    for (const segment of path.slice(1)) {
      if (segment.toLowerCase() === 'core') continue
      let next = NativeNames.words(segment)
      // Drop the start of the segment when it repeats the words so far
      for (let size = Math.min(words.length, next.length); size > 0; size--) {
        const head = next.slice(0, size).join(' ')
        if (head === words.slice(-size).join(' ') || head === words.slice(0, size).join(' ')) {
          next = next.slice(size)
          break
        }
      }
      for (const word of next) if (words[words.length - 1] !== word) words.push(word)
    }
    if (!words.length) words.push(MODULE_WORDS[module])
    if (startsWithDigit(words[0])) words.unshift(MODULE_WORDS[module])
    let name = ''
    words.forEach((word, index) => {
      const written = index === 0 || startsWithDigit(word) ? word : capitalize(word)
      // Two numbers in a row keep an underscore: 1 + 5 → 1_5, not 15
      const previous = words[index - 1]
      name += previous && /\d$/.test(previous) && startsWithDigit(word) ? `_${written}` : written
    })
    return name
  }

  /** File name → type name (`acme-web` → `AcmeWebTokens`). */
  static namespace(name: string): string {
    const words = (name || 'Design')
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .split(/[^A-Za-z0-9]+/)
      .filter(Boolean)
    let pascal = words.map((word) => capitalize(word.toLowerCase())).join('')
    if (!pascal || startsWithDigit(pascal)) pascal = `Design${pascal}`
    return `${pascal}Tokens`
  }

  /** `theme` + `dark` → `ThemeDark` (type name in the `Modes` group). */
  static modeType(axisKey: string, modeKey: string): string {
    const pascal = (text: string) =>
      text
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .split(/[^A-Za-z0-9]+/)
        .filter(Boolean)
        .map((word) => word[0].toUpperCase() + word.slice(1).toLowerCase())
        .join('')
    const name = `${pascal(axisKey)}${pascal(modeKey)}` || 'Mode'
    return startsWithDigit(name) ? `Mode${name}` : name
  }

  /** Splits a segment into lower-case words: separators, camelCase and letter/digit boundaries. */
  private static words(segment: string): string[] {
    return segment
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/([A-Za-z])(\d)/g, '$1 $2')
      .split(/[^A-Za-z0-9_]+/)
      .flatMap((part) => part.split(/(?<=[A-Za-z])_|_(?=[A-Za-z])/))
      .filter(Boolean)
      .map((word) => word.toLowerCase())
  }
}
