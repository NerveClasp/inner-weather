<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { i18n } from '#lib/i18n.svelte.js';
	import type { CheckInStep } from '#lib/machines/checkInMachine.js';
	import { checkIn, startCheckIn } from '#lib/machines/checkInSession.svelte.js';
	import { journal } from '#lib/storage/journal.svelte.js';
	import { entryHeading } from '#lib/storage/markdown.js';
	import { relativeTime } from '#lib/ui/format.js';
	import { BTN_PRIMARY } from '#lib/ui/tones.js';
	import NeedsStep from '#lib/checkin/NeedsStep.svelte';
	import FeelStep from '#lib/checkin/FeelStep.svelte';
	import BodyStep from '#lib/checkin/BodyStep.svelte';
	import ContextStep from '#lib/checkin/ContextStep.svelte';
	import EmotionsStep from '#lib/checkin/EmotionsStep.svelte';
	import ActionStep from '#lib/checkin/ActionStep.svelte';
	import DoneStep from '#lib/checkin/DoneStep.svelte';

	const step = $derived(checkIn.state.value as CheckInStep);
	const last = $derived(journal.entries[0]);
</script>

{#if step === 'idle'}
	<section class="flex min-h-[70dvh] flex-col justify-center gap-8">
		<header class="flex flex-col gap-3">
			<p class="text-sm tracking-wide text-emerald-400/80">{m.app_name()}</p>
			<h1 class="text-3xl leading-tight font-semibold text-zinc-50">{m.home_title()}</h1>
			<p class="text-base leading-relaxed text-zinc-400">{m.home_sub()}</p>
		</header>

		<div class="flex flex-col gap-3">
			<button type="button" class={[BTN_PRIMARY, 'min-h-16 text-lg']} onclick={startCheckIn}>
				{m.home_start()} →
			</button>
			<p class="text-center text-sm text-zinc-500">{m.home_start_hint()}</p>
		</div>

		<div class="flex flex-col gap-2 text-sm text-zinc-500">
			<p class="rounded-2xl border border-rose-950 bg-rose-950/20 px-4 py-3 text-rose-200/80">
				{m.home_sos_hint()}
			</p>
			{#if last}
				<p>
					{m.home_last({ when: relativeTime(last.timestamp, i18n.intl) })} — {entryHeading(
						last,
						i18n.current
					)}
				</p>
			{/if}
			<p>🔒 {m.home_privacy()}</p>
		</div>
	</section>
{:else if step === 'needs'}
	<NeedsStep />
{:else if step === 'feel'}
	<FeelStep />
{:else if step === 'body'}
	<BodyStep />
{:else if step === 'context'}
	<ContextStep />
{:else if step === 'emotions'}
	<EmotionsStep />
{:else if step === 'action'}
	<ActionStep />
{:else if step === 'done'}
	<DoneStep />
{/if}
