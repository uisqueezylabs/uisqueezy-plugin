/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { FIGMA_PULL_V3_SCHEMA_VERSION, type IFigmaPullPayloadV3 } from '@contract/v3'
import type { IPullSourceV3 } from './pull-source-v3'
import { PullStyleMapper } from './pull-style.mapper'
import { PullVariableMapper } from './pull-variable.mapper'

export interface IPullV3Options {
  uisqueezyFileId: string
  fileKey?: string | null
  fileName?: string
  /** Only these collections (scope `partial`); all local collections when absent. */
  collectionIds?: readonly string[]
}

/** Builds the pull v3 payload: the file's collections, variables and styles as Figma has them. */
export class PullCollectorV3 {
  static async collect(source: IPullSourceV3, options: IPullV3Options): Promise<IFigmaPullPayloadV3> {
    const wanted = options.collectionIds?.length ? new Set(options.collectionIds) : null
    const collections = source.collections.filter((collection) => !wanted || wanted.has(collection.id))
    const collectionIds = new Set(collections.map((collection) => collection.id))
    const mapper = new PullVariableMapper(source)

    const variables = []
    for (const collection of collections) {
      for (const variable of source.variables) {
        if (variable.variableCollectionId !== collection.id || variable.remote) continue
        variables.push(await mapper.variable(variable, collection))
      }
    }

    const payload: IFigmaPullPayloadV3 = {
      schemaVersion: FIGMA_PULL_V3_SCHEMA_VERSION,
      file: {
        key: options.fileKey ?? null,
        uisqueezyFileId: options.uisqueezyFileId,
        ...(options.fileName ? { name: options.fileName } : {}),
      },
      scope: wanted ? 'partial' : 'full',
      collections: collections.map((collection) => mapper.collection(collection)),
      variables: variables.filter((variable) => collectionIds.has(variable.collectionId)),
    }
    if (!wanted) {
      payload.textStyles = source.textStyles.map((style) => PullStyleMapper.text(style))
      payload.effectStyles = source.effectStyles.map((style) => PullStyleMapper.effect(style))
    }
    return payload
  }

  static count(payload: IFigmaPullPayloadV3): number {
    return payload.variables.length + (payload.textStyles?.length ?? 0) + (payload.effectStyles?.length ?? 0)
  }
}
