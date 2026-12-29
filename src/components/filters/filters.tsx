import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CATEGORY, Category, LEVEL, Level, TYPE, Type } from '../../const';
import { useAppDispatch, useAppSelector } from '../../hooks/hooks';
import {
  resetCategory,
  setCategory,
  setTypes,
  setLevels,
  setPriceMin,
  setPriceMax,
  selectDisplayedCamerasWithoutPriceFilter
} from '../../store/cameras-slice/cameras-slice';

type Props = { onFilterChange: (params: URLSearchParams) => void };
const filterKeys = ['category', 'type', 'level', 'minPrice', 'maxPrice'];
const numberFrom = (value: string | null, fallback: number) =>
  value !== null && value !== '' && Number.isFinite(+value) ? Math.max(0, +value) : fallback;

function Filters({ onFilterChange }: Props): JSX.Element {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const params = new URLSearchParams(search);
  const category = params.get('category');
  const selectedTypes = params.getAll('type');
  const levels = params.getAll('level');
  const min = params.get('minPrice') || '';
  const max = params.get('maxPrice') || '';
  const [minInput, setMinInput] = useState(min);
  const [maxInput, setMaxInput] = useState(max);
  const cameras = useAppSelector(selectDisplayedCamerasWithoutPriceFilter);
  const prices = cameras.map((camera) => camera.price);
  const minAvailable = prices.length ? Math.min(...prices) : 0;
  const maxAvailable = prices.length ? Math.max(...prices) : Infinity;

  useEffect(() => {
    const query = new URLSearchParams(search);
    const nextCategory = query.get('category');
    if (Object.values(CATEGORY).includes(nextCategory as Category)) {
      dispatch(setCategory(nextCategory as Category));
    } else {
      dispatch(resetCategory());
    }
    const validTypes = query
      .getAll('type')
      .filter((value) => Object.values(TYPE).includes(value as Type)) as Type[];
    dispatch(
      setTypes(
        nextCategory === CATEGORY.VIDEO
          ? validTypes.filter((value) => value !== TYPE.FILM && value !== TYPE.SNAPSHOT)
          : validTypes
      )
    );
    dispatch(
      setLevels(
        query
          .getAll('level')
          .filter((value) => Object.values(LEVEL).includes(value as Level)) as Level[]
      )
    );
    dispatch(setPriceMin(numberFrom(query.get('minPrice'), 0)));
    dispatch(setPriceMax(numberFrom(query.get('maxPrice'), Infinity)));
    setMinInput(query.get('minPrice') || '');
    setMaxInput(query.get('maxPrice') || '');
  }, [search, dispatch]);

  const commit = (query: URLSearchParams) => {
    query.set('page', '1');
    navigate(`${pathname}?${query.toString()}`);
    onFilterChange(query);
  };
  const toggle = (key: string, value: string) => {
    const values = params.getAll(key);
    params.delete(key);
    (values.includes(value) ? values.filter((item) => item !== value) : [...values, value]).forEach(
      (item) => params.append(key, item)
    );
    commit(params);
  };
  const selectCategory = (value: Category) => {
    params.set('category', value);
    if (value === CATEGORY.VIDEO) {
      params.delete('type');
      selectedTypes
        .filter((item) => item !== TYPE.FILM && item !== TYPE.SNAPSHOT)
        .forEach((item) => params.append('type', item));
    }
    commit(params);
  };
  const commitPrice = (key: string, value: string) => {
    if (value === '') {
      params.delete(key);
    } else {
      let price = numberFrom(value, 0);
      if (key === 'minPrice') {
        price = Math.min(
          Math.max(price, minAvailable),
          numberFrom(params.get('maxPrice'), maxAvailable)
        );
      } else {
        price = Math.max(
          Math.min(price, maxAvailable),
          numberFrom(params.get('minPrice'), minAvailable)
        );
      }
      params.set(key, String(price));
    }
    commit(params);
  };

  return (
    <div className="catalog-filter">
      <form onSubmit={(event) => event.preventDefault()}>
        <h2 className="visually-hidden">Фильтр</h2>
        <fieldset className="catalog-filter__block">
          <legend className="title title--h5">Цена, ₽</legend>
          <div className="catalog-filter__price-range">
            <div className="custom-input">
              <label>
                <input
                  aria-label="Минимальная цена"
                  type="number"
                  value={minInput}
                  placeholder={String(minAvailable)}
                  onChange={(event) => setMinInput(event.target.value)}
                  onBlur={() => commitPrice('minPrice', minInput)}
                />
              </label>
            </div>
            <div className="custom-input">
              <label>
                <input
                  aria-label="Максимальная цена"
                  type="number"
                  value={maxInput}
                  placeholder={Number.isFinite(maxAvailable) ? String(maxAvailable) : ''}
                  onChange={(event) => setMaxInput(event.target.value)}
                  onBlur={() => commitPrice('maxPrice', maxInput)}
                />
              </label>
            </div>
          </div>
        </fieldset>
        <fieldset className="catalog-filter__block">
          <legend className="title title--h5">Категория</legend>
          {Object.values(CATEGORY).map((value) => (
            <div key={value} className="custom-radio catalog-filter__item">
              <label>
                <input
                  type="radio"
                  name="category"
                  checked={category === value}
                  onChange={() => selectCategory(value)}
                />
                <span className="custom-radio__icon" />
                <span className="custom-radio__label">{value}</span>
              </label>
            </div>
          ))}
        </fieldset>
        <fieldset className="catalog-filter__block">
          <legend className="title title--h5">Тип камеры</legend>
          {Object.values(TYPE).map((value) => (
            <div key={value} className="custom-checkbox catalog-filter__item">
              <label>
                <input
                  type="checkbox"
                  checked={selectedTypes.includes(value)}
                  disabled={
                    category === CATEGORY.VIDEO && (value === TYPE.FILM || value === TYPE.SNAPSHOT)
                  }
                  onChange={() => toggle('type', value)}
                />
                <span className="custom-checkbox__icon" />
                <span className="custom-checkbox__label">{value}</span>
              </label>
            </div>
          ))}
        </fieldset>
        <fieldset className="catalog-filter__block">
          <legend className="title title--h5">Уровень</legend>
          {Object.values(LEVEL).map((value) => (
            <div key={value} className="custom-checkbox catalog-filter__item">
              <label>
                <input
                  type="checkbox"
                  checked={levels.includes(value)}
                  onChange={() => toggle('level', value)}
                />
                <span className="custom-checkbox__icon" />
                <span className="custom-checkbox__label">{value}</span>
              </label>
            </div>
          ))}
        </fieldset>
        <button
          className="btn catalog-filter__reset-btn"
          type="button"
          onClick={() => {
            filterKeys.forEach((key) => params.delete(key));
            commit(params);
          }}
        >
          Сбросить фильтры
        </button>
      </form>
    </div>
  );
}
export default Filters;
