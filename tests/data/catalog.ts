import type { Camera, Review } from '../../src/types';

const types = ['Цифровая', 'Коллекционная', 'Плёночная', 'Моментальная'] as const;
const levels = ['Нулевой', 'Любительский', 'Профессиональный'] as const;
export const cameras: Camera[] = Array.from({ length: 6 }, (_, i) => ({
  id: i + 1,
  name: `Camera ${String(i + 1).padStart(2, '0')}`,
  vendorCode: `TEST-${i + 1}`,
  category: i % 4 < 2 ? 'Видеокамера' : 'Фотоаппарат',
  type: types[i % 4],
  level: levels[i % 3],
  price: (i + 1) * 1000,
  rating: (i % 5) + 1,
  reviewCount: 2,
  description: `Описание камеры ${i + 1}`,
  previewImg: 'img/content/das-auge.jpg',
  previewImg2x: 'img/content/das-auge@2x.jpg',
  previewImgWebp: 'img/content/das-auge.webp',
  previewImgWebp2x: 'img/content/das-auge@2x.webp'
}));
export const promo = [cameras[0]];
export const reviews: Review[] = Array.from({ length: 2 }, (_, i) => ({
  id: `review-${i + 1}`,
  cameraId: 2,
  userName: `Покупатель ${i + 1}`,
  advantage: 'Хорошее качество фото',
  disadvantage: 'Высокая цена товара',
  review: `Комментарий покупателя ${i + 1}`,
  rating: 5,
  createAt: new Date(Date.UTC(2026, 0, i + 1)).toISOString()
}));

export function getCameraById(id: number): Readonly<Camera> {
  const camera = cameras.find((item) => item.id === id);
  if (!camera) throw new Error(`Unknown camera ${id}`);
  return camera;
}
