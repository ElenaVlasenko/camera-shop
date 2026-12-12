import { useEffect } from 'react';
import { SortingKey, SortingOrder } from '../../const';
import { useAppDispatch, useAppSelector } from '../../hooks/hooks';
import { selectSortingKey, selectSortingOrder, setSortingKey, setSortingOrder } from '../../store/cameras-slice/cameras-slice';
import { useLocation, useNavigate } from 'react-router-dom';

const sortingOrders = Object.values(SortingOrder);
const sortingKeys = Object.values(SortingKey);

const isValidSortingKey = (key: string): key is SortingKey => (sortingKeys as string[]).includes(key);
const isValidSortingOrder = (order: string): order is SortingOrder => (sortingOrders as string[]).includes(order);

function Sort(): JSX.Element {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const selectedSortingOrder = useAppSelector(selectSortingOrder);
  const selectedSortingKey = useAppSelector(selectSortingKey);

  const handleSortingKeyButtonClick = (sortingKey: SortingKey) => {
    dispatch(setSortingKey(sortingKey));
  };

  const handleSortingDirectionButtonClick = (sortingOrder: SortingOrder) => {
    dispatch(setSortingOrder(sortingOrder));
  };

  const makeSortingOrderChangeHandler = (sortingOrder: SortingOrder) => () => {
    const urlParams = new URLSearchParams(location.search);
    handleSortingDirectionButtonClick(sortingOrder);
    urlParams.set('sortingOrder', sortingOrder);
    navigate(`${location.pathname}?${urlParams.toString()}`);
  };

  const makeSortingKeyChangeHandler = (sortingKey: SortingKey) => () => {
    const urlParams = new URLSearchParams(location.search);
    handleSortingKeyButtonClick(sortingKey);
    urlParams.set('sortBy', sortingKey);
    navigate(`${location.pathname}?${urlParams.toString()}`);
  };

  const changeSortingToASC = makeSortingOrderChangeHandler(SortingOrder.ASC);
  const changeSortingToDESC = makeSortingOrderChangeHandler(SortingOrder.DESC);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const order = params.get('sortingOrder') || '';
    const key = params.get('sortBy') || '';
    dispatch(setSortingOrder(isValidSortingOrder(order) ? order : SortingOrder.ASC));
    dispatch(setSortingKey(isValidSortingKey(key) ? key : SortingKey.Price));
  }, [dispatch, location.search]);

  return (
    <div className="catalog-sort">
      <form action="#">
        <div className="catalog-sort__inner">
          <p className="title title--h5">Сортировать:</p>
          <div className="catalog-sort__type">
            <div className="catalog-sort__btn-text">
              <input
                type="radio"
                id="sortPrice"
                name="sort"
                checked={selectedSortingKey === SortingKey.Price}
                onChange={makeSortingKeyChangeHandler(SortingKey.Price)}
              />
              <label htmlFor="sortPrice">по цене</label>
            </div>
            <div className="catalog-sort__btn-text">
              <input
                type="radio"
                id="sortPopular"
                name="sort"
                checked={selectedSortingKey === SortingKey.Rating}
                onChange={makeSortingKeyChangeHandler(SortingKey.Rating)}
              />
              <label htmlFor="sortPopular">по популярности</label>
            </div>
          </div>
          <div className="catalog-sort__order">
            <div className="catalog-sort__btn catalog-sort__btn--up">
              <input
                type="radio"
                id="up"
                name="sort-icon"
                aria-label="По возрастанию"
                checked={selectedSortingOrder === SortingOrder.ASC}
                onChange={() => changeSortingToASC()}
              />
              <label htmlFor="up">
                <svg width={16} height={14} aria-hidden="true">
                  <use xlinkHref="#icon-sort" />
                </svg>
              </label>
            </div>
            <div className="catalog-sort__btn catalog-sort__btn--down">
              <input
                type="radio"
                id="down"
                name="sort-icon"
                aria-label="По убыванию"
                checked={selectedSortingOrder === SortingOrder.DESC}
                onChange={() => changeSortingToDESC()}
              />
              <label htmlFor="down">
                <svg width={16} height={14} aria-hidden="true">
                  <use xlinkHref="#icon-sort" />
                </svg>
              </label>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Sort;
