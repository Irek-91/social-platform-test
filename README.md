# Social Platform API

Backend сервис для тестового задания на Node.js + Express + TypeScript с архитектурой по слоям domain/application/infrastructure/presentation

## Как запустить

1. Скопировать `.env.example` в `.env`
2. Установить зависимости `npm install`
3. Поднять MariaDB через `docker compose up -d db`
4. Запустить приложение `npm run dev`

Для запуска в Docker целиком использовать `docker compose up --build`

## Как запускать тесты

- Unit тесты: `npm run test:unit`
- Integration тесты: `npm run test:integration`
- Все тесты: `npm run test`

## Миграции и тестовые данные

В проекте есть миграции только для создания схемы БД

Накатить миграции можно командой `npm run migration:run`

Откатить последнюю миграцию можно командой `npm run migration:revert`

Большой сид-датасет запускается отдельной командой `npm run seed:large`

Сиды добавляют более `10 000` пользователей и более `10 000` постов, это позволяет протестировать пагинацию и запросы на объеме из тестового задания

## Как устроены unit и integration тесты

Unit тесты проверяют use-case слой и бизнес-правила изолированно через in-memory репозитории в `tests/unit`

Integration тесты поднимают реальную MariaDB через Testcontainers, и покрывают все API роуты end-to-end в `tests/integration`

## Кратко по логике задания

Реализованы сущности `User` и `Post` с отношением один-ко-многим через TypeORM

Авторизация реализована на JWT, неавторизованные пользователи читают посты, авторизованные создают посты и управляют только своими

Список постов работает на курсорной пагинации и использует индексы по полям `created_at`, `id`, `author_id`

Добавлены Swagger (`/docs`), healthcheck (`/health`), metrics endpoint (`/metrics`), pino логирование и graceful shutdown
