import { describe, expect, it } from 'vitest';
import { createActor } from 'xstate';
import { checkInMachine, toLogEntry } from './checkInMachine.js';
import { sosMachine } from './sosMachine.js';
import type { CheckInLogEntry } from '../domain/types.js';

function startCheckIn(includeNeeds = true) {
	const saved: CheckInLogEntry[] = [];
	const actor = createActor(
		checkInMachine.provide({
			actions: { persist: ({ context }) => void saved.push(toLogEntry(context)) }
		})
	).start();
	actor.send({ type: 'START', id: 'abc', timestamp: '2026-12-07T10:00:00.000Z', includeNeeds });
	return { actor, saved };
}

describe('checkInMachine', () => {
	it('walks the full flow and persists exactly one entry', () => {
		const { actor, saved } = startCheckIn();
		expect(actor.getSnapshot().value).toBe('needs');
		actor.send({ type: 'TOGGLE_NEED', need: 'water' });
		actor.send({ type: 'NEXT' });
		actor.send({ type: 'SET_ENERGY', energy: 'high' });
		actor.send({ type: 'SET_VALENCE', valence: 'unpleasant' });
		actor.send({ type: 'NEXT' });
		actor.send({ type: 'TOGGLE_REGION', region: 'chest' });
		actor.send({ type: 'TOGGLE_SENSATION', sensation: 'racing' });
		actor.send({ type: 'NEXT' });
		actor.send({ type: 'TOGGLE_CONTEXT', tag: 'waiting' });
		actor.send({ type: 'NEXT' });

		const snap = actor.getSnapshot();
		expect(snap.value).toBe('emotions');
		expect(snap.context.suggestedEmotions[0]).toBe('anxiety');

		actor.send({ type: 'TOGGLE_EMOTION', emotion: 'anxiety' });
		actor.send({ type: 'NEXT' });
		actor.send({ type: 'FINISH', outcome: 'better', tool: 'cyclicSigh' });

		expect(actor.getSnapshot().value).toBe('done');
		expect(saved).toHaveLength(1);
		expect(saved[0]).toMatchObject({
			id: 'abc',
			kind: 'checkin',
			needs: ['water'],
			confirmedEmotions: ['anxiety'],
			executedTools: ['cyclicSigh'],
			outcome: 'better'
		});
	});

	it('skips the needs step when disabled, and BACK from the first step exits', () => {
		const { actor } = startCheckIn(false);
		expect(actor.getSnapshot().value).toBe('feel');
		actor.send({ type: 'BACK' });
		expect(actor.getSnapshot().value).toBe('idle');
	});

	it('treats "nothing I can name" as exclusive', () => {
		const { actor } = startCheckIn(false);
		actor.send({ type: 'NEXT' });
		actor.send({ type: 'NEXT' });
		actor.send({ type: 'TOGGLE_CONTEXT', tag: 'conflict' });
		actor.send({ type: 'TOGGLE_CONTEXT', tag: 'nothing' });
		expect(actor.getSnapshot().context.contextTags).toEqual(['nothing']);
		actor.send({ type: 'TOGGLE_CONTEXT', tag: 'loss' });
		expect(actor.getSnapshot().context.contextTags).toEqual(['loss']);
	});

	it('allows finishing with no answers at all', () => {
		const { actor, saved } = startCheckIn(false);
		for (let i = 0; i < 4; i++) actor.send({ type: 'NEXT' });
		expect(actor.getSnapshot().value).toBe('action');
		actor.send({ type: 'FINISH', outcome: null, tool: null });
		expect(saved[0].suggestedEmotions).toEqual([]);
		expect(saved[0].confirmedEmotions).toEqual([]);
	});

	it('CANCEL from anywhere discards without saving', () => {
		const { actor, saved } = startCheckIn();
		actor.send({ type: 'NEXT' });
		actor.send({ type: 'CANCEL' });
		expect(actor.getSnapshot().value).toBe('idle');
		expect(saved).toHaveLength(0);
	});
});

describe('sosMachine', () => {
	it('routes each mode to a different kind of help', () => {
		const a = createActor(sosMachine, { input: { preferGrounding: false } }).start();
		a.send({ type: 'CHOOSE', mode: 'panic' });
		expect(a.getSnapshot().value).toBe('breathing');
		a.send({ type: 'HOME' });
		a.send({ type: 'CHOOSE', mode: 'overload' });
		expect(a.getSnapshot().value).toBe('overload');
		a.send({ type: 'HOME' });
		a.send({ type: 'CHOOSE', mode: 'shutdown' });
		expect(a.getSnapshot().value).toBe('shutdown');
		expect(a.getSnapshot().context.toolsUsed).toEqual(['cyclicSigh', 'reduceInput', 'rest']);
	});

	it('sends panic to grounding for people who avoid breath focus', () => {
		const a = createActor(sosMachine, { input: { preferGrounding: true } }).start();
		a.send({ type: 'CHOOSE', mode: 'panic' });
		expect(a.getSnapshot().value).toBe('grounding');
		expect(a.getSnapshot().context.toolsUsed).toEqual(['grounding54321']);
	});
});
