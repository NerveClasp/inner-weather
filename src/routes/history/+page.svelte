<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { i18n } from '#lib/i18n.svelte.js';
	import { journal } from '#lib/storage/journal.svelte.js';
	import { formatJournalMarkdown } from '#lib/storage/markdown.js';
	import { dayKey } from '#lib/ui/format.js';
	import { BTN_SECONDARY } from '#lib/ui/tones.js';
	import Calendar from '#lib/history/Calendar.svelte';
	import EntryCard from '#lib/history/EntryCard.svelte';

	let selected = $state(dayKey(new Date()));
	let copyState = $state<'idle' | 'copied' | 'failed'>('idle');

	const dayEntries = $derived(
		journal.entries.filter((e) => dayKey(new Date(e.timestamp)) === selected)
	);
	const selectedLabel = $derived.by(() => {
		const [y, mo, d] = selected.split('-').map(Number);
		return new Intl.DateTimeFormat(i18n.intl, {
			weekday: 'long',
			day: 'numeric',
			month: 'long'
		}).format(new Date(y, mo - 1, d));
	});

	async function copyMarkdown(): Promise<void> {
		try {
			await navigator.clipboard.writeText(formatJournalMarkdown(journal.entries, i18n.current));
			copyState = 'copied';
		} catch {
			copyState = 'failed';
		}
		setTimeout(() => (copyState = 'idle'), 2500);
	}
</script>

<section class="flex flex-col gap-6">
	<h1 class="text-2xl font-semibold text-zinc-50">{m.history_title()}</h1>

	{#if journal.entries.length === 0}
		<p class="rounded-2xl border border-zinc-800 px-4 py-6 text-center text-zinc-400">
			{m.history_empty()}
		</p>
	{:else}
		<Calendar entries={journal.entries} {selected} onselect={(key) => (selected = key)} />

		<section class="flex flex-col gap-3" aria-live="polite">
			<h2 class="text-sm font-medium text-zinc-400 first-letter:uppercase">{selectedLabel}</h2>
			{#each dayEntries as entry (entry.id)}
				<EntryCard {entry} />
			{:else}
				<p class="text-sm text-zinc-500">{m.history_day_empty()}</p>
			{/each}
		</section>

		<button type="button" class={BTN_SECONDARY} onclick={copyMarkdown}>
			{copyState === 'copied'
				? `✓ ${m.history_copied()}`
				: copyState === 'failed'
					? m.history_copy_failed()
					: `⧉ ${m.history_copy_md()}`}
		</button>
	{/if}
</section>
