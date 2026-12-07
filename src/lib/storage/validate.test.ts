import { describe, expect, it } from 'vitest';
import { parseEntries, parseEntry } from './validate.js';

describe('parseEntry', () => {
	it('rejects things that are not entries', () => {
		expect(parseEntry(null)).toBeNull();
		expect(parseEntry('x')).toBeNull();
		expect(parseEntry({ id: 'a' })).toBeNull();
		expect(parseEntry({ id: 'a', timestamp: 'not a date' })).toBeNull();
	});

	it('drops unknown ids instead of rejecting the entry', () => {
		const e = parseEntry({
			id: 'a',
			timestamp: '2026-12-01T10:00:00Z',
			sensations: ['tense', 'telepathy', 'tense'],
			confirmedEmotions: ['joy', 42],
			energy: 'extreme',
			note: 7
		});
		expect(e).not.toBeNull();
		expect(e?.sensations).toEqual(['tense']);
		expect(e?.confirmedEmotions).toEqual(['joy']);
		expect(e?.energy).toBeNull();
		expect(e?.note).toBe('');
		expect(e?.kind).toBe('checkin');
	});
});

describe('parseEntries', () => {
	it('accepts a backup envelope and counts skipped items', () => {
		const result = parseEntries({
			app: 'ohwhatafeeling',
			entries: [{ id: 'a', timestamp: '2026-12-01T10:00:00Z' }, { nope: true }]
		});
		expect(result.entries).toHaveLength(1);
		expect(result.skipped).toBe(1);
	});

	it('returns nothing for unrelated JSON', () => {
		expect(parseEntries({ hello: 'world' })).toEqual({
			entries: [],
			skipped: 0,
			recognized: false
		});
	});
});
