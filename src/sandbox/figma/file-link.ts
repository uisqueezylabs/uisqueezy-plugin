/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { FileIdentity, type IPluginDataNode } from './file-identity'
import { COLLECTION_PROJECT_DATA_KEY } from './plugin-data.constants'

/**
 * The UISqueezy project this Figma file is linked to. Kept in the document's plugin data, so the
 * link travels with the file: a file that is not linked shows its own tokens (loginless view)
 * even when the user is signed in, until they link it to a project.
 */
export class FileLink {
  static readonly DATA_KEY = 'uisqueezy.projectId'

  static read(root: IPluginDataNode = figma.root): string | null {
    return root.getPluginData(FileLink.DATA_KEY) || null
  }

  static write(projectId: string, root: IPluginDataNode = figma.root): void {
    if (root.getPluginData(FileLink.DATA_KEY) !== projectId) root.setPluginData(FileLink.DATA_KEY, projectId)
  }

  static clear(root: IPluginDataNode = figma.root): void {
    if (root.getPluginData(FileLink.DATA_KEY)) root.setPluginData(FileLink.DATA_KEY, '')
  }

  /**
   * The project a file was synced with before links were kept per file: the project a push v2
   * wrote on its collections, or, for a file that already has a UISqueezy identity (pulled or
   * synced), the project the user last worked in. Null for a file UISqueezy never saw.
   */
  static earlierProject(
    collections: ReadonlyArray<Pick<VariableCollection, 'getPluginData'>>,
    lastProjectId: string | null | undefined,
    root: IPluginDataNode = figma.root,
  ): string | null {
    for (const collection of collections) {
      const projectId = collection.getPluginData(COLLECTION_PROJECT_DATA_KEY)
      if (projectId) return projectId
    }
    return FileIdentity.read(root) ? lastProjectId || null : null
  }
}
