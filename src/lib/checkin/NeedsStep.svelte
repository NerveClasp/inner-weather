<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { t } from '#lib/i18n.svelte.js';
	import { NEEDS } from '#lib/domain/content/inputs.js';
	import { checkIn, stepPosition } from '#lib/machines/checkInSession.svelte.js';
	import StepShell from '#lib/ui/StepShell.svelte';
	import Tile from '#lib/ui/Tile.svelte';

	const pos = $derived(stepPosition('needs'));
	const selected = $derived(checkIn.state.context.needs);
</script>

<StepShell
	step={pos.n}
	total={pos.total}
	title={m.needs_title()}
	subtitle={m.needs_sub()}
	onback={() => checkIn.send({ type: 'BACK' })}
	onnext={() => checkIn.send({ type: 'NEXT' })}
	oncancel={() => checkIn.send({ type: 'CANCEL' })}
>
	<div class="grid gap-2 sm:grid-cols-2">
		{#each NEEDS as need (need.id)}
			<Tile
				icon={need.icon}
				selected={selected.includes(need.id)}
				onclick={() => checkIn.send({ type: 'TOGGLE_NEED', need: need.id })}
			>
				{t(need.label)}
			</Tile>
		{/each}
	</div>
</StepShell>
