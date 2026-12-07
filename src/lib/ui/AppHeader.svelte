<script lang="ts">
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import { i18n, locales, type Locale } from '#lib/i18n.svelte.js';

	// Short labels for the toggle. Not "UK": that reads as United Kingdom.
	const LABELS: Record<Locale, string> = { en: 'EN', uk: 'УКР' };
	const NAMES: Record<Locale, string> = { en: 'English', uk: 'Українська' };

	async function choose(locale: Locale): Promise<void> {
		if (locale === i18n.current) return;
		i18n.set(locale);
		// The app re-renders on locale change; keep keyboard/screen-reader focus on the toggle.
		await tick();
		document.querySelector<HTMLButtonElement>(`[data-locale-toggle="${locale}"]`)?.focus();
	}
</script>

<header
	class="sticky top-0 z-30 border-b border-zinc-900 bg-zinc-950/95 pt-[env(safe-area-inset-top)] backdrop-blur"
>
	<div class="mx-auto flex h-14 max-w-xl items-center gap-3 px-4">
		<a
			href={resolve('/')}
			aria-label={m.header_home()}
			class="-ml-2 flex min-h-11 items-center gap-2 rounded-xl px-2 text-zinc-100 hover:bg-zinc-900"
		>
			<span class="text-xl leading-none" aria-hidden="true">🌦</span>
			<span class="text-base font-semibold whitespace-nowrap">{m.app_name()}</span>
		</a>

		<p class="hidden min-w-0 flex-1 truncate text-center text-xs text-zinc-500 sm:block">
			{m.app_tagline()}
		</p>

		<div
			role="group"
			aria-label={m.header_language()}
			class="ml-auto flex shrink-0 rounded-xl border border-zinc-800 p-0.5"
		>
			{#each locales as locale (locale)}
				<button
					type="button"
					lang={locale}
					aria-label={NAMES[locale]}
					aria-pressed={i18n.current === locale}
					data-locale-toggle={locale}
					onclick={() => choose(locale)}
					class={[
						'min-h-10 min-w-12 rounded-[0.6rem] px-2.5 text-xs font-semibold tracking-wide transition-colors',
						i18n.current === locale
							? 'bg-zinc-800 text-zinc-50'
							: 'text-zinc-500 hover:text-zinc-200'
					]}
				>
					{LABELS[locale]}
				</button>
			{/each}
		</div>
	</div>
</header>
