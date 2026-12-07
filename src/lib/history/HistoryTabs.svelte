<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';

	const tabs = [
		{ href: resolve('/history'), label: () => m.history_tab_diary() },
		{ href: resolve('/history/patterns'), label: () => m.history_tab_patterns() }
	];

	const current = $derived(page.url.pathname.replace(/\/$/, ''));
</script>

<nav aria-label={m.history_tabs_label()} class="flex rounded-2xl border border-zinc-800 p-1">
	{#each tabs as tab (tab.href)}
		{@const active = current === tab.href.replace(/\/$/, '')}
		<a
			href={tab.href}
			aria-current={active ? 'page' : undefined}
			class={[
				'flex min-h-12 flex-1 items-center justify-center rounded-xl text-sm font-medium transition-colors',
				active ? 'bg-zinc-800 text-zinc-50' : 'text-zinc-400 hover:text-zinc-200'
			]}
		>
			{tab.label()}
		</a>
	{/each}
</nav>
