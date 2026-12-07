export const SETTINGS_KEY = 'ohwhatafeeling.settings.v1';

export type MotionPreference = 'system' | 'reduce' | 'allow';

export interface SettingsData {
	/** Adds programmer/system-flavoured lines for people who find that framing grounding. */
	nerdMode: boolean;
	/** Prefer outward (exteroceptive) tools; hide breath- and body-scan-style ones. */
	avoidBodyFocus: boolean;
	motion: MotionPreference;
	/** Gentle vibration on breathing phase changes (where supported). */
	haptics: boolean;
	/** Ask the basic-needs question at the start of a check-in. */
	needsCheck: boolean;
}

const DEFAULTS: SettingsData = {
	nerdMode: false,
	avoidBodyFocus: false,
	motion: 'system',
	haptics: false,
	needsCheck: true
};

function systemPrefersReducedMotion(): boolean {
	return (
		typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
	);
}

class Settings {
	data = $state<SettingsData>({ ...DEFAULTS });

	readonly reducedMotion = $derived(
		this.data.motion === 'reduce' || (this.data.motion === 'system' && systemPrefersReducedMotion())
	);

	load(): void {
		if (typeof localStorage === 'undefined') return;
		try {
			const raw = localStorage.getItem(SETTINGS_KEY);
			if (!raw) return;
			const parsed: unknown = JSON.parse(raw);
			if (typeof parsed !== 'object' || parsed === null) return;
			const p = parsed as Partial<Record<keyof SettingsData, unknown>>;
			this.data = {
				nerdMode: typeof p.nerdMode === 'boolean' ? p.nerdMode : DEFAULTS.nerdMode,
				avoidBodyFocus:
					typeof p.avoidBodyFocus === 'boolean' ? p.avoidBodyFocus : DEFAULTS.avoidBodyFocus,
				motion:
					p.motion === 'reduce' || p.motion === 'allow' || p.motion === 'system'
						? p.motion
						: DEFAULTS.motion,
				haptics: typeof p.haptics === 'boolean' ? p.haptics : DEFAULTS.haptics,
				needsCheck: typeof p.needsCheck === 'boolean' ? p.needsCheck : DEFAULTS.needsCheck
			};
		} catch {
			// keep defaults
		}
	}

	set<K extends keyof SettingsData>(key: K, value: SettingsData[K]): void {
		this.data = { ...this.data, [key]: value };
		try {
			localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.data));
		} catch {
			// settings still apply for this session
		}
	}
}

export const settings = new Settings();
