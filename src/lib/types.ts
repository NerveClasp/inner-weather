export type SensorId = 'jaw' | 'chest' | 'stomach' | 'shoulders' | 'brainFog';

export type EmotionId = 'rage' | 'rsd' | 'shame' | 'overload' | 'burnout';

export interface SensorItem {
	id: SensorId;
	label: string;
	physicalSigns: string;
	targetEmotion: EmotionId;
	icon: string;
}

export interface EmotionProfile {
	id: EmotionId;
	title: string;
	systemCode: string;
	description: string;
	color: {
		border: string;
		bg: string;
		text: string;
		badge: string;
	};
	action: {
		title: string;
		command: string;
		steps: string[];
	};
}

export interface CheckInLogEntry {
	id: string; // crypto.randomUUID()
	timestamp: string; // ISO string
	sensors: SensorId[];
	contextTags: string[];
	detectedEmotion: EmotionId;
	executedAction: string;
	wasPanic: boolean;
}
