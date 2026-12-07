import { describe, expect, it } from 'vitest';
import { buildReport, timeBucket } from './patterns.js';
import type { CheckInLogEntry } from './types.js';

const NOW = new Date(2026, 11, 7, 20, 0).getTime();
let seq = 0;

function entry(
	partial: Partial<CheckInLogEntry> & { daysAgo?: number; hour?: number }
): CheckInLogEntry {
	const { daysAgo = 1, hour = 10, ...rest } = partial;
	const d = new Date(NOW - daysAgo * 24 * 3600 * 1000);
	d.setHours(hour, 0, 0, 0);
	return {
		v: 1,
		id: `e${seq++}`,
		timestamp: d.toISOString(),
		kind: 'checkin',
		needs: [],
		energy: null,
		valence: null,
		bodyRegions: [],
		sensations: [],
		contextTags: [],
		suggestedEmotions: [],
		confirmedEmotions: [],
		executedTools: [],
		outcome: null,
		wasPanic: false,
		sosMode: null,
		note: '',
		...rest
	};
}

const neutral = (n: number) => Array.from({ length: n }, () => entry({ valence: 'neutral' }));

describe('patterns', () => {
	it('waits for enough check-ins and ignores SOS in that count', () => {
		const few = [...neutral(4), entry({ kind: 'sos', sosMode: 'panic' })];
		const report = buildReport(few, 'all', NOW);
		expect(report.enough).toBe(false);
		expect(report.checkins).toBe(4);
		expect(report.sos).toBe(1);
		expect(buildReport([...few, ...neutral(1)], 'all', NOW).enough).toBe(true);
	});

	it('links a skipped meal to anxiety when they keep coming together', () => {
		const entries = [
			...Array.from({ length: 3 }, () =>
				entry({ needs: ['food'], confirmedEmotions: ['anxiety'] })
			),
			entry({ needs: ['food'], confirmedEmotions: ['sadness'] }),
			...neutral(6)
		];
		const links = buildReport(entries, 'all', NOW).links;
		expect(links).toContainEqual({
			trigger: { kind: 'need', id: 'food' },
			target: { kind: 'emotion', id: 'anxiety' },
			together: 3,
			of: 4
		});
		expect(links.some((l) => l.target.kind === 'emotion' && l.target.id === 'sadness')).toBe(false);
	});

	it('does not invent a link from two coincidences', () => {
		const entries = [
			...Array.from({ length: 2 }, () => entry({ needs: ['sleep'], confirmedEmotions: ['anger'] })),
			...neutral(6)
		];
		expect(buildReport(entries, 'all', NOW).links).toEqual([]);
	});

	it('does not link a trigger to a feeling that is everywhere anyway', () => {
		const entries = Array.from({ length: 8 }, (_, i) =>
			entry({ contextTags: i < 4 ? ['waiting'] : [], confirmedEmotions: ['anxiety'] })
		);
		expect(buildReport(entries, 'all', NOW).links).toEqual([]);
	});

	it('falls back to "mostly unpleasant" when no named feeling stands out', () => {
		const entries = [
			...Array.from({ length: 3 }, () =>
				entry({ contextTags: ['sensoryEnv'], valence: 'unpleasant' })
			),
			...neutral(5)
		];
		expect(buildReport(entries, 'all', NOW).links).toEqual([
			{
				trigger: { kind: 'context', id: 'sensoryEnv' },
				target: { kind: 'unpleasant' },
				together: 3,
				of: 3
			}
		]);
	});

	it('never treats the "nothing happened" tag as a trigger', () => {
		const entries = Array.from({ length: 6 }, () =>
			entry({ contextTags: ['nothing'], valence: 'unpleasant' })
		);
		expect(buildReport(entries, 'all', NOW).links).toEqual([]);
	});

	it('ranks tools by what helped, worst last', () => {
		const entries = [
			entry({ executedTools: ['coldWater'], outcome: 'better' }),
			entry({ executedTools: ['coldWater'], outcome: 'better' }),
			entry({ executedTools: ['shakeOut'], outcome: 'same' }),
			entry({ executedTools: ['rest'], outcome: 'worse' }),
			entry({ executedTools: ['rest'] }) // no answer: not counted
		];
		const tools = buildReport(entries, 'all', NOW).tools;
		expect(tools.map((t) => t.id)).toEqual(['coldWater', 'shakeOut', 'rest']);
		expect(tools[2]).toEqual({ id: 'rest', tries: 1, better: 0, same: 0, worse: 1 });
	});

	it('limits the 30-day view and keeps everything for all time', () => {
		const entries = [...neutral(3), entry({ daysAgo: 45 }), entry({ daysAgo: 400 })];
		expect(buildReport(entries, '30d', NOW).checkins).toBe(3);
		expect(buildReport(entries, 'all', NOW).checkins).toBe(5);
	});

	it('counts tough moments per time of day, SOS included', () => {
		const entries = [
			entry({ hour: 23, valence: 'unpleasant' }),
			entry({ hour: 2, kind: 'sos', sosMode: 'overload' }),
			entry({ hour: 9, valence: 'pleasant' })
		];
		const times = buildReport(entries, 'all', NOW).times;
		expect(times.find((t) => t.bucket === 'night')).toEqual({
			bucket: 'night',
			total: 2,
			tough: 2
		});
		expect(times.find((t) => t.bucket === 'morning')).toEqual({
			bucket: 'morning',
			total: 1,
			tough: 0
		});
	});

	it('buckets hours by local time', () => {
		expect(timeBucket(new Date(2026, 0, 1, 4, 59))).toBe('night');
		expect(timeBucket(new Date(2026, 0, 1, 5, 0))).toBe('morning');
		expect(timeBucket(new Date(2026, 0, 1, 17, 0))).toBe('evening');
		expect(timeBucket(new Date(2026, 0, 1, 22, 0))).toBe('night');
	});

	it('counts unnamed check-ins and most frequent needs', () => {
		const entries = [
			entry({ needs: ['water', 'sleep'] }),
			entry({ needs: ['water'], confirmedEmotions: ['calm'] })
		];
		const report = buildReport(entries, 'all', NOW);
		expect(report.unnamed).toBe(1);
		expect(report.needs[0]).toEqual({ id: 'water', count: 2 });
	});
});
