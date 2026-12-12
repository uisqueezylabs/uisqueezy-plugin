/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */
export type TokenHealthCheck =
  | 'broken-alias'
  | 'circular-alias'
  | 'duplicate-name'
  | 'export-name-clash'
  | 'invalid-name'
  | 'missing-value'
  | 'duplicate-value'
  | 'unsupported'

export type TokenHealthSeverity = 'error' | 'warning' | 'info'

/** One finding of the token health check. */
export interface ITokenHealthIssue {
  check: TokenHealthCheck
  severity: TokenHealthSeverity
  /** Token the finding is about; null for findings without one (unsupported Figma values). */
  tokenId: string | null
  collectionId: string | null
  name: string
  collectionName: string
  detail: string
}

/** Findings of the token health check, most severe first. */
export interface ITokenHealthReport {
  issues: ITokenHealthIssue[]
  counts: Record<TokenHealthSeverity, number>
  checkedTokens: number
}
