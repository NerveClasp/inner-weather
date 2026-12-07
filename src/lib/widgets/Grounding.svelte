<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { t } from '#lib/i18n.svelte.js';
	import { TOOLS } from '#lib/domain/content/tools.js';
	import { BTN_PRIMARY, BTN_QUIET } from '#lib/ui/tones.js';

	const STEPS = TOOLS.grounding54321.steps;
	const COUNTS = [5, 4, 3, 2, 1];

	let stepIndex = $state(0);
	let found = $state(0);

	const finished = $derived(stepIndex >= STEPS.length);
	const target = $derived(COUNTS[stepIndex] ?? 0);

	function foundOne(): void {
		found += 1;
		if (found >= target) {
			stepIndex += 1;
			found = 0;
		}
	}

	function restart(): void {
		stepIndex = 0;
		found = 0;
	}
</script>

<div class="flex flex-col gap-4">
	{#if finished}
		<p class="text-center text-lg text-emerald-200">{m.grounding_done()}</p>
		<button type="button" class={BTN_QUIET} onclick={restart}>{m.grounding_again()}</button>
	{:else}
		<div class="flex justify-center gap-2" aria-hidden="true">
			{#each { length: COUNTS.length }, i (i)}
				<span
					class={[
						'h-1.5 w-6 rounded-full',
						i < stepIndex ? 'bg-emerald-600' : i === stepIndex ? 'bg-zinc-300' : 'bg-zinc-800'
					]}
				></span>
			{/each}
		</div>
		<p class="text-center text-xl font-medium text-zinc-100" aria-live="polite">
			{t(STEPS[stepIndex])}
		</p>
		<div
			class="flex justify-center gap-3"
			aria-label={m.grounding_progress({ n: found, total: target })}
			role="img"
		>
			{#each { length: target }, i (i)}
				<span
					class={[
						'size-4 rounded-full border',
						i < found ? 'border-emerald-500 bg-emerald-500' : 'border-zinc-600'
					]}
				></span>
			{/each}
		</div>
		<button type="button" class={BTN_PRIMARY} onclick={foundOne}>{m.grounding_found()}</button>
	{/if}
</div>
