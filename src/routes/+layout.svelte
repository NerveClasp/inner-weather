<script lang="ts">
	import './layout.css';
	import { page } from '$app/state';
	import { pushState } from '$app/navigation';
	import { m } from '#lib/paraglide/messages.js';
	import { i18n } from '#lib/i18n.svelte.js';
	import { journal } from '#lib/storage/journal.svelte.js';
	import { settings } from '#lib/storage/settings.svelte.js';
	import AppHeader from '#lib/ui/AppHeader.svelte';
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
	<!-- svelte:head sits outside the {#key} below, so pass the locale explicitly to stay reactive. -->
	<title>{m.app_name({}, { locale: i18n.current })}</title>
	<meta name="description" content={m.app_description({}, { locale: i18n.current })} />
</svelte:head>

{#key i18n.current}
	<div class="flex min-h-dvh flex-col">
		<AppHeader />
		<main class="mx-auto w-full max-w-xl flex-1 px-4 pt-5 pb-32">
			{@render children()}
		</main>
		<BottomNav onsos={openSos} />
	</div>

	{#if page.state.sos}
		<SosOverlay onclose={closeSos} />
	{/if}
{/key}
