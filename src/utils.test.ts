import { getDiscount, getDiscountByCount } from './utils';
describe('DISCOUNT-01 count boundaries (maximum level starts above ten)', () => {
  it.each([
    [1, 0],
    [2, 3],
    [3, 5],
    [5, 5],
    [6, 10],
    [9, 10],
    [10, 10],
    [11, 15]
  ])('count %s gives %s percent', (count, expected) =>
    expect(getDiscountByCount(count)).toBe(expected)
  );
});
describe('DISCOUNT-02 price boundaries', () => {
  it.each([
    [9999, 10],
    [10000, 10],
    [10001, 9],
    [19999, 9],
    [20000, 9],
    [20001, 8],
    [29999, 8],
    [30000, 8],
    [30001, 7]
  ])('price %s gives %s percent for six products', (price, expected) =>
    expect(getDiscount(price, 6)).toBe(expected)
  );
  it('does not produce a negative discount', () => expect(getDiscount(50000, 1)).toBe(0));
});
