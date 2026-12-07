/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** pluginData key written by push for the original UISqueezy token name. */
export const SOURCE_NAME_KEY = 'sourceName'

/** pluginData key written by push for the original UISqueezy shade number. */
export const SOURCE_NUMBER_KEY = 'sourceNumber'

/** Figma scopes that mark a variable as a color fill/stroke/effect. */
export const COLOR_FILL_SCOPES: VariableScope[] = [
  'ALL_FILLS',
  'FRAME_FILL',
  'SHAPE_FILL',
  'TEXT_FILL',
  'STROKE_COLOR',
  'EFFECT_COLOR',
]
