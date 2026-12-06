export type BreathPhase = 'inhale' | 'hold' | 'exhale';

export class BreathController {
	isRunning = $state(true);
	currentPhase = $state<BreathPhase>('inhale');
	secondsLeft = $state(4);
	completedCycles = $state(0);

	private timer: ReturnType<typeof setInterval> | null = null;

	constructor() {
		this.start();
	}

	start(): void {
		this.isRunning = true;
		if (this.timer) clearInterval(this.timer);
		this.timer = setInterval(() => this.tick(), 1000);
	}

	pause(): void {
		this.isRunning = false;
		if (this.timer) {
			clearInterval(this.timer);
			this.timer = null;
		}
	}

	toggle(): void {
		if (this.isRunning) {
			this.pause();
		} else {
			this.start();
		}
	}

	destroy(): void {
		if (this.timer) {
			clearInterval(this.timer);
			this.timer = null;
		}
	}

	private tick(): void {
		if (!this.isRunning) return;

		if (this.secondsLeft > 1) {
			this.secondsLeft -= 1;
		} else {
			if (this.currentPhase === 'inhale') {
				this.currentPhase = 'hold';
				this.secondsLeft = 7;
			} else if (this.currentPhase === 'hold') {
				this.currentPhase = 'exhale';
				this.secondsLeft = 8;
			} else {
				this.currentPhase = 'inhale';
				this.secondsLeft = 4;
				this.completedCycles += 1;
			}
		}
	}
}
