<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { t } from '#lib/i18n.svelte.js';
	import { TOOLS } from '#lib/domain/content/tools.js';
	import type { ToolId } from '#lib/domain/types.js';
	import Breather from '#lib/widgets/Breather.svelte';
	import Grounding from '#lib/widgets/Grounding.svelte';
	import Timer from '#lib/widgets/Timer.svelte';

	interface Props {
		id: ToolId;
	}

	let { id }: Props = $props();
	const tool = $derived(TOOLS[id]);
</script>

<article class="flex flex-col gap-4 rounded-2xl border border-emerald-900/60 bg-emerald-950/20 p-5">
	<header class="flex flex-col gap-1.5">
		<h2 class="text-xl font-semibold text-emerald-100">{t(tool.title)}</h2>
		<p class="text-[15px] leading-relaxed text-zinc-300">{t(tool.why)}</p>
	</header>

	{#if tool.widget === 'breathing'}
		<Breather />
		<ol class="flex list-decimal flex-col gap-1 pl-5 text-sm text-zinc-400">
			{#each tool.steps as step, i (i)}
				<li>{t(step)}</li>
			{/each}
		</ol>
	{:else if tool.widget === 'grounding'}
		<Grounding />
	{:else}
		<ol class="flex flex-col gap-2.5">
			{#each tool.steps as step, i (i)}
				<li class="flex gap-3 text-[15px] leading-relaxed text-zinc-200">
					<span
						class="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-900/60 text-xs text-emerald-200"
						aria-hidden="true">{i + 1}</span
					>
					<span>{t(step)}</span>
				</li>
			{/each}
		</ol>
		{#if tool.widget === 'timer' && tool.durationSec}
			<Timer seconds={tool.durationSec} />
		{/if}
	{/if}

	{#if tool.caution}
		<p
			class="rounded-xl border border-amber-900/60 bg-amber-950/30 px-3 py-2 text-sm text-amber-200"
		>
			<strong class="font-semibold">{m.action_caution()}:</strong>
			{t(tool.caution)}
		</p>
	{/if}
</article>
