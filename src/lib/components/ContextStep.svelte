<script lang="ts">
	import { CONTEXT_TAGS } from '../domain/somaticMap.js';

	interface Props {
		selectedContextTags: string[];
		onToggleTag: (tag: string) => void;
		onProceed: () => void;
		onBack: () => void;
	}

	let { selectedContextTags, onToggleTag, onProceed, onBack }: Props = $props();
</script>

<div class="space-y-6">
	<!-- Section Header -->
	<div class="space-y-1.5">
		<div class="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-wider">
			<span class="w-2 h-2 rounded-full bg-amber-400"></span>
			Крок 2/3: Контекст та зовнішні тригери
		</div>
		<h2 class="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">
			Що відбувалося останні 3–6 годин?
		</h2>
		<p class="text-xs sm:text-sm text-zinc-400 leading-relaxed">
			Вибери чіпси з типовими ситуаціями. Це дозволить мозку не крутити румінацію, а звʼязати симптом із причиною:
		</p>
	</div>

	<!-- Context Chips Grid -->
	<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
		{#each CONTEXT_TAGS as tag (tag)}
			{@const isSelected = selectedContextTags.includes(tag)}
			<button
				type="button"
				onclick={() => onToggleTag(tag)}
				class="w-full min-h-[58px] p-3.5 rounded-xl border text-left transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer active:scale-98 {isSelected
					? 'bg-zinc-850 border-amber-500 text-amber-200 shadow-md shadow-amber-950/40'
					: 'bg-zinc-900/90 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-850/60'}"
			>
				<span class="font-medium text-sm leading-snug">{tag}</span>
				<span
					class="w-5 h-5 rounded-md border flex items-center justify-center text-xs font-mono shrink-0 {isSelected
						? 'bg-amber-500 border-amber-400 text-zinc-950 font-black'
						: 'border-zinc-700 bg-zinc-950/60 text-transparent'}"
				>
					✓
				</span>
			</button>
		{/each}
	</div>

	<!-- Bottom Action Buttons -->
	<div class="pt-2 flex flex-col sm:flex-row gap-2.5">
		<button
			type="button"
			onclick={onBack}
			class="min-h-[56px] sm:w-1/3 px-4 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-mono text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 transition-all"
		>
			<span>← Назад</span>
		</button>

		<button
			type="button"
			onclick={onProceed}
			class="min-h-[56px] sm:w-2/3 px-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-mono text-sm sm:text-base font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-98 transition-all shadow-lg shadow-amber-950/50"
		>
			<span>Декодувати стан</span>
			<span class="text-lg">→</span>
		</button>
	</div>
</div>
