<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { t } from '#lib/i18n.svelte.js';
	import { BODY_REGIONS, SENSATIONS } from '#lib/domain/content/inputs.js';
	import type { BodyRegionId } from '#lib/domain/types.js';
	import { checkIn, stepPosition } from '#lib/machines/checkInSession.svelte.js';
	import StepShell from '#lib/ui/StepShell.svelte';
	import Tile from '#lib/ui/Tile.svelte';
	import BodyFigure from './BodyFigure.svelte';

	const pos = $derived(stepPosition('body'));
	const ctx = $derived(checkIn.state.context);

	function toggleRegion(region: BodyRegionId): void {
		checkIn.send({ type: 'TOGGLE_REGION', region });
	}
</script>

<StepShell
	step={pos.n}
	total={pos.total}
	title={m.body_title()}
	subtitle={m.body_sub()}
	onback={() => checkIn.send({ type: 'BACK' })}
	onnext={() => checkIn.send({ type: 'NEXT' })}
	oncancel={() => checkIn.send({ type: 'CANCEL' })}
>
	<BodyFigure selected={ctx.bodyRegions} ontoggle={toggleRegion} />

	<div class="grid grid-cols-2 gap-2" role="group" aria-label={m.body_title()}>
		{#each BODY_REGIONS as region (region.id)}
			<Tile selected={ctx.bodyRegions.includes(region.id)} onclick={() => toggleRegion(region.id)}>
				{t(region.label)}
			</Tile>
		{/each}
	</div>

	<h2 class="mt-3 text-xl font-semibold text-zinc-50">{m.body_sensations_title()}</h2>
	<div class="grid grid-cols-2 gap-2" role="group" aria-label={m.body_sensations_title()}>
		{#each SENSATIONS as sensation (sensation.id)}
			<Tile
				icon={sensation.icon}
				selected={ctx.sensations.includes(sensation.id)}
				onclick={() => checkIn.send({ type: 'TOGGLE_SENSATION', sensation: sensation.id })}
			>
				{t(sensation.label)}
			</Tile>
		{/each}
	</div>

	<p class="text-sm text-zinc-500">{m.body_nothing_hint()}</p>
</StepShell>
