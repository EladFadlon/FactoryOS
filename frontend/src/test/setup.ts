import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Remove rendered components and saved browser data between tests.
afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

// jsdom has no matchMedia. Tests run as if the user did not ask for reduced motion.
window.matchMedia = (query: string): MediaQueryList =>
  ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }) as unknown as MediaQueryList;

// jsdom has no ResizeObserver either. The charts ask for one to follow their container's size.
window.ResizeObserver = class {
  observe(): void {
    // nothing to observe: jsdom does not lay out the page
  }
  unobserve(): void {
    // see observe()
  }
  disconnect(): void {
    // see observe()
  }
};

// jsdom cannot scroll. The chat scrolls to its newest message.
Element.prototype.scrollIntoView = function scrollIntoView(): void {
  // nothing to scroll: jsdom does not lay out the page
};
