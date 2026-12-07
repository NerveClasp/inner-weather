<script lang="ts">
	import './layout.css';
	import { page } from '$app/state';
	import { pushState } from '$app/navigation';
	import { m } from '#lib/paraglide/messages.js';
	import { i18n } from '#lib/i18n.svelte.js';
	import { journal } from '#lib/storage/journal.svelte.js';
	import { settings } from '#lib/storage/settings.svelte.js';
	import BottomNav from '#lib/ui/BottomNav.svelte';
	import SosOverlay from '#lib/sos/SosOverlay.svelte';

	let { children } = $props();

	// Client-only app (ssr = false): local data can be loaded synchronously before first paint.
	settings.load();
	journal.load();
	document.documentElement.lang = i18n.current;

	$effect(() => {
		document.documentElement.toggleAttribute('data-reduce-motion', settings.reducedMotion);
	});

	function openSos(): void {
		// Shallow route: the device Back button closes SOS instead of leaving the app.
		pushState('', { sos: true });
	}

	function closeSos(): void {
		if (page.state.sos) history.back();
	}
</script>

<svelte:head>
	<title>{m.app_name()}</title>
	<meta name="description" content={m.app_description()} />
</svelte:head>

{#key i18n.current}
	<div class="flex min-h-dvh flex-col">
		<main
			class="mx-auto w-full max-w-xl flex-1 px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-32"
		>
			{@render children()}
		</main>
		<BottomNav onsos={openSos} />
	</div>

	{#if page.state.sos}
		<SosOverlay onclose={closeSos} />
	{/if}
{/key}
