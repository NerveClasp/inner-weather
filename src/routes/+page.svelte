<script lang="ts">
	import { onMount } from 'svelte';
	import { useMachine } from '#lib/machines/useMachine.svelte.js';
	import { checkInMachine } from '#lib/machines/checkInMachine.js';
	import type { CheckInLogEntry, SensorId, EmotionId } from '#lib/types.js';
	import {
		loadCheckInLogs,
		saveCheckInLog,
		deleteCheckInLog,
		clearCheckInLogs
	} from '#lib/storage/history.js';

	import Header from '#lib/components/Header.svelte';
	import PanicModal from '#lib/components/PanicModal.svelte';
	import SensorsStep from '#lib/components/SensorsStep.svelte';
	import ContextStep from '#lib/components/ContextStep.svelte';
	import DiagnosisStep from '#lib/components/DiagnosisStep.svelte';
	import ActionStep from '#lib/components/ActionStep.svelte';
	import CompletedStep from '#lib/components/CompletedStep.svelte';
	import HistoryView from '#lib/components/HistoryView.svelte';

	const machine = useMachine(checkInMachine);

	let activeTab = $state<'debugger' | 'history'>('debugger');
	let logs = $state<CheckInLogEntry[]>([]);

	onMount(() => {
		logs = loadCheckInLogs();
	});

	function handleActionDone(): void {
		const ctx = machine.state.context;
		const id =
			typeof crypto !== 'undefined' && crypto.randomUUID
				? crypto.randomUUID()
				: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

		const entry: CheckInLogEntry = {
			id,
			timestamp: new Date().toISOString(),
			sensors: [...ctx.selectedSensors],
			contextTags: [...ctx.selectedContextTags],
			detectedEmotion: ctx.detectedEmotion,
			executedAction: ctx.executedAction || 'Виконано рекомендовану соматичну дію',
			wasPanic: ctx.wasPanic
		};

		logs = saveCheckInLog(entry);
		machine.send({ type: 'ACTION_DONE' });
	}

	function handlePanicResolved(): void {
		const ctx = machine.state.context;
		const id =
			typeof crypto !== 'undefined' && crypto.randomUUID
				? crypto.randomUUID()
				: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

		const entry: CheckInLogEntry = {
			id,
			timestamp: new Date().toISOString(),
			sensors: ctx.selectedSensors.length > 0 ? [...ctx.selectedSensors] : (['shoulders'] as SensorId[]),
			contextTags: ['SOS / Сенсорне перевантаження'],
			detectedEmotion: 'overload',
			executedAction: 'Протокол заземлення 4-7-8 та сенсорний Airgap',
			wasPanic: true
		};

		logs = saveCheckInLog(entry);
		machine.send({ type: 'ACTION_DONE' });
	}

	function handleDeleteLog(id: string): void {
		logs = deleteCheckInLog(id);
	}

	function handleClearAllLogs(): void {
		if (typeof window !== 'undefined' && confirm('Очистити всю історію чекінів?')) {
			clearCheckInLogs();
			logs = [];
		}
	}
</script>

