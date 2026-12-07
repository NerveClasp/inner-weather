<script lang="ts">
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { i18n, locales, t, type Locale } from '#lib/i18n.svelte.js';
	import { journal } from '#lib/storage/journal.svelte.js';
	import { settings, type MotionPreference } from '#lib/storage/settings.svelte.js';
	import { SOURCES } from '#lib/domain/content/sources.js';
	import Toggle from '#lib/ui/Toggle.svelte';
	import { BTN_SECONDARY } from '#lib/ui/tones.js';

	const LOCALE_NAMES: Record<Locale, string> = { en: 'English', uk: 'Українська' };
	const MOTION: { id: MotionPreference; label: () => string }[] = [
		{ id: 'system', label: () => m.settings_motion_system() },
		{ id: 'reduce', label: () => m.settings_motion_reduce() },
		{ id: 'allow', label: () => m.settings_motion_allow() }
	];

	let status = $state('');
	let confirmDelete = $state(false);
	let fileInput = $state<HTMLInputElement>();

	// Chromium's install prompt (not available on iOS/Firefox — the hint text covers those).
	interface InstallPromptEvent extends Event {
		prompt: () => Promise<void>;
	}
	let installEvent = $state<InstallPromptEvent | null>(null);

	onMount(() => {
		const handler = (e: Event) => {
			e.preventDefault();
			installEvent = e as InstallPromptEvent;
		};
		window.addEventListener('beforeinstallprompt', handler);
		return () => window.removeEventListener('beforeinstallprompt', handler);
	});

	function exportBackup(): void {
		const blob = new Blob([journal.exportJson()], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `inner-weather-backup-${new Date().toISOString().slice(0, 10)}.json`;
		a.click();
		URL.revokeObjectURL(url);
	}

	async function importBackup(event: Event): Promise<void> {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		const result = journal.importJson(await file.text());
		status = result.ok
			? m.settings_import_done({ added: result.added, skipped: result.skipped })
			: m.settings_import_failed();
		input.value = '';
	}

	function deleteAll(): void {
		if (!confirmDelete) {
			confirmDelete = true;
			setTimeout(() => (confirmDelete = false), 4000);
			return;
		}
		journal.clear();
		confirmDelete = false;
		status = m.settings_deleted();
	}
</script>

<section class="flex flex-col gap-8">
	<h1 class="text-2xl font-semibold text-zinc-50">{m.settings_title()}</h1>

	<section class="flex flex-col gap-3" aria-labelledby="lang">
		<h2 id="lang" class="text-sm font-medium tracking-wide text-zinc-500 uppercase">
			{m.settings_language()}
		</h2>
		<div class="grid grid-cols-2 gap-2">
			{#each locales as locale (locale)}
				<button
					type="button"
					aria-pressed={i18n.current === locale}
					lang={locale}
					onclick={() => i18n.set(locale)}
					class={[
						'min-h-14 rounded-2xl border text-base',
						i18n.current === locale
							? 'border-zinc-400 bg-zinc-800 text-zinc-50'
							: 'border-zinc-800 text-zinc-400'
					]}
				>
					{LOCALE_NAMES[locale]}
				</button>
			{/each}
		</div>
	</section>

	<section class="flex flex-col gap-1" aria-labelledby="support">
		<h2 id="support" class="mb-2 text-sm font-medium tracking-wide text-zinc-500 uppercase">
			{m.settings_section_support()}
		</h2>
		<Toggle
			label={m.settings_avoid_body()}
			hint={m.settings_avoid_body_hint()}
			checked={settings.data.avoidBodyFocus}
			onchange={(v) => settings.set('avoidBodyFocus', v)}
		/>
		<Toggle
			label={m.settings_needs()}
			hint={m.settings_needs_hint()}
			checked={settings.data.needsCheck}
			onchange={(v) => settings.set('needsCheck', v)}
		/>
		<Toggle
			label={m.settings_nerd()}
			hint={m.settings_nerd_hint()}
			checked={settings.data.nerdMode}
			onchange={(v) => settings.set('nerdMode', v)}
		/>
	</section>

	<section class="flex flex-col gap-3" aria-labelledby="comfort">
		<h2 id="comfort" class="text-sm font-medium tracking-wide text-zinc-500 uppercase">
			{m.settings_section_comfort()}
		</h2>
		<p class="text-[15px] font-medium text-zinc-100">{m.settings_motion()}</p>
		<div class="grid grid-cols-3 gap-2" role="group" aria-label={m.settings_motion()}>
			{#each MOTION as option (option.id)}
				<button
					type="button"
					aria-pressed={settings.data.motion === option.id}
					onclick={() => settings.set('motion', option.id)}
					class={[
						'min-h-12 rounded-xl border text-sm',
						settings.data.motion === option.id
							? 'border-zinc-400 bg-zinc-800 text-zinc-50'
							: 'border-zinc-800 text-zinc-400'
					]}
				>
					{option.label()}
				</button>
			{/each}
		</div>
		<Toggle
			label={m.settings_haptics()}
			hint={m.settings_haptics_hint()}
			checked={settings.data.haptics}
			onchange={(v) => settings.set('haptics', v)}
		/>
	</section>

	<section class="flex flex-col gap-3" aria-labelledby="data">
		<h2 id="data" class="text-sm font-medium tracking-wide text-zinc-500 uppercase">
			{m.settings_section_data()}
		</h2>
		<p class="text-sm leading-relaxed text-zinc-400">{m.settings_data_hint()}</p>
		<p class="text-sm text-zinc-300">{m.settings_entries({ n: journal.entries.length })}</p>
		<button
			type="button"
			class={BTN_SECONDARY}
			onclick={exportBackup}
			disabled={journal.entries.length === 0}
		>
			⇩ {m.settings_export()}
		</button>
		<button type="button" class={BTN_SECONDARY} onclick={() => fileInput?.click()}
			>⇧ {m.settings_import()}</button
		>
		<input
			bind:this={fileInput}
			type="file"
			accept="application/json,.json"
			class="hidden"
			onchange={importBackup}
			aria-label={m.settings_import()}
		/>
		<button
			type="button"
			onclick={deleteAll}
			disabled={journal.entries.length === 0}
			class={[
				'min-h-14 w-full rounded-2xl border px-4 text-base disabled:opacity-40',
				confirmDelete
					? 'border-rose-700 bg-rose-950/60 text-rose-100'
					: 'border-rose-950 text-rose-300/80'
			]}
		>
			{confirmDelete ? m.settings_delete_all_confirm() : m.settings_delete_all()}
		</button>
		{#if status}
			<p role="status" class="text-sm text-emerald-300">{status}</p>
		{/if}
	</section>

	<section class="flex flex-col gap-3" aria-labelledby="install">
		<h2 id="install" class="text-sm font-medium tracking-wide text-zinc-500 uppercase">
			{m.settings_section_install()}
		</h2>
		<p class="text-sm leading-relaxed text-zinc-400">{m.settings_install_hint()}</p>
		{#if installEvent}
			<button
				type="button"
				class={BTN_SECONDARY}
				onclick={async () => {
					await installEvent?.prompt();
					installEvent = null;
				}}
			>
				{m.settings_install_button()}
			</button>
		{/if}
	</section>

	<section class="flex flex-col gap-3" aria-labelledby="about">
		<h2 id="about" class="text-sm font-medium tracking-wide text-zinc-500 uppercase">
			{m.settings_section_about()}
		</h2>
		<p class="text-sm leading-relaxed text-zinc-400">{m.settings_about_text()}</p>
		<h3 class="text-sm font-medium text-zinc-300">{m.settings_about_research()}</h3>
		<ul class="flex flex-col gap-2 text-sm">
			{#each SOURCES as source (source.url)}
				<li>
					<a
						href={source.url}
						target="_blank"
						rel="noopener noreferrer"
						class="text-zinc-300 underline decoration-zinc-700 underline-offset-2 hover:text-zinc-100"
					>
						{t(source.title)}
					</a>
					<span class="block text-xs text-zinc-500">{source.cite}</span>
				</li>
			{/each}
		</ul>
	</section>
</section>
