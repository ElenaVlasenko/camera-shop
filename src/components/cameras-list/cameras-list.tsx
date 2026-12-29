import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Camera } from '../../types';
import { MAX_DISPLAYED_CAMERAS_COUNT, PAGINATION_PAGE_NUMBER } from '../../const';
import { useAppSelector } from '../../hooks/hooks';
import {
  selectDisplayedCameras,
  selectIsCamerasLoading
} from '../../store/cameras-slice/cameras-slice';
import Filters from '../filters/filters';
import Sort from '../sort/sort';
import Pagination from '../pagination/pagination';
import CameraListItem from './cameras-list-item';

type Props = { onBuyButtonClick: (id: Camera['id']) => void; cartCameraIds: Camera['id'][] };
function CatalogList({ onBuyButtonClick, cartCameraIds }: Props): JSX.Element {
  const cameras = useAppSelector(selectDisplayedCameras);
  const loading = useAppSelector(selectIsCamerasLoading);
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const totalPages = Math.max(1, Math.ceil(cameras.length / MAX_DISPLAYED_CAMERAS_COUNT));
  const requested = Number(params.get('page') || 1);
  const page =
    Number.isInteger(requested) && requested >= 1 && requested <= totalPages ? requested : 1;
  const first = Math.floor((page - 1) / PAGINATION_PAGE_NUMBER) * PAGINATION_PAGE_NUMBER + 1;
  const displayedPages = Array.from(
    { length: Math.min(PAGINATION_PAGE_NUMBER, totalPages - first + 1) },
    (_, index) => first + index
  );
  const changePage = (next: number) => {
    params.set('page', String(next));
    navigate(`${location.pathname}?${params.toString()}`);
  };
  useEffect(() => {
    if (!loading && page !== requested) {
      const query = new URLSearchParams(location.search);
      query.set('page', '1');
      navigate(`${location.pathname}?${query.toString()}`, { replace: true });
    }
  }, [loading, page, requested, location.search, location.pathname, navigate]);
  return (
    <section className="catalog">
      <div className="container">
        <h1 className="title title--h2">Каталог фото- и видеотехники</h1>
        <div className="page-content__columns">
          <div className="catalog__aside">
            <Filters onFilterChange={() => undefined} />
          </div>
          <div className="catalog__content">
            <Sort />
            <div className="cards catalog__cards">
              {cameras
                .slice((page - 1) * MAX_DISPLAYED_CAMERAS_COUNT, page * MAX_DISPLAYED_CAMERAS_COUNT)
                .map((camera) => (
                  <CameraListItem
                    key={camera.id}
                    camera={camera}
                    onBuyButtonClick={onBuyButtonClick}
                    inCart={cartCameraIds.includes(camera.id)}
                  />
                ))}
            </div>
            {!loading && cameras.length === 0 ? (
              <p role="status">По вашему запросу ничего не найдено</p>
            ) : null}
            {totalPages > 1 ? (
              <Pagination
                currentPage={page}
                displayedPages={displayedPages.join(',')}
                totalPages={totalPages}
                onPageClick={changePage}
                onNextButtonClick={() =>
                  changePage(Math.min(first + PAGINATION_PAGE_NUMBER, totalPages))}
                onPrevButtonClick={() => changePage(Math.max(first - 1, 1))}
              />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
export default CatalogList;
