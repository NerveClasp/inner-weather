import type { Locale } from '#lib/paraglide/runtime.js';

/** A piece of domain text that must exist in every supported locale (compile-time enforced). */
export type Localized = Record<Locale, string>;

// ---------------------------------------------------------------------------
// Check-in inputs
// ---------------------------------------------------------------------------

export const NEED_IDS = [
	'food',
	'water',
	'sleep',
	'toilet',
	'temperature',
	'pain',
	'sensory',
	'social'
] as const;
export type NeedId = (typeof NEED_IDS)[number];

export const ENERGY_LEVELS = ['low', 'mid', 'high'] as const;
export type Energy = (typeof ENERGY_LEVELS)[number];

export const VALENCES = ['unpleasant', 'neutral', 'pleasant', 'mixed'] as const;
export type Valence = (typeof VALENCES)[number];

export const BODY_REGION_IDS = [
	'head',
	'eyesEars',
	'faceJaw',
	'throat',
	'shouldersNeck',
	'chest',
	'stomach',
	'back',
	'armsHands',
	'legsFeet',
	'wholeBody'
] as const;
export type BodyRegionId = (typeof BODY_REGION_IDS)[number];

export const SENSATION_IDS = [
	'tense',
	'heavy',
	'hot',
	'cold',
	'restless',
	'shaky',
	'racing',
	'lump',
	'hollow',
	'nauseous',
	'numb',
	'tearful',
	'warm',
	'light'
] as const;
export type SensationId = (typeof SENSATION_IDS)[number];

export const CONTEXT_IDS = [
	'conflict',
	'rejected',
	'unfair',
	'mistake',
	'plansChanged',
	'waiting',
	'demands',
	'socialLong',
	'sensoryEnv',
	'loss',
	'alone',
	'bored',
	'goodNews',
	'recharged',
	'nothing'
] as const;
export type ContextId = (typeof CONTEXT_IDS)[number];

// ---------------------------------------------------------------------------
// Emotions
// ---------------------------------------------------------------------------

export const EMOTION_IDS = [
	'anxiety',
	'panic',
	'anger',
	'overload',
	'hurt',
	'shame',
	'sadness',
	'loneliness',
	'exhaustion',
	'shutdown',
	'restless',
	'disgust',
	'calm',
	'joy'
] as const;
export type EmotionId = (typeof EMOTION_IDS)[number];

/** Muted palette families used for emotion accents (OLED-friendly, low glare). */
export type Tone = 'amber' | 'rose' | 'violet' | 'sky' | 'slate' | 'emerald' | 'yellow' | 'lime';

export type Weights<K extends string> = Partial<Record<K, number>>;

export interface EmotionProfile {
	id: EmotionId;
	tone: Tone;
	name: Localized;
	/** One line: what this state is, in plain words. */
	summary: Localized;
	/** How it often shows up in the body. */
	body: Localized;
	/** What this signal is for — emotions are information, not malfunctions. */
	purpose: Localized;
	/** Optional "nerd mode" flavour line. */
	nerd: Localized;
	match: {
		energy: Weights<Energy>;
		valence: Weights<Valence>;
		regions: Weights<BodyRegionId>;
		sensations: Weights<SensationId>;
		contexts: Weights<ContextId>;
	};
}

// ---------------------------------------------------------------------------
// Regulation tools
// ---------------------------------------------------------------------------

export const TOOL_IDS = [
	'cyclicSigh',
	'grounding54321',
	'coldWater',
	'reduceInput',
	'deepPressure',
	'shakeOut',
	'wallPush',
	'stim',
	'nameIt',
	'mineNotMine',
	'factCheck',
	'worryParking',
	'rideTheWave',
	'rest',
	'warmDrink',
	'comfortMedia',
	'lowEffortContact',
	'changeRoom',
	'dopamineSnack',
	'orient',
	'distance',
	'savor'
] as const;
export type ToolId = (typeof TOOL_IDS)[number];

/** Interactive widgets some tools render instead of / in addition to plain steps. */
export type ToolWidget = 'breathing' | 'grounding' | 'timer';

export type Quadrant = 'highUnpleasant' | 'lowUnpleasant' | 'highPleasant' | 'lowPleasant';

export interface Tool {
	id: ToolId;
	title: Localized;
	/** Why this can help — one line, no pop-psychology. */
	why: Localized;
	steps: Localized[];
	/** Requires paying attention to inner body sensations (can backfire for some people). */
	bodyFocus: boolean;
	widget?: ToolWidget;
	/** Suggested duration for the optional timer widget, seconds. */
	durationSec?: number;
	caution?: Localized;
	fits: {
		emotions: Weights<EmotionId>;
		quadrants: Weights<Quadrant>;
	};
}

// ---------------------------------------------------------------------------
// Journal
// ---------------------------------------------------------------------------

export type Outcome = 'better' | 'same' | 'worse';
export type SosMode = 'overload' | 'panic' | 'shutdown';

export interface CheckInLogEntry {
	v: 1;
	id: string; // crypto.randomUUID()
	timestamp: string; // ISO string
	kind: 'checkin' | 'sos';
	needs: NeedId[];
	energy: Energy | null;
	valence: Valence | null;
	bodyRegions: BodyRegionId[];
	sensations: SensationId[];
	contextTags: ContextId[];
	/** What the app guessed, in rank order. */
	suggestedEmotions: EmotionId[];
	/** What the person confirmed (may be empty: "I don't know" is a valid answer). */
	confirmedEmotions: EmotionId[];
	executedTools: ToolId[];
	outcome: Outcome | null;
	wasPanic: boolean;
	sosMode: SosMode | null;
	note: string;
}
