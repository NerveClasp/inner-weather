<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import { checkIn, startCheckIn } from '#lib/machines/checkInSession.svelte.js';
	import { journal } from '#lib/storage/journal.svelte.js';
	import { BTN_PRIMARY, BTN_SECONDARY, BTN_QUIET } from '#lib/ui/tones.js';

	const ctx = $derived(checkIn.state.context);
	const message = $derived(
		ctx.outcome === 'better'
			? m.done_sub_better()
			: ctx.outcome === 'same'
				? m.done_sub_same()
				: ctx.outcome === 'worse'
					? m.done_sub_worse()
					: m.done_sub_none()
	);

	let noteOpen = $state(false);
	let note = $state('');
	let saved = $state(false);

	function saveNote(): void {
		saved = journal.update(ctx.id, { note: note.trim() });
	}

	let heading = $state<HTMLHeadingElement>();
	$effect(() => heading?.focus({ preventScroll: true }));
</script>

<section class="flex flex-col gap-5 pt-6">
	<div class="flex flex-col items-center gap-3 text-center">
		<div
			class="flex size-16 items-center justify-center rounded-full bg-emerald-950 text-2xl text-emerald-300"
			aria-hidden="true"
		>
			✓
		</div>
		<h1 bind:this={heading} tabindex="-1" class="text-2xl font-semibold text-zinc-50 outline-none">
			{m.done_title()}
		</h1>
		<p class="max-w-sm text-[15px] leading-relaxed text-zinc-400">{message}</p>
	</div>

	{#if journal.writeFailed}
		<p
			role="alert"
			class="rounded-xl border border-rose-900 bg-rose-950/40 px-4 py-3 text-sm text-rose-200"
		>
			{m.storage_failed()}
		</p>
	{/if}

	{#if noteOpen}
		<div class="flex flex-col gap-2">
			<label for="note" class="text-sm text-zinc-400">{m.done_note_label()}</label>
			<textarea
				id="note"
				bind:value={note}
				oninput={() => (saved = false)}
				rows="4"
				maxlength="5000"
				placeholder={m.done_note_placeholder()}
				class="rounded-2xl border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-600 focus:ring-0"
			></textarea>
			<button
				type="button"
				class={BTN_SECONDARY}
				onclick={saveNote}
				disabled={note.trim().length === 0}
			>
				{saved ? `✓ ${m.done_note_saved()}` : m.done_note_save()}
			</button>
		</div>
	{:else}
		<button type="button" class={BTN_QUIET} onclick={() => (noteOpen = true)}
			>✎ {m.done_add_note()}</button
		>
	{/if}

	<div class="flex flex-col gap-3">
		<button
			type="button"
			class={BTN_PRIMARY}
			onclick={() => (checkIn.send({ type: 'RESTART' }), startCheckIn())}>{m.done_again()}</button
		>
		<a
			href={resolve('/history')}
			onclick={() => checkIn.send({ type: 'RESTART' })}
			class={[BTN_SECONDARY, 'flex items-center justify-center']}
		>
			{m.done_history()}
		</a>
	</div>
</section>
