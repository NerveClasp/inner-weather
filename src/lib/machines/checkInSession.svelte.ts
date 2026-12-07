import { useMachine } from './useMachine.svelte.js';
import { checkInMachine, toLogEntry, type CheckInStep } from './checkInMachine.js';
import { journal } from '../storage/journal.svelte.js';
import { settings } from '../storage/settings.svelte.js';
import { nowIso } from '../ui/format.js';

/**
 * App-wide check-in session. Lives at module level so progress survives navigating to
 * History/Settings, opening SOS, or switching language mid-check-in.
 */
export const checkIn = useMachine(
	checkInMachine.provide({
		actions: {
			persist: ({ context }) => {
				journal.add(toLogEntry(context));
			}
		}
	})
);

export function startCheckIn(): void {
	checkIn.send({
		type: 'START',
		id: crypto.randomUUID(),
		timestamp: nowIso(),
		includeNeeds: settings.data.needsCheck
	});
}

const ORDER: CheckInStep[] = ['needs', 'feel', 'body', 'context', 'emotions', 'action'];

/** 1-based position of a step and the total, for the progress indicator. */
export function stepPosition(step: CheckInStep): { n: number; total: number } {
	const steps = checkIn.state.context.includeNeeds ? ORDER : ORDER.slice(1);
	return { n: steps.indexOf(step) + 1, total: steps.length };
}
