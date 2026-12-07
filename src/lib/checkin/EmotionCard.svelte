<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { t } from '#lib/i18n.svelte.js';
	import { EMOTIONS } from '#lib/domain/content/emotions.js';
	import type { EmotionId } from '#lib/domain/types.js';
	import { settings } from '#lib/storage/settings.svelte.js';
	import { TONES, UNSELECTED } from '#lib/ui/tones.js';

	interface Props {
		id: EmotionId;
		selected: boolean;
		strength?: 'strong' | 'possible';
		ontoggle: () => void;
	}

	let { id, selected, strength, ontoggle }: Props = $props();

	const emotion = $derived(EMOTIONS[id]);
	const tone = $derived(TONES[emotion.tone]);
	let expanded = $state(false);
</script>

<article class={['rounded-2xl border transition-colors', selected ? tone.surface : UNSELECTED]}>
	<button
		type="button"
		aria-pressed={selected}
		onclick={ontoggle}
		class="flex w-full flex-col gap-1.5 px-4 pt-4 pb-3 text-left"
	>
		<span class="flex items-center gap-2">
			<span class={['text-lg font-semibold', selected ? tone.text : 'text-zinc-100']}
				>{t(emotion.name)}</span
			>
			{#if strength}
				<span class={['rounded-full border px-2 py-0.5 text-[11px] font-medium', tone.chip]}>
					{strength === 'strong' ? m.emotions_strong() : m.emotions_possible()}
				</span>
			{/if}
			<span
				class={[
					'ml-auto flex size-6 shrink-0 items-center justify-center rounded-full border text-sm',
					selected ? 'border-zinc-300 bg-zinc-200 text-zinc-900' : 'border-zinc-600'
				]}
				aria-hidden="true">{selected ? '✓' : ''}</span
			>
		</span>
		<span class="text-[15px] leading-snug text-zinc-300">{t(emotion.summary)}</span>
	</button>

	{#if expanded}
		<dl class="flex flex-col gap-2 px-4 pb-2 text-sm leading-relaxed">
			<div>
				<dt class="text-zinc-500">{m.emotions_body_label()}</dt>
				<dd class="text-zinc-300">{t(emotion.body)}</dd>
			</div>
			<div>
				<dt class="text-zinc-500">{m.emotions_purpose_label()}</dt>
				<dd class="text-zinc-300">{t(emotion.purpose)}</dd>
			</div>
			{#if settings.data.nerdMode}
				<dd class="font-mono text-xs text-zinc-500">&gt; {t(emotion.nerd)}</dd>
			{/if}
		</dl>
	{/if}
	<button
		type="button"
		aria-expanded={expanded}
		onclick={() => (expanded = !expanded)}
		class="min-h-11 w-full rounded-b-2xl border-t border-zinc-800/80 px-4 text-left text-sm text-zinc-500 hover:text-zinc-300"
	>
		{expanded ? `▴ ${m.emotions_less()}` : `▾ ${m.emotions_more()}`}
	</button>
</article>
