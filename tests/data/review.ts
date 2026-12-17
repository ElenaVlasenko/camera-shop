import type { ReviewParams } from '../../src/types';

export function makeValidReview(cameraId: number): Readonly<ReviewParams> {
  return Object.freeze({
    cameraId,
    userName: 'Анна',
    advantage: 'Хорошее качество фото',
    disadvantage: 'Высокая цена камеры',
    review: 'Очень удобная камера',
    rating: 5
  });
}
