<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { t } from '#lib/i18n.svelte.js';
	import { ENERGY_LABELS, VALENCE_LABELS } from '#lib/domain/content/inputs.js';
	import { ENERGY_LEVELS, VALENCES } from '#lib/domain/types.js';
	import { checkIn, stepPosition } from '#lib/machines/checkInSession.svelte.js';
	import StepShell from '#lib/ui/StepShell.svelte';
	import Tile from '#lib/ui/Tile.svelte';

	const pos = $derived(stepPosition('feel'));
	const ctx = $derived(checkIn.state.context);
</script>

<StepShell
	step={pos.n}
	total={pos.total}
	title={m.feel_energy_title()}
	subtitle={m.feel_hint()}
	onback={() => checkIn.send({ type: 'BACK' })}
	onnext={() => checkIn.send({ type: 'NEXT' })}
	oncancel={() => checkIn.send({ type: 'CANCEL' })}
>
	<div class="flex flex-col gap-2" role="group" aria-label={m.feel_energy_title()}>
		{#each ENERGY_LEVELS as level (level)}
			{@const info = ENERGY_LABELS[level]}
			<Tile
				icon={info.icon}
				hint={t(info.hint)}
				selected={ctx.energy === level}
				onclick={() =>
					checkIn.send({ type: 'SET_ENERGY', energy: ctx.energy === level ? null : level })}
			>
				{t(info.label)}
			</Tile>
		{/each}
		<Tile
			icon="❔"
			selected={ctx.energy === null}
			onclick={() => checkIn.send({ type: 'SET_ENERGY', energy: null })}
		>
			{m.common_cant_tell()}
		</Tile>
	</div>

	<h2 class="mt-3 text-xl font-semibold text-zinc-50">{m.feel_valence_title()}</h2>
	<div class="grid grid-cols-2 gap-2" role="group" aria-label={m.feel_valence_title()}>
		{#each VALENCES as valence (valence)}
			{@const info = VALENCE_LABELS[valence]}
			<Tile
				icon={info.icon}
				selected={ctx.valence === valence}
				onclick={() =>
					checkIn.send({ type: 'SET_VALENCE', valence: ctx.valence === valence ? null : valence })}
			>
				{t(info.label)}
			</Tile>
		{/each}
		<div class="col-span-2">
			<Tile
				icon="❔"
				selected={ctx.valence === null}
				onclick={() => checkIn.send({ type: 'SET_VALENCE', valence: null })}
			>
				{m.common_cant_tell()}
			</Tile>
		</div>
	</div>
</StepShell>
