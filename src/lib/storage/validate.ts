import {
	BODY_REGION_IDS,
	CONTEXT_IDS,
	EMOTION_IDS,
	ENERGY_LEVELS,
	NEED_IDS,
	SENSATION_IDS,
	TOOL_IDS,
	VALENCES,
	type CheckInLogEntry
} from '../domain/types.js';

type Rec = Record<string, unknown>;

function isRecord(v: unknown): v is Rec {
	return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function oneOf<T extends string>(allowed: readonly T[], v: unknown): v is T {
	return typeof v === 'string' && (allowed as readonly string[]).includes(v);
}

/** Keeps only known ids; drops unknown ones instead of rejecting the whole entry (forward-compatible). */
function idList<T extends string>(allowed: readonly T[], v: unknown): T[] {
	if (!Array.isArray(v)) return [];
	return [...new Set(v.filter((x): x is T => oneOf(allowed, x)))];
}

function nullable<T extends string>(allowed: readonly T[], v: unknown): T | null {
	return oneOf(allowed, v) ? v : null;
}

const MAX_NOTE = 5000;

/** Parses one stored/imported entry. Returns null if it is not recognisable as an entry at all. */
export function parseEntry(raw: unknown): CheckInLogEntry | null {
	if (!isRecord(raw)) return null;
	if (typeof raw.id !== 'string' || raw.id.length === 0 || raw.id.length > 100) return null;
	if (typeof raw.timestamp !== 'string' || Number.isNaN(Date.parse(raw.timestamp))) return null;

	return {
		v: 1,
		id: raw.id,
		timestamp: new Date(raw.timestamp).toISOString(),
		kind: raw.kind === 'sos' ? 'sos' : 'checkin',
		needs: idList(NEED_IDS, raw.needs),
		energy: nullable(ENERGY_LEVELS, raw.energy),
		valence: nullable(VALENCES, raw.valence),
		bodyRegions: idList(BODY_REGION_IDS, raw.bodyRegions),
		sensations: idList(SENSATION_IDS, raw.sensations),
		contextTags: idList(CONTEXT_IDS, raw.contextTags),
		suggestedEmotions: idList(EMOTION_IDS, raw.suggestedEmotions),
		confirmedEmotions: idList(EMOTION_IDS, raw.confirmedEmotions),
		executedTools: idList(TOOL_IDS, raw.executedTools),
		outcome:
			raw.outcome === 'better' || raw.outcome === 'same' || raw.outcome === 'worse'
				? raw.outcome
				: null,
		wasPanic: raw.wasPanic === true,
		sosMode:
			raw.sosMode === 'overload' || raw.sosMode === 'panic' || raw.sosMode === 'shutdown'
				? raw.sosMode
				: null,
		note: typeof raw.note === 'string' ? raw.note.slice(0, MAX_NOTE) : ''
	};
}

/** Accepts either a bare array of entries or a backup envelope `{ app, entries }`. */
export function parseEntries(raw: unknown): {
	entries: CheckInLogEntry[];
	skipped: number;
	recognized: boolean;
} {
	const list = Array.isArray(raw)
		? raw
		: isRecord(raw) && Array.isArray(raw.entries)
			? raw.entries
			: null;
	if (!list) return { entries: [], skipped: 0, recognized: false };
	const entries: CheckInLogEntry[] = [];
	let skipped = 0;
	for (const item of list) {
		const parsed = parseEntry(item);
		if (parsed) entries.push(parsed);
		else skipped++;
	}
	return { entries, skipped, recognized: true };
}
