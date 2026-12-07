<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { t } from '#lib/i18n.svelte.js';
	import { journal } from '#lib/storage/journal.svelte.js';
	import { EMOTIONS } from '#lib/domain/content/emotions.js';
	import { TOOLS } from '#lib/domain/content/tools.js';
	import { CONTEXTS, NEEDS } from '#lib/domain/content/inputs.js';
	import {
		buildReport,
		MIN_CHECKINS,
		type Link,
		type PatternRange,
		type TimeBucket
	} from '#lib/domain/patterns.js';
	import type { SosMode } from '#lib/domain/types.js';
	import { TONES } from '#lib/ui/tones.js';
	import HistoryTabs from '#lib/history/HistoryTabs.svelte';

	let range = $state<PatternRange>('30d');
	const report = $derived(buildReport(journal.entries, range, Date.now()));

	const ranges: { id: PatternRange; label: () => string }[] = [
		{ id: '30d', label: () => m.patterns_range_30d() },
		{ id: 'all', label: () => m.patterns_range_all() }
	];

	const TIME_LABELS: Record<TimeBucket, () => string> = {
		morning: () => m.patterns_time_morning(),
		afternoon: () => m.patterns_time_afternoon(),
		evening: () => m.patterns_time_evening(),
		night: () => m.patterns_time_night()
	};

	const SOS_LABELS: Record<SosMode, () => string> = {
		overload: () => m.sos_mode_overload(),
		panic: () => m.sos_mode_panic(),
		shutdown: () => m.sos_mode_shutdown()
	};

	function triggerLabel(link: Link): string {
		if (link.trigger.kind === 'need') {
			const id = link.trigger.id;
			const need = NEEDS.find((n) => n.id === id);
			return need ? `${need.icon} ${t(need.label)}` : id;
		}
		const id = link.trigger.id;
		const context = CONTEXTS.find((c) => c.id === id);
		return context ? t(context.label) : id;
	}

	const pct = (n: number, of: number) => `${of === 0 ? 0 : Math.round((n / of) * 100)}%`;
	const maxEmotion = $derived(report.emotions[0]?.count ?? 0);
	const maxTime = $derived(Math.max(0, ...report.times.map((s) => s.total)));
	const SECTION = 'flex flex-col gap-3 rounded-2xl border border-zinc-800/80 p-4';
</script>

