<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { t } from '#lib/i18n.svelte.js';
	import { useMachine } from '#lib/machines/useMachine.svelte.js';
	import { sosMachine } from '#lib/machines/sosMachine.js';
	import { settings } from '#lib/storage/settings.svelte.js';
	import { journal } from '#lib/storage/journal.svelte.js';
	import { TOOLS } from '#lib/domain/content/tools.js';
	import type { SosMode } from '#lib/domain/types.js';
	import Breather from '#lib/widgets/Breather.svelte';
	import Grounding from '#lib/widgets/Grounding.svelte';
	import { BTN_QUIET } from '#lib/ui/tones.js';

	interface Props {
		onclose: () => void;
	}

	let { onclose }: Props = $props();

	const sos = useMachine(sosMachine, { input: { preferGrounding: settings.data.avoidBodyFocus } });
	const openedAt = new Date().toISOString();
	const view = $derived(sos.state.value);

	let dialog = $state<HTMLDivElement>();
	let previouslyFocused: Element | null = null;

	onMount(() => {
		previouslyFocused = document.activeElement;
		dialog?.focus();
		document.body.style.overflow = 'hidden';
	});

	// Logged on teardown so every way out (button, Escape, device Back) records the episode once.
	onDestroy(() => {
		document.body.style.overflow = '';
		if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
		logEpisode();
		sos.stop();
	});

	function logEpisode(): void {
		const ctx = sos.state.context;
		journal.add({
			v: 1,
			id: crypto.randomUUID(),
			timestamp: openedAt,
			kind: 'sos',
			needs: [],
			energy: null,
			valence: null,
			bodyRegions: [],
			sensations: [],
			contextTags: [],
			suggestedEmotions: [],
			confirmedEmotions: [],
			executedTools: ctx.toolsUsed,
			outcome: null,
			wasPanic: true,
			sosMode: ctx.mode,
			note: ''
		});
	}

	function close(): void {
		onclose();
	}

	function onkeydown(event: KeyboardEvent): void {
		if (event.key === 'Escape') close();
	}

	const MODES: { id: SosMode; icon: string; label: () => string; hint: () => string }[] = [
		{
			id: 'overload',
			icon: '🔇',
			label: () => m.sos_mode_overload(),
			hint: () => m.sos_mode_overload_hint()
		},
		{
			id: 'panic',
			icon: '🌊',
			label: () => m.sos_mode_panic(),
			hint: () => m.sos_mode_panic_hint()
		},
		{
			id: 'shutdown',
			icon: '🌑',
			label: () => m.sos_mode_shutdown(),
			hint: () => m.sos_mode_shutdown_hint()
		}
	];
</script>

<svelte:window {onkeydown} />

<div
	bind:this={dialog}
	role="dialog"
	aria-modal="true"
	aria-labelledby="sos-title"
	tabindex="-1"
	class="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-black px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] outline-none"
>
	<div class="mx-auto flex w-full max-w-md flex-1 flex-col">
		<div class="flex min-h-12 items-center justify-between">
			{#if view !== 'landing'}
				<button type="button" class={BTN_QUIET} onclick={() => sos.send({ type: 'HOME' })}>
					← {m.sos_back()}
				</button>
			{:else}
				<span></span>
			{/if}
			<button
				type="button"
				onclick={close}
				class="min-h-12 rounded-xl border border-zinc-800 px-4 text-sm text-zinc-300 hover:border-zinc-600"
			>
				{m.sos_close()}
			</button>
		</div>

		<div class="flex flex-1 flex-col justify-center gap-6 py-6">
			{#if view === 'landing'}
				<h2 id="sos-title" class="text-center text-2xl font-semibold text-zinc-100">
					{m.sos_title()}
				</h2>
				{#if settings.data.avoidBodyFocus}
					<p class="text-center text-zinc-400">{m.sos_landing_sub_nobody()}</p>
				{:else}
					<div class="flex justify-center"><Breather controls={false} size="md" /></div>
					<p class="text-center text-zinc-400">{m.sos_landing_sub()}</p>
				{/if}
				<div class="flex flex-col gap-3">
					{#each MODES as mode (mode.id)}
						<button
							type="button"
							onclick={() => sos.send({ type: 'CHOOSE', mode: mode.id })}
							class="flex min-h-16 items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-950 px-5 text-left hover:border-zinc-600"
						>
							<span class="text-2xl" aria-hidden="true">{mode.icon}</span>
							<span class="flex flex-col">
								<span class="text-lg font-medium text-zinc-100">{mode.label()}</span>
								<span class="text-sm text-zinc-500">{mode.hint()}</span>
							</span>
						</button>
					{/each}
				</div>
			{:else if view === 'breathing'}
				<h2 id="sos-title" class="text-center text-xl font-semibold text-zinc-100">
					{m.sos_breathing_title()}
				</h2>
				<p class="text-center text-zinc-400">{m.sos_breathing_sub()}</p>
				<Breather />
				<p class="text-center text-sm text-zinc-500">{m.sos_cold()}</p>
				<button type="button" class={BTN_QUIET} onclick={() => sos.send({ type: 'USE_GROUNDING' })}>
					{m.sos_switch_grounding()} →
				</button>
			{:else if view === 'grounding'}
				<h2 id="sos-title" class="text-center text-xl font-semibold text-zinc-100">
					{m.sos_grounding_title()}
				</h2>
				<Grounding />
				<p class="text-center text-sm text-zinc-500">{m.sos_cold()}</p>
				{#if !settings.data.avoidBodyFocus}
					<button
						type="button"
						class={BTN_QUIET}
						onclick={() => sos.send({ type: 'USE_BREATHING' })}
					>
						{m.sos_switch_breathing()} →
					</button>
				{/if}
			{:else if view === 'overload'}
				<h2 id="sos-title" class="text-center text-xl font-semibold text-zinc-100">
					{m.sos_overload_title()}
				</h2>
				<p class="text-center text-zinc-400">{m.sos_overload_sub()}</p>
				<ul class="flex flex-col gap-3">
					{#each TOOLS.reduceInput.steps as step, i (i)}
						<li class="rounded-2xl border border-zinc-800 px-5 py-4 text-lg text-zinc-200">
							{t(step)}
						</li>
					{/each}
				</ul>
			{:else if view === 'shutdown'}
				<div class="flex flex-col items-center gap-6 py-10">
					<div
						class="size-3 rounded-full bg-zinc-500 [animation-duration:4s] motion-safe:animate-pulse"
						aria-hidden="true"
					></div>
					<h2 id="sos-title" class="text-center text-2xl font-medium text-zinc-200">
						{m.sos_shutdown_title()}
					</h2>
					<p class="text-center text-zinc-500">{m.sos_shutdown_sub()}</p>
				</div>
			{/if}
		</div>

		<footer
			class="flex flex-col items-center gap-1 border-t border-zinc-900 pt-3 text-center text-xs text-zinc-500"
		>
			<p>{m.sos_crisis()}</p>
			<p>
				{m.sos_crisis_ua()}:
				<a
					class="underline decoration-zinc-700 underline-offset-2 hover:text-zinc-300"
					href="tel:112">112</a
				>
				·
				<a
					class="underline decoration-zinc-700 underline-offset-2 hover:text-zinc-300"
					href="tel:7333">Lifeline Ukraine 7333</a
				>
			</p>
			<p>
				<a
					class="underline decoration-zinc-700 underline-offset-2 hover:text-zinc-300"
					href="https://findahelpline.com"
					target="_blank"
					rel="noopener noreferrer">{m.sos_crisis_other()}</a
				>
			</p>
		</footer>
	</div>
</div>
