/**
 * Gmail suggestions, imported as `@applicliq/core/gmail` so it loads only where it's used (the
 * Gmail content script, the background). Pure functions; the DOM reader only reads.
 */
export * from './classify';
export * from './dom';
export * from './domains';
export * from './match';
export * from './selectors';
export * from './suggest';
export * from './text';
export * from './types';
