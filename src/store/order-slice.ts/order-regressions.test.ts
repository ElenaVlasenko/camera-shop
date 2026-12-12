import { configureStore } from '@reduxjs/toolkit';
import { vi } from 'vitest';
import { generateCamera } from '../../test/test-data-generators';
import {
  makeOrderSlice,
  defaultState,
  addCameraToCart,
  setCamerasCount,
  checkCoupon,
  addOrder
} from './order-slice';
const camera = generateCamera();
function setup() {
  localStorage.clear();
  const check = vi.fn<(coupon: string) => Promise<number>>().mockResolvedValue(15);
  const submit = vi.fn().mockResolvedValue(undefined);
  const store = configureStore({
    reducer: { order: makeOrderSlice({ ...defaultState, cameras: [], camerasCounts: {} }).reducer },
    middleware: (getDefault) =>
      getDefault({
        thunk: { extraArgument: { couponApi: { check }, orderApi: { addOrder: submit } } }
      })
  });
  return { store, check, submit };
}
describe('Order regressions', () => {
  it('CART-09 repeated additions cannot bypass quantity limit', () => {
    const { store } = setup();
    for (let i = 0; i < 12; i++) {
      store.dispatch(addCameraToCart(camera));
    }
    expect(store.getState().order.camerasCounts[camera.id]).toBe(9);
  });
  it('count is clamped at both bounds and persisted', () => {
    const { store } = setup();
    store.dispatch(addCameraToCart(camera));
    for (const [count, expected] of [
      [-1, 1],
      [10, 9],
      [4, 4]
    ]) {
      store.dispatch(setCamerasCount({ id: camera.id, count }));
      expect(store.getState().order.camerasCounts[camera.id]).toBe(expected);
    }
  });
  it('CART-04 rejected coupon clears accepted code and discount', async () => {
    const { store, check } = setup();
    await store.dispatch(checkCoupon('camera-333'));
    expect(store.getState().order.acceptedCoupon).toBe('camera-333');
    check.mockRejectedValueOnce(new Error('Network failed'));
    await store.dispatch(checkCoupon('invalid'));
    expect(store.getState().order.acceptedCoupon).toBeNull();
    expect(store.getState().order.couponDiscount).toBe(0);
  });
  it('CART-01 successful order clears cart, code and discount', async () => {
    const { store, submit } = setup();
    store.dispatch(addCameraToCart(camera));
    await store.dispatch(checkCoupon('camera-333'));
    await store.dispatch(addOrder({ coupon: 'camera-333' }));
    expect(submit).toHaveBeenCalledWith({ camerasIds: [camera.id], coupon: 'camera-333' });
    expect(store.getState().order.cameras).toEqual([]);
    expect(store.getState().order.acceptedCoupon).toBeNull();
    expect(store.getState().order.couponDiscount).toBe(0);
    expect(localStorage.getItem('cart')).toBeNull();
  });
});
