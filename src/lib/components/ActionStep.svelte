<script lang="ts">
	import type { EmotionId } from '../types.js';
	import { EMOTION_PROFILES } from '../domain/somaticMap.js';

	interface Props {
		detectedEmotion: EmotionId;
		onDone: () => void;
		onBack: () => void;
	}

	let { detectedEmotion, onDone, onBack }: Props = $props();

	let profile = $derived(EMOTION_PROFILES[detectedEmotion]);
	let isShameOrRsd = $derived(detectedEmotion === 'shame' || detectedEmotion === 'rsd');

	let firewallMyActions = $state(false);
	let firewallOthersNoise = $state(false);
</script>

<div class="space-y-6">
	<!-- Section Header -->
	<div class="space-y-1.5">
		<div class="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-wider">
			<span class="w-2 h-2 rounded-full bg-cyan-400"></span>
			Команда на виконання: Одна дія
		</div>
		<h2 class="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">
			{profile.action.title}
		</h2>
		<p class="text-xs sm:text-sm text-zinc-400 leading-relaxed">
			Ніяких абстрактних порад. Тільки системний алгоритм дій для соматичного контуру прямо зараз:
		</p>
	</div>

	<!-- Action Card -->
	<div class="p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-4 shadow-xl">
		<!-- Command Banner -->
		<div class="flex items-center justify-between gap-2 bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 font-mono text-xs">
			<span class="text-zinc-400">COMMAND:</span>
			<span class="font-bold text-cyan-400">{profile.action.command}</span>
		</div>

		<!-- Steps List -->
		<div class="space-y-3">
			{#each profile.action.steps as step, idx (idx)}
				<div class="flex items-start gap-3 p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
					<span class="w-6 h-6 rounded-full bg-zinc-800 text-zinc-300 font-mono text-xs flex items-center justify-center font-bold shrink-0 mt-0.5">
						{idx + 1}
					</span>
					<p class="text-sm sm:text-base text-zinc-200 leading-relaxed font-sans">
						{step}
					</p>
				</div>
			{/each}
		</div>

		<!-- Interactive Micro-Widget: Guilt Splitter / Firewall (if shame or rsd) -->
		{#if isShameOrRsd}
			<div class="mt-4 p-4 rounded-xl border border-violet-900/60 bg-violet-950/20 space-y-3">
				<div class="flex items-center gap-2 font-mono text-xs uppercase text-violet-300 font-bold">
					<span>🛡</span>
					<span>Фаєрвол відповідальності (Guilt Splitter)</span>
				</div>
				<p class="text-xs text-zinc-400">
					Активуй фільтр, щоб зупинити проникнення чужого почуття провини:
				</p>
				<div class="space-y-2">
					<button
						type="button"
						onclick={() => (firewallMyActions = !firewallMyActions)}
						class="w-full min-h-[50px] p-2.5 rounded-lg border text-left text-xs sm:text-sm flex items-center gap-3 transition-colors cursor-pointer {firewallMyActions
							? 'border-violet-600 bg-violet-950/50 text-violet-200'
							: 'border-zinc-800 bg-zinc-950/70 text-zinc-300'}"
					>
						<span class="text-base">{firewallMyActions ? '✅' : '⬜'}</span>
						<span>Я несу відповідальність лише за свої прямі обовʼязки та діла</span>
					</button>
					<button
						type="button"
						onclick={() => (firewallOthersNoise = !firewallOthersNoise)}
						class="w-full min-h-[50px] p-2.5 rounded-lg border text-left text-xs sm:text-sm flex items-center gap-3 transition-colors cursor-pointer {firewallOthersNoise
							? 'border-violet-600 bg-violet-950/50 text-violet-200'
							: 'border-zinc-800 bg-zinc-950/70 text-zinc-300'}"
					>
						<span class="text-base">{firewallOthersNoise ? '✅' : '⬜'}</span>
						<span>Чужі інвалідації, образи й маніпуляції — це чужий системний збій, а не мій</span>
					</button>
				</div>
			</div>
		{/if}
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
			onclick={onDone}
			class="min-h-[56px] sm:w-2/3 px-4 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-mono text-sm sm:text-base font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-98 transition-all shadow-lg shadow-cyan-950/50"
		>
			<span>✅ Команду виконано (Записати в лог)</span>
		</button>
	</div>
</div>
