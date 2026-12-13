# Camera Shop: итоговый проект по автоматизированному тестированию

React/TypeScript-магазин фототехники с каталогом, фильтрами, отзывами и корзиной.
Репозиторий: https://github.com/ElenaVlasenko/camera-shop
Опубликованное приложение: https://elenavlasenko.github.io/camera-shop/

## Установка

Node.js 24 LTS (см. `.nvmrc`), npm, Java 21 для Allure 2. Docker Compose нужен только для мониторинга.

```bash
nvm use
npm ci
npx playwright install --with-deps chromium
npm run start
```

Приложение использует base `/camera-shop/`. Адрес Vite по умолчанию: `http://localhost:5173/camera-shop/`.
Playwright сам запускает отдельный сервер на `127.0.0.1:5185`; не занимайте этот порт другим процессом.

## Проверка качества

```bash
npm run verify              # lint, типы, build, tooling, unit + coverage, локальный UI
npm run test:ui:smoke        # критический путь
npm run test:ui:repeat       # весь UI-набор 3 раза, retries=0
npm run test:preview         # smoke production-сборки
npm run test:api             # настоящие GET и JSON Schema; без серверных записей
npm run test:ui:published    # уже опубликованная версия GitHub Pages
```

Локальные UI-тесты перехватывают API до загрузки приложения, изолируют данные и проверяют реальные действия браузера. Ошибки API моделируются явно. Настоящие API-тесты выполняют только чтение; UI smoke опубликованного сайта блокирует записи заказов и отзывов. Тесты опубликованной версии могут выявить дефект, уже исправленный в локальной ветке, до её deployment. Это отображается как падение, без `skip` или скрытия статуса.

```bash
npm run test:coverage
npm run test:unit:shuffle     # независимость от порядка сценариев
npm run typecheck:tests
npm run lint:tests
npx playwright show-report playwright-report/ui
npm run report:allure
npx allure open allure-report
```

Отчёты: `artifacts/{unit,ui,api,published,preview,repeat}/results.json`, JUnit для Playwright, `coverage/index.html`, `allure-report/index.html`. Скриншот, trace, видео при падении: `test-results/<режим>/`; сетевой и консольный журнал вкладывается во все браузерные результаты. Не коммитьте генерируемые отчёты.

Управляемый пример диагностики, намеренно завершающийся кодом 1:

```bash
ALLURE_RESULTS_DIR=artifacts/demo/allure-results npm run test:diagnostics
npx playwright show-report playwright-report/demo
npx allure generate artifacts/demo/allure-results --clean -o artifacts/demo/allure-report
```

Демо использует отдельный порт 5190. Этот проект не входит в `verify` и не подменяет реальные ошибки. После запуска откройте trace из HTML-отчёта; там виден контролируемый GET `/cameras` → 500 и неправильное ожидание заголовка.

## Окружения

| Переменная | Назначение |
| --- | --- |
| `BASE_URL` | UI для текущего Playwright-режима; обязательный завершающий `/`, включая `/camera-shop/` |
| `API_BASE_URL` | Адрес прямых GET API-тестов |
| `VITE_API_BASE_URL` | Адрес API приложения, читается Vite при запуске/сборке; по умолчанию сервер HTML Academy |
| `REPORT_VARIANT` | Отдельный каталог отчёта, чтобы preview/repeat не затирали полный UI |
| `METRIC_SUITES` | Список отчётов для импорта метрик; по умолчанию unit,ui,api,published,preview,repeat |
| `PUSHGATEWAY_URL` | По умолчанию `http://127.0.0.1:19091` |

Команды из `scripts/` запускайте из корня проекта. Не запускайте несколько локальных Playwright-процессов одновременно: они используют один порт. `test` теперь однократно запускает Vitest и падает при отсутствии тестов.

## Метрики и Grafana

```bash
docker compose -f monitoring/compose.yml up -d
METRIC_SUITES=unit,ui,api,published,preview,repeat npm run metrics:collect
npm run metrics:import
```

Откройте http://127.0.0.1:13000/d/camera-shop — dashboard provisioned автоматически, доступен локально без входа. Prometheus: http://127.0.0.1:19090, Pushgateway: http://127.0.0.1:19091. Сервисы слушают только loopback.

Для результатов CI скачайте `combined-metrics`, затем `npm run metrics:import -- /путь/к/metrics.json`. Импорт использует PUT фиксированной группы: повторный импорт не дублирует данные. Prometheus сохраняет историю scrape в volume; Pushgateway хранит последнее состояние. История JSON сохраняется в `artifacts/history/`. Актуальный snapshot после публикации содержит published passed=2/failed=0 и 42/42 подтверждённых требований; предыдущие snapshots сохраняют результаты до deployment. Отчёт без выполненного набора помечается `missing`, а не «0 ошибок».

```bash
docker compose -f monitoring/compose.yml down
```

`down` сохраняет volume Prometheus. В CI не выполняется отправка на localhost вашего компьютера: используются скачиваемые артефакты.

## CI и публикация

Исправленная версия из `feat/final-testing@ad200db` опубликована **13.12.2026** в `gh-pages@3ff73026`: [успешный deployment](https://github.com/ElenaVlasenko/camera-shop/actions/runs/49101931569). После публикации `npm run test:ui:published` завершился **2 passed, 0 failed, 0 skipped**; прямые ссылки и перезагрузка корзины работают. По совокупности контрольной серии и этой проверки подтверждены **42/42 выбранных требований**. Даты каждого набора и ограничения — в [результатах](docs/testing/results.md).

`.github/workflows/quality.yml`: локальные обязательные проверки, отдельная job чтения настоящего API, опциональный published smoke при ручном запуске, итоговые метрики и объединённый Allure. Артефакты выгружаются также при падениях. Обязательной проверкой PR рекомендуется назначить `quality`; внешнюю доступность API видно в отдельной job `api`.

Основная ветка репозитория — `master`, опубликованная сборка находится в `gh-pages`; существующий `npm run deploy` использует `gh-pages`. Workflow проверки качества сам не меняет опубликованный сайт. Для публикации проверенной версии используйте существующую команду `npm run deploy` из нужного checkout. После публикации выполните `npm run test:ui:published` и свяжите deployment с проверенным исходным commit. Условный CI-job published запускается отдельно через workflow_dispatch с `published=true`; локальную проверку не следует приписывать CI, в котором этот job был skipped.

Re-run jobs повторяет commit исходного CI-прогона: он не подхватывает новые исправления и не обновляет сайт.

Для вложенных ссылок GitHub Pages опубликован `public/404.html`, возвращающий браузер на корень и восстанавливающий путь через History API до загрузки React. Первый ответ статического хоста всё ещё 404; итоговый UI работает после перенаправления. Без JavaScript fallback не выполняется.

## Материалы защиты

- [Фактические результаты](docs/testing/results.md)
- [Тест-план и ограничения](docs/testing/test-plan.md)
- [Тест-кейсы](docs/testing/test-cases.md)
- [Матрица требований](docs/testing/requirements-matrix.md)
- [Архитектура и паттерны](docs/testing/architecture.md)
- [Баг-репорты](docs/testing/bugs.md)
- [Текст слайдов и заметки на 10 минут](docs/testing/presentation.md)
- [Сценарий демонстрации на 10 минут](docs/testing/defense.md)

Источники по инструментам: [Playwright](https://playwright.dev/docs/test-configuration), [Vitest 2 coverage](https://v2.vitest.dev/guide/coverage), [Allure Playwright](https://allurereport.org/docs/playwright/).
