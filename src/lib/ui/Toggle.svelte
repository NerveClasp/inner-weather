<script lang="ts">
	interface Props {
		label: string;
		hint?: string;
		checked: boolean;
		onchange: (value: boolean) => void;
	}

	let { label, hint, checked, onchange }: Props = $props();
</script>

<button
	type="button"
	role="switch"
	aria-checked={checked}
	onclick={() => onchange(!checked)}
	class="flex min-h-14 w-full items-center gap-4 rounded-2xl px-1 py-2 text-left"
>
	<span class="flex flex-1 flex-col gap-0.5">
		<span class="text-[15px] font-medium text-zinc-100">{label}</span>
		{#if hint}<span class="text-sm leading-snug text-zinc-500">{hint}</span>{/if}
	</span>
	<span
		class={[
			'relative h-7 w-12 shrink-0 rounded-full transition-colors',
			checked ? 'bg-emerald-700' : 'bg-zinc-700'
		]}
		aria-hidden="true"
	>
		<span
			class={[
				'absolute top-1 size-5 rounded-full bg-zinc-100 transition-all',
				checked ? 'left-6' : 'left-1'
			]}
		></span>
	</span>
</button>
