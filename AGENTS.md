# Project: AuDHD Somatic State Debugger (PWA)

## 1. Огляд проєкту та Доменна логіка
Це локальний мікро-додаток (PWA) для дебагінгу емоційних та фізичних станів при AuDHD (алекситимія, RSD, сенсорне перевантаження, вигорання).
Головне завдання інтерфейсу — переводити тілесні сигнали (датчики) у зрозумілі стани та видавати одну конкретну дію без когнітивного перевантаження користувача.

### Ключові принципи UX/UI (КРИТИЧНО):
- **OLED Dark Mode Only:** Глибокий чорний/вугільний фон (`bg-zinc-950`, `text-zinc-100`). Жодних яскраво-білих екранів, різких контрастів чи агресивних анімацій.
- **Zero Text Input:** Ніяких текстових полів за замовчуванням. Уся взаємодія відбувається через великі кнопки-плитки (Touch Targets мінімум `56px` заввишки), зручні для натискання однією рукою.
- **Panic / SOS First:** Кнопка екстреного переходу в стан `overload` («SOS / Мені фігово») має бути доступною з будь-якого активного екрана в 1 клік.
- **Local-First & Zero Cloud:** Усі логи чекінів зберігаються виключно локально (`localStorage` або `IndexedDB`). Жодних зовнішніх БД, трекерів чи авторизацій.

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

## 3. Команди для агента (Opencode)
- Перевірка типів: `bun run check` (або `npm run check`)
- Збірка: `bun run build`
- Форматування та лінтинг: перевіряй відсутність помилок компіляції після кожної зміни у файлах `.svelte` та `.ts`.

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
Кожен завершений чекін (`ACTION_DONE`) повинен записуватися в локальне сховище за таким інтерфейсом:

```typescript
export interface CheckInLogEntry {
	id: string; // crypto.randomUUID()
	timestamp: string; // ISO string
	sensors: SensorId[];
	contextTags: string[];
	detectedEmotion: EmotionId;
	executedAction: string;
	wasPanic: boolean;
}
```
Експорт логів має генерувати чистий Markdown-список і копіювати його в буфер обміну через `navigator.clipboard.writeText()`.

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
