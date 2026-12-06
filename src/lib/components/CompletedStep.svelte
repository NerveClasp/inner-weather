<script lang="ts">
	import type { EmotionId, SensorId } from '../types.js';
	import { EMOTION_PROFILES, SENSORS } from '../domain/somaticMap.js';

	interface Props {
		detectedEmotion: EmotionId;
		selectedSensors: SensorId[];
		selectedContextTags: string[];
		executedAction: string;
		wasPanic: boolean;
		onRestart: () => void;
		onViewHistory: () => void;
	}

	let {
		detectedEmotion,
		selectedSensors,
		selectedContextTags,
		executedAction,
		wasPanic,
		onRestart,
		onViewHistory
	}: Props = $props();

	let profile = $derived(EMOTION_PROFILES[detectedEmotion]);
</script>

<div class="space-y-6 text-center py-4">
	<!-- Success Badge -->
	<div class="w-16 h-16 mx-auto rounded-2xl bg-emerald-950/80 border-2 border-emerald-500 flex items-center justify-center text-3xl shadow-xl shadow-emerald-950/60">
		💾
	</div>

	<div class="space-y-2">
		<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-300 font-mono text-xs font-semibold">
			<span class="w-2 h-2 rounded-full bg-emerald-400"></span>
			COMMITTED_TO_SSD [SUCCESS]
		</div>
		<h2 class="text-2xl sm:text-3xl font-extrabold text-zinc-100 tracking-tight">
			Чекін успішно зафіксовано
		</h2>
		<p class="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
			Тілесний імпульс переведено у системний запис. Оперативна памʼять розвантажена, ти повернув контроль.
		</p>
	</div>

	<!-- Snapshot Card -->
	<div class="max-w-md mx-auto p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 text-left space-y-2.5 font-mono text-xs">
		<div class="flex justify-between items-center border-b border-zinc-800 pb-2">
			<span class="text-zinc-400">СТАН:</span>
			<span class="font-bold text-zinc-200">{wasPanic ? '🚨 SOS / ' : ''}{profile.title}</span>
		</div>
		<div class="flex justify-between items-center border-b border-zinc-800 pb-2">
			<span class="text-zinc-400">КОД:</span>
			<span class="text-zinc-300">{profile.systemCode}</span>
		</div>
		<div class="border-b border-zinc-800 pb-2">
			<span class="text-zinc-400 block mb-1">СЕНСОРИ:</span>
			<div class="flex flex-wrap gap-1 font-sans">
				{#each selectedSensors as sId (sId)}
					{@const sObj = SENSORS.find((s) => s.id === sId)}
					<span class="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-300 text-[11px]">
						{sObj?.label ?? sId}
					</span>
				{/each}
			</div>
		</div>
		<div>
			<span class="text-zinc-400 block mb-1">ВИКОНАНО:</span>
			<span class="font-sans text-emerald-300 font-semibold">{executedAction}</span>
		</div>
	</div>

	<!-- Action Buttons -->
	<div class="pt-4 max-w-md mx-auto flex flex-col gap-2.5">
		<button
			type="button"
			onclick={onRestart}
			class="w-full min-h-[56px] px-4 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-mono text-sm sm:text-base font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-98 transition-all shadow-lg shadow-cyan-950/50"
		>
			<span>Почати новий дебаг</span>
		</button>
		<button
			type="button"
			onclick={onViewHistory}
			class="w-full min-h-[52px] px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-mono text-xs sm:text-sm font-semibold flex items-center justify-center cursor-pointer active:scale-98 transition-all"
		>
			Відкрити журнал чекінів
		</button>
	</div>
</div>
