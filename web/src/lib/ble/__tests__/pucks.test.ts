import { describe, expect, it } from 'vitest';
import { NO_PUCKS, parsePucks, withoutPuck, withPuck } from '../pucks';

const A = { id: 'a', name: 'OpenPuck 1A2B' };
const B = { id: 'b', name: 'OpenPuck 3C4D' };

describe('remembered pucks', () => {
	it('selects the puck picked last', () => {
		const s = withPuck(withPuck(NO_PUCKS, A), B);
		expect(s.pucks).toEqual([A, B]);
		expect(s.selected).toBe('b');
	});

	it('follows a puck the browser gave a new id', () => {
		const s = withPuck(withPuck(NO_PUCKS, A), { id: 'z', name: A.name });
		expect(s.pucks).toEqual([{ id: 'z', name: A.name }]);
		expect(s.selected).toBe('z');
	});

	it('does not connect to a forgotten puck', () => {
		const s = withoutPuck(withPuck(withPuck(NO_PUCKS, A), B), 'b');
		expect(s).toMatchObject({ pucks: [A], selected: null });
	});

	it('survives a round trip and damaged storage', () => {
		const s = { ...withPuck(NO_PUCKS, A), auto: false };
		expect(parsePucks(JSON.stringify(s))).toEqual(s);
		for (const bad of [null, '', '{', '[]', '{"pucks":[1,null],"selected":"a"}'])
			expect(parsePucks(bad)).toEqual(NO_PUCKS);
	});
});
