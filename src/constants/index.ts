export const API_URL = 'https://cl.where-pizza.ru/api/translate';

export const TIMING = {
  TRANSLATION_DELAY: 1500,
  SELECTION_DEBOUNCE: 50,
  SCROLL_THROTTLE: 100,
} as const;

export const LIMITS = {
  MAX_CACHE_SIZE: 100,
  MAX_TEXT_LENGTH: 500,
} as const;

export const UI = {
  VIEWPORT_PADDING: 10,
  ARROW_OFFSET: 30,
  TOOLTIP_ROOT_ID: 'clear-language-tooltip-root',
} as const;

export const MESSAGES = {
  LOADING: 'Загрузка...',
  ERROR: 'Ошибка перевода',
} as const;
