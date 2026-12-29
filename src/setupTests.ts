import matchers from '@testing-library/jest-dom/matchers';
import { expect } from 'vitest';

expect.extend(matchers);

// BrowserRouter and persisted cart must not leak between component tests.
beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/camera-shop/');
});
