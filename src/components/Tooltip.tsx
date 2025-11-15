import { useEffect, useRef, memo } from 'react';
import './Tooltip.css';
import { UI, MESSAGES } from '../constants';

interface TooltipProps {
  x: number;
  y: number;
  translatedText: string;
  onClose: () => void;
}

const Tooltip: React.FC<TooltipProps> = memo(({
  x,
  y,
  translatedText,
  onClose,
}) => {
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tooltip = tooltipRef.current;
    if (!tooltip) return;

    const rect = tooltip.getBoundingClientRect();
    const { innerWidth } = window;

    if (rect.right > innerWidth) {
      tooltip.style.left = `${innerWidth - rect.width - UI.VIEWPORT_PADDING}px`;
    } else if (rect.left < 0) {
      tooltip.style.left = `${UI.VIEWPORT_PADDING}px`;
    }

    if (rect.top < 0) {
      tooltip.style.top = `${y + UI.ARROW_OFFSET}px`;
    }
  }, [x, y]);

  const isLoading = translatedText === MESSAGES.LOADING;
  const isError = translatedText === MESSAGES.ERROR;

  return (
    <div
      ref={tooltipRef}
      className="clear-language-tooltip"
      style={{ left: `${x}px`, top: `${y}px` }}
    >
      <button 
        className="clear-language-tooltip-close" 
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>

      <div
        className={`clear-language-tooltip-text ${isLoading ? 'loading' : ''} ${
          isError ? 'error' : ''
        }`}
      >
        {translatedText}
      </div>
    </div>
  );
});

Tooltip.displayName = 'Tooltip';

export default Tooltip;


