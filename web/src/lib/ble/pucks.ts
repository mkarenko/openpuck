// The pucks picked over Bluetooth before, and the one to connect to without
// asking. The ids are the browser's own, valid for this origin only, so this
// belongs in localStorage and not in the puck's settings.

const KEY = 'openpuck.blePucks';

export interface BlePuck {
	id: string;
	name: string;
}

export interface BlePucks {
	pucks: BlePuck[];
	/** The puck in use, the one to connect to automatically. */
	selected: string | null;
	auto: boolean;
}

export const NO_PUCKS: BlePucks = { pucks: [], selected: null, auto: true };

export function parsePucks(json: string | null): BlePucks {
	try {
		const v = JSON.parse(json ?? 'null') as Partial<BlePucks> | null;
		const pucks = (Array.isArray(v?.pucks) ? v.pucks : [])
			.filter((p) => typeof p?.id === 'string')
			.map((p) => ({ id: p.id, name: String(p.name ?? 'puck') }));
		const selected = pucks.some((p) => p.id === v?.selected) ? v!.selected! : null;
		return { pucks, selected, auto: v?.auto !== false };
	} catch {
		return NO_PUCKS;
	}
}

/** Adds or renames a puck and selects it. One name is one puck: it ends in the serial number. */
export function withPuck(s: BlePucks, p: BlePuck): BlePucks {
	const at = s.pucks.findIndex((x) => x.id === p.id || x.name === p.name);
	const pucks = at < 0 ? [...s.pucks, p] : s.pucks.map((x, i) => (i === at ? p : x));
	return { ...s, pucks, selected: p.id };
}

export function withoutPuck(s: BlePucks, id: string): BlePucks {
	return { ...s, pucks: s.pucks.filter((p) => p.id !== id), selected: s.selected === id ? null : s.selected };
}

export function loadPucks(): BlePucks {
	try {
		return parsePucks(localStorage.getItem(KEY));
	} catch {
		return NO_PUCKS;
	}
}

export function savePucks(s: BlePucks) {
	try {
		localStorage.setItem(KEY, JSON.stringify(s));
	} catch {
		// Storage blocked: the list lasts until the page is closed.
	}
}
