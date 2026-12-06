<script lang="ts">
	import type { EmotionId, SensorId } from '../types.js';
	import { EMOTION_PROFILES, SENSORS } from '../domain/somaticMap.js';

	interface Props {
		detectedEmotion: EmotionId;
		selectedSensors: SensorId[];
		selectedContextTags: string[];
		onOverrideEmotion: (emotion: EmotionId) => void;
		onProceed: () => void;
		onBack: () => void;
	}

	let {
		detectedEmotion,
		selectedSensors,
		selectedContextTags,
		onOverrideEmotion,
		onProceed,
		onBack
	}: Props = $props();

	let currentProfile = $derived(EMOTION_PROFILES[detectedEmotion]);

	let allEmotionKeys: EmotionId[] = ['rage', 'rsd', 'shame', 'overload', 'burnout'];
</script>

<div class="space-y-6">
	<!-- Section Header -->
	<div class="space-y-1.5">
		<div class="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-wider">
			<span class="w-2 h-2 rounded-full bg-emerald-400"></span>
			Крок 3/3: Декодування сигналу
		</div>
		<h2 class="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">
			Результат діагностики системи
		</h2>
		<p class="text-xs sm:text-sm text-zinc-400 leading-relaxed">
			Твій мозок бачив лише System Crash. Ось що насправді відбувається на апаратному рівні:
		</p>
	</div>

	<!-- Main Diagnosis Terminal Card -->
	<div class="p-5 rounded-2xl border-2 {currentProfile.color.border} {currentProfile.color.bg} space-y-4">
		<!-- System Code & Badge -->
		<div class="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
			<span class="font-mono text-xs font-bold px-2.5 py-1 rounded-md border {currentProfile.color.badge}">
				{currentProfile.systemCode}
			</span>
			<span class="text-xs font-mono text-zinc-400">
				Датчики: {selectedSensors.length} | Тригери: {selectedContextTags.length}
			</span>
		</div>

		<!-- Title & Description -->
		<div class="space-y-2">
			<h3 class="text-xl sm:text-2xl font-extrabold {currentProfile.color.text}">
				{currentProfile.title}
			</h3>
			<p class="text-sm sm:text-base text-zinc-200 leading-relaxed">
				{currentProfile.description}
			</p>
		</div>

		<!-- Sensor Breakdown -->
		<div class="bg-zinc-950/70 rounded-xl p-3 border border-zinc-800/80 space-y-2">
			<span class="text-xs font-mono text-zinc-400 uppercase tracking-wider block">
				Зафіксовано датчиками:
			</span>
			<div class="flex flex-wrap gap-1.5">
				{#each selectedSensors as sId (sId)}
					{@const sObj = SENSORS.find((s) => s.id === sId)}
					{#if sObj}
						<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-xs font-mono text-zinc-300">
							<span>{sObj.icon}</span>
							<span>{sObj.label}</span>
						</span>
					{/if}
				{/each}
				{#each selectedContextTags as tag (tag)}
					<span class="inline-flex items-center px-2 py-1 rounded-lg bg-zinc-900/80 border border-zinc-800 text-xs text-zinc-400">
						#{tag}
					</span>
				{/each}
			</div>
		</div>
	</div>

	<!-- Emotion Selector Override (If user disagrees) -->
	<div class="space-y-2">
		<span class="text-xs font-mono text-zinc-400 uppercase tracking-wider block">
			Відчуваєш інший стан? Перемкни вручну:
		</span>
		<div class="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
			{#each allEmotionKeys as emoKey (emoKey)}
				{@const emo = EMOTION_PROFILES[emoKey]}
				{@const isCurrent = emoKey === detectedEmotion}
				<button
					type="button"
					onclick={() => onOverrideEmotion(emoKey)}
					class="min-h-[46px] p-2 rounded-lg border text-xs font-mono text-center transition-all cursor-pointer {isCurrent
						? 'bg-zinc-800 border-zinc-500 font-bold text-zinc-100 shadow-sm'
						: 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'}"
				>
					{emo.title.split('/')[0].trim()}
				</button>
			{/each}
		</div>
	</div>

	<!-- Bottom Buttons -->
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
			class="min-h-[56px] sm:w-2/3 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-mono text-sm sm:text-base font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-98 transition-all shadow-lg shadow-emerald-950/50"
		>
			<span>Отримати команду дії</span>
			<span class="text-lg">→</span>
		</button>
	</div>
</div>
