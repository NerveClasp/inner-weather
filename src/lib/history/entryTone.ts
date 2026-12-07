import { EMOTIONS } from '../domain/content/emotions.js';
import { toQuadrant } from '../domain/infer.js';
import type { CheckInLogEntry, Quadrant, Tone } from '../domain/types.js';

const QUADRANT_TONE: Record<Quadrant, Tone> = {
	highUnpleasant: 'amber',
	lowUnpleasant: 'sky',
	highPleasant: 'yellow',
	lowPleasant: 'emerald'
};

/** Colour family for an entry: SOS → rose; confirmed emotion → its tone; else energy/valence; else neutral. */
export function entryTone(entry: CheckInLogEntry): Tone {
	if (entry.kind === 'sos') return 'rose';
	const first = entry.confirmedEmotions[0];
	if (first) return EMOTIONS[first].tone;
	const quadrant = toQuadrant(entry.energy, entry.valence);
	return quadrant ? QUADRANT_TONE[quadrant] : 'slate';
}
