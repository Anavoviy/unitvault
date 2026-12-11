Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- CI-сборка релизов на windows-latest (нативный NSIS + подпись)

## [0.1.0] - 2026-12-12

Первый публичный релиз.

### Added
- Ядро расчётов на `rust_decimal`: LTV, LTV/CAC, Payback Period, Break-even Point
- Типы бизнеса: SaaS, E-commerce, Marketplace — единая нормализация выручки
- Зашифрованный формат `.uvault`: AES-256-GCM + Argon2id + HMAC-SHA256,
  случайные salt и IV при каждом сохранении
- Графики: Retention Curve, LTV Accumulation, Sensitivity Analysis
- Экраны: Welcome, создание модели, Dashboard с реактивными слайдерами
- Цветовые статусы метрик: Критично / Внимание / Норма / Отлично / Справка
- Тёмная тема и дизайн-система (`DESIGN.md`)
- Логотип Shield Candles, баннер, README
- Кросс-сборка Linux → Windows (cargo-xwin) + NSIS-установщик

### Security
- Пароль не хранится нигде; HMAC проверяется до дешифрования
- Восстановление данных без пароля невозможно by design

[Unreleased]: https://github.com/Anavoviy/unitvault/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Anavoviy/unitvault/releases/tag/v0.1.0

[SemVer]: https://semver.org
[@Anavoviy]: https://github.com/Anavoviy
