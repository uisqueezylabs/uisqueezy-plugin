/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { Messages } from '../translator'

/** Russian UI messages. */
export const ruRU: Messages = {
  nav: { home: 'Главная', tokens: 'Токены', collections: 'Коллекции', export: 'Экспорт', settings: 'Настройки' },
  screens: { home: 'Обзор', variables: 'Токены', collections: 'Коллекции', export: 'Экспорт', settings: 'Настройки' },
  common: { show: 'Показать', hide: 'Скрыть', tryAgain: 'Повторить', signIn: 'Войти в UISqueezy', cancel: 'Отмена' },
  plans: { FREE: 'Бесплатный план', PRO: 'План Pro', TEAM: 'План Team', trial: 'Пробный период' },
  home: {
    noProject: 'Проект не выбран',
    connectedProject: 'Подключённый проект',
    connectedProjectAs: 'Подключённый проект · {email}',
    chooseProject: 'Выбрать проект',
    overview: 'Обзор',
    getStarted: 'С чего начать',
    areas: {
      tokens: 'Токены',
      tokensReady: 'Переменные и стили этого проекта, готовые к работе в этом файле.',
      tokensEmpty: 'Токенов пока нет. Загрузите переменные этого файла или синхронизируйте токены проекта.',
      tokenCount: { one: '{count} токен', few: '{count} токена', many: '{count} токенов', other: '{count} токена' },
      collectionCount: {
        one: '{count} коллекция',
        few: '{count} коллекции',
        many: '{count} коллекций',
        other: '{count} коллекции',
      },
      noCollections: 'Коллекций пока нет',
      openTokens: 'Открыть токены',
      figma: 'Синхронизация с Figma',
      figmaDescription: 'Держите переменные этого файла и проект UISqueezy в согласии.',
      lastSync: 'Последняя синхронизация {time}',
      notSynced: 'Ещё не синхронизировано',
      creditsLeft: {
        one: 'Остался {count} кредит',
        few: 'Осталось {count} кредита',
        many: 'Осталось {count} кредитов',
        other: 'Осталось {count} кредита',
      },
      openCollections: 'Открыть коллекции',
      export: 'Экспорт',
      exportDescription: 'Код для ваших платформ: CSS, Tailwind, iOS, Android и другие.',
      formatCount: {
        one: '{count} формат',
        few: '{count} формата',
        many: '{count} форматов',
        other: '{count} формата',
      },
      openExport: 'Открыть экспорт',
    },
    actions: {
      pull: 'Загрузить из Figma',
      pulling: 'Загрузка…',
      sync: 'Синхронизировать с Figma',
      syncing: 'Синхронизация…',
    },
    steps: {
      syncText: 'Создайте или обновите переменные Figma из токенов этого проекта.',
      pullText: 'Отправьте коллекции переменных этого файла обратно в UISqueezy.',
    },
    signIn: {
      title: 'Подключите UISqueezy',
      description: 'Войдите, чтобы выбрать проект и синхронизировать его дизайн-токены с переменными Figma.',
      failed: 'Не удалось войти. Попробуйте ещё раз.',
    },
    notices: {
      synced: 'Токены синхронизированы с переменными Figma.',
      viewTokens: 'Посмотреть токены →',
      pulled: 'UISqueezy обновлён из Figma.',
      syncing: 'Токены синхронизируются с Figma…',
      pulling: 'Чтение переменных Figma…',
      syncFailed: 'Синхронизация не удалась. Проверьте подключение в настройках.',
      signInHint: 'Войдите в UISqueezy, чтобы видеть свои проекты, план и кредиты.',
      signInLink: 'Войти →',
    },
  },
  settings: {
    title: 'Настройки',
    description: 'Ваш аккаунт, подключённый проект и этот файл Figma.',
    signIn: { description: 'Подключите аккаунт, чтобы загрузить проекты, права, кредиты и лимиты плана.' },
    account: { label: 'Аккаунт', signedIn: 'Вход в UISqueezy выполнен', signOut: 'Выйти' },
    language: {
      label: 'Язык',
      title: 'Язык плагина',
      description: 'Используется во всех файлах Figma на этом компьютере.',
    },
    organization: {
      label: 'Организация',
      description: 'Проекты ниже принадлежат этой организации. Переключение не завершает сеанс.',
      placeholder: 'Выберите организацию',
    },
    project: {
      label: 'Проект',
      title: 'Подключённый проект',
      description: 'Проект UISqueezy, с которым синхронизируется этот файл Figma.',
      none: 'Для этого аккаунта не найдено доступных проектов.',
      remove: 'Убрать из этого файла',
      removeNamed: 'Убрать {name}',
    },
    access: {
      label: 'Доступ',
      role: 'Роль',
      plan: 'План',
      none: 'Нет',
      trial: '{plan} (пробный)',
      creditsToday: 'Кредитов осталось сегодня',
    },
    file: {
      label: 'Этот файл Figma',
      title: 'Дубликат файла',
      description:
        'Скопировали этот файл? Отметьте его как новый, чтобы его переменные и стили получили свои связи в UISqueezy.',
      renew: 'Считать этот файл новым',
      confirm: 'Считать новым файлом',
    },
    actions: { save: 'Сохранить', saveAndSync: 'Сохранить и синхронизировать' },
  },
}
