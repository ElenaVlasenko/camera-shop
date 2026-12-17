# Camera Shop: автоматизированное тестирование

React/TypeScript-магазин фототехники. Основной набор итогового проекта содержит **20 Playwright-тестов**: 17 UI, 1 API и 2 published. Две таблицы параметров дают 5 из этих 20 результатов. Существующий Vitest unit/component-слой приложения сохранён отдельно.

## Установка

Node 24 по `.nvmrc`, npm, Chromium. Для Allure CLI нужна Java 21; Docker Compose требуется только для мониторинга.

```bash
nvm use
npm ci
npx playwright install --with-deps chromium
```

Для ручного открытия приложения: `npm run start`, адрес `http://localhost:5173/camera-shop/`. Playwright сам запускает отдельный сервер на порту 5185. Не запускайте несколько локальных UI-процессов одновременно.

## Проверки

| Команда | Назначение |
| --- | --- |
| `npm run verify` | Lint, типы, build, unit/coverage и 17 UI-тестов |
| `npm run test:api` | Контракт GET /cameras через Ajv |
| `npm run test:ui:published` | 2 проверки опубликованного сайта |
| `npm run test:ui:smoke` | 3 критических локальных UI-сценария |
| `npm run test:ui:repeat` | Три локальных smoke-сценария три раза, retries=0 |
| `npm run test:coverage` | Сохранённые unit/component-тесты и V8 coverage |

```bash
node node_modules/@playwright/test/cli.js test -c tests/playwright.config.ts --list --reporter=list
npm run typecheck:tests
npm run lint:tests
npx playwright show-report playwright-report/ui
npm run report:allure
npx allure open allure-report
```

Для полного прогона последовательно выполните `npm run verify`, `npm run test:integration` и `npm run test:ui:repeat`. Перед новым полным прогоном перенесите предыдущий `allure-results` в отдельную папку, чтобы не смешать результаты. Затем выполните `npm run report:allure`. Повторы сохраняются отдельно в `artifacts/repeat/`.

UI работает с фиксированными данными и отдельным mock API для каждого теста. Проверяется интерфейс и тело исходящих запросов. API выполняет настоящие GET; опубликованный сайт проверяется без локальных моков. Записи заказов и отзывов на внешнем сервере не выполняются.

## Отчёты и окружения

Результаты: `artifacts/{unit,ui,api,published,repeat}/results.json`; Playwright HTML и JUnit; `coverage/index.html`; `allure-report/index.html`. При падении — screenshot, trace, video в test-results. UI прикладывает api-calls, API — реальные ответы. Метаданные Allure задаёт tests/fixtures.ts. Генерируемые отчёты исключены из Git.

| Переменная | Назначение |
| --- | --- |
| BASE_URL | Адрес UI с завершающим `/`, включая `/camera-shop/` |
| API_BASE_URL | Настоящий API для прямых GET |
| VITE_API_BASE_URL | API приложения и адрес перехвата моков |
| REPORT_VARIANT | Отдельный каталог отчёта для отдельного запуска |
| METRIC_SUITES | Источники метрик, по умолчанию unit,ui,api,published,repeat |
| ALLURE_RESULTS_DIR | Каталог сырых результатов Allure |
| PUSHGATEWAY_URL | По умолчанию http://127.0.0.1:19091 |

## CI и публикация

`.github/workflows/quality.yml` запускает локальные проверки, отдельную job настоящего API и опциональный published при workflow_dispatch с published=true. Отчёты сохраняются при падениях; итоговая job объединяет Allure и метрики. Обязательной проверкой PR рекомендуется назначить quality.

Workflow качества сам не публикует приложение. `npm run deploy` собирает и отправляет сайт в gh-pages; после публикации отдельно выполняется published smoke. Re-run jobs повторяет исходный commit выбранного запуска. Прямые ссылки GitHub Pages восстанавливаются через public/404.html и History API; первый HTTP-ответ может иметь статус 404.

## Grafana и метрики

```bash
docker compose -f monitoring/compose.yml up -d
npm run metrics:collect
npm run metrics:import
```

Grafana: http://127.0.0.1:13000/d/camera-shop. Prometheus: http://127.0.0.1:19090. Pushgateway: http://127.0.0.1:19091. Dashboard и datasource создаются автоматически. Для результатов CI скачайте combined-metrics и выполните `npm run metrics:import -- /путь/к/metrics.json`.

Missing-отчёт не считается успешным. 20/20 относится к выбранному Playwright-набору, coverage — к unit/component. История JSON находится в artifacts/history; PUT заменяет фиксированную группу Pushgateway. Prometheus сохраняет историю в volume; `docker compose -f monitoring/compose.yml down` volume не удаляет.

## Документация

Структура адаптирована по курсовой работе «Тестовая документация Restful Booker»; содержание относится только к Camera Shop.

- [Тест-план](docs/testing/test-plan.md)
- [Чек-лист и матрица](docs/testing/requirements-matrix.md)
- [20 подробных тест-кейсов](docs/testing/test-cases.md)
- [Баг-репорты](docs/testing/bugs.md)
- [Архитектура](docs/testing/architecture.md)
- [Фактические результаты](docs/testing/results.md)
- [Презентация](docs/testing/presentation.md)
- [Сценарий демонстрации](docs/testing/defense.md)
- [Защита на 20 минут — текст выступления, демонстрация и ответы на вопросы](docs/testing/defense-20-min.md)

Локальный прогон 16.12.2026 — 20/20 Playwright, 78/78 Vitest и 9/9 повторных выполнений smoke. [Подробности и ограничения](docs/testing/results.md).
