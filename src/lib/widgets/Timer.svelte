<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { i18n } from '#lib/i18n.svelte.js';
	import { settings } from '#lib/storage/settings.svelte.js';
	import { BTN_SECONDARY, BTN_QUIET } from '#lib/ui/tones.js';

	interface Props {
		seconds: number;
	}

	let { seconds }: Props = $props();

	let remaining = $state<number | null>(null);
	let running = $state(false);

	const done = $derived(remaining === 0);
	const label = $derived(
		new Intl.NumberFormat(i18n.intl, {
			style: 'unit',
			unit: 'minute',
			unitDisplay: 'short'
		}).format(Math.round((seconds / 60) * 10) / 10)
	);

	function format(total: number): string {
		const mm = Math.floor(total / 60);
		const ss = total % 60;
		return `${mm}:${ss.toString().padStart(2, '0')}`;
	}

	$effect(() => {
		if (!running) return;
		const id = setInterval(() => {
			if (remaining === null) return;
			remaining -= 1;
			if (remaining <= 0) {
				remaining = 0;
				running = false;
				if (settings.data.haptics && 'vibrate' in navigator) navigator.vibrate([60, 80, 60]);
			}
		}, 1000);
		return () => clearInterval(id);
	});

	function start(): void {
		remaining = seconds;
		running = true;
	}
</script>

<div class="flex flex-col items-center gap-2">
	{#if remaining === null}
		<button type="button" class={BTN_SECONDARY} onclick={start}
			>⏱ {m.timer_start({ time: label })}</button
		>
	{:else if done}
		<p class="py-2 text-center text-emerald-200" role="status">{m.timer_done()}</p>
		<button type="button" class={BTN_QUIET} onclick={() => (remaining = null)}
			>{m.timer_reset()}</button
		>
	{:else}
		<p class="font-mono text-4xl text-zinc-100 tabular-nums" role="timer">{format(remaining)}</p>
		<div class="flex gap-2">
			<button type="button" class={BTN_QUIET} onclick={() => (running = !running)}>
				{running ? m.timer_pause() : m.timer_resume()}
			</button>
			<button
				type="button"
				class={BTN_QUIET}
				onclick={() => ((remaining = null), (running = false))}
			>
				{m.timer_reset()}
			</button>
		</div>
	{/if}
</div>
