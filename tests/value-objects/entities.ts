import type { Camera, ReviewParams } from '../../src/types';
export class CameraRef {
  constructor(
    readonly id: number,
    readonly name: string
  ) {
    if (!Number.isInteger(id) || id < 1) throw new Error('Invalid camera id');
    Object.freeze(this);
  }
  static from(camera: Camera): CameraRef {
    return new CameraRef(camera.id, camera.name);
  }
  equals(other: CameraRef): boolean {
    return this.id === other.id && this.name === other.name;
  }
  get path(): string {
    return `cameras/${this.id}`;
  }
}
export class Coupon {
  constructor(readonly code: string) {
    if (!code.trim()) throw new Error('Coupon is empty');
    Object.freeze(this);
  }
  equals(other: Coupon): boolean {
    return this.code === other.code;
  }
}
export class ReviewData {
  constructor(readonly value: Readonly<ReviewParams>) {
    this.value = Object.freeze({ ...value });
    Object.freeze(this);
  }
  static valid(cameraId: number): ReviewData {
    return new ReviewData({
      cameraId,
      userName: 'Анна',
      advantage: 'Хорошее качество фото',
      disadvantage: 'Высокая цена камеры',
      review: 'Очень удобная камера',
      rating: 5
    });
  }
}
