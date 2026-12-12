import { test, expect } from '@playwright/test';
import { assertContract } from '../../api/contracts';
import { cameras, reviews } from '../../data/catalog';
test('CONTRACT-01 Runtime schema rejects invalid responses', () => {
  expect(() => assertContract('cameras', cameras)).not.toThrow();
  expect(() => assertContract('cameras', [{ ...cameras[0], price: '1000' }])).toThrow(
    /Contract cameras/
  );
  expect(() => assertContract('cameras', [{ ...cameras[0], category: 'Unknown' }])).toThrow();
  expect(() => assertContract('reviews', [{ ...reviews[0], createAt: 'bad-date' }])).toThrow();
});
