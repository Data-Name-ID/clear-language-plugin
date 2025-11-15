import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import Tooltip from '../components/Tooltip';
import { UI } from '../constants';

interface TooltipState {
  selectedText: string;
  translatedText: string;
}

class TooltipManager {
  private root: Root | null = null;
  private container: HTMLDivElement | null = null;
  private state: TooltipState | null = null;
  private abortController: AbortController | null = null;
  private readonly boundHide = this.hide.bind(this);

  show(x: number, y: number, selectedText: string, translatedText: string): void {
    this.state = { selectedText, translatedText };

    if (!this.root || !this.container) {
      this.createContainer();
    }

    this.render(x, y, translatedText);
  }

  private createContainer(): void {
    this.container = document.createElement('div');
    this.container.id = UI.TOOLTIP_ROOT_ID;
    document.body.appendChild(this.container);
    this.root = createRoot(this.container);
  }

  private render(x: number, y: number, translatedText: string): void {
    this.root?.render(
      <Tooltip
        x={x}
        y={y}
        translatedText={translatedText}
        onClose={this.boundHide}
      />
    );
  }

  updatePosition(x: number, y: number): void {
    if (!this.state?.translatedText || !this.root) return;
    this.render(x, y, this.state.translatedText);
  }

  hide(): void {
    this.cancelRequest();
    this.unmount();
    this.state = null;
  }

  getSelectedText(): string | null {
    return this.state?.selectedText ?? null;
  }

  setAbortController(controller: AbortController): void {
    this.abortController = controller;
  }

  getAbortController(): AbortController | null {
    return this.abortController;
  }

  private cancelRequest(): void {
    this.abortController?.abort();
    this.abortController = null;
  }

  private unmount(): void {
    if (this.root) {
      this.root.unmount();
      this.root = null;
    }

    if (this.container) {
      this.container.remove();
      this.container = null;
    }
  }
}

export const tooltipManager = new TooltipManager();
