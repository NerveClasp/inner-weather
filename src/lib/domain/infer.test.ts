import { describe, expect, it } from 'vitest';
import { guessEmotions, toQuadrant, type CheckInSignals } from './infer.js';
import type { EmotionId } from './types.js';

function signals(partial: Partial<CheckInSignals>): CheckInSignals {
	return {
		energy: null,
		valence: null,
		bodyRegions: [],
		sensations: [],
		contextTags: [],
		...partial
	};
}

function top(partial: Partial<CheckInSignals>): EmotionId | undefined {
	return guessEmotions(signals(partial))[0]?.id;
}

describe('guessEmotions', () => {
	it('returns nothing when there is no information', () => {
		expect(guessEmotions(signals({}))).toEqual([]);
		expect(guessEmotions(signals({ contextTags: ['nothing'] }))).toEqual([]);
	});

	it.each<[string, Partial<CheckInSignals>, EmotionId]>([
		[
			'waiting with racing heart',
			{
				energy: 'high',
				valence: 'unpleasant',
				bodyRegions: ['chest', 'stomach'],
				sensations: ['racing', 'tense'],
				contextTags: ['waiting']
			},
			'anxiety'
		],
		[
			'unfairness with hot clenched jaw',
			{
				energy: 'high',
				valence: 'unpleasant',
				bodyRegions: ['faceJaw', 'armsHands'],
				sensations: ['hot', 'tense'],
				contextTags: ['unfair']
			},
			'anger'
		],
		[
			'noisy crowded place',
			{
				energy: 'high',
				valence: 'unpleasant',
				bodyRegions: ['eyesEars', 'head'],
				sensations: ['restless'],
				contextTags: ['sensoryEnv']
			},
			'overload'
		],
		[
			'loss with tears',
			{
				energy: 'low',
				valence: 'unpleasant',
				bodyRegions: ['throat', 'chest'],
				sensations: ['tearful', 'heavy'],
				contextTags: ['loss']
			},
			'sadness'
		],
		[
			'numb whole body',
			{ energy: 'low', valence: 'neutral', bodyRegions: ['wholeBody'], sensations: ['numb'] },
			'shutdown'
		],
		[
			'heavy after too many demands',
			{
				energy: 'low',
				valence: 'unpleasant',
				bodyRegions: ['wholeBody'],
				sensations: ['heavy'],
				contextTags: ['demands']
			},
			'exhaustion'
		],
		[
			'hot face after a mistake',
			{
				energy: 'mid',
				valence: 'unpleasant',
				bodyRegions: ['faceJaw', 'stomach'],
				sensations: ['hot'],
				contextTags: ['mistake']
			},
			'shame'
		],
		[
			'lump after being ignored',
			{
				energy: 'mid',
				valence: 'unpleasant',
				bodyRegions: ['chest', 'throat'],
				sensations: ['lump'],
				contextTags: ['rejected']
			},
			'hurt'
		],
		[
			'hollow chest after being alone',
			{
				energy: 'low',
				valence: 'unpleasant',
				bodyRegions: ['chest'],
				sensations: ['hollow'],
				contextTags: ['alone']
			},
			'loneliness'
		],
		[
			'fidgety and bored',
			{
				energy: 'mid',
				valence: 'neutral',
				bodyRegions: ['legsFeet'],
				sensations: ['restless'],
				contextTags: ['bored']
			},
			'restless'
		],
		[
			'queasy stomach and throat',
			{
				energy: 'mid',
				valence: 'unpleasant',
				bodyRegions: ['stomach', 'throat'],
				sensations: ['nauseous']
			},
			'disgust'
		],
		[
			'warm and rested',
			{ energy: 'low', valence: 'pleasant', sensations: ['warm'], contextTags: ['recharged'] },
			'calm'
		],
		[
			'good news, buzzing warmth',
			{
				energy: 'high',
				valence: 'pleasant',
				bodyRegions: ['wholeBody'],
				sensations: ['warm', 'light'],
				contextTags: ['goodNews']
			},
			'joy'
		],
		[
			'pounding heart and shaking',
			{
				energy: 'high',
				valence: 'unpleasant',
				bodyRegions: ['chest', 'wholeBody'],
				sensations: ['racing', 'shaky']
			},
			'panic'
		]
	])('%s → %s', (_name, input, expected) => {
		expect(top(input)).toBe(expected);
	});

	it('never suggests unpleasant states for a pleasant, calm check-in', () => {
		const ids = guessEmotions(signals({ energy: 'low', valence: 'pleasant' })).map((g) => g.id);
		expect(ids).not.toContain('anxiety');
		expect(ids).not.toContain('sadness');
	});

	it('returns at most 3 guesses, best first', () => {
		const guesses = guessEmotions(
			signals({
				energy: 'high',
				valence: 'unpleasant',
				bodyRegions: ['chest', 'stomach', 'faceJaw', 'eyesEars'],
				sensations: ['racing', 'hot', 'tense'],
				contextTags: ['conflict', 'sensoryEnv']
			})
		);
		expect(guesses.length).toBeLessThanOrEqual(3);
		for (let i = 1; i < guesses.length; i++) {
			expect(guesses[i - 1].score).toBeGreaterThanOrEqual(guesses[i].score);
		}
	});
});

describe('toQuadrant', () => {
	it('maps clear combinations and refuses ambiguous ones', () => {
		expect(toQuadrant('high', 'unpleasant')).toBe('highUnpleasant');
		expect(toQuadrant('low', 'unpleasant')).toBe('lowUnpleasant');
		expect(toQuadrant('mid', 'pleasant')).toBe('lowPleasant');
		expect(toQuadrant('mid', 'unpleasant')).toBeNull();
		expect(toQuadrant(null, 'pleasant')).toBeNull();
		expect(toQuadrant('high', 'mixed')).toBeNull();
	});
});
