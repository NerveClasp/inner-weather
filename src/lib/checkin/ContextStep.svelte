<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { t } from '#lib/i18n.svelte.js';
	import { CONTEXTS } from '#lib/domain/content/inputs.js';
	import { checkIn, stepPosition } from '#lib/machines/checkInSession.svelte.js';
	import StepShell from '#lib/ui/StepShell.svelte';
	import Tile from '#lib/ui/Tile.svelte';

	const pos = $derived(stepPosition('context'));
	const selected = $derived(checkIn.state.context.contextTags);
</script>

<StepShell
	step={pos.n}
	total={pos.total}
	title={m.context_title()}
	subtitle={m.context_sub()}
	onback={() => checkIn.send({ type: 'BACK' })}
	onnext={() => checkIn.send({ type: 'NEXT' })}
	oncancel={() => checkIn.send({ type: 'CANCEL' })}
>
	<div class="grid gap-2 sm:grid-cols-2">
		{#each CONTEXTS as ctx (ctx.id)}
			<Tile
				selected={selected.includes(ctx.id)}
				onclick={() => checkIn.send({ type: 'TOGGLE_CONTEXT', tag: ctx.id })}
			>
				{t(ctx.label)}
			</Tile>
		{/each}
	</div>
</StepShell>
