<script lang="ts">
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { settings } from '#lib/storage/settings.svelte.js';

	interface Props {
		/** Show phase label, counter and pause button. */
		controls?: boolean;
		size?: 'md' | 'lg';
	}

	let { controls = true, size = 'lg' }: Props = $props();

	/**
	 * Cyclic sighing: inhale, short top-up inhale, long exhale (~6 breaths/min).
	 * No breath holds — holds can trigger air hunger during panic.
	 */
	const PHASES = [
		{ id: 'in', ms: 2500, scale: 0.8, label: () => m.breath_in() },
		{ id: 'more', ms: 1000, scale: 1, label: () => m.breath_more() },
		{ id: 'out', ms: 6500, scale: 0.42, label: () => m.breath_out() }
	] as const;

	let index = $state(0);
	let breaths = $state(0);
	let running = $state(true);
	let mounted = $state(false);

	const phase = $derived(PHASES[index]);
	const scale = $derived(mounted ? phase.scale : 0.42);

	onMount(() => {
		// Let the first frame paint at the "empty" size so the first inhale animates.
		const raf = requestAnimationFrame(() => (mounted = true));
		return () => cancelAnimationFrame(raf);
	});

	$effect(() => {
		if (!mounted || !running) return;
		const current = PHASES[index];
		if (settings.data.haptics && 'vibrate' in navigator) {
			navigator.vibrate(current.id === 'out' ? 40 : 15);
		}
		const timer = setTimeout(() => {
			if (index === PHASES.length - 1) {
				breaths += 1;
				index = 0;
			} else {
				index += 1;
			}
		}, current.ms);
		return () => clearTimeout(timer);
	});
</script>

<div class="flex flex-col items-center gap-5">
	<div
		class={['relative flex items-center justify-center', size === 'lg' ? 'size-64' : 'size-44']}
		aria-hidden="true"
	>
		<div class="absolute inset-0 rounded-full border border-emerald-500/15"></div>
		<div class="absolute inset-[18%] rounded-full border border-emerald-500/10"></div>
		{#if settings.reducedMotion}
			<div
				class={[
					'size-full rounded-full bg-emerald-500/25',
					phase.id === 'out' ? 'opacity-40' : 'opacity-100'
				]}
				style="transform: scale(0.7)"
			></div>
		{:else}
			<div
				class="size-full rounded-full bg-emerald-500/25 shadow-[0_0_80px_-10px] shadow-emerald-500/30 ease-in-out"
				style="transform: scale({scale}); transition-property: transform; transition-duration: {running
					? phase.ms
					: 300}ms"
			></div>
		{/if}
		{#if controls}
			<span class="absolute text-lg font-medium text-emerald-100">{phase.label()}</span>
		{/if}
	</div>

	{#if controls}
		<div class="flex items-center gap-4 text-sm text-zinc-400">
			<span>{m.breath_count({ n: breaths })}</span>
			<button
				type="button"
				onclick={() => (running = !running)}
				class="min-h-12 rounded-xl border border-zinc-800 px-4 text-zinc-300 hover:border-zinc-600"
			>
				{running ? m.breath_pause() : m.breath_resume()}
			</button>
		</div>
	{/if}
</div>
