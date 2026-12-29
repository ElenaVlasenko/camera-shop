# Архитектура тестов Camera Shop

## 1. Состав

Основной набор — 20 Playwright-тестов в пяти файлах: каталог (6), карточка/отзывы (4), корзина (7), настоящий API (1), опубликованный сайт (2). Список и приоритеты — в [матрице](requirements-matrix.md). Существующие Vitest unit/component-тесты приложения сохранены отдельно. Три smoke-сценария повторяются трижды отдельно от основного набора.

```mermaid
flowchart TD
  CI[GitHub Actions] --> Unit[Vitest и V8 coverage]
  CI --> UI[17 UI-тестов]
  UI --> Fixtures[fixtures.ts]
  Fixtures --> Pages[createPages и Page Objects]
  Fixtures --> Mock[Изолированный API mock]
  Fixtures --> Allure[Allure]
  CI --> API[GET /cameras и Ajv]
  API --> Real[Настоящие GET]
  CI --> Published[2 published-теста]
  Published --> Allure
  API --> Allure
  Unit --> Metrics[metrics.json]
  UI --> Metrics
  API --> Metrics
  Published --> Metrics
  Metrics --> Push[Pushgateway]
  Push --> Prometheus
  Prometheus --> Grafana
```

## 2. Файлы и ответственность

| Файл / каталог | Ответственность |
| --- | --- |
| `tests/specs/ui/` | Пользовательские сценарии через Page Objects |
| `tests/pages/` | Локаторы, действия и проверки каталога, камеры и корзины |
| `tests/components/base.ts` | LoadableComponent и Modal |
| `tests/pages/page.factory.ts` | `createPages` создаёт объекты страниц для одной вкладки |
| `tests/data/review.ts` | `makeValidReview` создаёт неизменяемые данные отзыва |
| `tests/data/` | Фиксированный каталог и функция `getCameraById` для выбора камеры по ID |
| `tests/mocks/api.ts` | Ответы UI API, управляемые HTTP-ошибки, журнал запросов |
| `tests/api/` | Потребительская схема cameras.json |
| `tests/fixtures.ts` | Метки Allure, установка моков для UI и создание объектов страниц для каждого UI-теста |
| `scripts/` | Запуск режимов, нормализация и импорт метрик |

## 3. Изоляция и паттерны

Каждый Page Object хранит локаторы и действия своей страницы. `LoadableComponent` открывает страницу и ждёт её готовности. `Modal` ограничивает поиск элементов диалогом. Фикстура `pages` вызывает `createPages(page)` один раз на тест. Все три объекта работают с одной вкладкой. Например, после `await pages.catalog.open()` тест вызывает `await pages.catalog.buy(camera)`.

Фикстура api имеет test scope и auto=true: route устанавливается до навигации. После `await use(api)` журнал `api-calls` прикладывается к отчёту, а unexpected проверяется на пустоту. HTTP 500 задаётся тестом через api.errors. Каждый тест получает отдельные mutable state и browser context.

В `fixtures.ts` базовая фикстура `reportTest` задаёт epic, feature, severity, story и ссылку на требование. API и published используют её напрямую. Только локальный UI расширяет её фикстурами api и pages. PUBLISHED-01 блокирует запись заказов и отзывов.

Две таблицы данных выполняют роль Data Provider. Цикл вызывает `test()` для каждой строки до запуска браузера. Категории дают два независимых теста, количество — три. У каждой строки собственный ID, браузерный контекст и результат в Allure. Vitest запускается отдельно в src.

## 4. Отчётность и метрики

Playwright создаёт HTML/JSON/JUnit и Allure. При падении сохраняет screenshot, trace и video. Локальный UI дополнительно прикладывает api-calls, API-тесты — тело и статус реального ответа. Каталоги ui, api, published и repeat разделены.

metrics.mjs сопоставляет ID из requirements.json с результатами соответствующего проекта. Повторы не заменяют основной прогон. Отсутствие отчёта — missing, отсутствие coverage — null. Pass rate = (passed + flaky) / (passed + flaky + failed); skipped показывается отдельно. First-attempt rate учитывает первую попытку. RepeatUnstable показывает тесты с разными исходами при повторах. V8 coverage относится к unit/component, а 20/20 — только к выбранным Playwright-сценариям.

PUT фиксированной группы camera_shop заменяет предыдущие значения Pushgateway. История JSON хранится в artifacts/history, Prometheus — в volume. CI сохраняет скачиваемые артефакты и не отправляет их на localhost пользовательского компьютера. Workflow качества и публикация сайта — отдельные процессы.
