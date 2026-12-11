/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { Messages } from '../translator'

/** German UI messages. */
export const deDE: Messages = {
  nav: { home: 'Start', tokens: 'Tokens', collections: 'Collections', export: 'Export', settings: 'Einstellungen' },
  screens: {
    home: 'Übersicht',
    variables: 'Tokens',
    collections: 'Collections',
    export: 'Export',
    settings: 'Einstellungen',
  },
  common: {
    show: 'Anzeigen',
    hide: 'Ausblenden',
    tryAgain: 'Erneut versuchen',
    signIn: 'Bei UISqueezy anmelden',
    cancel: 'Abbrechen',
  },
  plans: { FREE: 'Free-Plan', PRO: 'Pro-Plan', TEAM: 'Team-Plan', trial: 'Testphase' },
  home: {
    noProject: 'Kein Projekt ausgewählt',
    connectedProject: 'Verbundenes Projekt',
    connectedProjectAs: 'Verbundenes Projekt · {email}',
    chooseProject: 'Projekt wählen',
    overview: 'Übersicht',
    getStarted: 'Erste Schritte',
    areas: {
      tokens: 'Tokens',
      tokensReady: 'Variablen und Stile dieses Projekts, bereit für diese Datei.',
      tokensEmpty:
        'Noch keine Tokens. Holen Sie die Variablen dieser Datei oder synchronisieren Sie die Tokens des Projekts.',
      tokenCount: { one: '1 Token', other: '{count} Tokens' },
      collectionCount: { one: '1 Collection', other: '{count} Collections' },
      noCollections: 'Noch keine Collections',
      openTokens: 'Tokens öffnen',
      figma: 'Figma-Sync',
      figmaDescription: 'Halten Sie die Variablen dieser Datei und das UISqueezy-Projekt im Gleichklang.',
      lastSync: 'Letzter Sync {time}',
      notSynced: 'Noch nicht synchronisiert',
      creditsLeft: { one: '1 Credit übrig', other: '{count} Credits übrig' },
      openCollections: 'Collections öffnen',
      export: 'Export',
      exportDescription: 'Code für Ihre Plattformen: CSS, Tailwind, iOS, Android und mehr.',
      formatCount: { one: '1 Format', other: '{count} Formate' },
      openExport: 'Export öffnen',
    },
    actions: {
      pull: 'Aus Figma holen',
      pulling: 'Wird geholt…',
      sync: 'Mit Figma synchronisieren',
      syncing: 'Wird synchronisiert…',
    },
    steps: {
      syncText: 'Figma-Variablen aus den Tokens dieses Projekts anlegen oder aktualisieren.',
      pullText: 'Die Variablen-Collections dieser Datei an UISqueezy zurücksenden.',
    },
    signIn: {
      title: 'UISqueezy verbinden',
      description:
        'Melden Sie sich an, um ein Projekt zu wählen und seine Design Tokens mit Figma-Variablen zu synchronisieren.',
      failed: 'Anmeldung fehlgeschlagen. Bitte erneut versuchen.',
    },
    notices: {
      synced: 'Tokens mit Figma-Variablen synchronisiert.',
      viewTokens: 'Tokens ansehen →',
      pulled: 'UISqueezy wurde aus Figma aktualisiert.',
      syncing: 'Tokens werden mit Figma synchronisiert…',
      pulling: 'Figma-Variablen werden gelesen…',
      syncFailed: 'Synchronisierung fehlgeschlagen. Prüfen Sie Ihre Verbindung in den Einstellungen.',
      signInHint: 'Melden Sie sich bei UISqueezy an, um Projekte, Plan und Credits zu sehen.',
      signInLink: 'Anmelden →',
    },
  },
  settings: {
    title: 'Einstellungen',
    description: 'Ihr Konto, das verbundene Projekt und diese Figma-Datei.',
    signIn: { description: 'Verbinden Sie Ihr Konto, um Projekte, Berechtigungen, Credits und Planlimits zu laden.' },
    account: { label: 'Konto', signedIn: 'Bei UISqueezy angemeldet', signOut: 'Abmelden' },
    language: {
      label: 'Sprache',
      title: 'Plugin-Sprache',
      description: 'Gilt für alle Figma-Dateien auf diesem Computer.',
    },
    organization: {
      label: 'Organisation',
      description: 'Die Projekte unten gehören zu dieser Organisation. Ein Wechsel meldet Sie nicht ab.',
      placeholder: 'Organisation wählen',
    },
    project: {
      label: 'Projekt',
      title: 'Verbundenes Projekt',
      description: 'Das UISqueezy-Projekt, mit dem diese Figma-Datei synchronisiert.',
      none: 'Für dieses Konto wurde kein zugängliches Projekt gefunden.',
      remove: 'Aus dieser Datei entfernen',
      removeNamed: '{name} entfernen',
    },
    access: {
      label: 'Zugriff',
      role: 'Rolle',
      plan: 'Plan',
      none: 'Keine',
      trial: '{plan} (Testphase)',
      creditsToday: 'Heute übrige Credits',
    },
    file: {
      label: 'Diese Figma-Datei',
      title: 'Duplizierte Datei',
      description:
        'Datei dupliziert? Behandeln Sie sie als neue Datei, damit ihre Variablen und Stile eigene Verknüpfungen in UISqueezy erhalten.',
      renew: 'Diese Datei als neue Datei behandeln',
      confirm: 'Als neue Datei behandeln',
    },
    actions: { save: 'Speichern', saveAndSync: 'Speichern & synchronisieren' },
  },
}
