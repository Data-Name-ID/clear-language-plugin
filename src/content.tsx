import './content.css';
import { tooltipManager } from './managers/TooltipManager';
import { translateText, isTextValid, isTextCached } from './services/translator';
import { getSelectionPosition, getSelectedText, hasSelection } from './utils/selection';
import { debounce, rafThrottle } from './utils/timing';
import { TIMING, MESSAGES, UI } from './constants';

let translationTimeout: number;

async function handleTextSelection(): Promise<void> {
  const selectedText = getSelectedText();

  if (!selectedText || !isTextValid(selectedText)) {
    tooltipManager.hide();
    return;
  }

  const position = getSelectionPosition();
  if (!position) return;

  const isCached = isTextCached(selectedText);

  if (isCached) {
    tooltipManager.show(position.x, position.y, selectedText, MESSAGES.LOADING);
    
    try {
      const translatedText = await translateText(selectedText);
      tooltipManager.show(position.x, position.y, selectedText, translatedText);
    } catch (error) {
      tooltipManager.show(position.x, position.y, selectedText, MESSAGES.ERROR);
    }
    return;
  }

  tooltipManager.show(position.x, position.y, selectedText, MESSAGES.LOADING);

  clearTimeout(translationTimeout);
  translationTimeout = window.setTimeout(async () => {
    if (getSelectedText() !== selectedText) return;

    const abortController = tooltipManager.getAbortController();
    abortController?.abort();

    const newAbortController = new AbortController();
    tooltipManager.setAbortController(newAbortController);

    try {
      const translatedText = await translateText(selectedText, newAbortController.signal);

      if (getSelectedText() === selectedText) {
        tooltipManager.show(position.x, position.y, selectedText, translatedText);
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;

      if (getSelectedText() === selectedText) {
        tooltipManager.show(position.x, position.y, selectedText, MESSAGES.ERROR);
      }
    }
  }, TIMING.TRANSLATION_DELAY);
}

function handleMouseUp(): void {
  const selectedText = getSelectedText();
  
  if (!selectedText || !isTextValid(selectedText)) {
    tooltipManager.hide();
    return;
  }

  if (isTextCached(selectedText)) {
    handleTextSelection();
  } else {
    clearTimeout(translationTimeout);
    translationTimeout = window.setTimeout(handleTextSelection, TIMING.TRANSLATION_DELAY);
  }
}

function updateTooltipPosition(): void {
  const currentText = getSelectedText();
  const savedText = tooltipManager.getSelectedText();
  
  if (!savedText || currentText !== savedText) return;

  const position = getSelectionPosition();
  if (position) {
    tooltipManager.updatePosition(position.x, position.y);
  }
}

function handleSelectionChange(): void {
  if (!hasSelection()) {
    tooltipManager.hide();
  }
}

function handleClickOutside(event: MouseEvent): void {
  const target = event.target as HTMLElement;
  if (!target.closest(`#${UI.TOOLTIP_ROOT_ID}`)) {
    tooltipManager.hide();
  }
}

const debouncedHandleSelectionChange = debounce(handleSelectionChange, TIMING.SELECTION_DEBOUNCE);
const rafThrottledUpdatePosition = rafThrottle(updateTooltipPosition);

document.addEventListener('mouseup', handleMouseUp);
document.addEventListener('selectionchange', debouncedHandleSelectionChange);
document.addEventListener('mousedown', handleClickOutside, { passive: true });
document.addEventListener('scroll', rafThrottledUpdatePosition, { passive: true, capture: true });
