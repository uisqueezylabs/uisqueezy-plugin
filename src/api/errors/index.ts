/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { NetworkError } from './network.error'
import { ReauthRequiredError } from './reauth-required.error'

export { ApiError } from './api.error'
export { NetworkError, ReauthRequiredError }

export const NETWORK_ERROR_MESSAGE = NetworkError.MESSAGE
export const SESSION_ENDED_MESSAGE = ReauthRequiredError.SESSION_ENDED
export const SIGN_IN_REQUIRED_MESSAGE = ReauthRequiredError.SIGN_IN_REQUIRED
