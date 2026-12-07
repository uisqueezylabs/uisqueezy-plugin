/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { StringText } from './string.text'

export { StringText }

export const capitalize = StringText.capitalize.bind(StringText)
export const plural = StringText.plural.bind(StringText)
export const initial = StringText.initial.bind(StringText)
export const sentenceCase = StringText.sentenceCase.bind(StringText)
