import {
	createActor,
	type ActorOptions,
	type AnyStateMachine,
	type EventFromLogic,
	type SnapshotFrom
} from 'xstate';

/**
 * Minimal XState v5 ↔ Svelte 5 runes adapter (no @xstate/svelte, no stores).
 * Call `stop()` when the owning component unmounts if the machine is component-scoped.
 */
export function useMachine<TMachine extends AnyStateMachine>(
	machine: TMachine,
	options?: ActorOptions<TMachine>
) {
	const actor = createActor(machine, options);
	let snapshot = $state<SnapshotFrom<TMachine>>(actor.getSnapshot());

	const subscription = actor.subscribe((nextSnapshot) => {
		snapshot = nextSnapshot;
	});

	actor.start();

	return {
		get state() {
			return snapshot;
		},
		send: (event: EventFromLogic<TMachine>) => actor.send(event),
		stop: () => {
			subscription.unsubscribe();
			actor.stop();
		},
		actor
	};
}
