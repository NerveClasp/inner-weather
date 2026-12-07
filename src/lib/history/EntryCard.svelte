<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { i18n, t } from '#lib/i18n.svelte.js';
	import { EMOTIONS } from '#lib/domain/content/emotions.js';
	import { TOOLS } from '#lib/domain/content/tools.js';
	import {
		BODY_REGIONS,
		CONTEXTS,
		ENERGY_LABELS,
		NEEDS,
		SENSATIONS,
		VALENCE_LABELS
	} from '#lib/domain/content/inputs.js';
	import type { CheckInLogEntry, Localized } from '#lib/domain/types.js';
	import { journal } from '#lib/storage/journal.svelte.js';
	import { entryHeading } from '#lib/storage/markdown.js';
	import { timeOfDay } from '#lib/ui/format.js';
	import { TONES } from '#lib/ui/tones.js';
	import { entryTone } from './entryTone.js';

	interface Props {
		entry: CheckInLogEntry;
	}

	let { entry }: Props = $props();

	let open = $state(false);
	let confirmDelete = $state(false);

	const tone = $derived(TONES[entryTone(entry)]);
	const outcomeIcon = $derived(
		entry.outcome === 'better'
			? '🙂'
			: entry.outcome === 'same'
				? '😐'
				: entry.outcome === 'worse'
					? '🙁'
					: ''
	);
	const outcomeText = $derived(
		entry.outcome === 'better'
			? m.outcome_better()
			: entry.outcome === 'same'
				? m.outcome_same()
				: entry.outcome === 'worse'
					? m.outcome_worse()
					: ''
	);

	function labels<T extends string>(
		list: { id: T; label: Localized }[],
		ids: readonly T[]
	): string {
		return ids
			.map((id) => t(list.find((x) => x.id === id)?.label ?? { en: id, uk: id }))
			.join(', ');
	}

	const rows = $derived(
		[
			{
				label: m.history_suggested(),
				value:
					entry.confirmedEmotions.length === 0
						? entry.suggestedEmotions.map((e) => t(EMOTIONS[e].name)).join(', ')
						: ''
			},
			{
				label: m.history_energy(),
				value: [
					entry.energy ? t(ENERGY_LABELS[entry.energy].label) : '',
					entry.valence ? t(VALENCE_LABELS[entry.valence].label) : ''
				]
					.filter(Boolean)
					.join(' · ')
			},
			{
				label: m.history_body(),
				value: [
					labels(BODY_REGIONS, entry.bodyRegions),
					labels(SENSATIONS, entry.sensations).toLowerCase()
				]
					.filter(Boolean)
					.join(' — ')
			},
			{ label: m.history_context(), value: labels(CONTEXTS, entry.contextTags) },
			{ label: m.history_needs(), value: labels(NEEDS, entry.needs) },
			{
				label: m.history_tried(),
				value: entry.executedTools.map((id) => t(TOOLS[id].title)).join(', ')
			},
			{ label: m.history_result(), value: outcomeText }
		].filter((r) => r.value)
	);

	function remove(): void {
		if (!confirmDelete) {
			confirmDelete = true;
			setTimeout(() => (confirmDelete = false), 4000);
			return;
		}
		journal.remove(entry.id);
	}
</script>

<article class="rounded-2xl border border-zinc-800 bg-zinc-900/40">
	<button
		type="button"
		aria-expanded={open}
		onclick={() => (open = !open)}
		class="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left"
	>
		<span class={['size-2.5 shrink-0 rounded-full', tone.dot]} aria-hidden="true"></span>
		<span class="flex min-w-0 flex-1 flex-col">
			<span class="truncate font-medium text-zinc-100">
				{entry.kind === 'checkin' && entry.confirmedEmotions.length === 0
					? m.history_unknown()
					: entryHeading(entry, i18n.current)}
			</span>
			<span class="text-xs text-zinc-500">
				{timeOfDay(entry.timestamp, i18n.intl)}
				{#if entry.note}· ✎{/if}
			</span>
		</span>
		{#if outcomeIcon}<span aria-label={outcomeText}>{outcomeIcon}</span>{/if}
		<span class="text-zinc-600" aria-hidden="true">{open ? '▴' : '▾'}</span>
	</button>

	{#if open}
		<div class="flex flex-col gap-3 border-t border-zinc-800 px-4 py-3">
			{#if rows.length > 0}
				<dl class="flex flex-col gap-2 text-sm">
					{#each rows as row (row.label)}
						<div>
							<dt class="text-zinc-500">{row.label}</dt>
							<dd class="text-zinc-200">{row.value}</dd>
						</div>
					{/each}
				</dl>
			{/if}
			{#if entry.note}
				<div class="text-sm">
					<p class="text-zinc-500">{m.history_note()}</p>
					<p class="whitespace-pre-wrap text-zinc-200">{entry.note}</p>
				</div>
			{/if}
			<button
				type="button"
				onclick={remove}
				class={[
					'min-h-12 self-start rounded-xl border px-4 text-sm',
					confirmDelete
						? 'border-rose-700 bg-rose-950/60 text-rose-200'
						: 'border-zinc-800 text-zinc-400 hover:border-zinc-600'
				]}
			>
				{confirmDelete ? m.history_delete_confirm() : m.history_delete()}
			</button>
		</div>
	{/if}
</article>
