# Чек-лист и матрица автотестов

[Тест-кейсы](test-cases.md) · [Результаты за 16.12.2026](results.md)

| Кейс | Проверка | Ожидаемый результат | Приоритет | Статус | Автотест |
|---|---|---|---|---|---|
| TC-01 | <a id="cat-01"></a>Каталог и карточка камеры | В каталоге шесть камер в заданном порядке. Заголовок карточки — Camera 02. | High | Pass | [CAT-01](../../tests/specs/ui/catalog.spec.ts) |
| TC-02 | <a id="cat-02"></a>Категория «Видеокамера» | В списке только камеры 01, 02, 05, 06. | Medium | Pass | [CAT-02](../../tests/specs/ui/catalog.spec.ts) |
| TC-03 | <a id="cat-06"></a>Категория «Фотоаппарат» | В списке только камеры 03, 04. | Medium | Pass | [CAT-06](../../tests/specs/ui/catalog.spec.ts) |
| TC-04 | <a id="cat-03"></a>Сортировка по убыванию цены | Карточки идут от Camera 06 до Camera 01 в порядке снижения цены. | Medium | Pass | [CAT-03](../../tests/specs/ui/catalog.spec.ts) |
| TC-05 | <a id="cat-05"></a>Диапазон цен из URL | До и после обновления видны только Camera 02, 03 и 04. | High | Pass | [CAT-05](../../tests/specs/ui/catalog.spec.ts) |
| TC-06 | <a id="search-01"></a>Поисковая подсказка | Появляется единственная подсказка Camera 02. | High | Pass | [SEARCH-01](../../tests/specs/ui/catalog.spec.ts) |
| TC-07 | <a id="cam-01"></a>Вкладки камеры | В заголовке Camera 02, в описании «Описание камеры 2», в характеристиках артикул TEST-2. | Medium | Pass | [CAM-01](../../tests/specs/ui/camera.spec.ts) |
| TC-08 | <a id="cam-02"></a>Выбор похожей камеры | В диалоге и корзине выбрана Camera 01, количество 1. | High | Pass | [CAM-02](../../tests/specs/ui/camera.spec.ts) |
| TC-09 | <a id="rev-02"></a>Отправка отзыва | Виден текст «Спасибо за отзыв». Тело POST /reviews совпадает с введёнными данными и cameraId=2. | High | Pass | [REV-02](../../tests/specs/ui/camera.spec.ts) |
| TC-10 | <a id="rev-04"></a>Пустой отзыв | Видна ошибка валидации. Запрос /reviews не отправлен. | High | Pass | [REV-04](../../tests/specs/ui/camera.spec.ts) |
| TC-11 | <a id="cart-01"></a>Заказ с купоном | Цена 2 000 ₽, скидка 300 ₽, итог 1 700 ₽. Единственный POST /orders содержит camerasIds=[2] и coupon=camera-333. После успеха ключ cart удалён, открыт каталог. | High | Pass | [CART-01](../../tests/specs/ui/cart.spec.ts) |
| TC-12 | <a id="cart-02"></a>Количество товара 0 → 1 | В поле и localStorage количество равно 1. | High | Pass | [CART-02](../../tests/specs/ui/cart.spec.ts) |
| TC-13 | <a id="cart-06"></a>Количество товара 3 → 3 | В поле и localStorage количество равно 3. | High | Pass | [CART-06](../../tests/specs/ui/cart.spec.ts) |
| TC-14 | <a id="cart-07"></a>Количество товара 10 → 9 | В поле и localStorage количество равно 9. | High | Pass | [CART-07](../../tests/specs/ui/cart.spec.ts) |
| TC-15 | <a id="cart-03"></a>Удаление товара | Корзина пуста. | High | Pass | [CART-03](../../tests/specs/ui/cart.spec.ts) |
| TC-16 | <a id="cart-05"></a>Ошибка оформления заказа | Диалог сообщает об ошибке, в корзине осталась одна позиция. | High | Pass | [CART-05](../../tests/specs/ui/cart.spec.ts) |
| TC-17 | <a id="cart-08"></a>Отмена скидки | Первый купон принят, второй отклонён. Скидка 0 ₽, к оплате 2 000 ₽. | High | Pass | [CART-08](../../tests/specs/ui/cart.spec.ts) |
| TC-18 | <a id="api-01"></a>Контракт каталога | HTTP 200, Content-Type содержит application/json. Непустой массив соответствует cameras.json. | High | Pass | [API-01](../../tests/specs/api/contracts.spec.ts) |
| TC-19 | <a id="published-01"></a>Добавление товара на GitHub Pages | Название совпадает в каталоге, карточке и корзине. Нет записи заказов и отзывов. | High | Pass | [PUBLISHED-01](../../tests/specs/smoke/published.spec.ts) |
| TC-20 | <a id="published-02"></a>Прямой вход в корзину | Заголовок «Корзина» виден при обоих входах после выполнения JavaScript. | High | Pass | [PUBLISHED-02](../../tests/specs/smoke/published.spec.ts) |
