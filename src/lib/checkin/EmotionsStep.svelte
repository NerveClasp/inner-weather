<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { guessEmotions } from '#lib/domain/infer.js';
	import { EMOTION_IDS, type EmotionId } from '#lib/domain/types.js';
	import { checkIn, stepPosition } from '#lib/machines/checkInSession.svelte.js';
	import StepShell from '#lib/ui/StepShell.svelte';
	import { BTN_PRIMARY, BTN_QUIET } from '#lib/ui/tones.js';
	import EmotionCard from './EmotionCard.svelte';

	const pos = $derived(stepPosition('emotions'));
	const ctx = $derived(checkIn.state.context);
	const guesses = $derived(guessEmotions(ctx));
	const guessedIds = $derived(new Set(guesses.map((g) => g.id)));
	const others = $derived(EMOTION_IDS.filter((id) => !guessedIds.has(id)));

	// Open the full list straight away when there's nothing to suggest,
	// or when the person previously confirmed something outside the guesses.
	const initial = checkIn.state.context;
	const initialGuesses = guessEmotions(initial).map((g) => g.id);
	let showAll = $state(
		initialGuesses.length === 0 ||
			initial.confirmedEmotions.some((id) => !initialGuesses.includes(id))
	);

	function toggle(emotion: EmotionId): void {
		checkIn.send({ type: 'TOGGLE_EMOTION', emotion });
	}
</script>

<StepShell
	step={pos.n}
	total={pos.total}
	title={guesses.length > 0 ? m.emotions_title() : m.emotions_none_title()}
	subtitle={guesses.length > 0 ? m.emotions_sub() : m.emotions_none_sub()}
	onback={() => checkIn.send({ type: 'BACK' })}
	oncancel={() => checkIn.send({ type: 'CANCEL' })}
>
	{#if ctx.needs.length > 0}
		<p
			class="rounded-2xl border border-sky-900/60 bg-sky-950/30 px-4 py-3 text-sm leading-relaxed text-sky-200"
		>
			{m.emotions_needs_reminder()}
		</p>
	{/if}

	{#if guesses.length > 0}
		<div class="flex flex-col gap-3">
			{#each guesses as guess (guess.id)}
				<EmotionCard
					id={guess.id}
					strength={guess.strength}
					selected={ctx.confirmedEmotions.includes(guess.id)}
					ontoggle={() => toggle(guess.id)}
				/>
			{/each}
		</div>
		<button
			type="button"
			class={BTN_QUIET}
			aria-expanded={showAll}
			onclick={() => (showAll = !showAll)}
		>
			{showAll ? m.emotions_hide_all() : m.emotions_show_all()}
		</button>
	{/if}

	{#if showAll}
		{#if guesses.length > 0}
			<h2 class="text-lg font-semibold text-zinc-200">{m.emotions_all_title()}</h2>
		{/if}
		<div class="flex flex-col gap-3">
			{#each others as id (id)}
				<EmotionCard
					{id}
					selected={ctx.confirmedEmotions.includes(id)}
					ontoggle={() => toggle(id)}
				/>
			{/each}
		</div>
	{/if}

	{#snippet footer()}
		<button type="button" class={BTN_PRIMARY} onclick={() => checkIn.send({ type: 'NEXT' })}>
			{ctx.confirmedEmotions.length > 0 ? m.emotions_continue() : m.emotions_continue_unknown()} →
		</button>
	{/snippet}
</StepShell>
