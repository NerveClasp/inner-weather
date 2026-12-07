<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		onsos: () => void;
	}

	let { onsos }: Props = $props();

	const links = [
		{ href: resolve('/'), icon: '◎', label: () => m.nav_home() },
		{ href: resolve('/history'), icon: '▦', label: () => m.nav_history() },
		{ href: resolve('/settings'), icon: '⚙', label: () => m.nav_settings() }
	];

	function isActive(href: string): boolean {
		const path = page.url.pathname.replace(/\/$/, '') || '/';
		const target = href.replace(/\/$/, '') || '/';
		return path === target;
	}
</script>

<nav
	aria-label={m.nav_label()}
	class="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-900 bg-zinc-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
>
	<div class="mx-auto flex max-w-xl items-stretch gap-1 px-2 py-1.5">
		{#each links as link (link.href)}
			{@const active = isActive(link.href)}
			<a
				href={link.href}
				aria-current={active ? 'page' : undefined}
				class={[
					'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-xs transition-colors',
					active ? 'bg-zinc-900 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
				]}
			>
				<span class="text-lg leading-none" aria-hidden="true">{link.icon}</span>
				<span>{link.label()}</span>
			</a>
		{/each}
		<button
			type="button"
			onclick={onsos}
			class="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl border border-rose-900/70 bg-rose-950/50 text-xs font-semibold text-rose-200 hover:bg-rose-950"
		>
			<span class="text-lg leading-none" aria-hidden="true">✚</span>
			<span>{m.nav_sos()}</span>
		</button>
	</div>
</nav>