<section class="flex flex-col gap-6">
	<h1 class="text-2xl font-semibold text-zinc-50">{m.history_title()}</h1>
	<HistoryTabs />

	<div role="group" aria-label={m.patterns_range_label()} class="flex gap-2">
		{#each ranges as r (r.id)}
			<button
				type="button"
				aria-pressed={range === r.id}
				onclick={() => (range = r.id)}
				class={[
					'min-h-11 rounded-full border px-4 text-sm transition-colors',
					range === r.id
						? 'border-zinc-600 bg-zinc-800 text-zinc-50'
						: 'border-zinc-800 text-zinc-400 hover:text-zinc-200'
				]}
			>
				{r.label()}
			</button>
		{/each}
	</div>

	{#if !report.enough}
		<div class="flex flex-col gap-4 rounded-2xl border border-zinc-800 px-4 py-6">
			<p class="text-zinc-300">{m.patterns_not_enough()}</p>
			<div class="flex gap-1.5" aria-hidden="true">
				{#each { length: MIN_CHECKINS }, i (i)}
					<span
						class={[
							'h-2 flex-1 rounded-full',
							i < report.checkins ? 'bg-emerald-500/70' : 'bg-zinc-800'
						]}
					></span>
				{/each}
			</div>
			<p class="text-sm text-zinc-500">
				{m.patterns_progress({ n: report.checkins, total: MIN_CHECKINS })}
			</p>
		</div>
	{:else}
		<p class="text-sm text-zinc-400">
			{m.patterns_totals({ checkins: report.checkins, sos: report.sos })}
		</p>

		<section class={SECTION}>
			<h2 class="font-medium text-zinc-100">{m.patterns_links_title()}</h2>
			<p class="text-sm text-zinc-500">{m.patterns_links_hint()}</p>
			{#each report.links as link (`${link.trigger.kind}:${link.trigger.id}:${link.target.kind === 'emotion' ? link.target.id : 'u'}`)}
				{@const tone =
					link.target.kind === 'emotion' ? TONES[EMOTIONS[link.target.id].tone] : TONES.slate}
				<div class="flex flex-col gap-2 rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
					<div class="flex flex-wrap items-center gap-2 text-sm">
						<span class="text-zinc-200">{triggerLabel(link)}</span>
						<span class="text-zinc-600" aria-hidden="true">→</span>
						<span class={['rounded-full border px-2.5 py-0.5', tone.chip]}>
							{link.target.kind === 'emotion'
								? t(EMOTIONS[link.target.id].name)
								: m.patterns_unpleasant()}
						</span>
					</div>
					<p class="text-xs text-zinc-500">
						{m.patterns_link_count({ together: link.together, of: link.of })}
					</p>
				</div>
			{:else}
				<p class="text-sm text-zinc-400">{m.patterns_links_empty()}</p>
			{/each}
		</section>

		<section class={SECTION}>
			<h2 class="font-medium text-zinc-100">{m.patterns_tools_title()}</h2>
			{#each report.tools as tool (tool.id)}
				<div class="flex flex-col gap-1.5">
					<div class="flex items-baseline justify-between gap-3 text-sm">
						<span class="text-zinc-200">{t(TOOLS[tool.id].title)}</span>
						{#if tool.tries === 1}
							<span class="shrink-0 text-xs text-zinc-500">{m.patterns_tools_once()}</span>
						{/if}
					</div>
					<div class="flex h-2 overflow-hidden rounded-full bg-zinc-800" aria-hidden="true">
						<span class="bg-emerald-500/70" style:width={pct(tool.better, tool.tries)}></span>
						<span class="bg-zinc-500/60" style:width={pct(tool.same, tool.tries)}></span>
						<span class="bg-rose-500/70" style:width={pct(tool.worse, tool.tries)}></span>
					</div>
					<p class="text-xs text-zinc-500">
						<span class="text-emerald-300/90">{m.outcome_better()}: {tool.better}</span> ·
						{m.outcome_same()}: {tool.same} ·
						<span class="text-rose-300/90">{m.outcome_worse()}: {tool.worse}</span>
					</p>
				</div>
			{:else}
				<p class="text-sm text-zinc-400">{m.patterns_tools_empty()}</p>
			{/each}
		</section>

		<section class={SECTION}>
			<h2 class="font-medium text-zinc-100">{m.patterns_felt_title()}</h2>
			{#each report.emotions as row (row.id)}
				{@const emotion = EMOTIONS[row.id]}
				<div class="grid grid-cols-[minmax(0,10rem)_1fr_2rem] items-center gap-3 text-sm">
					<span class={['leading-tight', TONES[emotion.tone].text]}>{t(emotion.name)}</span>
					<div class="h-2 rounded-full bg-zinc-800" aria-hidden="true">
						<div
							class={['h-2 rounded-full', TONES[emotion.tone].dot]}
							style:width={pct(row.count, maxEmotion)}
						></div>
					</div>
					<span class="text-right text-zinc-400 tabular-nums">{row.count}</span>
				</div>
			{:else}
				<p class="text-sm text-zinc-400">{m.patterns_felt_empty()}</p>
			{/each}
			{#if report.unnamed > 0}
				<p class="text-xs text-zinc-500">{m.patterns_unnamed({ n: report.unnamed })}</p>
			{/if}
		</section>

		<section class={SECTION}>
			<h2 class="font-medium text-zinc-100">{m.patterns_time_title()}</h2>
			{#each report.times as slot (slot.bucket)}
				<div class="grid grid-cols-[5.5rem_1fr] items-center gap-3 text-sm">
					<span class="text-zinc-300">{TIME_LABELS[slot.bucket]()}</span>
					<div class="flex flex-col gap-1">
						<div class="flex h-2 rounded-full bg-zinc-800" aria-hidden="true">
							<div
								class="flex h-2 overflow-hidden rounded-full"
								style:width={pct(slot.total, maxTime)}
							>
								<span class="bg-amber-500/70" style:width={pct(slot.tough, slot.total)}></span>
								<span class="flex-1 bg-zinc-500/50"></span>
							</div>
						</div>
						<span class="text-xs text-zinc-500">
							{m.patterns_time_count({ tough: slot.tough, total: slot.total })}
						</span>
					</div>
				</div>
			{/each}
			<p class="text-xs text-zinc-500">{m.patterns_time_hint()}</p>
		</section>

		{#if report.needs.length > 0}
			<section class={SECTION}>
				<h2 class="font-medium text-zinc-100">{m.patterns_needs_title()}</h2>
				<ul class="flex flex-wrap gap-2">
					{#each report.needs.slice(0, 4) as row (row.id)}
						{@const need = NEEDS.find((n) => n.id === row.id)}
						{#if need}
							<li class="rounded-full border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200">
								<span aria-hidden="true">{need.icon}</span>
								{t(need.label)} · {row.count}
							</li>
						{/if}
					{/each}
				</ul>
			</section>
		{/if}

		{#if report.sos > 0}
			<section class={SECTION}>
				<h2 class="font-medium text-zinc-100">{m.patterns_sos_title()}: {report.sos}</h2>
				<ul class="flex flex-wrap gap-2">
					{#each report.sosModes as row (row.mode)}
						<li class={['rounded-full border px-3 py-1.5 text-sm', TONES.rose.chip]}>
							{SOS_LABELS[row.mode]()} · {row.count}
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	{/if}

	<p class="text-xs leading-relaxed text-zinc-500">{m.patterns_disclaimer()}</p>
</section>
