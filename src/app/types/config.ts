// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

export interface ProjectConfig {
  projectId:    string
  apiKey:       string
  projectName?: string
}

export interface StoredConfig {
  projectId:    string
  apiKey:       string
  projectName?: string
  activeProjectId?: string
  projects?: ProjectConfig[]
}

export interface Config {
  apiKey:       string
  projectId:    string
  projectName?: string
  activeProjectId?: string
  projects: ProjectConfig[]
}
