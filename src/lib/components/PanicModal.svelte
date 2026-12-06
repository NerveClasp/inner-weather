<script lang="ts">
	import { BreathController } from '../domain/breathController.svelte.js';

	interface Props {
		onResolved: () => void;
		onCancel: () => void;
	}

	let { onResolved, onCancel }: Props = $props();

	const breath = new BreathController();

	$effect(() => {
		return () => {
			breath.destroy();
		};
	});

	let airgapHeadphones = $state(false);
	let airgapDark = $state(false);
	let airgapSilence = $state(false);

	let phaseTitle = $derived(
		breath.currentPhase === 'inhale' ? 'Вдих' : breath.currentPhase === 'hold' ? 'Затримка' : 'Видих'
	);

	let phaseInstructions = $derived(
		breath.currentPhase === 'inhale'
			? 'Повільний глибокий вдих через ніс у живіт'
			: breath.currentPhase === 'hold'
				? 'Тримай повітря, розслаб плечі й щелепу'
				: 'Довгий спокійний видих через рот'
	);

	let circleScaleClass = $derived(
		breath.currentPhase === 'inhale' ? 'scale-125' : breath.currentPhase === 'hold' ? 'scale-125' : 'scale-90'
	);

	let phaseColor = $derived(
		breath.currentPhase === 'inhale'
			? 'text-cyan-400 border-cyan-500/80 shadow-cyan-950/80'
			: breath.currentPhase === 'hold'
				? 'text-amber-400 border-amber-500/80 shadow-amber-950/80'
				: 'text-emerald-400 border-emerald-500/80 shadow-emerald-950/80'
	);
</script>

<div class="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 overflow-y-auto">
	<div class="max-w-lg mx-auto w-full my-auto flex flex-col items-center gap-6 py-6">
		<!-- Header -->
		<div class="text-center space-y-1">
			<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-800 text-rose-300 font-mono text-xs font-semibold">
				<span class="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
				СИСТЕМНА АВАРІЯ / OVERLOAD
			</div>
			<h2 class="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">
				SOS: Протокол заземлення 4-7-8
			</h2>
			<p class="text-xs sm:text-sm text-zinc-400 max-w-sm mx-auto">
				Твій мозок зловив аварійний перегруз. Жодних думок і рішень прямо зараз. Тільки дихання.
			</p>
		</div>

		<!-- Breathing Visualizer -->
		<div class="flex flex-col items-center justify-center my-4 relative">
			<div
				class="w-48 h-48 sm:w-56 sm:h-56 rounded-full border-4 flex flex-col items-center justify-center transition-transform duration-1000 ease-in-out shadow-2xl {circleScaleClass} {phaseColor}"
			>
				<span class="font-mono text-xs uppercase tracking-widest text-zinc-400">{phaseTitle}</span>
				<span class="font-mono text-5xl sm:text-6xl font-black">{breath.secondsLeft}</span>
				<span class="font-mono text-[11px] text-zinc-400 mt-1">Цикл {breath.completedCycles + 1}</span>
			</div>
			<p class="text-center font-mono text-xs sm:text-sm text-zinc-300 mt-6 min-h-[24px]">
				{phaseInstructions}
			</p>

			<button
				type="button"
				onclick={() => breath.toggle()}
				class="mt-3 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 font-mono text-xs hover:bg-zinc-800 active:scale-95 transition-all cursor-pointer"
			>
				{breath.isRunning ? '⏸ Пауза таймера' : '▶ Продовжити таймер'}
			</button>
		</div>

		<!-- Airgap Checklist -->
		<div class="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
			<div class="font-mono text-xs text-zinc-400 uppercase tracking-wider font-semibold">
				Сенсорний Airgap (відріж зовнішній шум):
			</div>
			<div class="space-y-2 text-sm">
				<button
					type="button"
					onclick={() => (airgapHeadphones = !airgapHeadphones)}
					class="w-full min-h-[50px] p-2.5 rounded-lg border text-left flex items-center gap-3 transition-colors cursor-pointer {airgapHeadphones
						? 'border-emerald-700 bg-emerald-950/30 text-emerald-200'
						: 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700'}"
				>
					<span class="text-lg">{airgapHeadphones ? '✅' : '🎧'}</span>
					<span>Одягни навушники з ANC або беруші</span>
				</button>
				<button
					type="button"
					onclick={() => (airgapDark = !airgapDark)}
					class="w-full min-h-[50px] p-2.5 rounded-lg border text-left flex items-center gap-3 transition-colors cursor-pointer {airgapDark
						? 'border-emerald-700 bg-emerald-950/30 text-emerald-200'
						: 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700'}"
				>
					<span class="text-lg">{airgapDark ? '✅' : '🕶'}</span>
					<span>Вимкни верхнє світло / закрий очі</span>
				</button>
				<button
					type="button"
					onclick={() => (airgapSilence = !airgapSilence)}
					class="w-full min-h-[50px] p-2.5 rounded-lg border text-left flex items-center gap-3 transition-colors cursor-pointer {airgapSilence
						? 'border-emerald-700 bg-emerald-950/30 text-emerald-200'
						: 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700'}"
				>
					<span class="text-lg">{airgapSilence ? '✅' : '📵'}</span>
					<span>Відклади телефон / прибери всі сповіщення</span>
				</button>
			</div>
		</div>

		<!-- Action Buttons -->
		<div class="w-full flex flex-col gap-2.5">
			<button
				type="button"
				onclick={onResolved}
				class="w-full min-h-[56px] px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-mono text-sm sm:text-base font-bold flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer shadow-lg shadow-emerald-950/60"
			>
				<span>Стало трохи легше (Зафіксувати в лог)</span>
			</button>
			<button
				type="button"
				onclick={onCancel}
				class="w-full min-h-[52px] px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-mono text-xs sm:text-sm font-semibold flex items-center justify-center cursor-pointer active:scale-98 transition-all"
			>
				Повернутися до дебагера
			</button>
		</div>
	</div>
</div>