<div class="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-zinc-800">
	<Header
		{activeTab}
		logCount={logs.length}
		onTabChange={(tab: 'debugger' | 'history') => (activeTab = tab)}
		onPanicClick={() => machine.send({ type: 'TRIGGER_PANIC' })}
	/>

	<main class="flex-1 max-w-2xl w-full mx-auto p-4 sm:p-6 pb-20">
		<!-- Emergency Panic Modal (Active when machine is in panic state) -->
		{#if machine.state.matches('panic')}
			<PanicModal
				onResolved={handlePanicResolved}
				onCancel={() => machine.send({ type: 'EXIT_PANIC' })}
			/>
		{/if}

		<!-- Tab: History -->
		{#if activeTab === 'history'}
			<HistoryView
				{logs}
				onDeleteLog={handleDeleteLog}
				onClearAll={handleClearAllLogs}
				onStartNew={() => {
					activeTab = 'debugger';
					machine.send({ type: 'START_CHECKIN' });
				}}
			/>

		<!-- Tab: Debugger Main Flow -->
		{:else}
			{#if machine.state.matches('idle')}
				<div class="py-6 sm:py-10 space-y-8 text-center">
					<div class="space-y-3">
						<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono text-xs font-semibold">
							<span class="w-2 h-2 rounded-full bg-emerald-400"></span>
							СИСТЕМА ГОТОВА ДО ОПИТУВАННЯ
						</div>
						<h1 class="text-2xl sm:text-4xl font-extrabold text-zinc-100 tracking-tight leading-tight">
							Дебагер емоцій через датчики тіла
						</h1>
						<p class="text-sm sm:text-base text-zinc-400 max-w-lg mx-auto leading-relaxed">
							Коли мозок у режимі алекситимії видає «System Crash» — не намагайся шукати назву емоції.
							Опитай фізичні датчики тіла і отримай чітку команду дій.
						</p>
					</div>

					<!-- Primary CTA: 64px touch target -->
					<div class="max-w-md mx-auto space-y-3">
						<button
							type="button"
							onclick={() => machine.send({ type: 'START_CHECKIN' })}
							class="w-full min-h-[64px] px-6 py-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-mono text-base sm:text-lg font-black flex items-center justify-center gap-2 cursor-pointer shadow-xl shadow-cyan-950/50 active:scale-98 transition-all"
						>
							<span>Почати дебаг стану</span>
							<span class="text-xl">→</span>
						</button>

						<p class="text-xs font-mono text-zinc-500">
							3 простих кроки • Жодного набору тексту • Без хмари
						</p>
					</div>

					<!-- Quick Diagnostic Principles -->
					<div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 text-left border-t border-zinc-900">
						<div class="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-850 space-y-1">
							<span class="font-mono text-xs text-cyan-400 font-bold block">01. ІНТЕРОЦЕПЦІЯ</span>
							<p class="text-xs text-zinc-400 leading-snug">
								Опитування щелепи, дихання, живота й плечей замість психологічного абстракціонізму.
							</p>
						</div>
						<div class="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-850 space-y-1">
							<span class="font-mono text-xs text-amber-400 font-bold block">02. КОНТЕКСТ</span>
							<p class="text-xs text-zinc-400 leading-snug">
								Швидка привʼязка до типових тригерів, щоб розвантажити оперативну памʼять.
							</p>
						</div>
						<div class="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-850 space-y-1">
							<span class="font-mono text-xs text-emerald-400 font-bold block">03. 1 КОМАНДА</span>
							<p class="text-xs text-zinc-400 leading-snug">
								Одна конкретна дія для нервової системи та фіксація на локальний SSD.
							</p>
						</div>
					</div>
				</div>

			{:else if machine.state.matches('sensors')}
				<SensorsStep
					selectedSensors={machine.state.context.selectedSensors}
					onToggleSensor={(sensor: SensorId) => machine.send({ type: 'TOGGLE_SENSOR', sensor })}
					onConfirm={() => machine.send({ type: 'CONFIRM_SENSORS' })}
				/>

			{:else if machine.state.matches('context')}
				<ContextStep
					selectedContextTags={machine.state.context.selectedContextTags}
					onToggleTag={(tag: string) => machine.send({ type: 'TOGGLE_CONTEXT_TAG', tag })}
					onProceed={() => machine.send({ type: 'PROCEED_TO_DIAGNOSIS' })}
					onBack={() => machine.send({ type: 'PREV' })}
				/>

			{:else if machine.state.matches('diagnosis')}
				<DiagnosisStep
					detectedEmotion={machine.state.context.detectedEmotion}
					selectedSensors={machine.state.context.selectedSensors}
					selectedContextTags={machine.state.context.selectedContextTags}
					onOverrideEmotion={(emotion: EmotionId) => machine.send({ type: 'OVERRIDE_EMOTION', emotion })}
					onProceed={() => machine.send({ type: 'PROCEED_TO_ACTION' })}
					onBack={() => machine.send({ type: 'PREV' })}
				/>

			{:else if machine.state.matches('action')}
				<ActionStep
					detectedEmotion={machine.state.context.detectedEmotion}
					onDone={handleActionDone}
					onBack={() => machine.send({ type: 'PREV' })}
				/>

			{:else if machine.state.matches('completed')}
				<CompletedStep
					detectedEmotion={machine.state.context.detectedEmotion}
					selectedSensors={machine.state.context.selectedSensors}
					selectedContextTags={machine.state.context.selectedContextTags}
					executedAction={machine.state.context.executedAction}
					wasPanic={machine.state.context.wasPanic}
					onRestart={() => machine.send({ type: 'RESTART' })}
					onViewHistory={() => (activeTab = 'history')}
				/>
			{/if}
		{/if}
	</main>
</div>
