import type { ConfirmSpec } from '$lib/components/ConfirmDialog.svelte';
import { ui, type SectionDef } from '$lib/state/ui.svelte';

/**
 * Flashing a dongle is a primary use, so its Firmware section is not
 * beta-gated the way a puck's is.
 */
export const isLocked = (s: SectionDef, isDongle: boolean) => !!s.beta && !ui.beta && !isDongle;

/**
 * A beta-gated section asks first and enables beta on accept, rather than just
 * wearing a label. Flashing can leave a puck needing UF2 DFU to recover, so the
 * warning has to be acknowledged, not merely displayed.
 */
export const betaConfirm = (s: SectionDef): ConfirmSpec => ({
	title: 'Firmware update is beta',
	body: [
		'Firmware update is still being tested and may not work correctly.',
		'A bad image or interrupted recovery path can leave you needing UF2 DFU to recover.',
		'Enable beta mode before using this feature.',
	],
	confirmLabel: 'Enable beta',
	onConfirm: () => {
		ui.beta = true;
		ui.go(s.id);
	},
});
