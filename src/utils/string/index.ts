/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import { StringText } from './string.text'

export { StringText }

export const capitalize = StringText.capitalize.bind(StringText)
export const plural = StringText.plural.bind(StringText)
export const initial = StringText.initial.bind(StringText)
export const sentenceCase = StringText.sentenceCase.bind(StringText)
