# Демонстрация: 10 минут

Подготовить терминал в корне, Java 21, Node 24, Chromium. Заранее выполнить `npm ci`, `npm run verify`, `npm run test:api`, `npm run test:preview`, `npm run test:ui:published`. Опубликованный сайт обновлён 13.12.2026; прошедшая проверка published — 2/2. Даты исходных доказательств перечислены в results.md. Запустить мониторинг; иметь готовые артефакты CI на случай медленного нового прогона.

| Время | Действие | Что объяснить |
| --- | --- | --- |
| 0:00–1:00 | Открыть успешные Camera Shop quality и Pages build and deployment из results.md | quality проверяет исходный commit; Pages job публикует сборку; локальный published отдельно подтвердил настоящий сайт после deployment |
| 1:00–2:30 | Показать workflow и уже завершённый прогон | static/build/unit/UI, реальный API, always-артефакты, отсутствие retry по умолчанию |
| 2:30–4:00 | Открыть объединённый Allure | требование, шаги CART-01, вложение api-calls и тело купона/заказа |
| 4:00–5:00 | Показать controlled diagnostic report | команда test:diagnostics намеренно не входит в verify; GET 500, screenshot, trace, console/traffic |
| 5:00–6:00 | Открыть coverage/index.html и матрицу | line coverage и покрытие требований — разные величины; важны границы скидки и негативные проверки |
| 6:00–8:00 | Импортировать скачанный metrics.json, открыть Grafana | результаты по suite, первый запуск, длительность, coverage, missing-данные; дождаться scrape до 5 секунд |
| 8:00–9:00 | Показать исходный дефект и регрессию | coupon null → принятый код; URL диапазон после reload; Pages: прежний failure и опубликованное исправление; открыть cart напрямую и перезагрузить |
| 9:00–10:00 | Объяснить ограничения и улучшения | внешний POST/sandbox, неподтверждённая семантика quantities, другие браузеры, CI/deployment статусы |

```bash
npm run report:allure
npx allure open allure-report
# другой терминал
npm run metrics:import -- artifacts/metrics.json
# Grafana: http://127.0.0.1:13000/d/camera-shop
```

Сначала показать сохранённый реальный прогон, затем состояние текущего, если новый ещё выполняется. Для опубликованной версии использовать [Pages deployment 49101931569](https://github.com/ElenaVlasenko/camera-shop/actions/runs/49101931569) и результаты published от 13.12.2026. Re-run jobs повторяет старый commit, а не обновляет сайт. Не объявлять новый прогон успешным до завершения. При отсутствии GitHub-авторизации показать локальные доказательства и честно назвать отсутствие CI-подтверждения; результаты.md содержит актуальный статус.
