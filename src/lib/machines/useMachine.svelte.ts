import { createActor, type AnyStateMachine, type SnapshotFrom, type EventFromLogic } from 'xstate';

export function useMachine<TMachine extends AnyStateMachine>(machine: TMachine) {
	const actor = createActor(machine);
	let snapshot = $state<SnapshotFrom<TMachine>>(actor.getSnapshot());

	actor.subscribe((nextSnapshot) => {
		snapshot = nextSnapshot;
	});

	actor.start();

	return {
		get state() {
			return snapshot;
		},
		send: (event: EventFromLogic<TMachine>) => actor.send(event),
		actor
	};
}
