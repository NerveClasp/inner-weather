<script lang="ts">
	interface Props {
		activeTab: 'debugger' | 'history';
		logCount: number;
		onTabChange: (tab: 'debugger' | 'history') => void;
		onPanicClick: () => void;
	}

	let { activeTab, logCount, onTabChange, onPanicClick }: Props = $props();
</script>

<header class="border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur sticky top-0 z-40 px-3 py-2.5 sm:px-4">
	<div class="max-w-2xl mx-auto flex flex-col gap-2.5">
		<!-- Top Bar: Brand & SOS -->
		<div class="flex items-center justify-between gap-2">
			<div class="flex items-center gap-2">
				<span class="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
				<span class="font-mono text-xs sm:text-sm tracking-wider font-semibold text-zinc-300">
					AUDHD://SOMATIC_DEBUGGER
				</span>
			</div>

			<!-- SOS / Panic Button - Always Accessible -->
			<button
				type="button"
				onclick={onPanicClick}
				class="min-h-[48px] px-3.5 py-2 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-600/80 text-rose-200 font-mono text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-lg shadow-rose-950/50 active:scale-95 transition-transform cursor-pointer"
				aria-label="SOS / Panic Button"
			>
				<span class="text-base">🚨</span>
				<span>SOS / Мені фігово</span>
			</button>
		</div>

		<!-- Navigation Tabs -->
		<nav class="grid grid-cols-2 gap-1.5 bg-zinc-900/90 p-1 rounded-xl border border-zinc-800">
			<button
				type="button"
				onclick={() => onTabChange('debugger')}
				class="min-h-[44px] px-2 py-1.5 rounded-lg font-mono text-xs sm:text-sm transition-colors text-center cursor-pointer {activeTab === 'debugger'
					? 'bg-zinc-800 text-zinc-100 font-semibold shadow-sm'
					: 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850'}"
			>
				Дебагер
			</button>
			<button
				type="button"
				onclick={() => onTabChange('history')}
				class="min-h-[44px] px-2 py-1.5 rounded-lg font-mono text-xs sm:text-sm transition-colors text-center cursor-pointer {activeTab === 'history'
					? 'bg-zinc-800 text-zinc-100 font-semibold shadow-sm'
					: 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850'}"
			>
				Журнал {#if logCount > 0}<span class="text-xs text-zinc-400">({logCount})</span>{/if}
			</button>
		</nav>
	</div>
</header>
