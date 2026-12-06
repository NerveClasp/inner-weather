<script lang="ts">
	import type { SensorId } from '../types.js';
	import { SENSORS } from '../domain/somaticMap.js';

	interface Props {
		selectedSensors: SensorId[];
		onToggleSensor: (id: SensorId) => void;
		onConfirm: () => void;
	}

	let { selectedSensors, onToggleSensor, onConfirm }: Props = $props();

	let hasSelection = $derived(selectedSensors.length > 0);
</script>

<div class="space-y-6">
	<!-- Section Header -->
	<div class="space-y-1.5">
		<div class="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-wider">
			<span class="w-2 h-2 rounded-full bg-cyan-400"></span>
			Крок 1/3: Опитування апаратних датчиків
		</div>
		<h2 class="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">
			Що кажуть фізичні датчики тіла?
		</h2>
		<p class="text-xs sm:text-sm text-zinc-400 leading-relaxed">
			Не питай себе «що я відчуваю» (це викличе зависання). Просто перевір фізичні сенсори. Вибери один або кілька:
		</p>
	</div>

	<!-- Sensors Grid -->
	<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
		{#each SENSORS as sensor (sensor.id)}
			{@const isSelected = selectedSensors.includes(sensor.id)}
			<button
				type="button"
				onclick={() => onToggleSensor(sensor.id)}
				class="w-full min-h-[68px] p-3.5 rounded-xl border text-left transition-all duration-150 flex items-start gap-3.5 cursor-pointer active:scale-98 {isSelected
					? 'bg-zinc-850 border-cyan-500 shadow-md shadow-cyan-950/40 text-zinc-100'
					: 'bg-zinc-900/90 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-850/60'}"
			>
				<span class="text-2xl mt-0.5 select-none">{sensor.icon}</span>
				<div class="flex-1 min-w-0">
					<div class="flex items-center justify-between gap-1">
						<span class="font-bold text-sm sm:text-base leading-snug">{sensor.label}</span>
						<span
							class="w-5 h-5 rounded-md border flex items-center justify-center text-xs font-mono {isSelected
								? 'bg-cyan-500 border-cyan-400 text-zinc-950 font-black'
								: 'border-zinc-700 bg-zinc-950/60 text-transparent'}"
						>
							✓
						</span>
					</div>
					<p class="text-xs text-zinc-400 mt-1 leading-normal">{sensor.physicalSigns}</p>
				</div>
			</button>
		{/each}
	</div>

	<!-- Bottom Action Button -->
	<div class="pt-2">
		<button
			type="button"
			disabled={!hasSelection}
			onclick={onConfirm}
			class="w-full min-h-[56px] px-4 py-3 rounded-xl font-mono text-sm sm:text-base font-bold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98 {hasSelection
				? 'bg-cyan-500 hover:bg-cyan-400 text-zinc-950 shadow-lg shadow-cyan-950/50'
				: 'bg-zinc-900 border border-zinc-800 text-zinc-500 cursor-not-allowed'}"
		>
			<span>Далі: Контекст подій ({selectedSensors.length})</span>
			<span class="text-lg">→</span>
		</button>
		{#if !hasSelection}
			<p class="text-center text-xs text-zinc-500 mt-2 font-mono">
				Вибери хоча б один симптом, щоб перейти до декодування
			</p>
		{/if}
	</div>
</div>
