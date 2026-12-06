<script lang="ts">
	import type { CheckInLogEntry } from '../types.js';
	import { EMOTION_PROFILES, SENSORS } from '../domain/somaticMap.js';
	import { copyLogsToClipboard } from '../storage/history.js';

	interface Props {
		logs: CheckInLogEntry[];
		onDeleteLog: (id: string) => void;
		onClearAll: () => void;
		onStartNew: () => void;
	}

	let { logs, onDeleteLog, onClearAll, onStartNew }: Props = $props();

	let copySuccess = $state(false);

	async function handleExport(): Promise<void> {
		const success = await copyLogsToClipboard(logs);
		if (success) {
			copySuccess = true;
			setTimeout(() => {
				copySuccess = false;
			}, 2500);
		}
	}
</script>

<div class="space-y-6">
	<!-- Header Bar -->
	<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
		<div class="space-y-1">
			<div class="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-wider">
				<span class="w-2 h-2 rounded-full bg-cyan-400"></span>
				Локальний SSD-журнал
			</div>
			<h2 class="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">
				Історія твоїх чекінів ({logs.length})
			</h2>
		</div>

		<!-- Actions -->
		{#if logs.length > 0}
			<div class="flex items-center gap-2">
				<button
					type="button"
					onclick={handleExport}
					class="min-h-[46px] px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
				>
					<span>{copySuccess ? '✅ Скопійовано!' : '📋 Експорт у Markdown'}</span>
				</button>
				<button
					type="button"
					onclick={onClearAll}
					class="min-h-[46px] px-3 py-2 rounded-xl bg-zinc-950 hover:bg-rose-950/60 border border-zinc-800 hover:border-rose-900 text-zinc-400 hover:text-rose-300 font-mono text-xs cursor-pointer active:scale-95 transition-all"
				>
					Очистити
				</button>
			</div>
		{/if}
	</div>

	<!-- Logs List or Empty State -->
	{#if logs.length === 0}
		<div class="p-8 rounded-2xl bg-zinc-900/40 border border-zinc-800 text-center space-y-4">
			<div class="text-4xl">📁</div>
			<div class="space-y-1">
				<h3 class="text-base font-bold text-zinc-200">Логи відсутні</h3>
				<p class="text-xs sm:text-sm text-zinc-400 max-w-sm mx-auto">
					Усі записи зберігаються локально на твоєму пристрої без відправки на сервери.
				</p>
			</div>
			<button
				type="button"
				onclick={onStartNew}
				class="min-h-[50px] px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-mono text-xs font-bold active:scale-95 transition-all cursor-pointer inline-flex items-center gap-1.5"
			>
				<span>Зробити перший чекін</span>
				<span>→</span>
			</button>
		</div>
	{:else}
		<div class="space-y-3">
			{#each logs as log (log.id)}
				{@const profile = EMOTION_PROFILES[log.detectedEmotion]}
				<div class="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-3 transition-colors hover:border-zinc-700">
					<!-- Top row -->
					<div class="flex items-start justify-between gap-2">
						<div class="space-y-1">
							<div class="flex flex-wrap items-center gap-2">
								{#if log.wasPanic}
									<span class="px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 text-[11px] font-mono font-bold">
										🚨 SOS PANIC
									</span>
								{/if}
								<span class="font-bold text-sm sm:text-base {profile.color.text}">
									{profile.title}
								</span>
								<span class="font-mono text-[11px] text-zinc-400">
									`{profile.systemCode}`
								</span>
							</div>
							<span class="text-xs font-mono text-zinc-400 block">
								{new Date(log.timestamp).toLocaleString('uk-UA')}
							</span>
						</div>

						<button
							type="button"
							onclick={() => onDeleteLog(log.id)}
							class="text-zinc-400 hover:text-rose-400 p-1.5 rounded-md hover:bg-zinc-800 transition-colors text-xs cursor-pointer"
							aria-label="Видалити запис"
						>
							✕
						</button>
					</div>

					<!-- Sensor tags -->
					<div class="flex flex-wrap gap-1.5 text-xs font-mono">
						{#each log.sensors as sId (sId)}
							{@const sObj = SENSORS.find((s) => s.id === sId)}
							<span class="px-2 py-1 rounded bg-zinc-950 border border-zinc-800 text-zinc-300 flex items-center gap-1">
								<span>{sObj?.icon ?? '•'}</span>
								<span>{sObj?.label ?? sId}</span>
							</span>
						{/each}
						{#each log.contextTags as tag (tag)}
							<span class="px-2 py-1 rounded bg-zinc-950/60 border border-zinc-800/80 text-zinc-400">
								#{tag}
							</span>
						{/each}
					</div>

					<!-- Executed Action -->
					<div class="bg-zinc-950/70 p-2.5 rounded-lg border border-zinc-800/80 text-xs flex items-center gap-2">
						<span class="text-emerald-400 font-mono font-bold shrink-0">EXEC:</span>
						<span class="text-zinc-200">{log.executedAction}</span>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
