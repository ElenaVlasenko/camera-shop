# Архитектура тестов

```mermaid
flowchart TD
  CI[GitHub Actions quality] --> Unit[Vitest и V8 coverage]
  CI --> UI[Playwright UI и preview]
  UI --> Pages[Page Objects и компоненты]
  Pages --> Browser[Chromium и React UI]
  Browser --> Mock[Изолированный API mock]
  CI --> API[APIRequestContext и Ajv]
  API --> Real[Внешний API: GET]
  CI --> Published[Опубликованный GitHub Pages]
  Unit --> Metrics[Нормализованный metrics.json]
  UI --> Metrics
  API --> Metrics
  Published --> Metrics
  Metrics --> Push[Pushgateway]
  Push --> Prometheus
  Prometheus --> Grafana
```

| Паттерн | Реализация и реальное применение |
| --- | --- |
| Page Object | `tests/pages/catalog-page.ts`, `camera-page.ts`, `cart-page.ts`; CAT-01, CART-01, REV-02 |
| Page Element/Wrapper | `PageElement` в `tests/components/base.ts`; поиск и сброс фильтров каталога |
| Loadable Component | Базовый класс там же; страницы открывают относительные пути и ожидают готовность |
| Chain of Invocations | `await (await pages.catalog().open()).buy(camera)`, CAT-02 reset → expectCards |
| Value Object | `CameraRef`, `Coupon`, `ReviewData` в `tests/value-objects/entities.ts`; объекты заморожены и передаются в страницы |
| Factory | `PageFactory`, создаваемая test-scoped fixture `pages` |
| Data Registry | `registry.camera(2)` возвращает проверенную сущность, ошибка для неизвестного id |
| Data Provider | Категории, сортировка, невалидные отзывы из `tests/data/registry.ts`; отдельные параметризованные тесты |
| Promise | Все действия/ожидания Playwright асинхронны; цепочка явно ожидается на каждом шаге |

`fixtures.ts` расширяет `diagnostics.ts`: auto-fixture устанавливает API route до открытия страницы и проверяет неизвестные запросы после теста. `diagnostics.ts` собирает необработанные исключения, console errors, сетевые события, статусы и ограниченные тела. Ожидаемые 400/500 в негативных сценариях не приводят к ложной ошибке; необработанный pageerror приводит.

Состояние моков, Page Objects и storage изолированы на тест. Тестовые камеры удовлетворяют тем же независимым JSON Schema, что и настоящие GET. Настоящий API используется отдельным проектом, без `page.route` и browser fixtures. Vitest ограничен `src/`, у Playwright отдельная TS-конфигурация.

Проекты: ui (локальный), api (настоящие GET), published (развёрнутый сайт), demo (только явный запуск). Published smoke использует старые DOM-селекторы, поскольку развёрнутый код может ещё не содержать новые test id/aria. Он блокирует серверные записи. Preview и repeat используют отдельные каталоги отчётов.

Диагностика: trace и видео на failure, screenshot, api-calls и browser-and-network-log в отчёте. Allure объединяется в финальной CI-job; history сохраняется для master. Локально Allure аккумулирует результаты. При обновлении от 13.12.2026 прежние published-записи с вложениями сохранены в `artifacts/history/allure-before-pages-3ff73026/`, а текущая сводка использует проверку после deployment (2 passed). Исторические snapshots и текущий отчёт имеют разные назначения; перед чистой контрольной серией удалите `allure-results`, предварительно сохранив нужную историю.

## Метрики

`metrics-lib.mjs` нормализует исходы; `metrics.mjs` читает последние предоставленные отчёты. Источники и идентификатор snapshot сохранены внутри JSON. При разных локальных запусках revision snapshot — текущий checkout, а не гарантия совпадения всех старых отчётов; очищайте старые отчёты перед контрольной серией.

Pass rate = (passed + flaky) / (passed + flaky + failed); skipped выводятся отдельно. First-attempt rate считает только первые попытки. `repeatUnstable` — число test id с успехами и падениями между повторениями. Отсутствие результата обозначено missing; отсутствие coverage — null. Реализованное покрытие требований ищет id в исходниках тестов, подтверждённое — только в успешных исходах всех соответствующих параметров. Это не метрика полноты требований бизнеса.

PUT фиксированной группы `camera_shop` в Pushgateway заменяет предыдущие значения и убирает устаревшие series. Run id/commit не попадают в Prometheus labels: нет неограниченного роста кардинальности. История — JSON плюс scrape Prometheus с volume. Повторный импорт одного snapshot идемпотентен.
