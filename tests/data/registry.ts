import { cameras } from './catalog';
import { CameraRef } from '../value-objects/entities';
export class DataRegistry {
  camera(id: number): CameraRef {
    const camera = cameras.find((item) => item.id === id);
    if (!camera) throw new Error(`Unknown camera ${id}`);
    return CameraRef.from(camera);
  }
}
export const registry = new DataRegistry();
export const DataProvider = {
  categories: ['Фотоаппарат', 'Видеокамера'],
  sorting: [
    { key: 'price', label: 'по цене' },
    { key: 'rating', label: 'по популярности' }
  ],
  invalidReviews: [
    ...[1, 16].map((length) => ({ field: 'userName', length })),
    ...['advantage', 'disadvantage', 'review'].flatMap((field) =>
      [9, 161].map((length) => ({ field, length }))
    )
  ]
};
