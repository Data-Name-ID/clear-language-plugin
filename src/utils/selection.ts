import type { Position } from '../types/position';

export function getSelectionPosition(): Position | null {
  const selection = window.getSelection();
  
  if (!selection?.rangeCount) {
    return null;
  }

  try {
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    if (rect.width === 0 || rect.height === 0) {
      return null;
    }

    return {
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
    };
  } catch {
    return null;
  }
}

export function getSelectedText(): string {
  return window.getSelection()?.toString().trim() || '';
}

export function hasSelection(): boolean {
  const selection = window.getSelection();
  return Boolean(selection?.rangeCount && selection.toString().trim());
}
