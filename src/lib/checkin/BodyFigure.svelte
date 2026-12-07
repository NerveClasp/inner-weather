<script lang="ts">
	import { BODY_REGION_IDS, type BodyRegionId } from '#lib/domain/types.js';

	interface Props {
		selected: readonly BodyRegionId[];
		ontoggle: (region: BodyRegionId) => void;
	}

	let { selected, ontoggle }: Props = $props();

	const whole = $derived(selected.includes('wholeBody'));

	function handleClick(event: MouseEvent): void {
		if (!(event.target instanceof Element)) return;
		const region = event.target.closest('[data-region]')?.getAttribute('data-region');
		if (region && (BODY_REGION_IDS as readonly string[]).includes(region))
			ontoggle(region as BodyRegionId);
	}

	function fill(region: BodyRegionId): string {
		return selected.includes(region) || whole
			? 'fill-emerald-500/45 stroke-emerald-300/70'
			: 'fill-zinc-800/80 stroke-zinc-700 hover:fill-zinc-700';
	}
</script>

<!--
	Decorative mirror of the region list below (which is the accessible control).
	Hidden from assistive tech; pointer users can tap regions directly.
-->
<svg
	onclick={handleClick}
	viewBox="0 0 200 400"
	class="mx-auto h-72 w-auto touch-manipulation select-none"
	aria-hidden="true"
	stroke-width="1.5"
>
	<defs>
		<clipPath id="head-clip"><circle cx="100" cy="44" r="30" /></clipPath>
	</defs>

	{#if whole}
		<rect
			x="18"
			y="6"
			width="164"
			height="388"
			rx="40"
			class="fill-emerald-500/10 stroke-emerald-400/30"
		/>
	{/if}

	<g class="cursor-pointer transition-colors">
		<g clip-path="url(#head-clip)">
			<rect x="60" y="10" width="80" height="27" class={fill('head')} data-region="head" />
			<rect x="60" y="37" width="80" height="15" class={fill('eyesEars')} data-region="eyesEars" />
			<rect x="60" y="52" width="80" height="25" class={fill('faceJaw')} data-region="faceJaw" />
		</g>
		<!-- ears -->
		<rect
			x="64"
			y="38"
			width="7"
			height="13"
			rx="3"
			class={fill('eyesEars')}
			data-region="eyesEars"
		/>
		<rect
			x="129"
			y="38"
			width="7"
			height="13"
			rx="3"
			class={fill('eyesEars')}
			data-region="eyesEars"
		/>

		<rect x="89" y="76" width="22" height="16" rx="4" class={fill('throat')} data-region="throat" />
		<path
			d="M58 112 Q60 94 89 92 L111 92 Q140 94 142 112 Z"
			class={fill('shouldersNeck')}
			data-region="shouldersNeck"
		/>
		<rect x="62" y="114" width="76" height="56" rx="10" class={fill('chest')} data-region="chest" />
		<rect
			x="66"
			y="172"
			width="68"
			height="54"
			rx="12"
			class={fill('stomach')}
			data-region="stomach"
		/>

		<g data-region="armsHands">
			<rect
				x="34"
				y="112"
				width="22"
				height="118"
				rx="11"
				transform="rotate(8 45 112)"
				class={fill('armsHands')}
			/>
			<rect
				x="144"
				y="112"
				width="22"
				height="118"
				rx="11"
				transform="rotate(-8 155 112)"
				class={fill('armsHands')}
			/>
			<ellipse cx="30" cy="242" rx="12" ry="15" class={fill('armsHands')} />
			<ellipse cx="170" cy="242" rx="12" ry="15" class={fill('armsHands')} />
		</g>

		<g data-region="legsFeet">
			<rect x="68" y="228" width="28" height="140" rx="13" class={fill('legsFeet')} />
			<rect x="104" y="228" width="28" height="140" rx="13" class={fill('legsFeet')} />
			<ellipse cx="80" cy="378" rx="17" ry="9" class={fill('legsFeet')} />
			<ellipse cx="120" cy="378" rx="17" ry="9" class={fill('legsFeet')} />
		</g>
	</g>
</svg>
