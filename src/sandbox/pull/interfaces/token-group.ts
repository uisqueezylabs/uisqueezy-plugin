/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/** Known pull payload buckets a Figma variable can map into. */
export type TokenGroup =
  | 'palette'
  | 'successColor'
  | 'warnColor'
  | 'infoColor'
  | 'errorColor'
  | 'typography'
  | 'radii'
  | 'spacing'
  | 'shadow'
  | 'size'
  | 'breakpoint'
  | 'zIndices'

/** A {@link TokenGroup}, or a dynamic color family (`colorGroup:accent`). */
export type ResolvedTokenGroup = TokenGroup | `colorGroup:${string}`
