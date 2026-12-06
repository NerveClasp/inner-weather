import { setup, assign } from 'xstate';
import type { SensorId, EmotionId } from '../types.js';
import { resolveEmotionFromSensors, EMOTION_PROFILES } from '../domain/somaticMap.js';

export interface CheckInContext {
	selectedSensors: SensorId[];
	selectedContextTags: string[];
	detectedEmotion: EmotionId;
	executedAction: string;
	wasPanic: boolean;
}

export type CheckInEvent =
	| { type: 'START_CHECKIN' }
	| { type: 'TOGGLE_SENSOR'; sensor: SensorId }
	| { type: 'CONFIRM_SENSORS' }
	| { type: 'TOGGLE_CONTEXT_TAG'; tag: string }
	| { type: 'PROCEED_TO_DIAGNOSIS' }
	| { type: 'OVERRIDE_EMOTION'; emotion: EmotionId }
	| { type: 'PROCEED_TO_ACTION' }
	| { type: 'ACTION_DONE' }
	| { type: 'TRIGGER_PANIC' }
	| { type: 'EXIT_PANIC' }
	| { type: 'RESTART' }
	| { type: 'PREV' };

export const checkInMachine = setup({
	types: {
		context: {} as CheckInContext,
		events: {} as CheckInEvent
	},
	actions: {
		toggleSensor: assign({
			selectedSensors: ({ context, event }) => {
				if (event.type !== 'TOGGLE_SENSOR') return context.selectedSensors;
				const exists = context.selectedSensors.includes(event.sensor);
				return exists
					? context.selectedSensors.filter((s) => s !== event.sensor)
					: [...context.selectedSensors, event.sensor];
			}
		}),
		toggleContextTag: assign({
			selectedContextTags: ({ context, event }) => {
				if (event.type !== 'TOGGLE_CONTEXT_TAG') return context.selectedContextTags;
				const exists = context.selectedContextTags.includes(event.tag);
				return exists
					? context.selectedContextTags.filter((t) => t !== event.tag)
					: [...context.selectedContextTags, event.tag];
			}
		}),
		computeEmotion: assign({
			detectedEmotion: ({ context }) => resolveEmotionFromSensors(context.selectedSensors)
		}),
		overrideEmotion: assign({
			detectedEmotion: ({ context, event }) => {
				if (event.type !== 'OVERRIDE_EMOTION') return context.detectedEmotion;
				return event.emotion;
			}
		}),
		recordActionTitle: assign({
			executedAction: ({ context }) => EMOTION_PROFILES[context.detectedEmotion].action.title
		}),
		markPanic: assign({
			wasPanic: true,
			detectedEmotion: 'overload',
			selectedSensors: ({ context }) =>
				context.selectedSensors.length > 0 ? context.selectedSensors : (['shoulders'] as SensorId[]),
			executedAction: 'Аварійне знеструмлення сенсорики (SOS 4-7-8)'
		}),
		resetContext: assign({
			selectedSensors: [] as SensorId[],
			selectedContextTags: [] as string[],
			detectedEmotion: 'burnout' as EmotionId,
			executedAction: '',
			wasPanic: false
		})
	}
}).createMachine({
	id: 'checkInDebugger',
	initial: 'idle',
	context: {
		selectedSensors: [],
		selectedContextTags: [],
		detectedEmotion: 'burnout',
		executedAction: '',
		wasPanic: false
	},
	on: {
		TRIGGER_PANIC: {
			target: '.panic',
			actions: 'markPanic'
		}
	},
	states: {
		idle: {
			on: {
				START_CHECKIN: {
					target: 'sensors',
					actions: 'resetContext'
				}
			}
		},
		sensors: {
			on: {
				TOGGLE_SENSOR: {
					actions: 'toggleSensor'
				},
				CONFIRM_SENSORS: {
					target: 'context',
					actions: 'computeEmotion'
				},
				RESTART: {
					target: 'idle',
					actions: 'resetContext'
				}
			}
		},
		context: {
			on: {
				TOGGLE_CONTEXT_TAG: {
					actions: 'toggleContextTag'
				},
				PROCEED_TO_DIAGNOSIS: {
					target: 'diagnosis',
					actions: 'computeEmotion'
				},
				PREV: 'sensors'
			}
		},
		diagnosis: {
			on: {
				OVERRIDE_EMOTION: {
					actions: 'overrideEmotion'
				},
				PROCEED_TO_ACTION: {
					target: 'action',
					actions: 'recordActionTitle'
				},
				PREV: 'context'
			}
		},
		action: {
			on: {
				ACTION_DONE: {
					target: 'completed',
					actions: 'recordActionTitle'
				},
				PREV: 'diagnosis'
			}
		},
		completed: {
			on: {
				RESTART: {
					target: 'idle',
					actions: 'resetContext'
				}
			}
		},
		panic: {
			on: {
				EXIT_PANIC: {
					target: 'idle',
					actions: 'resetContext'
				},
				ACTION_DONE: {
					target: 'completed'
				}
			}
		}
	}
});
