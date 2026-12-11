/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** English UI messages: the source every other language follows. `{name}` is filled in at runtime. */
export const enUS = {
  nav: {
    home: 'Home',
    tokens: 'Tokens',
    collections: 'Collections',
    export: 'Export',
    settings: 'Settings',
  },
  screens: {
    home: 'Overview',
    variables: 'Tokens',
    collections: 'Collections',
    export: 'Export',
    settings: 'Settings',
  },
  common: {
    show: 'Show',
    hide: 'Hide',
    tryAgain: 'Try again',
    signIn: 'Sign in to UISqueezy',
    cancel: 'Cancel',
  },
  plans: {
    FREE: 'Free plan',
    PRO: 'Pro plan',
    TEAM: 'Team plan',
    trial: 'Trial',
  },
  home: {
    noProject: 'No project selected',
    connectedProject: 'Connected project',
    connectedProjectAs: 'Connected project · {email}',
    chooseProject: 'Choose project',
    overview: 'Overview',
    getStarted: 'Get started',
    areas: {
      tokens: 'Tokens',
      tokensReady: 'Variables and styles of this project, ready to use in this file.',
      tokensEmpty: 'No tokens yet. Pull this file’s variables or sync the project’s tokens.',
      tokenCount: { one: '1 token', other: '{count} tokens' },
      collectionCount: { one: '1 collection', other: '{count} collections' },
      noCollections: 'No collections yet',
      openTokens: 'Open tokens',
      figma: 'Figma sync',
      figmaDescription: 'Keep this file’s variables and the UISqueezy project in step.',
      lastSync: 'Last sync {time}',
      notSynced: 'Not synced yet',
      creditsLeft: { one: '1 credit left', other: '{count} credits left' },
      openCollections: 'Open collections',
      export: 'Export',
      exportDescription: 'Code for your platforms: CSS, Tailwind, iOS, Android and more.',
      formatCount: { one: '1 format', other: '{count} formats' },
      openExport: 'Open export',
    },
    actions: {
      pull: 'Pull from Figma',
      pulling: 'Pulling…',
      sync: 'Sync to Figma',
      syncing: 'Syncing…',
    },
    steps: {
      syncText: 'Create or update Figma Variables from this project’s tokens.',
      pullText: 'Send this file’s variable collections back to UISqueezy.',
    },
    signIn: {
      title: 'Connect UISqueezy',
      description: 'Sign in to choose a project and sync its design tokens to Figma Variables.',
      failed: 'Sign in failed. Please try again.',
    },
    notices: {
      synced: 'Tokens synced to Figma Variables.',
      viewTokens: 'View tokens →',
      pulled: 'UISqueezy updated from Figma.',
      syncing: 'Syncing tokens to Figma…',
      pulling: 'Reading Figma variables…',
      syncFailed: 'Sync failed. Check your connection in Settings.',
      signInHint: 'Sign in to UISqueezy to see your projects, plan and credits.',
      signInLink: 'Sign in →',
    },
  },
  settings: {
    title: 'Settings',
    description: 'Your account, the connected project and this Figma file.',
    signIn: {
      description: 'Connect your account to load projects, permissions, credits and plan limits.',
    },
    account: {
      label: 'Account',
      signedIn: 'Signed in to UISqueezy',
      signOut: 'Sign out',
    },
    language: {
      label: 'Language',
      title: 'Plugin language',
      description: 'Used on every Figma file on this computer.',
    },
    organization: {
      label: 'Organization',
      description: 'Projects below are from this organization. Switching does not sign you out.',
      placeholder: 'Select an organization',
    },
    project: {
      label: 'Project',
      title: 'Connected project',
      description: 'The UISqueezy project this Figma file syncs with.',
      none: 'No project you can access was found for this account.',
      remove: 'Remove from this file',
      removeNamed: 'Remove {name}',
    },
    access: {
      label: 'Access',
      role: 'Role',
      plan: 'Plan',
      none: 'None',
      trial: '{plan} trial',
      creditsToday: 'Credits left today',
    },
    file: {
      label: 'This Figma file',
      title: 'Duplicated file',
      description:
        'Duplicated this file? Treat it as a new file so its variables and styles get their own links in UISqueezy.',
      renew: 'Treat this file as a new file',
      confirm: 'Treat as new file',
    },
    actions: {
      save: 'Save',
      saveAndSync: 'Save & sync',
    },
  },
} as const
