/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IAuthExpiredMessage, IAuthProgressMessage, IAuthSuccessMessage, ISessionEndedMessage } from './auth'
import type {
  ICollectionDetailSuccessMessage,
  ICollectionsErrorMessage,
  ICollectionsSuccessMessage,
} from './collections'
import type {
  ICapabilitiesSuccessMessage,
  ICreateProjectErrorMessage,
  ICreateProjectSuccessMessage,
  IInitMessage,
  IProjectsSuccessMessage,
} from './config'
import type {
  IDesignTokensErrorMessage,
  IDesignTokensSuccessMessage,
  ITokenWriteDoneMessage,
  ITokenWriteErrorMessage,
} from './design-tokens'
import type { IDevNamesSuccessMessage, IInspectSelectionMessage } from './dev-mode'
import type {
  IExportBundleErrorMessage,
  IExportBundleSuccessMessage,
  IExportErrorMessage,
  IExportModesSuccessMessage,
  IExportSuccessMessage,
  ILocalExportErrorMessage,
  ILocalExportSourceMessage,
} from './export'
import type { IPullSuccessMessage } from './pull'
import type { IErrorMessage, ILocalReadProgressMessage, IProgressMessage } from './shell'
import type { IPushReviewMessage, ISuccessMessage, ISyncDiffErrorMessage, ISyncDiffSuccessMessage } from './sync'
import type { IModuleErrorMessage, IModuleSuccessMessage } from './tokens'

export type UIMessage =
  | ISuccessMessage
  | IPullSuccessMessage
  | IModuleSuccessMessage
  | IModuleErrorMessage
  | ICollectionsSuccessMessage
  | ICollectionDetailSuccessMessage
  | ICollectionsErrorMessage
  | IDesignTokensSuccessMessage
  | IDesignTokensErrorMessage
  | ITokenWriteDoneMessage
  | ITokenWriteErrorMessage
  | IInspectSelectionMessage
  | IDevNamesSuccessMessage
  | IExportModesSuccessMessage
  | IExportSuccessMessage
  | IExportBundleSuccessMessage
  | IExportBundleErrorMessage
  | IExportErrorMessage
  | ILocalExportSourceMessage
  | ILocalExportErrorMessage
  | ISyncDiffSuccessMessage
  | ISyncDiffErrorMessage
  | IErrorMessage
  | IProgressMessage
  | ILocalReadProgressMessage
  | IAuthProgressMessage
  | IAuthSuccessMessage
  | IAuthExpiredMessage
  | ISessionEndedMessage
  | IPushReviewMessage
  | IProjectsSuccessMessage
  | ICreateProjectSuccessMessage
  | ICreateProjectErrorMessage
  | ICapabilitiesSuccessMessage
  | IInitMessage
