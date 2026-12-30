<script lang="ts" module>
	import type { Component } from 'svelte';

	export interface SheetAction {
		id: string;
		label: string;
		icon: Component;
		danger?: boolean;
	}
</script>

<script lang="ts">
	import HistoryIcon from '@lucide/svelte/icons/history';
	import XIcon from '@lucide/svelte/icons/x';
	import { Dialog, Portal } from '@skeletonlabs/skeleton-svelte';
	import { device } from '$lib/state/device.svelte';
	import { bottomNav, ui, type SectionDef } from '$lib/state/ui.svelte';
	import { panels, type PanelId } from '$lib/state/panels.svelte';
	import { theme } from '$lib/state/theme.svelte';
	import { isLocked } from './betaGate';
	import Toggle from './Toggle.svelte';

	interface Props {
		actions: SheetAction[];
		panelLabels: Record<PanelId, string>;
		onAction: (id: string) => void;
		onLocked: (section: SectionDef) => void;
	}
	let { actions, panelLabels, onAction, onLocked }: Props = $props();

	const sections = $derived(bottomNav(device).more);

	function open(s: SectionDef) {
		ui.moreOpen = false;
		if (isLocked(s, device.isDongle)) onLocked(s);
		else ui.go(s.id);
	}

	function act(id: string) {
		ui.moreOpen = false;
		onAction(id);
	}

	function togglePanel(id: PanelId) {
		panels.toggle(id);
		// The panel opens where this sheet is.
		if (panels.panels[id].open) ui.moreOpen = false;
	}
</script>

{#snippet heading(text: string)}
	<h3 class="text-app-muted mt-5 mb-2 text-[11px] font-semibold tracking-wider uppercase">{text}</h3>
{/snippet}

<Dialog open={ui.moreOpen} onOpenChange={(e) => (ui.moreOpen = e.open)}>
	<Portal>
		<Dialog.Backdrop class="fixed inset-0 z-50 bg-black/60 lg:hidden" />
		<Dialog.Positioner class="fixed inset-0 z-50 flex items-end justify-center lg:hidden">
			<Dialog.Content
				class="bg-app-card border-app-line relative max-h-[85dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-2xl
					border-t px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl"
			>
				<div class="mb-3 flex items-center justify-between">
					<Dialog.Title class="text-base font-semibold">More</Dialog.Title>
					<Dialog.CloseTrigger class="btn-icon preset-tonal-surface" aria-label="Close">
						<XIcon size={16} />
					</Dialog.CloseTrigger>
				</div>

				{#if sections.length}
					<div class="grid grid-cols-2 gap-2">
						{#each sections as s (s.id)}
							{@const Icon = s.icon}
							<button
								type="button"
								onclick={() => open(s)}
								class="rounded-container flex min-h-14 items-center gap-3 border px-3 text-left text-sm font-medium
									{ui.section === s.id ? 'border-primary-500 bg-primary-500/15' : 'border-app-line bg-app-well'}"
							>
								<Icon size={18} class="shrink-0" />
								{s.label}
								{#if isLocked(s, device.isDongle)}
									<span class="text-warning-700-300 ml-auto text-[10px] font-semibold uppercase">beta</span>
								{/if}
							</button>
						{/each}
					</div>
				{/if}

				{@render heading('View')}
				<div class="space-y-1 sm:space-y-3">
					<Toggle label="Dark theme" checked={theme.mode === 'dark'} onChange={() => theme.toggle()} />
					{#each Object.entries(panelLabels) as [id, label] (id)}
						<Toggle {label} checked={panels.panels[id as PanelId].open} onChange={() => togglePanel(id as PanelId)} />
					{/each}
					<!-- Beta only unlocks firmware flashing, which needs a cable. -->
					{#if !device.hideUsbOnly}
						<Toggle label="Beta features" checked={ui.beta} onChange={(on) => (ui.beta = on)} />
					{/if}
				</div>

				{#if device.connected && actions.length}
					{@render heading('Device')}
					<div class="grid grid-cols-2 gap-2">
						{#each actions as a (a.id)}
							{@const Icon = a.icon}
							<button
								type="button"
								onclick={() => act(a.id)}
								class="btn justify-start gap-2.5 text-sm {a.danger ? 'preset-tonal-error' : 'preset-tonal-surface'}"
							>
								<Icon size={16} />
								{a.label}
							</button>
						{/each}
					</div>
				{/if}

				<a href="./legacy.html" class="text-app-muted mt-5 flex items-center gap-2 py-2 text-xs">
					<HistoryIcon size={14} /> Open the previous panel
				</a>
			</Dialog.Content>
		</Dialog.Positioner>
	</Portal>
</Dialog>
