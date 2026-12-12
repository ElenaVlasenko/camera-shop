import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import CatalogList from '../../components/cameras-list/cameras-list';
import { defaultState, makeCamerasSlice } from '../../store/cameras-slice/cameras-slice';
import { generateCamera } from '../../test/test-data-generators';
import { CATEGORY } from '../../const';
const photo = {
  ...generateCamera(),
  id: 1,
  name: 'Photo camera',
  category: CATEGORY.PHOTO,
  price: 1000
};
const video = {
  ...generateCamera(),
  id: 2,
  name: 'Video camera',
  category: CATEGORY.VIDEO,
  price: 2000
};
function setup(path = '/camera-shop/cameras') {
  const store = configureStore({
    reducer: { cameras: makeCamerasSlice({ ...defaultState, cameras: [photo, video] }).reducer }
  });
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <CatalogList onBuyButtonClick={() => undefined} cartCameraIds={[]} />
      </MemoryRouter>
    </Provider>
  );
  return store;
}
describe('Catalog UI integration', () => {
  it('displays loaded cameras', () => {
    setup();
    expect(screen.getByText('Photo camera')).toBeVisible();
    expect(screen.getByText('Video camera')).toBeVisible();
  });
  it('category filter changes displayed cameras', async () => {
    setup();
    await userEvent.click(screen.getByRole('radio', { name: 'Фотоаппарат' }));
    await waitFor(() => expect(screen.queryByText('Video camera')).not.toBeInTheDocument());
    expect(screen.getByText('Photo camera')).toBeVisible();
  });
  it('restores price limits from a direct URL into Redux', async () => {
    const store = setup('/camera-shop/cameras?minPrice=1500&maxPrice=3000');
    await waitFor(() => expect(store.getState().cameras.priceMin).toBe(1500));
    expect(store.getState().cameras.priceMax).toBe(3000);
    expect(screen.queryByText('Photo camera')).not.toBeInTheDocument();
  });
});
