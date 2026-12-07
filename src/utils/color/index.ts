/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ColorGuard } from './color.guard'

export { ColorGuard }

export const isHexColor = ColorGuard.isHex.bind(ColorGuard)
