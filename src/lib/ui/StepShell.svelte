<script lang="ts">
	import type { Snippet } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { BTN_PRIMARY } from './tones.js';

	interface Props {
		step: number;
		total: number;
		title: string;
		subtitle?: string;
		nextLabel?: string;
		onback: () => void;
		onnext?: () => void;
		oncancel: () => void;
		children: Snippet;
		/** Replaces the default Next button (e.g. multiple actions). */
		footer?: Snippet;
	}

	let {
		step,
		total,
		title,
		subtitle,
		nextLabel,
		onback,
		onnext,
		oncancel,
		children,
		footer
	}: Props = $props();

	let heading = $state<HTMLHeadingElement>();

	// Move focus to the step title so screen readers announce each new step.
	$effect(() => {
		heading?.focus({ preventScroll: true });
		window.scrollTo({ top: 0 });
	});
</script>

<section class="flex flex-col gap-5" aria-labelledby="step-title">
	<div class="flex items-center justify-between gap-2">
		<button
			type="button"
			onclick={onback}
			class="-ml-2 min-h-12 rounded-xl px-3 text-sm text-zinc-400 hover:text-zinc-200"
		>
			← {m.common_back()}
		</button>
		<div
			class="flex items-center gap-1.5"
			aria-label={m.common_step({ n: step, total })}
			role="img"
		>
			{#each { length: total }, i (i)}
				<span
					class={[
						'h-1.5 rounded-full transition-all',
						i + 1 === step
							? 'w-5 bg-zinc-300'
							: i + 1 < step
								? 'w-1.5 bg-zinc-500'
								: 'w-1.5 bg-zinc-800'
					]}
				></span>
			{/each}
		</div>
		<button
			type="button"
			onclick={oncancel}
			class="-mr-2 min-h-12 rounded-xl px-3 text-sm text-zinc-500 hover:text-zinc-300"
		>
			{m.common_cancel()}
		</button>
	</div>

	<header class="flex flex-col gap-1.5">
		<h1
			id="step-title"
			bind:this={heading}
			tabindex="-1"
			class="text-2xl font-semibold text-zinc-50 outline-none"
		>
			{title}
		</h1>
		{#if subtitle}
			<p class="text-[15px] leading-relaxed text-zinc-400">{subtitle}</p>
		{/if}
	</header>

	{@render children()}

	<div class="mt-2 flex flex-col gap-3">
		{#if footer}
			{@render footer()}
		{:else if onnext}
			<button type="button" onclick={onnext} class={BTN_PRIMARY}>
				{nextLabel ?? m.common_next()} →
			</button>
		{/if}
	</div>
</section>
