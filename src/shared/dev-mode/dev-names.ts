/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { exportSlug } from '../export/local/export-source.builder'

export interface IDevNames {
  css: string
  scss: string
}

/**
 * Names for variables the CSS export of this file does not write (library variables): the Web code
 * syntax when it is a `var(--…)`, otherwise the name's path segments joined by `-`, like the export.
 */
export class DevNames {
  static fallback(name: string, webCodeSyntax?: string): IDevNames {
    const match = /^\s*var\(\s*--([^\s,)]+)\s*\)\s*$/.exec(webCodeSyntax ?? '')
    const body = match?.[1] ?? name.split('/').map(exportSlug).join('-')
    return { css: `--${body}`, scss: `$${body}` }
  }
}
