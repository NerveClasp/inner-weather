import type { CheckInLogEntry, ContextId, EmotionId, NeedId, SosMode, ToolId } from './types.js';

/**
 * Patterns over the journal. Everything here is descriptive ("came together N of M times"),
 * never causal, and only shown when there is enough data for the number to mean something.
 */

export type PatternRange = '30d' | 'all';
export type TimeBucket = 'morning' | 'afternoon' | 'evening' | 'night';
export const TIME_BUCKETS: readonly TimeBucket[] = ['morning', 'afternoon', 'evening', 'night'];

/** Check-ins needed before any pattern is shown. */
export const MIN_CHECKINS = 5;
/** A pairing must show up at least this many times to be listed. */
export const MIN_TOGETHER = 3;
/** …in at least this share of the trigger's check-ins… */
const MIN_SHARE = 0.5;
/** …and noticeably more often than that feeling shows up overall. */
const MIN_LIFT = 1.25;
const MAX_LINKS = 5;
const MAX_EMOTIONS = 6;

export type Trigger = { kind: 'need'; id: NeedId } | { kind: 'context'; id: ContextId };
export type LinkTarget = { kind: 'emotion'; id: EmotionId } | { kind: 'unpleasant' };

export interface Link {
	trigger: Trigger;
	target: LinkTarget;
	/** Check-ins with both the trigger and the target. */
	together: number;
	/** Check-ins with the trigger. */
	of: number;
}

export interface ToolStat {
	id: ToolId;
	tries: number;
	better: number;
	same: number;
	worse: number;
}

export interface TimeStat {
	bucket: TimeBucket;
	total: number;
	/** Unpleasant check-ins plus SOS episodes. */
	tough: number;
}

export interface PatternReport {
	checkins: number;
	sos: number;
	enough: boolean;
	emotions: { id: EmotionId; count: number }[];
	/** Check-ins where nothing was confirmed ("I don't know" is valid). */
	unnamed: number;
	needs: { id: NeedId; count: number }[];
	links: Link[];
	tools: ToolStat[];
	times: TimeStat[];
	sosModes: { mode: SosMode; count: number }[];
}

const DAY_MS = 24 * 3600 * 1000;

export function inRange(
	entries: CheckInLogEntry[],
	range: PatternRange,
	now: number
): CheckInLogEntry[] {
	if (range === 'all') return entries;
	const from = now - 30 * DAY_MS;
	return entries.filter((e) => new Date(e.timestamp).getTime() >= from);
}

export function timeBucket(date: Date): TimeBucket {
	const h = date.getHours();
	if (h >= 5 && h < 12) return 'morning';
	if (h >= 12 && h < 17) return 'afternoon';
	if (h >= 17 && h < 22) return 'evening';
	return 'night';
}

function countBy<K extends string>(keys: K[]): Map<K, number> {
	const out = new Map<K, number>();
	for (const k of keys) out.set(k, (out.get(k) ?? 0) + 1);
	return out;
}

function sortedCounts<K extends string>(map: Map<K, number>): { id: K; count: number }[] {
	return [...map].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count);
}

function triggersOf(entry: CheckInLogEntry): Trigger[] {
	return [
		...entry.needs.map((id): Trigger => ({ kind: 'need', id })),
		...entry.contextTags
			.filter((id) => id !== 'nothing')
			.map((id): Trigger => ({ kind: 'context', id }))
	];
}

const triggerKey = (t: Trigger) => `${t.kind}:${t.id}`;

function findLinks(checkins: CheckInLogEntry[]): Link[] {
	const total = checkins.length;
	if (total === 0) return [];

	const emotionTotals = countBy(checkins.flatMap((e) => e.confirmedEmotions));
	const unpleasantTotal = checkins.filter((e) => e.valence === 'unpleasant').length;

	interface Acc {
		trigger: Trigger;
		of: number;
		emotions: Map<EmotionId, number>;
		unpleasant: number;
	}
	const byTrigger = new Map<string, Acc>();
	for (const entry of checkins) {
		for (const trigger of triggersOf(entry)) {
			const key = triggerKey(trigger);
			const acc = byTrigger.get(key) ?? { trigger, of: 0, emotions: new Map(), unpleasant: 0 };
			acc.of += 1;
			for (const e of entry.confirmedEmotions) acc.emotions.set(e, (acc.emotions.get(e) ?? 0) + 1);
			if (entry.valence === 'unpleasant') acc.unpleasant += 1;
			byTrigger.set(key, acc);
		}
	}

	const strong = (together: number, of: number, overall: number) =>
		together >= MIN_TOGETHER &&
		together / of >= MIN_SHARE &&
		together / of >= (overall / total) * MIN_LIFT;

	const links: Link[] = [];
	for (const acc of byTrigger.values()) {
		const emotionLinks: Link[] = [];
		for (const [id, together] of acc.emotions) {
			if (strong(together, acc.of, emotionTotals.get(id) ?? 0)) {
				emotionLinks.push({
					trigger: acc.trigger,
					target: { kind: 'emotion', id },
					together,
					of: acc.of
				});
			}
		}
		if (emotionLinks.length > 0) {
			links.push(...emotionLinks);
		} else if (strong(acc.unpleasant, acc.of, unpleasantTotal)) {
			// No named feeling stands out, but these moments were mostly unpleasant: still worth knowing.
			links.push({
				trigger: acc.trigger,
				target: { kind: 'unpleasant' },
				together: acc.unpleasant,
				of: acc.of
			});
		}
	}

	return links
		.sort((a, b) => b.together - a.together || b.together / b.of - a.together / a.of)
		.slice(0, MAX_LINKS);
}

function toolStats(entries: CheckInLogEntry[]): ToolStat[] {
	const stats = new Map<ToolId, ToolStat>();
	for (const entry of entries) {
		if (!entry.outcome) continue;
		for (const id of entry.executedTools) {
			const s = stats.get(id) ?? { id, tries: 0, better: 0, same: 0, worse: 0 };
			s.tries += 1;
			s[entry.outcome] += 1;
			stats.set(id, s);
		}
	}
	const net = (s: ToolStat) => (s.better - s.worse) / s.tries;
	return [...stats.values()].sort((a, b) => net(b) - net(a) || b.tries - a.tries);
}

export function buildReport(
	all: CheckInLogEntry[],
	range: PatternRange,
	now: number
): PatternReport {
	const entries = inRange(all, range, now);
	const checkins = entries.filter((e) => e.kind === 'checkin');
	const sos = entries.filter((e) => e.kind === 'sos');

	const times = TIME_BUCKETS.map((bucket): TimeStat => ({ bucket, total: 0, tough: 0 }));
	for (const entry of entries) {
		const stat = times[TIME_BUCKETS.indexOf(timeBucket(new Date(entry.timestamp)))];
		stat.total += 1;
		if (entry.kind === 'sos' || entry.valence === 'unpleasant') stat.tough += 1;
	}

	const sosModes = sortedCounts(countBy(sos.flatMap((e) => (e.sosMode ? [e.sosMode] : [])))).map(
		({ id, count }) => ({ mode: id, count })
	);

	return {
		checkins: checkins.length,
		sos: sos.length,
		enough: checkins.length >= MIN_CHECKINS,
		emotions: sortedCounts(countBy(checkins.flatMap((e) => e.confirmedEmotions))).slice(
			0,
			MAX_EMOTIONS
		),
		unnamed: checkins.filter((e) => e.confirmedEmotions.length === 0).length,
		needs: sortedCounts(countBy(checkins.flatMap((e) => e.needs))),
		links: findLinks(checkins),
		tools: toolStats(entries),
		times,
		sosModes
	};
}
