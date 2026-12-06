/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import type {
  IAuthExpiredMessage,
  IAuthProgressMessage,
  IAuthSuccessMessage,
  ISessionEndedMessage,
} from './auth'
import type {
  ICollectionDetailSuccessMessage,
  ICollectionsErrorMessage,
  ICollectionsSuccessMessage,
} from './collections'
import type { ICapabilitiesSuccessMessage, IInitMessage, IProjectsSuccessMessage } from './config'
import type { IPullSuccessMessage } from './pull'
import type { IErrorMessage, IProgressMessage } from './shell'
import type { IPushReviewMessage, ISuccessMessage } from './sync'
import type { IModuleErrorMessage, IModuleSuccessMessage } from './tokens'

export type UIMessage =
  | ISuccessMessage
  | IPullSuccessMessage
  | IModuleSuccessMessage
  | IModuleErrorMessage
  | ICollectionsSuccessMessage
  | ICollectionDetailSuccessMessage
  | ICollectionsErrorMessage
  | IErrorMessage
  | IProgressMessage
  | IAuthProgressMessage
  | IAuthSuccessMessage
  | IAuthExpiredMessage
  | ISessionEndedMessage
  | IPushReviewMessage
  | IProjectsSuccessMessage
  | ICapabilitiesSuccessMessage
  | IInitMessage
