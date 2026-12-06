import { describe, it, expect } from 'vitest';
import { resolveEmotionFromSensors, SENSORS, EMOTION_PROFILES } from './somaticMap.js';

describe('somaticMap - resolveEmotionFromSensors', () => {
	it('defaults to burnout when no sensors selected', () => {
		expect(resolveEmotionFromSensors([])).toBe('burnout');
	});

	it('prioritizes sensory overload when shoulders/eyes are triggered', () => {
		expect(resolveEmotionFromSensors(['shoulders', 'jaw', 'chest'])).toBe('overload');
	});

	it('resolves chest spasm to rsd', () => {
		expect(resolveEmotionFromSensors(['chest', 'stomach'])).toBe('rsd');
	});

	it('resolves clenched jaw to rage', () => {
		expect(resolveEmotionFromSensors(['jaw', 'stomach'])).toBe('rage');
	});

	it('resolves stomach knot to shame', () => {
		expect(resolveEmotionFromSensors(['stomach', 'brainFog'])).toBe('shame');
	});

	it('resolves brain fog to burnout', () => {
		expect(resolveEmotionFromSensors(['brainFog'])).toBe('burnout');
	});

	it('has all 5 sensors configured', () => {
		expect(SENSORS.length).toBe(5);
		const ids = SENSORS.map((s) => s.id);
		expect(ids).toEqual(['jaw', 'chest', 'stomach', 'shoulders', 'brainFog']);
	});

	it('has profiles for all emotion types', () => {
		const keys = Object.keys(EMOTION_PROFILES);
		expect(keys).toContain('rage');
		expect(keys).toContain('rsd');
		expect(keys).toContain('shame');
		expect(keys).toContain('overload');
		expect(keys).toContain('burnout');
	});
});
