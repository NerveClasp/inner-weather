# Project: What am I feeling? / Що я відчуваю? (PWA)

## 1. Огляд проєкту та Доменна логіка

Це локальний мікро-додаток (PWA) для дебагінгу емоційних та фізичних станів при AuDHD (алекситимія, RSD, сенсорне перевантаження, вигорання).
Головне завдання інтерфейсу — переводити тілесні сигнали (датчики) у зрозумілі стани та видавати одну конкретну дію без когнітивного перевантаження користувача.

### Ключові принципи UX/UI (КРИТИЧНО):

- **OLED Dark Mode Only:** Глибокий чорний/вугільний фон (`bg-zinc-950`, `text-zinc-100`). Жодних яскраво-білих екранів, різких контрастів чи агресивних анімацій.
- **Zero Text Input:** Ніяких текстових полів за замовчуванням. Уся взаємодія відбувається через великі кнопки-плитки (Touch Targets мінімум `56px` заввишки), зручні для натискання однією рукою.
- **Panic / SOS First:** Кнопка екстреного переходу в стан `overload` («SOS / Мені фігово») має бути доступною з будь-якого активного екрана в 1 клік.
- **Local-First & Zero Cloud:** Усі логи чекінів зберігаються виключно локально (`localStorage` або `IndexedDB`). Жодних зовнішніх БД, трекерів чи авторизацій.
- **Публічний інструмент:** Застосунок для будь-кого (деплой на GitHub Pages). У коді, текстах і комітах — ЖОДНИХ особистих даних автора (імена, місця, родина, обставини). Особистий контекст лежить локально в gitignored-файлах і в репозиторій не потрапляє.
- **Bottom-up (алекситимія):** Ніколи не питати «що ти відчуваєш?» напряму. Порядок: базові потреби → енергія/приємність → тіло → контекст → _припущення_ емоцій (користувач підтверджує або ні) → одна дія → «чи допомогло?». «Не знаю» — завжди валідна відповідь.
- **Zero Text Input — винятки:** єдине текстове поле — необовʼязкова згорнута нотатка до запису на фінальному екрані.

---

## 2. Технічний стек та Суворі правила кодування

- **Framework:** SvelteKit + Svelte 5 (ВИКЛЮЧНО **Runes**: `$state`, `$derived`, `$effect`, `$props`).
- **Заборонено в Svelte:** НЕ використовуй синтаксис Svelte 3/4 (`export let`, `$:`, `writable`/`readable` з `svelte/store`, `on:click`). Використовуй `onclick={...}` та руни.
- **State Management:** `xstate` (v5).
  - Інтеграція XState v5 із Svelte 5 виконується через власний легкий Rune-адаптер (`createActor` + `$state`), БЕЗ використання застарілого `@xstate/svelte`, який тягне за собою старі стори.
- **Styling:** TailwindCSS (утилітарні класи, семантичні кольори для станів: приглушений бурштиновий для тривоги, приглушений червоний для гніву, приглушений смарагдовий для відновлення).
- **TypeScript:** Strict mode. Жодних `any` або `@ts-ignore`. Усі події та контекст XState повинні бути суворо типізовані.
- **Adapters:** `@sveltejs/adapter-static` (оскільки бекенд не потрібен, білдимо як чисту статику / SPA для PWA).

---

## 3. Команди для агента

- Перевірка типів: `yarn run check` (саме `yarn run` — у Yarn 1 `yarn check` це вбудована команда, а не скрипт). Перевіряє і застосунок, і service worker.
- Юніт-тести: `yarn vitest run`
- Лінт/формат: `yarn run lint` / `yarn run format`
- Збірка під GitHub Pages: `BASE_PATH=/ohwhatafeeling yarn build`
- Локальний перегляд збірки: `BASE_PATH=/ohwhatafeeling npx vite preview` (після кожної перезбірки перезапускай preview — він кешує список файлів).

---

## 4. Еталонний патерн інтеграції XState v5 + Svelte 5 Runes

Використовуй цей хелпер у `src/lib/machines/useMachine.svelte.ts` для підключення будь-якої стейт-машини:

```typescript
import { createActor, type AnyStateMachine, type SnapshotFrom, type EventFromLogic } from 'xstate';

export function useMachine<TMachine extends AnyStateMachine>(machine: TMachine) {
	const actor = createActor(machine);
	let snapshot = $state<SnapshotFrom<TMachine>>(actor.getSnapshot());

	actor.subscribe((nextSnapshot) => {
		snapshot = nextSnapshot;
	});

	actor.start();

	return {
		get state() {
			return snapshot;
		},
		send: (event: EventFromLogic<TMachine>) => actor.send(event),
		actor
	};
}
```

---

## 5. Структура даних логування (History & Export)

Джерело істини — `src/lib/domain/types.ts` (`CheckInLogEntry`, `v: 1`). Записи зберігають **ідентифікатори**, а не тексти, тож історія й експорт показуються мовою, обраною зараз.

- Чекін записується на `FINISH` (машина `checkInMachine`, дія `persist`); SOS — при закритті оверлея (будь-яким способом).
- Усе, що читається зі сховища чи імпортується, проходить через `src/lib/storage/validate.ts` (невідомі id відкидаються, запис не ламається).
- Експорт: Markdown у буфер обміну (`navigator.clipboard.writeText()`), а також JSON-бекап/відновлення в налаштуваннях.

## 6. Контент та i18n

- Локалі: `en` (базова) і `uk` (код мови — `uk`, не `ua`).
- UI-рядки — Paraglide (`messages/en.json`, `messages/uk.json`; ключі мають збігатися).
- Доменний контент (емоції, сенсори, інструменти, джерела) — у `src/lib/domain/content/*.ts` як `Localized = Record<Locale, string>`: відсутній переклад = помилка компіляції.
- Українські тексти — **гендерно-нейтральні** (наказовий спосіб, безособові конструкції; без «зробив(ла)»).
- Тон: спокійний, прямий, без поп-психології й афірмацій. Технічні метафори — тільки в полі `nerd` (вмикається в налаштуваннях).
- Поради мають спиратися на джерела (див. `src/lib/domain/content/sources.ts`). Тілесно-орієнтовані вправи позначаються `bodyFocus: true` — для частини аутичних людей вони посилюють тривогу.

## Project Configuration

- **Language**: TypeScript
- **Package Manager**: yarn
- **Add-ons**: prettier, eslint, vitest, playwright, tailwindcss, paraglide, ai-tools

---

You are able to use the Svelte MCP server, where you have access to comprehensive Svelte 5 and SvelteKit documentation. Here's how to use the available tools effectively:

## Available Svelte MCP Tools:

### 1. list-sections

Use this FIRST to discover all available documentation sections. Returns a structured list with titles, use_cases, and paths.
When asked about Svelte or SvelteKit topics, ALWAYS use this tool at the start of the chat to find relevant sections.

### 2. get-documentation

Retrieves full documentation content for specific sections. Accepts single or multiple sections.
After calling the list-sections tool, you MUST analyze the returned documentation sections (especially the use_cases field) and then use the get-documentation tool to fetch ALL documentation sections that are relevant for the user's task.

### 3. svelte-autofixer

Analyzes Svelte code and returns issues and suggestions.
You MUST use this tool whenever writing Svelte code before sending it to the user. Keep calling it until no issues or suggestions are returned.

### 4. playground-link

Generates a Svelte Playground link with the provided code.
After completing the code, ask the user if they want a playground link. Only call this tool after user confirmation and NEVER if code was written to files in their project.
