# DESIGN.md — дизайн-система UnitVault

Версия 1.0 · Тёмная тема · Tailwind CSS 4 · SolidJS

Единый источник истины по визуалу. Меняешь токен здесь — меняешь в `@theme`,
и наоборот. Расхождения между этим файлом и кодом считаются багом.

## Содержание

1. [Принципы](#принципы)
2. [Логотип](#логотип)
3. [Палитра](#палитра)
4. [Типографика](#типографика)
5. [Токены Tailwind](#токены-tailwind)
6. [Компоненты](#компоненты)
7. [Статусы метрик](#статусы-метрик)
8. [Графики](#графики)
9. [Сетка и радиусы](#сетка-и-радиусы)
10. [Motion](#motion)
11. [Иконки](#иконки)
12. [Доступность](#доступность)
13. [Do / Don't](#do--dont)

---

## Принципы

| Принцип | Следствие для UI |
|---|---|
| Точность | Цифры — моноширинные, tabular-nums. Статусы — только у относительных метрик |
| Приватность | Никаких внешних шрифтов/CDN в рантайме релиза, всё локально |
| Минимализм | Один акцентный цвет, семантика только по делу, без декора |
| Скорость | Переходы ≤ 250ms, пересчёт без спиннеров |
| Инженерность | Каждый цвет/размер — токен, никаких магических значений в JSX |

---

## Логотип

**Знак: Shield Candles** 
Щит = security-first, восходящие свечи = метрики.
Каноническая версия — на сетке 100×100, толщина контура 3, фитилей 1.8.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <path d="M50 14 L82 26 V52 C82 72 66 82 50 88 C34 82 18 72 18 52 V26 Z"
        fill="#3b82f6" fill-opacity="0.07"
        stroke="#3b82f6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="35" y1="53" x2="35" y2="71" stroke="#ffffff" stroke-opacity="0.5" stroke-width="1.8" stroke-linecap="round"/>
  <rect x="31" y="56" width="8" height="12" rx="1.5" fill="#ffffff" fill-opacity="0.35"/>
  <line x1="48" y1="45" x2="48" y2="71" stroke="#10b981" stroke-opacity="0.7" stroke-width="1.8" stroke-linecap="round"/>
  <rect x="44" y="49" width="8" height="18" rx="1.5" fill="#10b981" fill-opacity="0.7"/>
  <line x1="61" y1="37" x2="61" y2="71" stroke="#10b981" stroke-width="1.8" stroke-linecap="round"/>
  <rect x="57" y="41" width="8" height="26" rx="1.5" fill="#10b981"/>
</svg>
```

### Варианты и применение

| Контекст | Версия |
|---|---|
| Favicon 16–32px | Монохром (всё в ink) + app-плитка |
| Иконка приложения | Плитка `#161616`, rx 22, знак в зоне 14–88 |
| Шапка приложения | Знак 26px + вордмарк |
| Баннер README | `docs/banner.svg`, контур 5 / фитили 3, пульс на вершине старшей свечи |
| Светлый фон | Монохром ink `#101010` |

### Вордмарк

Inter, weight 650, tracking −1. `Unit` — ink, `Vault` — accent.
В SVG-локапе: viewBox 340×100, знак слева, текст x=116 y=64 font-size 42.

### Правила

- Охранное поле: не меньше 15% высоты знака со всех сторон.
- Минимальный размер цветной версии — 24px; ниже — только монохром.
- Нельзя: менять пропорции свечей, перекрашивать щит в семантические цвета,
  добавлять обводку_fitилям, ставить знак на пёстрый фон без плитки.

---

## Палитра

### Фоны

| Токен | Hex | Назначение |
|---|---|---|
| `primary` | `#0a0a0a` | Фон приложения |
| `secondary` | `#1a1a1a` | Карточки, панели, шапка |
| `tertiary` | `#252525` | Hover, фон инпутов, трек слайдера |
| `elevated` | `#2a2a2a` | Модалки, dropdown, toast |

### Текст

| Токен | Hex | Назначение |
|---|---|---|
| `txtprimary` | `#ffffff` | Заголовки, ключевые цифры |
| `txtsecondary` | `#a0a0a0` | Подписи, описания |
| `txttertiary` | `#666666` | Placeholder, disabled, min/max слайдера |

### Границы

| Токен | Hex | Назначение |
|---|---|---|
| `brdrsubtle` | `#2a2a2a` | Разделители, контур карточек |
| `brdrdefault` | `#3a3a3a` | Инпуты, кнопки secondary |
| `brdrstrong` | `#4a4a4a` | Активные элементы |

### Акцент и семантика

| Токен | Hex | Назначение |
|---|---|---|
| `accent` | `#3b82f6` | Кнопки, фокус, прогресс слайдера, `Vault` |
| `accent-hover` | `#2563eb` | Hover primary-кнопки |
| `accent-subtle` | `rgba(59,130,246,.1)` | Фоновый акцент, info-бейджи |
| `success` | `#10b981` | Норма/Отлично, LTV-график, свечи логотипа |
| `success-subtle` | `rgba(16,185,129,.1)` | Фон success-бейджа |
| `warning` | `#f59e0b` | Внимание, sensitivity-график |
| `warning-subtle` | `rgba(245,158,11,.1)` | Фон warning-бейджа |
| `error` | `#ef4444` | Критично, невалидный инпут, линия y=1 |
| `error-subtle` | `rgba(239,68,68,.1)` | Фон error-бейджа |
| `info` | `#3b82f6` | Справка (алиас акцента) |

Правила: чистый `#000` не используем; один акцент на экран; семантические
цвета — только для статусов и валидации, не для декора.

---

## Типографика

**Inter** — весь UI. **JetBrains Mono** — цифры, hex, код.
Цифры всегда `font-mono` + `font-variant-numeric: tabular-nums` — колонки
метрик не «пляшут» при пересчёте.

| Токен | rem | px | Weight | Назначение |
|---|---|---|---|---|
| `text-hero` | 3 | 48 | 700 | Ключевая метрика (LTV) |
| `text-h1` | 2 | 32 | 700 | Заголовок экрана |
| `text-h2` | 1.5 | 24 | 600 | Секция |
| `text-h3` | 1.125 | 18 | 500 | Подзаголовок, label слайдера |
| `text-body` | 0.875 | 14 | 400 | Основной текст |
| `text-body-small` | 0.8125 | 13 | 400 | Второстепенный |
| `text-caption` | 0.75 | 12 | 400 | Подписи, хелперы |
| `text-label` | 0.6875 | 11 | 500–600 | Метки полей, uppercase + tracking |

Размеры только в `rem` — уважаем системное масштабирование ОС.
Базовые правила: `h1 → text-h1 font-bold text-center`, `h3 → text-h3 font-medium`.

---

## Токены Tailwind

Источник истины — `src/styles` (`@theme`, Tailwind 4):

```css
@import "tailwindcss";

@theme {
    --text-hero: 3rem;
    --text-h1: 2rem;
    --text-h2: 1.5rem;
    --text-h3: 1.125rem;
    --text-body: 0.875rem;
    --text-body-small: 0.8125rem;
    --text-caption: 0.75rem;
    --text-label: 0.6875rem;

    --color-primary: #0a0a0a;
    --color-secondary: #1a1a1a;
    --color-tertiary: #252525;
    --color-elevated: #2a2a2a;

    --color-txtprimary: #ffffff;
    --color-txtsecondary: #a0a0a0;
    --color-txttertiary: #666666;

    --color-brdrsubtle: #2a2a2a;
    --color-brdrdefault: #3a3a3a;
    --color-brdrstrong: #4a4a4a;

    --color-accent: #3b82f6;
    --color-accent-hover: #2563eb;
    --color-accent-subtle: rgba(59, 130, 246, 0.1);

    --color-success: #10b981;
    --color-success-subtle: rgba(16, 185, 129, 0.1);
    --color-warning: #f59e0b;
    --color-warning-subtle: rgba(245, 158, 11, 0.1);
    --color-error: #ef4444;
    --color-error-subtle: rgba(239, 68, 68, 0.1);
    --color-info: #3b82f6;
}

h1 { @apply text-h1 font-bold text-center; }
h3 { @apply text-h3 font-medium; }
```

Именование классов: `bg-secondary`, `text-txtsecondary`, `border-brdrsubtle`,
`bg-success-subtle`, `hover:bg-tertiary`. Никаких `bg-[#1a1a1a]` в JSX.

---

## Компоненты

### Кнопки

| Вариант | Классы |
|---|---|
| Primary | `bg-accent hover:bg-accent-hover text-white rounded-[10px] px-4 py-2 font-medium duration-250` |
| Secondary | `bg-tertiary hover:bg-elevated border border-brdrdefault rounded-[10px] px-4 py-2` |
| Ghost | `text-txtsecondary hover:text-txtprimary hover:bg-tertiary rounded-lg px-3 py-1.5` |
| Danger | `bg-error hover:bg-error/90 text-white rounded-[10px] px-4 py-2` |

Фокус у всех: `focus-visible:ring-2 ring-accent`. Нажатие: `active:scale-[.98]`.

### Текстовый инпут с overlay-лейблом

Паттерн из Dashboard: поверх инпута лежит label с отформатированным
значением (`5 000 ₽`), при фокусе слои меняются z-index:

```
контейнер: focus-within:[&>label]:z-0 focus-within:[&>input]:z-10
input:     bg-primary rounded-[10px] text-center
           focus:ring-2 focus:ring-accent
label:     pointer-events-none cursor-text bg-primary
```

Валидация: свободный ввод в локальный сигнал, коммит на `blur`/`Enter`.
Невалидно → `ring-2 ring-error` + label `text-error`, откат к последнему
валидному значению. Никогда не перезаписывать value на каждый keystroke.

### NumericSliderInput

Единый компонент для CAC / ARPU / Margin / Churn Rate.

Контракт: `label, value, min, max, toSlider, fromSlider, format, onChange,
onCommit, step?`. Прогресс-бар — реактивный `style={{ width: … }}`, без ref.
Слайдер: невидимый `input[type=range]` (z-20) поверх трека `bg-tertiary` (z-0)
и заполнения `bg-accent` (z-10), высота 8px (h-2).

| Параметр | toSlider | fromSlider | Диапазон | Формат |
|---|---|---|---|---|
| CAC, ARPU | `√(v/10)` | `⌊s²·10⌋` | 0–100 000 | `n ₽` с пробелами |
| Margin | `v·100` | `s/100` | 0–1 | `%`, 1 знак |
| Churn Rate | `v·100` | `s/100` | 0–0.999 | `%`, 1 знак |

`onInput` слайдера — только UI-сигналы; `onChange` (отпускание) — invoke бэкенда.

### MetricCard

```
bg-secondary rounded-xl border border-brdrsubtle p-5
label:  text-sm text-txtsecondary
value:  text-hero font-bold font-mono text-txtprimary
badge:  text-xs px-2 py-1 rounded + классы статуса
```

Бейдж статуса — только для LTV/CAC, Payback, Break-even (см. ниже).
Подвал карточки: `text-xs text-txttertiary` — контекст расчёта.

### Каркас экранов

| Зона | Классы |
|---|---|
| Шапка | `h-14 bg-secondary border-b border-brdrsubtle flex items-center px-6` |
| Сайдбар Inputs | `w-80 bg-secondary border-r border-brdrsubtle p-6 overflow-y-auto` |
| Main | `flex-1 p-8 overflow-y-auto` |
| Сетка метрик | `grid grid-cols-2 lg:grid-cols-4 gap-4` |
| Карточка графика | `bg-secondary rounded-xl border border-brdrsubtle p-4 h-80` |

Контейнер приложения — flex-колонка с min-h-screen, footer в потоке
(не absolute — иначе на низких окнах наезжает на контент).

---

## Статусы метрик

Русские метки: `Критично · Внимание · Норма · Отлично · Справка`.

```ts
export const STATUS_LABELS = {
  critical: 'Критично', warning: 'Внимание', good: 'Норма',
  excellent: 'Отлично', info: 'Справка',
} as const;
```

| Статус | Текст + фон |
|---|---|
| excellent / good | `text-success bg-success-subtle` |
| warning | `text-warning bg-warning-subtle` |
| critical | `text-error bg-error-subtle` |
| info | `text-accent bg-accent-subtle` |
| n/a | `text-txttertiary bg-tertiary` |

### LTV/CAC

| Значение | Статус |
|---|---|
| < 1 | Критично |
| 1–3 | Внимание |
| 3–5 | Норма |
| 5–10 | Отлично |
| > 10 | Справка (возможно недоинвестирование) |

### Payback Period

| Месяцы | Статус |
|---|---|
| < 6 | Отлично |
| 6–12 | Норма |
| 12–18 | Внимание |
| > 18 | Критично |
| ∞ / CAC ≥ LTV | Критично, «Не окупится» |
| g ≤ 0 или CAC = 0 | N/A |

### Break-even Point

«Недостижим»; FixedCosts не заданы → N/A «Укажите Fixed Costs»; F = 0 →
«Уже безубыточны». Пороги 100 / 1 000 / 10 000 клиентов — подсказка в
tooltip, не цветная метка. Всегда показывать эквивалент в выручке.

### LTV

Абсолютное значение не оцениваем цветом. Бейдж — здоровье расчёта:
churn = 0 → warning «Churn = 0»; horizon < 6 → info «Короткий горизонт»;
иначе success «Корректный расчёт».

---

## Графики

Solid charts, тёмная тема. Шрифт Inter, цифры осей — JetBrains Mono.

| Серия | Цвет | Тип |
|---|---|---|
| Retention Curve | `#3b82f6` | line + area, smooth |
| LTV Accumulation | `#10b981` | line + area, smooth |
| Sensitivity | `#f59e0b` | line |

Общее: оси/подписи `#a0a0a0`, splitLine `#2a2a2a`, tooltip — фон `#2a2a2a`,
бордер `#3a3a3a`, текст `#ffffff`. Area — вертикальный градиент от цвета
серии (30%) к прозрачному.

Разметка:
- Sensitivity: markLine y=1 (`#ef4444`, dashed, «Break-even») и y=3
  (`#10b981`, dashed, «Target»); ось X от −50 до +50%.
- LTV Accumulation: markLine на уровне CAC — визуальная точка окупаемости.
- Retention: ось Y в процентах, month 0 = 100%.

---

## Сетка и радиусы

Шаг отступов — 4px (Tailwind scale). Типовые: карточка p-5/p-6, секции
gap-4/gap-6, экран p-8, label→input gap-1.5.

| Радиус | Класс | Где |
|---|---|---|
| 8px | `rounded-lg` | Бейджи, ghost-кнопки, трек слайдера |
| 10px | `rounded-[10px]` | Инпуты, кнопки, плитки Welcome |
| 12px | `rounded-xl` | Карточки метрик и графиков |
| 16px | `rounded-2xl` | Модалки |
| 22px | rx 22 в SVG | App-плитка логотипа |

---

## Motion

| Случай | Длительность | Easing |
|---|---|---|
| Hover цвета/фона | 250ms (`duration-250`) | ease |
| Появление экрана | 200ms fade/slide-up | ease-out |
| Обновление метрики | 300ms color/transform | ease |
| Прогресс слайдера | без задержки (реактивный) | — |

```css
@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
@keyframes slideUp {
  from { opacity: 0; transform: translateY(10px) }
  to   { opacity: 1; transform: none }
}
```

Появление списков — стаггер 60ms на карточку. `prefers-reduced-motion`
отключает всё. Пульс в баннере (SMIL, 2.6s) — единственный бесконечный
цикл, в UI приложения бесконечных анимаций нет.

---

## Иконки

Lucide (`lucide-solid`), stroke 2, размеры 16 / 20 / 24. Цвет наследуется
от текста. Кастомные PNG-стрелки — паттерн hover-подмены через `group`:

```
обычная:  group-hover:hidden
акцентная: hidden group-hover:block   (одинаковые w/h!)
```

Плавный вариант — обе иконки absolute друг над другом, crossfade opacity.
`display` не анимируется — не вешать duration на подмену hidden/block.

---

## Доступность

- Фокус: `focus-visible:ring-2 ring-accent` на всех интерактивных элементах.
- Ошибка: `ring-error` + текстовое сообщение, не только цвет.
- Контраст: txtsecondary на secondary ≥ 4.5:1; txttertiary — только
  вспомогательный текст, не действия.
- rem-типографика уважает масштаб ОС; окна проверяем на высоте 720px.
- Клавиатура: Enter в инпуте = коммит (blur), слайдер управляется стрелками.
- У range-инпута aria-label с названием параметра.

---

## Do / Don't

| Do | Don't |
|---|---|
| Цифры — font-mono + tabular-nums | Пропорциональный шрифт для значений |
| Статус-цвет на относительных метриках | Красить абсолютный LTV в «зелёный» |
| Токены из @theme | Хардкод hex в JSX |
| Коммит валидации на blur/Enter | Сброс value на каждый keystroke |
| Footer в потоке документа | absolute-footer поверх контента |
| Один акцент #3b82f6 | Второй «фирменный» цвет |
| Монохромный знак ≤ 24px | Цветной знак в favicon 16px |
| rem для шрифтов | px для шрифтов |