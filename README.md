<p align="center">
  <img src="docs/assets/banner.svg" alt="UnitVault" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Rust-0a0a0a?style=flat-square&logo=rust&logoColor=white" alt="Rust">
  <img src="https://img.shields.io/badge/Tauri_2-0a0a0a?style=flat-square&logo=tauri&logoColor=3b82f6" alt="Tauri 2">
  <img src="https://img.shields.io/badge/SolidJS-0a0a0a?style=flat-square&logo=solid&logoColor=3b82f6" alt="SolidJS">
  <img src="https://img.shields.io/badge/Local--first-10b981?style=flat-square" alt="Local-first">
  <img src="https://img.shields.io/badge/Status-In_Development-f59e0b?style=flat-square" alt="Status">
</p>

**[Спецификация](/docs/SPEC.md) • [Быстрый старт](#быстрый-старт) • [Безопасность](#объясни) • [Репозиторий](#репозиторий) • [Roadmap](#ещё)**

UnitVault — локальное desktop-приложение для моделирования юнит-экономики. Вместо облачных таблиц — Rust-ядро с точной десятичной арифметикой и зашифрованный файл на вашем диске. Меняете параметр — пересчитывается только то, что от него зависит: метрики и графики обновляются через fine-grained сигналы SolidJS, без перерисовки всего экрана.

## Ключевые возможности

- Точная десятичная арифметика — `rust_decimal` вместо `float`, никаких `0.30000000000000004`.
- Local-first: один файл `.uvault`, AES-256-GCM + Argon2id + HMAC-SHA256.
- Мгновенный пересчёт — сигналы `SolidJS` обновляют только зависимые метрики и точки графиков.
- Три типа бизнеса: `SaaS`, `E-commerce`, `Marketplace` — единый конвейер через нормализацию.
- Метрики: `LTV`, `LTV/CAC`, `Payback Period`, `Break-even Point` — с честными цветовыми статусами.
- Графики: `Retention Curve`, `LTV Accumulation`, `Sensitivity Analysis` (solid-charts).
- Edge-cases обработаны явно: нулевой churn, деление на ноль, отрицательная маржа, короткий горизонт.
- Полный офлайн: ни аккаунтов, ни телеметрии, ни сетевых запросов.
- Тёмная тема, Inter + JetBrains Mono, минималистичный интерфейс.

## Быстрый старт
Нужны: `Node 18+` + [`Bun`](https://bun.sh/docs/installation), `Rust (stable)` и [`зависимости Tauri` для вашей ОС](https://v2.tauri.app/start/prerequisites/)

``` sh
git clone https://github.com/Anavoviy/unitvault.git
cd unitvault/src/unitvault
bun install
bun run tauri dev
```

#### Сборка релиза и тесты ядра:
``` sh
bun run tauri build
cd src-tauri && cargo test
```

#### Своя иконка приложения
Исходник должен находиться по пути `unitvault/public/app-icon.png` и быть квадратным PNG с альфа-каналом, лучше 1024×1024:
``` sh
bun run tauri icon public/app-icon.png
```
Tauri сгенерирует весь набор (.ico, .icns, PNG 32–512) в src-tauri/icons/.

#### Для контрибьюторов и AI-ассистентов
Формулы в этом README — краткая выжимка. Before generating code, read:

- [SPEC.md](/docs/SPEC.md) — источник истины: формулы, формат .uvault, edge-cases, требования.
- `src-tauri/src/tests/` — исполняемая спецификация: roundtrip шифрования, инварианты метрик.
- `docs/` — дизайн-система, баннер, ассеты.

Ветки: `main` — только релизы с тегами, `dev` — интеграция, задачи — `feat/*` и `fix/*` от `dev`. Коммиты в стиле `feat(calculations)`: ..., `fix(crypto)`: ....

## Репозиторий
Tauri-приложение: фронтенд на SolidJS + Tailwind 4, всё чувствительное — в Rust-ядре. Фронтенд не считает деньги и не трогает криптографию — только вызывает команды.

|Модуль|Путь|Назначение|
|---|---|---|
|Frontend|`/src`|Экраны, сигналы, слайдеры, графики|
|Crypto|`src-tauri/src/crypto/`|.uvault: AES-256-GCM, Argon2id, HMAC, сериализация|
|Calculations|`src-tauri/src/algo/`|Нормализация типов бизнеса, метрики, кривые, sensitivity|
|Spec|`docs/SPEC.md`|Формулы, формат файла, требования к MVP.|

## Почему UnitVault?
#### Быстро
Rust-ядро считает метрики и кривые за доли секунды, SolidJS обновляет только изменившиеся узлы DOM. Пересчёт при завершении движения слайдера ощущается мгновенным — без спиннеров и debounce-костылей.

#### Точно
rust_decimal хранит число до последнего знака, метрики не могут противоречить друг другу: break-even достижим ⟺ LTV/CAC > 1, payback существует ⟺ CAC < LTV. Плато графика LTV Accumulation сходится к метрике LTV.

#### Прагматично
Один файл — одна модель. Никаких аккаунтов, подписок и облака. Открыл, посчитал, сохранил, отправил коллеге — он откроет тем же паролем. Импорт из таблиц — в планах, пока параметры вводятся вручную.

#### Приватно
Данные не покидают устройство: шифрование на диске, случайные `salt` и `IV`, проверка целостности до дешифрования. Телеметрии нет и не будет.

## Ещё
- [Спецификация](/docs/SPEC.md) — формулы и формат файла
- [Дизайн-система](/docs/DESIGN.md) — палитра, типографика, компоненты
- Тесты: ```cd src-tauri && cargo test```
- [Issues](https://github.com/Anavoviy/unitvault/issues) — баги и идеи

## Поддержка платформ
Windows, macOS и Linux через системный WebView (WebView2, WKWebView, WebKitGTK). 
Для сборки из исходников: `Node 18+` + `Bun` и `Rust stable`. Мобильные платформы не планируются — это инструмент для компьютеров.

## Сообщество
Баги и предложения — в [Issues](https://github.com/Anavoviy/unitvault/issues)

## Поддержать
Лучшая поддержка на этом этапе — звезда на GitHub и честный фидбек по расчётам.
<p align="center"><sub><a href="LICENSE">Лицензия MIT</a> · Разработка — <a href="https://github.com/Anavoviy">Anavoviy</a></sub></p>
