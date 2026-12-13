# Матрица требований

Источник выбранных требований: final_task.md, prompt.md и фактические функции магазина. Метки id входят в названия тестов. Результаты вычисляет metrics.mjs из предоставленных отчётов. После публикации 13.12.2026 и успешных PUBLISHED-01/PUBLISHED-02 подтверждены **42/42 выбранных требований (100%)** по совокупности датированных прогонов. [Результаты](results.md), [проверяемая сводка](evidence/verification-summary.json). Это не новый полный прогон всех тестов и не покрытие всего возможного объёма магазина.

| ID | Требование | Автоматическая проверка | Уровень/режим |
| --- | --- | --- | --- |
| <a id="cat-01"></a>CAT-01 | Каталог и выбранная камера | [tests/specs/ui/catalog.spec.ts](../../tests/specs/ui/catalog.spec.ts) | browser + mock API |
| <a id="cat-02"></a>CAT-02 | Категории и сброс | [tests/specs/ui/catalog.spec.ts](../../tests/specs/ui/catalog.spec.ts) | browser + mock API |
| <a id="cat-03"></a>CAT-03 | Сортировка и reload | [tests/specs/ui/catalog.spec.ts](../../tests/specs/ui/catalog.spec.ts) | browser + mock API |
| <a id="cat-04"></a>CAT-04 | Пагинация | [tests/specs/ui/catalog.spec.ts](../../tests/specs/ui/catalog.spec.ts) | browser + mock API |
| <a id="cat-05"></a>CAT-05 | Фильтры по URL и история | [tests/specs/ui/catalog.spec.ts](../../tests/specs/ui/catalog.spec.ts) | browser + mock API |
| <a id="cat-06"></a>CAT-06 | Цена и пустая выдача | [tests/specs/ui/catalog.spec.ts](../../tests/specs/ui/catalog.spec.ts) | browser + mock API |
| <a id="cat-07"></a>CAT-07 | Неверный номер страницы | [tests/specs/ui/catalog.spec.ts](../../tests/specs/ui/catalog.spec.ts) | browser + mock API |
| <a id="search-01"></a>SEARCH-01 | Подсказки и сброс | [tests/specs/ui/catalog.spec.ts](../../tests/specs/ui/catalog.spec.ts) | browser + mock API |
| <a id="search-02"></a>SEARCH-02 | Клавиатура поиска | [tests/specs/ui/catalog.spec.ts](../../tests/specs/ui/catalog.spec.ts) | browser + mock API |
| <a id="nav-01"></a>NAV-01 | Неизвестный путь/id | [tests/specs/ui/catalog.spec.ts](../../tests/specs/ui/catalog.spec.ts) | browser + mock API |
| <a id="error-01"></a>ERROR-01 | Ошибка загрузки | [tests/specs/ui/catalog.spec.ts](../../tests/specs/ui/catalog.spec.ts) | browser + mock API |
| <a id="cam-01"></a>CAM-01 | Карточка и вкладки | [tests/specs/ui/camera.spec.ts](../../tests/specs/ui/camera.spec.ts) | browser + mock API |
| <a id="rev-01"></a>REV-01 | Порядок/порции отзывов | [tests/specs/ui/camera.spec.ts](../../tests/specs/ui/camera.spec.ts) | browser + mock API |
| <a id="rev-02"></a>REV-02 | Отправка отзыва | [tests/specs/ui/camera.spec.ts](../../tests/specs/ui/camera.spec.ts) | browser + mock API |
| <a id="rev-03"></a>REV-03 | Границы валидации | [tests/specs/ui/camera.spec.ts](../../tests/specs/ui/camera.spec.ts) | browser + mock API |
| <a id="rev-04"></a>REV-04 | Обязательные поля и рейтинг | [tests/specs/ui/camera.spec.ts](../../tests/specs/ui/camera.spec.ts) | browser + mock API |
| <a id="rev-05"></a>REV-05 | Повтор после ошибки | [tests/specs/ui/camera.spec.ts](../../tests/specs/ui/camera.spec.ts) | browser + mock API |
| <a id="modal-01"></a>MODAL-01 | Escape и прокрутка | [tests/specs/ui/camera.spec.ts](../../tests/specs/ui/camera.spec.ts) | browser + mock API |
| <a id="cart-01"></a>CART-01 | Покупка с купоном | [tests/specs/ui/cart.spec.ts](../../tests/specs/ui/cart.spec.ts) | browser + mock API |
| <a id="cart-02"></a>CART-02 | Количество и сохранение | [tests/specs/ui/cart.spec.ts](../../tests/specs/ui/cart.spec.ts) | browser + mock API |
| <a id="cart-03"></a>CART-03 | Удаление/пустая корзина | [tests/specs/ui/cart.spec.ts](../../tests/specs/ui/cart.spec.ts) | browser + mock API |
| <a id="cart-04"></a>CART-04 | Неверный купон | [tests/specs/ui/cart.spec.ts](../../tests/specs/ui/cart.spec.ts) | browser + mock API |
| <a id="cart-05"></a>CART-05 | Повтор заказа | [tests/specs/ui/cart.spec.ts](../../tests/specs/ui/cart.spec.ts) | browser + mock API |
| <a id="cart-06"></a>CART-06 | Pending заказа | [tests/specs/ui/cart.spec.ts](../../tests/specs/ui/cart.spec.ts) | browser + mock API |
| <a id="cart-07"></a>CART-07 | Скидка без промотоваров | [tests/specs/ui/cart.spec.ts](../../tests/specs/ui/cart.spec.ts) | browser + mock API |
| <a id="cart-08"></a>CART-08 | Снятие старого купона | [tests/specs/ui/cart.spec.ts](../../tests/specs/ui/cart.spec.ts) | browser + mock API |
| <a id="cart-09"></a>CART-09 | Предел повторных добавлений | [src/store/order-slice.ts/order-regressions.test.ts](../../src/store/order-slice.ts/order-regressions.test.ts) | unit |
| <a id="discount-01"></a>DISCOUNT-01 | Границы количества | [src/utils.test.ts](../../src/utils.test.ts) | unit |
| <a id="discount-02"></a>DISCOUNT-02 | Границы цены | [src/utils.test.ts](../../src/utils.test.ts) | unit |
| <a id="api-01"></a>API-01 | Реальный каталог | [tests/specs/api/contracts.spec.ts](../../tests/specs/api/contracts.spec.ts) | real GET |
| <a id="api-02"></a>API-02 | Реальное промо | [tests/specs/api/contracts.spec.ts](../../tests/specs/api/contracts.spec.ts) | real GET |
| <a id="api-03"></a>API-03 | Реальные похожие/отзывы | [tests/specs/api/contracts.spec.ts](../../tests/specs/api/contracts.spec.ts) | real GET |
| <a id="published-01"></a>PUBLISHED-01 | Опубликованный сайт | [tests/specs/smoke/published.spec.ts](../../tests/specs/smoke/published.spec.ts) | published + real GET |
| <a id="published-02"></a>PUBLISHED-02 | Прямые ссылки Pages | [tests/specs/smoke/published.spec.ts](../../tests/specs/smoke/published.spec.ts) | published + real GET |
| <a id="rev-06"></a>REV-06 | Допустимые границы имени | [tests/specs/ui/camera.spec.ts](../../tests/specs/ui/camera.spec.ts) | browser + mock API |
| <a id="rev-07"></a>REV-07 | Допустимые границы текста | [tests/specs/ui/camera.spec.ts](../../tests/specs/ui/camera.spec.ts) | browser + mock API |
| <a id="rev-08"></a>REV-08 | Все значения рейтинга | [tests/specs/ui/camera.spec.ts](../../tests/specs/ui/camera.spec.ts) | browser + mock API |
| <a id="cart-10"></a>CART-10 | Повтор купона после ошибки | [tests/specs/ui/cart.spec.ts](../../tests/specs/ui/cart.spec.ts) | browser + mock API |
| <a id="contract-01"></a>CONTRACT-01 | Отклонение некорректного runtime-ответа | [tests/specs/api/schema-validation.spec.ts](../../tests/specs/api/schema-validation.spec.ts) | schema (offline) |
| <a id="nav-02"></a>NAV-02 | GitHub Pages SPA fallback | [tests/specs/ui/pages-fallback.spec.ts](../../tests/specs/ui/pages-fallback.spec.ts) | browser + mock API |
| <a id="cam-02"></a>CAM-02 | Покупка выбранного похожего товара | [camera.spec.ts](../../tests/specs/ui/camera.spec.ts) | browser + mock API |
| <a id="cam-03"></a>CAM-03 | Переход на похожий товар | [camera.spec.ts](../../tests/specs/ui/camera.spec.ts) | browser + mock API |

Внешние POST/серверная валидация, provider verification и нативное мобильное приложение не считаются покрытыми. Список для расчёта метрик: requirements.json. Отсутствующий отчёт — not-run.
