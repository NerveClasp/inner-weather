import { assign, setup } from 'xstate';
import type { SosMode, ToolId } from '../domain/types.js';

export interface SosContext {
	/** For panic: go straight to outward grounding instead of breathing. */
	preferGrounding: boolean;
	/** The last mode chosen (logged with the SOS entry). */
	mode: SosMode | null;
	toolsUsed: ToolId[];
}

export type SosEvent =
	| { type: 'CHOOSE'; mode: SosMode }
	| { type: 'USE_GROUNDING' }
	| { type: 'USE_BREATHING' }
	| { type: 'HOME' };

function addTool(list: readonly ToolId[], tool: ToolId): ToolId[] {
	return list.includes(tool) ? [...list] : [...list, tool];
}

const MODE_TOOL: Record<Exclude<SosMode, 'panic'>, ToolId> = {
	overload: 'reduceInput',
	shutdown: 'rest'
};

/**
 * SOS overlay. Nothing is required: the landing screen already offers something to do, and
 * three big buttons are optional shortcuts for overload / panic / shutdown — states that need
 * different kinds of help (less input / grounding / no demands).
 */
export const sosMachine = setup({
	types: {
		context: {} as SosContext,
		events: {} as SosEvent,
		input: {} as { preferGrounding: boolean }
	},
	guards: {
		isMode: ({ event }, params: { mode: SosMode }) =>
			event.type === 'CHOOSE' && event.mode === params.mode,
		prefersGrounding: ({ context }) => context.preferGrounding
	},
	actions: {
		chooseMode: assign(({ context, event }) => {
			if (event.type !== 'CHOOSE') return {};
			const tool = event.mode === 'panic' ? null : MODE_TOOL[event.mode];
			return {
				mode: event.mode,
				toolsUsed: tool ? addTool(context.toolsUsed, tool) : context.toolsUsed
			};
		}),
		useBreathing: assign({ toolsUsed: ({ context }) => addTool(context.toolsUsed, 'cyclicSigh') }),
		useGrounding: assign({
			toolsUsed: ({ context }) => addTool(context.toolsUsed, 'grounding54321')
		})
	}
}).createMachine({
	id: 'sos',
	initial: 'landing',
	context: ({ input }) => ({ preferGrounding: input.preferGrounding, mode: null, toolsUsed: [] }),
	states: {
		landing: {
			on: {
				CHOOSE: [
					{
						guard: { type: 'isMode', params: { mode: 'overload' } },
						target: 'overload',
						actions: 'chooseMode'
					},
					{
						guard: { type: 'isMode', params: { mode: 'shutdown' } },
						target: 'shutdown',
						actions: 'chooseMode'
					},
					{
						guard: 'prefersGrounding',
						target: 'grounding',
						actions: ['chooseMode', 'useGrounding']
					},
					{ target: 'breathing', actions: ['chooseMode', 'useBreathing'] }
				]
			}
		},
		breathing: {
			on: {
				USE_GROUNDING: { target: 'grounding', actions: 'useGrounding' },
				HOME: 'landing'
			}
		},
		grounding: {
			on: {
				USE_BREATHING: { target: 'breathing', actions: 'useBreathing' },
				HOME: 'landing'
			}
		},
		overload: { on: { HOME: 'landing' } },
		shutdown: { on: { HOME: 'landing' } }
	}
});
