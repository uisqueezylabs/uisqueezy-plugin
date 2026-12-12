/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ExportOrigin } from '../../renderers/interfaces/output'

/** Settings of a local export that are not export options. */
export interface ILocalExportSettings {
  /** File name: the header and the Swift / Kotlin type name. */
  name: string
  /** Base name of the TS / JS modules and the DTCG resolver. */
  base?: string
  /** Which "how to change a value" line the header gets. */
  origin?: ExportOrigin
}
