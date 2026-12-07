<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { t } from '#lib/i18n.svelte.js';
	import { NEEDS } from '#lib/domain/content/inputs.js';
	import { toQuadrant } from '#lib/domain/infer.js';
	import { personalScore, rankTools } from '#lib/domain/recommend.js';
	import type { Outcome } from '#lib/domain/types.js';
	import { checkIn, stepPosition } from '#lib/machines/checkInSession.svelte.js';
	import { journal } from '#lib/storage/journal.svelte.js';
	import { settings } from '#lib/storage/settings.svelte.js';
	import StepShell from '#lib/ui/StepShell.svelte';
	import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY } from '#lib/ui/tones.js';
	import ToolCard from './ToolCard.svelte';

	const pos = $derived(stepPosition('action'));
	const ctx = $derived(checkIn.state.context);
	const needFixes = $derived(NEEDS.filter((n) => ctx.needs.includes(n.id)));

	const input = $derived({
		emotions: ctx.confirmedEmotions,
		quadrant: toQuadrant(ctx.energy, ctx.valence),
		avoidBodyFocus: settings.data.avoidBodyFocus,
		history: journal.entries
	});
	const ranked = $derived(rankTools(input));
	const personalised = $derived(ranked.some((id) => personalScore(id, input) !== 0));

	let cursor = $state(0);
	let asking = $state(false);
	const toolId = $derived(ranked[cursor % ranked.length]);

	function another(): void {
		cursor += 1;
		asking = false;
	}

	function finish(outcome: Outcome | null, tried: boolean): void {
		checkIn.send({ type: 'FINISH', outcome, tool: tried ? toolId : null });
	}
</script>

<StepShell
	step={pos.n}
	total={pos.total}
	title={m.action_title()}
	onback={() => checkIn.send({ type: 'BACK' })}
	oncancel={() => checkIn.send({ type: 'CANCEL' })}
>
	{#if needFixes.length > 0}
		<section class="flex flex-col gap-2 rounded-2xl border border-sky-900/60 bg-sky-950/20 p-4">
			<h2 class="font-semibold text-sky-200">{m.action_needs_title()}</h2>
			<ul class="flex flex-col gap-2">
				{#each needFixes as need (need.id)}
					<li class="flex gap-3 text-[15px] leading-relaxed text-zinc-200">
						<span aria-hidden="true">{need.icon}</span>
						<span>{t(need.fix)}</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#key toolId}
		<ToolCard id={toolId} />
	{/key}

	<p class="flex justify-between text-xs text-zinc-500">
		<span>{personalised ? m.action_learned() : ''}</span>
		<span>{m.action_count({ n: (cursor % ranked.length) + 1, total: ranked.length })}</span>
	</p>

	{#snippet footer()}
		{#if asking}
			<h2 class="text-center text-lg font-semibold text-zinc-100">{m.action_how()}</h2>
			<div class="grid grid-cols-3 gap-2">
				<button type="button" class={BTN_SECONDARY} onclick={() => finish('better', true)}
					>🙂 {m.outcome_better()}</button
				>
				<button type="button" class={BTN_SECONDARY} onclick={() => finish('same', true)}
					>😐 {m.outcome_same()}</button
				>
				<button type="button" class={BTN_SECONDARY} onclick={() => finish('worse', true)}
					>🙁 {m.outcome_worse()}</button
				>
			</div>
		{:else}
			<button type="button" class={BTN_PRIMARY} onclick={() => (asking = true)}
				>{m.action_done()}</button
			>
			<button type="button" class={BTN_SECONDARY} onclick={another}>↻ {m.action_another()}</button>
		{/if}
		<button type="button" class={BTN_QUIET} onclick={() => finish(null, false)}
			>{m.action_skip()}</button
		>
	{/snippet}
</StepShell>
