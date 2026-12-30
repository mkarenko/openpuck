<script lang="ts">
	import EllipsisIcon from '@lucide/svelte/icons/ellipsis';
	import { bottomNav, ui } from '$lib/state/ui.svelte';
	import { device } from '$lib/state/device.svelte';

	const nav = $derived(bottomNav(device));
	const inMore = $derived(nav.more.some((s) => s.id === ui.section));
</script>

{#snippet item(label: string, Icon: typeof EllipsisIcon, active: boolean)}
	<span
		class="flex h-7 w-14 items-center justify-center rounded-full transition-colors {active ? 'bg-primary-500/20' : ''}"
	>
		<Icon size={20} />
	</span>
	<span class="max-w-full truncate text-[11px] font-medium">{label}</span>
{/snippet}

<!-- Phones and tablets: the rail's job, within reach of a thumb. -->
<nav
	class="border-app-line bg-app-chrome flex shrink-0 border-t pb-[env(safe-area-inset-bottom)] lg:hidden"
	aria-label="Sections"
>
	{#each nav.main as s (s.id)}
		{@const active = ui.section === s.id}
		<button
			type="button"
			onclick={() => ui.go(s.id)}
			aria-current={active ? 'page' : undefined}
			class="flex min-w-0 flex-1 flex-col items-center gap-0.5 pt-1.5 pb-2
				{active ? 'text-primary-700-300' : 'text-app-muted'}"
		>
			{@render item(s.label, s.icon as typeof EllipsisIcon, active)}
		</button>
	{/each}
	<button
		type="button"
		onclick={() => (ui.moreOpen = true)}
		aria-haspopup="dialog"
		aria-expanded={ui.moreOpen}
		class="flex min-w-0 flex-1 flex-col items-center gap-0.5 pt-1.5 pb-2
			{inMore ? 'text-primary-700-300' : 'text-app-muted'}"
	>
		{@render item('More', EllipsisIcon, inMore)}
	</button>
</nav>
