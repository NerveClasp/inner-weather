import { assign, setup } from 'xstate';
import { guessEmotions } from '../domain/infer.js';
import type {
	BodyRegionId,
	CheckInLogEntry,
	ContextId,
	EmotionId,
	Energy,
	NeedId,
	Outcome,
	SensationId,
	ToolId,
	Valence
} from '../domain/types.js';

export interface CheckInContext {
	id: string;
	startedAt: string;
	includeNeeds: boolean;
	needs: NeedId[];
	energy: Energy | null;
	valence: Valence | null;
	bodyRegions: BodyRegionId[];
	sensations: SensationId[];
	contextTags: ContextId[];
	suggestedEmotions: EmotionId[];
	confirmedEmotions: EmotionId[];
	executedTools: ToolId[];
	outcome: Outcome | null;
}

export type CheckInEvent =
	| { type: 'START'; id: string; timestamp: string; includeNeeds: boolean }
	| { type: 'TOGGLE_NEED'; need: NeedId }
	| { type: 'SET_ENERGY'; energy: Energy | null }
	| { type: 'SET_VALENCE'; valence: Valence | null }
	| { type: 'TOGGLE_REGION'; region: BodyRegionId }
	| { type: 'TOGGLE_SENSATION'; sensation: SensationId }
	| { type: 'TOGGLE_CONTEXT'; tag: ContextId }
	| { type: 'TOGGLE_EMOTION'; emotion: EmotionId }
	| { type: 'NEXT' }
	| { type: 'BACK' }
	| { type: 'FINISH'; outcome: Outcome | null; tool: ToolId | null }
	| { type: 'CANCEL' }
	| { type: 'RESTART' };

export type CheckInStep =
	'idle' | 'needs' | 'feel' | 'body' | 'context' | 'emotions' | 'action' | 'done';

function toggle<T>(list: readonly T[], item: T): T[] {
	return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function emptyContext(): CheckInContext {
	return {
		id: '',
		startedAt: '',
		includeNeeds: true,
		needs: [],
		energy: null,
		valence: null,
		bodyRegions: [],
		sensations: [],
		contextTags: [],
		suggestedEmotions: [],
		confirmedEmotions: [],
		executedTools: [],
		outcome: null
	};
}

export function toLogEntry(ctx: CheckInContext): CheckInLogEntry {
	return {
		v: 1,
		id: ctx.id,
		timestamp: ctx.startedAt,
		kind: 'checkin',
		needs: [...ctx.needs],
		energy: ctx.energy,
		valence: ctx.valence,
		bodyRegions: [...ctx.bodyRegions],
		sensations: [...ctx.sensations],
		contextTags: [...ctx.contextTags],
		suggestedEmotions: [...ctx.suggestedEmotions],
		confirmedEmotions: [...ctx.confirmedEmotions],
		executedTools: [...ctx.executedTools],
		outcome: ctx.outcome,
		wasPanic: false,
		sosMode: null,
		note: ''
	};
}

/**
 * Bottom-up check-in: body basics → energy/valence → body signals → context → emotion guesses →
 * one action → "did it help?". Every step can be skipped; "I don't know" is always a valid answer.
 *
 * `persist` is a placeholder action: provide the real implementation with `.provide()`.
 */
export const checkInMachine = setup({
	types: {
		context: {} as CheckInContext,
		events: {} as CheckInEvent
	},
	guards: {
		wantsNeeds: ({ event }) => event.type === 'START' && event.includeNeeds,
		hadNeeds: ({ context }) => context.includeNeeds
	},
	actions: {
		start: assign(({ event }) => {
			if (event.type !== 'START') return {};
			return {
				...emptyContext(),
				id: event.id,
				startedAt: event.timestamp,
				includeNeeds: event.includeNeeds
			};
		}),
		reset: assign(() => emptyContext()),
		toggleNeed: assign({
			needs: ({ context, event }) =>
				event.type === 'TOGGLE_NEED' ? toggle(context.needs, event.need) : context.needs
		}),
		setEnergy: assign({
			energy: ({ context, event }) => (event.type === 'SET_ENERGY' ? event.energy : context.energy)
		}),
		setValence: assign({
			valence: ({ context, event }) =>
				event.type === 'SET_VALENCE' ? event.valence : context.valence
		}),
		toggleRegion: assign({
			bodyRegions: ({ context, event }) =>
				event.type === 'TOGGLE_REGION'
					? toggle(context.bodyRegions, event.region)
					: context.bodyRegions
		}),
		toggleSensation: assign({
			sensations: ({ context, event }) =>
				event.type === 'TOGGLE_SENSATION'
					? toggle(context.sensations, event.sensation)
					: context.sensations
		}),
		toggleContext: assign({
			contextTags: ({ context, event }) => {
				if (event.type !== 'TOGGLE_CONTEXT') return context.contextTags;
				// "Nothing I can name" is exclusive with concrete tags.
				if (event.tag === 'nothing')
					return context.contextTags.includes('nothing') ? [] : ['nothing'];
				return toggle(
					context.contextTags.filter((t) => t !== 'nothing'),
					event.tag
				);
			}
		}),
		suggest: assign(({ context }) => {
			const suggested = guessEmotions(context).map((g) => g.id);
			return {
				suggestedEmotions: suggested,
				// keep earlier confirmations when going back and forth
				confirmedEmotions: context.confirmedEmotions
			};
		}),
		toggleEmotion: assign({
			confirmedEmotions: ({ context, event }) =>
				event.type === 'TOGGLE_EMOTION'
					? toggle(context.confirmedEmotions, event.emotion)
					: context.confirmedEmotions
		}),
		finish: assign(({ event }) => {
			if (event.type !== 'FINISH') return {};
			return { outcome: event.outcome, executedTools: event.tool ? [event.tool] : [] };
		}),
		persist: () => {
			/* provided by the app */
		}
	}
}).createMachine({
	id: 'checkIn',
	initial: 'idle',
	context: emptyContext(),
	on: {
		CANCEL: { target: '.idle', actions: 'reset' }
	},
	states: {
		idle: {
			on: {
				START: [
					{ guard: 'wantsNeeds', target: 'needs', actions: 'start' },
					{ target: 'feel', actions: 'start' }
				]
			}
		},
		needs: {
			on: {
				TOGGLE_NEED: { actions: 'toggleNeed' },
				NEXT: 'feel',
				BACK: { target: 'idle', actions: 'reset' }
			}
		},
		feel: {
			on: {
				SET_ENERGY: { actions: 'setEnergy' },
				SET_VALENCE: { actions: 'setValence' },
				NEXT: 'body',
				BACK: [
					{ guard: 'hadNeeds', target: 'needs' },
					{ target: 'idle', actions: 'reset' }
				]
			}
		},
		body: {
			on: {
				TOGGLE_REGION: { actions: 'toggleRegion' },
				TOGGLE_SENSATION: { actions: 'toggleSensation' },
				NEXT: 'context',
				BACK: 'feel'
			}
		},
		context: {
			on: {
				TOGGLE_CONTEXT: { actions: 'toggleContext' },
				NEXT: { target: 'emotions', actions: 'suggest' },
				BACK: 'body'
			}
		},
		emotions: {
			on: {
				TOGGLE_EMOTION: { actions: 'toggleEmotion' },
				NEXT: 'action',
				BACK: 'context'
			}
		},
		action: {
			on: {
				FINISH: { target: 'done', actions: ['finish', 'persist'] },
				BACK: 'emotions'
			}
		},
		done: {
			on: {
				RESTART: { target: 'idle', actions: 'reset' }
			}
		}
	}
});
