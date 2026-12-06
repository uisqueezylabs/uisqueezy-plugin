// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { useMemo, useState } from 'react'
import type { IConfig, ITokenResponse, PartialTokenResponse, TokenModule } from '@/app/types'
import { countTokens, mergeTokens } from '@/app/utils/tokens'
import { fullyFreshCache, moduleSkipReason, type ModuleCache } from '@/app/utils/module-cache'
import { postToPlugin } from '@/app/utils/plugin-bridge'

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
      setModuleCache(prev => ({
        ...prev,
        [module]: {
          status: 'error',
          error: 'You do not have permission to perform this action.',
        },
      }))
      return
    }

    const skipReason = moduleSkipReason(moduleCache[module], options.force)
    if (skipReason) {
      console.log(`[UISqueezy UI] Fetch module skipped: ${skipReason === 'loading' ? 'already loading' : 'cache hit'}`, module)
      return
    }

    console.log('[UISqueezy UI] Fetch module requested:', module)
    setModuleCache(prev => ({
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
    setTokens(prev => mergeTokens(prev, partial))
    setModuleCache(prev => ({
      ...prev,
      [module]: { status: 'success', fetchedAt: Date.now() },
    }))
  }

  const applyModuleError = (module: TokenModule, message: string) => {
    setModuleCache(prev => ({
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
