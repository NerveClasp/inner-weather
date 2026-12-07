<script lang="ts">
	import { SvelteMap } from 'svelte/reactivity';
	import { m } from '#lib/paraglide/messages.js';
	import { i18n } from '#lib/i18n.svelte.js';
	import type { CheckInLogEntry } from '#lib/domain/types.js';
	import { dayKey } from '#lib/ui/format.js';
	import { TONES } from '#lib/ui/tones.js';
	import { entryTone } from './entryTone.js';

	interface Props {
		entries: readonly CheckInLogEntry[];
		/** Selected local day key (YYYY-MM-DD). */
		selected: string;
		onselect: (key: string) => void;
	}

	let { entries, selected, onselect }: Props = $props();

	let month = $state(startOfMonth(new Date()));

	function startOfMonth(d: Date): Date {
		return new Date(d.getFullYear(), d.getMonth(), 1);
	}

	function shift(by: number): void {
		month = new Date(month.getFullYear(), month.getMonth() + by, 1);
	}

	const byDay = $derived.by(() => {
		const map = new SvelteMap<string, CheckInLogEntry[]>();
		for (const e of entries) {
			const key = dayKey(new Date(e.timestamp));
			const list = map.get(key);
			if (list) list.push(e);
			else map.set(key, [e]);
		}
		return map;
	});

	const todayKey = dayKey(new Date());

	/** Monday-first grid with leading blanks. */
	const cells = $derived.by(() => {
		const first = month.getDay(); // 0 = Sunday
		const lead = (first + 6) % 7;
		const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
		const out: (Date | null)[] = Array.from({ length: lead }, () => null);
		for (let d = 1; d <= days; d++) out.push(new Date(month.getFullYear(), month.getMonth(), d));
		return out;
	});

	const weekdays = $derived.by(() => {
		const fmt = new Intl.DateTimeFormat(i18n.intl, { weekday: 'narrow' });
		// 2024-01-01 was a Monday.
		return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2024, 0, 1 + i)));
	});

	const title = $derived(
		new Intl.DateTimeFormat(i18n.intl, { month: 'long', year: 'numeric' }).format(month)
	);
	const monthCount = $derived(
		entries.filter((e) => {
			const d = new Date(e.timestamp);
			return d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth();
		}).length
	);
	const isCurrentMonth = $derived(
		month.getFullYear() === new Date().getFullYear() && month.getMonth() === new Date().getMonth()
	);

	function dayLabel(date: Date, count: number): string {
		const text = new Intl.DateTimeFormat(i18n.intl, { dateStyle: 'full' }).format(date);
		return count > 0 ? `${text}: ${count}` : text;
	}
</script>

<section class="flex flex-col gap-3">
	<div class="flex items-center justify-between">
		<button
			type="button"
			onclick={() => shift(-1)}
			aria-label={m.history_prev_month()}
			class="flex size-12 items-center justify-center rounded-xl text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
		>
			‹
		</button>
		<div class="text-center">
			<h2 class="font-semibold text-zinc-100 first-letter:uppercase">{title}</h2>
			<p class="text-xs text-zinc-500">{m.history_month_count({ n: monthCount })}</p>
		</div>
		<button
			type="button"
			onclick={() => shift(1)}
			disabled={isCurrentMonth}
			aria-label={m.history_next_month()}
			class="flex size-12 items-center justify-center rounded-xl text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent"
		>
			›
		</button>
	</div>

	<div class="grid grid-cols-7 gap-1 text-center text-xs text-zinc-600" aria-hidden="true">
		{#each weekdays as wd, i (i)}
			<span>{wd}</span>
		{/each}
	</div>

	<div class="grid grid-cols-7 gap-1">
		{#each cells as date, i (i)}
			{#if date}
				{@const key = dayKey(date)}
				{@const dayEntries = byDay.get(key) ?? []}
				{@const isSelected = key === selected}
				<button
					type="button"
					onclick={() => onselect(key)}
					aria-pressed={isSelected}
					aria-label={dayLabel(date, dayEntries.length)}
					class={[
						'flex aspect-square min-h-11 flex-col items-center justify-center gap-1 rounded-xl border text-sm transition-colors',
						isSelected
							? 'border-zinc-400 bg-zinc-800 text-zinc-50'
							: key === todayKey
								? 'border-zinc-700 text-zinc-200'
								: 'border-transparent text-zinc-400 hover:bg-zinc-900',
						key > todayKey && 'opacity-40'
					]}
				>
					<span>{date.getDate()}</span>
					<span class="flex h-1.5 gap-0.5" aria-hidden="true">
						{#each dayEntries.slice(0, 3) as entry (entry.id)}
							<span class={['size-1.5 rounded-full', TONES[entryTone(entry)].dot]}></span>
						{/each}
					</span>
				</button>
			{:else}
				<span></span>
			{/if}
		{/each}
	</div>
</section>
