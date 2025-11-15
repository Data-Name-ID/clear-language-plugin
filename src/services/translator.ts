import { API_URL, LIMITS } from '../constants';
import type { TranslationRequest, TranslationResponse } from '../types/api';
import LRUCache from '../utils/LRUCache';

const translationCache = new LRUCache<string, string>(LIMITS.MAX_CACHE_SIZE);

export function isTextCached(text: string): boolean {
  return translationCache.has(text);
}

export async function translateText(text: string, signal?: AbortSignal): Promise<string> {
  const cached = translationCache.get(text);
  if (cached) return cached;

  const body: TranslationRequest = { text };

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    throw new Error('Translation failed');
  }

  const data: TranslationResponse = await response.json();

  translationCache.set(text, data.translated_text);
  return data.translated_text;
}

export function isTextValid(text: string): boolean {
  return text.length > 0 && text.length <= LIMITS.MAX_TEXT_LENGTH;
}
