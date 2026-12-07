<script lang="ts">
	import type { Snippet } from 'svelte';
	import { SELECTED, UNSELECTED } from './tones.js';

	interface Props {
		selected?: boolean;
		/** Classes for the selected state; defaults to a neutral highlight. */
		selectedClass?: string;
		icon?: string;
		hint?: string;
		/** Toggle tiles expose aria-pressed; plain action tiles don't. */
		toggle?: boolean;
		onclick: () => void;
		children: Snippet;
	}

	let {
		selected = false,
		selectedClass = SELECTED,
		icon,
		hint,
		toggle = true,
		onclick,
		children
	}: Props = $props();
</script>

<button
	type="button"
	aria-pressed={toggle ? selected : undefined}
	{onclick}
	class={[
		'flex min-h-14 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors',
		selected ? selectedClass : UNSELECTED
	]}
>
	{#if icon}
		<span class="shrink-0 text-xl leading-none" aria-hidden="true">{icon}</span>
	{/if}
	<span class="flex min-w-0 flex-col">
		<span class="text-[15px] leading-snug font-medium">{@render children()}</span>
		{#if hint}
			<span class="text-xs leading-snug text-zinc-400">{hint}</span>
		{/if}
	</span>
	{#if toggle && selected}
		<span class="ml-auto shrink-0 text-sm text-zinc-300" aria-hidden="true">✓</span>
	{/if}
</button>
