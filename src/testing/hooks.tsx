// Production stub. The E2E build uses hooks.e2e.tsx instead (see metro.config.e2e.js).
import type React from 'react';

export const testHooks: {
  enabled: boolean;
  Badge: React.ComponentType;
  /** Two taps within this time count as a double tap. */
  doubleTapMs: number;
} = {
  enabled: false,
  Badge: () => null,
  doubleTapMs: 500,
};
