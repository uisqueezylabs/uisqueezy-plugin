/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ProjectConfig } from './project.config'

export { ProjectConfig }

export const EMPTY_CONFIG = ProjectConfig.EMPTY
export const upsertProject = ProjectConfig.upsert.bind(ProjectConfig)
export const filterAccessibleProjects = ProjectConfig.filterAccessible.bind(ProjectConfig)
export const toSavedProjects = ProjectConfig.toSaved.bind(ProjectConfig)
export const activeProjectFromConfig = ProjectConfig.activeFrom.bind(ProjectConfig)
export const withActiveProject = ProjectConfig.withActive.bind(ProjectConfig)
export const applyInitMessage = ProjectConfig.applyInit.bind(ProjectConfig)
export const applyProjectsMessage = ProjectConfig.applyProjects.bind(ProjectConfig)
export const renameActiveProject = ProjectConfig.renameActive.bind(ProjectConfig)
export const selectProject = ProjectConfig.select.bind(ProjectConfig)
export const removeProject = ProjectConfig.remove.bind(ProjectConfig)
export const endSession = ProjectConfig.endSession.bind(ProjectConfig)
