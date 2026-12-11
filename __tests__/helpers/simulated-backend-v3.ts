/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type {
  IFigmaPullPayloadV3,
  IFigmaPushManifestV3,
  IPullVariableV3,
  IPushModeV3,
  IPushVariableV3,
  PushModeValueV3,
} from '@contract/v3'

/**
 * What the backend keeps after a pull v3, reduced to what a round trip needs: one token per Figma
 * variable (kept across renames), the last pulled Figma state as `figmaBaseline`, and a push
 * manifest v3 that sends that state back unchanged.
 */
export class SimulatedBackendV3 {
  private readonly tokenIds = new Map<string, string>()
  private readonly collectionIds = new Map<string, string>()
  private readonly modeIds = new Map<string, string>()
  private payload: IFigmaPullPayloadV3 | null = null
  private seq = 0

  constructor(
    readonly projectId: string,
    readonly fileId: string,
  ) {}

  /** Stores a pull and returns the response's `tokenIds` (Figma variable id → token id). */
  pull(payload: IFigmaPullPayloadV3): Record<string, string> {
    this.payload = payload
    for (const collection of payload.collections) {
      if (!this.collectionIds.has(collection.id)) this.collectionIds.set(collection.id, this.uuid())
      for (const mode of collection.modes) if (!this.modeIds.has(mode.id)) this.modeIds.set(mode.id, this.uuid())
    }
    const tokenIds: Record<string, string> = {}
    for (const variable of payload.variables) {
      const tokenId = variable.uisqueezy?.tokenId ?? this.tokenIds.get(variable.id) ?? this.uuid()
      this.tokenIds.set(variable.id, tokenId)
      tokenIds[variable.id] = tokenId
    }
    return tokenIds
  }

  /** The manifest UISqueezy sends after that pull: everything linked, nothing changed. */
  manifest(): IFigmaPushManifestV3 {
    const payload = this.payload
    if (!payload) throw new Error('Pull first')
    const byId = new Map(payload.variables.map((variable) => [variable.id, variable]))
    const ordered = SimulatedBackendV3.aliasTargetsFirst(payload.variables, byId)

    return {
      schemaVersion: 3,
      projectId: this.projectId,
      generatedAt: '2026-12-11T12:00:00.000Z',
      file: { uisqueezyFileId: this.fileId, firstPushToFile: false },
      baseFontSize: 16,
      collections: payload.collections.map((collection) => ({
        id: this.collectionIds.get(collection.id) as string,
        name: collection.name,
        hiddenFromPublishing: collection.hiddenFromPublishing === true,
        figmaCollectionId: collection.id,
        modes: collection.modes.map(
          (mode): IPushModeV3 => ({ id: this.modeIds.get(mode.id) as string, name: mode.name, figmaModeId: mode.id }),
        ),
      })),
      variables: ordered.map((variable, index) => this.variable(variable, index + 1)),
      unsupported: [],
      deletedInUISqueezy: [],
      textStyles: [],
      effectStyles: [],
      deletedStylesInUISqueezy: [],
    }
  }

  private variable(variable: IPullVariableV3, order: number): IPushVariableV3 {
    const valuesByMode: Record<string, PushModeValueV3> = {}
    for (const [figmaModeId, value] of Object.entries(variable.valuesByMode)) {
      const modeId = this.modeIds.get(figmaModeId) as string
      valuesByMode[modeId] =
        'alias' in value
          ? {
              aliasTokenId: this.tokenIds.get(value.alias) as string,
              alias: value.alias,
              resolvedValue: value.resolvedValue,
            }
          : { value: value.value }
    }
    return {
      order,
      tokenId: this.tokenIds.get(variable.id) as string,
      collectionId: this.collectionIds.get(variable.collectionId) as string,
      name: variable.name,
      resolvedType: variable.resolvedType,
      scopes: [...variable.scopes],
      codeSyntax: { ...(variable.codeSyntax ?? {}) },
      description: variable.description ?? '',
      hiddenFromPublishing: variable.hiddenFromPublishing === true,
      figmaVariableId: variable.id,
      valuesByMode,
      syncState: 'unchanged',
      manifestHash: `h-${order}`,
      figmaBaseline: { valuesByMode: JSON.parse(JSON.stringify(variable.valuesByMode)) },
    }
  }

  private static aliasTargetsFirst(
    variables: readonly IPullVariableV3[],
    byId: ReadonlyMap<string, IPullVariableV3>,
  ): IPullVariableV3[] {
    const done = new Set<string>()
    const ordered: IPullVariableV3[] = []
    const visit = (variable: IPullVariableV3) => {
      if (done.has(variable.id)) return
      done.add(variable.id)
      for (const value of Object.values(variable.valuesByMode)) {
        const target = 'alias' in value ? byId.get(value.alias) : undefined
        if (target) visit(target)
      }
      ordered.push(variable)
    }
    for (const variable of variables) visit(variable)
    return ordered
  }

  private uuid(): string {
    this.seq++
    return `00000000-0000-4000-8000-${this.seq.toString(16).padStart(12, '0')}`
  }
}
