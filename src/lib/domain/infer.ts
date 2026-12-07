import { EMOTIONS } from './content/emotions.js';
import { EMOTION_IDS } from './types.js';
import type {
	BodyRegionId,
	ContextId,
	EmotionId,
	Energy,
	Quadrant,
	SensationId,
	Valence,
	Weights
} from './types.js';

export interface CheckInSignals {
	energy: Energy | null;
	valence: Valence | null;
	bodyRegions: readonly BodyRegionId[];
	sensations: readonly SensationId[];
	contextTags: readonly ContextId[];
}

export interface EmotionGuess {
	id: EmotionId;
	score: number;
	strength: 'strong' | 'possible';
}

/** Below this, a guess is noise rather than a suggestion. */
const MIN_SCORE = 2.5;
/** Secondary guesses must be at least this fraction of the top score. */
const RELATIVE_CUTOFF = 0.45;

function sumWeights<K extends string>(weights: Weights<K>, keys: readonly K[]): number {
	let total = 0;
	for (const key of keys) total += weights[key] ?? 0;
	return total;
}

export function hasAnySignal(s: CheckInSignals): boolean {
	return (
		s.energy !== null ||
		s.valence !== null ||
		s.bodyRegions.length > 0 ||
		s.sensations.length > 0 ||
		s.contextTags.some((c) => c !== 'nothing')
	);
}

export function scoreEmotion(id: EmotionId, s: CheckInSignals): number {
	const m = EMOTIONS[id].match;
	let score = 0;
	if (s.energy) score += m.energy[s.energy] ?? 0;
	if (s.valence) score += m.valence[s.valence] ?? 0;
	score += sumWeights(m.regions, s.bodyRegions);
	score += sumWeights(m.sensations, s.sensations);
	score += sumWeights(m.contexts, s.contextTags);
	return score;
}

/**
 * Rank likely emotions for a set of signals. Returns at most `limit` guesses, possibly none:
 * with too little information, saying "I can't tell" is more honest than guessing.
 */
export function guessEmotions(s: CheckInSignals, limit = 3): EmotionGuess[] {
	if (!hasAnySignal(s)) return [];

	const scored = EMOTION_IDS.map((id) => ({ id, score: scoreEmotion(id, s) }))
		.filter((g) => g.score >= MIN_SCORE)
		.sort((a, b) => b.score - a.score);

	if (scored.length === 0) return [];
	const top = scored[0].score;
	const second = scored[1]?.score ?? 0;

	return scored
		.filter((g) => g.score >= top * RELATIVE_CUTOFF)
		.slice(0, limit)
		.map((g, i) => ({
			...g,
			strength: i === 0 && (top >= 6 || top >= second * 1.5) ? 'strong' : 'possible'
		}));
}

/** Coarse valence × arousal quadrant, or null when it can't be told. */
export function toQuadrant(energy: Energy | null, valence: Valence | null): Quadrant | null {
	if (!energy || !valence) return null;
	if (valence === 'unpleasant') {
		if (energy === 'high') return 'highUnpleasant';
		if (energy === 'low') return 'lowUnpleasant';
		return null;
	}
	if (valence === 'pleasant') return energy === 'high' ? 'highPleasant' : 'lowPleasant';
	return null;
}
