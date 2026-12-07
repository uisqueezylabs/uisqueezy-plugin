/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { TokenModuleCache } from './module.cache'
import { TokenResponse } from './token.response'

export type { IModuleCacheEntry, ModuleCache, ModuleCacheStatus, ModuleSkipReason } from './interfaces'
export { TokenModuleCache, TokenResponse }

export const TOKEN_MODULES = TokenResponse.MODULES
export const emptyTokenResponse = TokenResponse.empty.bind(TokenResponse)
export const mergeTokens = TokenResponse.merge.bind(TokenResponse)
export const typographyCount = TokenResponse.typographyCount.bind(TokenResponse)
export const countTokens = TokenResponse.count.bind(TokenResponse)

export const MODULE_CACHE_TTL_MS = TokenModuleCache.TTL_MS
export const isFresh = TokenModuleCache.isFresh.bind(TokenModuleCache)
export const moduleSkipReason = TokenModuleCache.skipReason.bind(TokenModuleCache)
export const fullyFreshCache = TokenModuleCache.fullyFresh.bind(TokenModuleCache)
