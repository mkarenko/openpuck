<script lang="ts">
	import PlusIcon from '@lucide/svelte/icons/plus';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import { bleCanRemember, device } from '$lib/state/device.svelte';
	import Toggle from './Toggle.svelte';

	const list = $derived(device.blePucks);

	function state(id: string, name: string): string {
		if (device.overBle && id === list.selected) return 'connected';
		if (device.bleSearching === name) return 'searching…';
		return '';
	}
</script>

<div class="space-y-3 text-left">
	{#if list.pucks.length}
		<ul class="space-y-1.5">
			{#each list.pucks as p (p.id)}
				{@const s = state(p.id, p.name)}
				<li class="flex items-center gap-1.5">
					<button
						type="button"
						class="rounded-base flex min-w-0 flex-1 items-center gap-2 border px-3 py-2 text-sm transition-colors
							{p.id === list.selected
							? 'border-primary-500 bg-primary-500/15 text-app-strong'
							: 'border-app-line bg-app-well text-app-muted hover:border-primary-600'}"
						aria-pressed={p.id === list.selected}
						disabled={!bleCanRemember || s === 'connected'}
						onclick={() => device.usePuck(p.id)}
					>
						<span class="size-2 shrink-0 rounded-full {s === 'connected' ? 'bg-success-400' : 'bg-app-line'}"></span>
						<span class="truncate">{p.name}</span>
						<span class="text-app-muted ml-auto shrink-0 text-xs">{s}</span>
					</button>
					<button
						type="button"
						class="text-app-muted hover:text-error-700-300 rounded-base p-2"
						aria-label="Forget {p.name}"
						title="Forget this puck"
						onclick={() => device.forgetPuck(p.id)}
					>
						<Trash2Icon size={16} />
					</button>
				</li>
			{/each}
		</ul>
	{/if}

	<div class="flex flex-wrap gap-2">
		<button
			type="button"
			class="btn preset-tonal-primary btn-sm flex items-center gap-1.5"
			onclick={() => device.connectBle()}
		>
			<PlusIcon size={14} />
			{list.pucks.length ? 'Add another puck' : 'Choose a puck'}
		</button>
		{#if device.bleSearching}
			<button type="button" class="btn preset-tonal-surface btn-sm" onclick={() => device.stopSeeking()}>
				Stop searching
			</button>
		{/if}
	</div>

	{#if !bleCanRemember}
		<p class="text-app-muted text-xs">
			This browser cannot reconnect without asking. Turn on “Experimental Web Platform features” and “Use the new
			permissions backend for Web Bluetooth” in its flags; the XS firmware tab lists the addresses.
		</p>
	{:else}
		<Toggle label="Connect automatically" checked={list.auto} onChange={(on) => device.setBleAuto(on)} />
		{#if device.bleUnlisted}
			<p class="text-warning-700-300 text-xs">
				The browser does not list this puck. Add it again. If that happens after every reload, turn on “Use the new
				permissions backend for Web Bluetooth” in the browser's flags.
			</p>
		{:else}
			<p class="text-app-muted text-xs">
				Connects to the highlighted puck whenever none is on USB, also after it was off or out of range.
			</p>
		{/if}
	{/if}
</div>
