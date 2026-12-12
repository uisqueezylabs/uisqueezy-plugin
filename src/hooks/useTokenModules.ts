/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useMemo, useState } from 'react'
import { CURRENT } from '@/i18n'
import type { IConfig, ITokenResponse, PartialTokenResponse, TokenModule } from '@/types'
import { countTokens, fullyFreshCache, type ModuleCache, mergeTokens, moduleSkipReason, postToPlugin } from '@/utils'

export interface ILoadModuleOptions {
  force?: boolean
}

/** Tokens of the active project, fetched one module at a time and reused while fresh (see `MODULE_CACHE_TTL_MS`). */
export function useTokenModules(config: IConfig) {
  const [tokens, setTokens] = useState<ITokenResponse | null>(null)
  const [moduleCache, setModuleCache] = useState<ModuleCache>({})
  const tokenCount = useMemo(() => countTokens(tokens), [tokens])

  const reset = () => {
    setTokens(null)
    setModuleCache({})
  }

  const loadModule = (module: TokenModule, options: ILoadModuleOptions = {}) => {
    if (!config.session || !config.projectId) return
    if (config.capabilities?.actions.readTokens.allowed === false) {
      setModuleCache((prev) => ({
        ...prev,
        [module]: {
          status: 'error',
          error: CURRENT.t('common.noPermission'),
        },
      }))
      return
    }

    const skipReason = moduleSkipReason(moduleCache[module], options.force)
    if (skipReason) {
      console.log(
        `[UISqueezy UI] Fetch module skipped: ${skipReason === 'loading' ? 'already loading' : 'cache hit'}`,
        module,
      )
      return
    }

    console.log('[UISqueezy UI] Fetch module requested:', module)
    setModuleCache((prev) => ({
      ...prev,
      [module]: {
        ...prev[module],
        status: 'loading',
        error: undefined,
      },
    }))
    postToPlugin({ type: 'fetch-module', projectId: config.projectId, module })
  }

  const applyModuleSuccess = (module: TokenModule, partial: PartialTokenResponse) => {
    setTokens((prev) => mergeTokens(prev, partial))
    setModuleCache((prev) => ({
      ...prev,
      [module]: { status: 'success', fetchedAt: Date.now() },
    }))
  }

  const applyModuleError = (module: TokenModule, message: string) => {
    setModuleCache((prev) => ({
      ...prev,
      [module]: { ...prev[module], status: 'error', error: message },
    }))
  }

  const applySyncedTokens = (synced: ITokenResponse) => {
    setTokens(synced)
    setModuleCache(fullyFreshCache(Date.now()))
  }

  const invalidate = () => setModuleCache({})

  return {
    tokens,
    tokenCount,
    moduleCache,
    loadModule,
    applyModuleSuccess,
    applyModuleError,
    applySyncedTokens,
    invalidate,
    reset,
  }
}
