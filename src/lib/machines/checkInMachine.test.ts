import { describe, it, expect } from 'vitest';
import { createActor } from 'xstate';
import { checkInMachine } from './checkInMachine.js';

describe('checkInMachine State Flow', () => {
	it('starts in idle state', () => {
		const actor = createActor(checkInMachine).start();
		expect(actor.getSnapshot().matches('idle')).toBe(true);
	});

	it('completes full happy path check-in cycle', () => {
		const actor = createActor(checkInMachine).start();

		// Start
		actor.send({ type: 'START_CHECKIN' });
		expect(actor.getSnapshot().matches('sensors')).toBe(true);

		// Toggle sensor
		actor.send({ type: 'TOGGLE_SENSOR', sensor: 'chest' });
		expect(actor.getSnapshot().context.selectedSensors).toEqual(['chest']);

		// Confirm sensors
		actor.send({ type: 'CONFIRM_SENSORS' });
		expect(actor.getSnapshot().matches('context')).toBe(true);
		expect(actor.getSnapshot().context.detectedEmotion).toBe('rsd');

		// Toggle context tag
		actor.send({ type: 'TOGGLE_CONTEXT_TAG', tag: 'Сімʼя / Інвалідація / Тиск' });
		expect(actor.getSnapshot().context.selectedContextTags).toEqual(['Сімʼя / Інвалідація / Тиск']);

		// Proceed to diagnosis
		actor.send({ type: 'PROCEED_TO_DIAGNOSIS' });
		expect(actor.getSnapshot().matches('diagnosis')).toBe(true);
		expect(actor.getSnapshot().context.detectedEmotion).toBe('rsd');

		// Proceed to action
		actor.send({ type: 'PROCEED_TO_ACTION' });
		expect(actor.getSnapshot().matches('action')).toBe(true);
		expect(actor.getSnapshot().context.executedAction).toBe('Соматичне заземлення (Anti-RSD)');

		// Complete
		actor.send({ type: 'ACTION_DONE' });
		expect(actor.getSnapshot().matches('completed')).toBe(true);

		// Restart
		actor.send({ type: 'RESTART' });
		expect(actor.getSnapshot().matches('idle')).toBe(true);
		expect(actor.getSnapshot().context.selectedSensors).toEqual([]);
	});

	it('triggers emergency panic SOS from any state', () => {
		const actor = createActor(checkInMachine).start();

		actor.send({ type: 'START_CHECKIN' });
		expect(actor.getSnapshot().matches('sensors')).toBe(true);

		actor.send({ type: 'TRIGGER_PANIC' });
		expect(actor.getSnapshot().matches('panic')).toBe(true);
		expect(actor.getSnapshot().context.wasPanic).toBe(true);
		expect(actor.getSnapshot().context.detectedEmotion).toBe('overload');

		actor.send({ type: 'ACTION_DONE' });
		expect(actor.getSnapshot().matches('completed')).toBe(true);
	});
});
