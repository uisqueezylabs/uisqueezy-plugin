/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import { ColorGuard } from './color.guard'

export { ColorGuard }

export const isHexColor = ColorGuard.isHex.bind(ColorGuard)
