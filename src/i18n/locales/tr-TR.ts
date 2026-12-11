/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { Messages } from '../translator'

/** Turkish UI messages. */
export const trTR: Messages = {
  nav: {
    home: 'Ana sayfa',
    tokens: 'Token’lar',
    collections: 'Collections',
    export: 'Dışa aktar',
    settings: 'Ayarlar',
  },
  screens: {
    home: 'Genel bakış',
    variables: 'Token’lar',
    collections: 'Collection’lar',
    export: 'Dışa aktar',
    settings: 'Ayarlar',
  },
  common: {
    show: 'Göster',
    hide: 'Gizle',
    tryAgain: 'Tekrar dene',
    signIn: 'UISqueezy’ye giriş yap',
    cancel: 'Vazgeç',
  },
  plans: { FREE: 'Ücretsiz plan', PRO: 'Pro plan', TEAM: 'Takım planı', trial: 'Deneme' },
  home: {
    noProject: 'Proje seçilmedi',
    connectedProject: 'Bağlı proje',
    connectedProjectAs: 'Bağlı proje · {email}',
    chooseProject: 'Proje seç',
    overview: 'Genel bakış',
    getStarted: 'Başlarken',
    areas: {
      tokens: 'Token’lar',
      tokensReady: 'Bu projenin değişkenleri ve stilleri, bu dosyada kullanıma hazır.',
      tokensEmpty: 'Henüz token yok. Bu dosyanın değişkenlerini çekin ya da projenin token’larını senkronlayın.',
      tokenCount: { one: '1 token', other: '{count} token' },
      collectionCount: { one: '1 collection', other: '{count} collection' },
      noCollections: 'Henüz collection yok',
      openTokens: 'Token’ları aç',
      figma: 'Figma senkronu',
      figmaDescription: 'Bu dosyanın değişkenlerini ve UISqueezy projesini uyumlu tutun.',
      lastSync: 'Son senkron {time}',
      notSynced: 'Henüz senkronlanmadı',
      creditsLeft: { one: '1 kredi kaldı', other: '{count} kredi kaldı' },
      openCollections: 'Collection’ları aç',
      export: 'Dışa aktar',
      exportDescription: 'Platformlarınız için kod: CSS, Tailwind, iOS, Android ve daha fazlası.',
      formatCount: { one: '1 format', other: '{count} format' },
      openExport: 'Dışa aktarmayı aç',
    },
    actions: { pull: 'Figma’dan çek', pulling: 'Çekiliyor…', sync: 'Figma’ya senkronla', syncing: 'Senkronlanıyor…' },
    steps: {
      syncText: 'Bu projenin token’larından Figma Variables oluşturun veya güncelleyin.',
      pullText: 'Bu dosyanın değişken collection’larını UISqueezy’ye geri gönderin.',
    },
    signIn: {
      title: 'UISqueezy’ye bağlan',
      description: 'Bir proje seçip tasarım token’larını Figma Variables’a senkronlamak için giriş yapın.',
      failed: 'Giriş yapılamadı. Lütfen tekrar deneyin.',
    },
    notices: {
      synced: 'Token’lar Figma Variables’a senkronlandı.',
      viewTokens: 'Token’ları gör →',
      pulled: 'UISqueezy, Figma’dan güncellendi.',
      syncing: 'Token’lar Figma’ya senkronlanıyor…',
      pulling: 'Figma değişkenleri okunuyor…',
      syncFailed: 'Senkron başarısız oldu. Ayarlar’dan bağlantınızı kontrol edin.',
      signInHint: 'Projelerinizi, planınızı ve kredilerinizi görmek için UISqueezy’ye giriş yapın.',
      signInLink: 'Giriş yap →',
    },
  },
  settings: {
    title: 'Ayarlar',
    description: 'Hesabınız, bağlı proje ve bu Figma dosyası.',
    signIn: { description: 'Projeleri, yetkileri, kredileri ve plan limitlerini yüklemek için hesabınızı bağlayın.' },
    account: { label: 'Hesap', signedIn: 'UISqueezy’ye giriş yapıldı', signOut: 'Çıkış yap' },
    language: {
      label: 'Dil',
      title: 'Eklenti dili',
      description: 'Bu bilgisayardaki tüm Figma dosyalarında kullanılır.',
    },
    organization: {
      label: 'Organizasyon',
      description: 'Aşağıdaki projeler bu organizasyona ait. Değiştirmek oturumunuzu kapatmaz.',
      placeholder: 'Bir organizasyon seçin',
    },
    project: {
      label: 'Proje',
      title: 'Bağlı proje',
      description: 'Bu Figma dosyasının senkronlandığı UISqueezy projesi.',
      none: 'Bu hesabın erişebildiği bir proje bulunamadı.',
      remove: 'Bu dosyadan kaldır',
      removeNamed: '{name} projesini kaldır',
    },
    access: {
      label: 'Erişim',
      role: 'Rol',
      plan: 'Plan',
      none: 'Yok',
      trial: '{plan} deneme',
      creditsToday: 'Bugün kalan kredi',
    },
    file: {
      label: 'Bu Figma dosyası',
      title: 'Kopyalanmış dosya',
      description:
        'Bu dosyayı kopyaladınız mı? Değişkenleri ve stilleri UISqueezy’de kendi bağlantılarını alsın diye yeni dosya olarak işaretleyin.',
      renew: 'Bu dosyayı yeni dosya olarak işaretle',
      confirm: 'Yeni dosya olarak işaretle',
    },
    actions: { save: 'Kaydet', saveAndSync: 'Kaydet ve senkronla' },
  },
}
