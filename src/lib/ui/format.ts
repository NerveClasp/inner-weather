const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
	['year', 365 * 24 * 3600],
	['month', 30 * 24 * 3600],
	['week', 7 * 24 * 3600],
	['day', 24 * 3600],
	['hour', 3600],
	['minute', 60]
];

/** "3 hours ago" / "3 години тому", localized via Intl. */
export function relativeTime(iso: string, intl: string, now = Date.now()): string {
	const seconds = (new Date(iso).getTime() - now) / 1000;
	const rtf = new Intl.RelativeTimeFormat(intl, { numeric: 'auto' });
	for (const [unit, size] of UNITS) {
		if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
	}
	return rtf.format(0, 'minute');
}

export function timeOfDay(iso: string, intl: string): string {
	return new Date(iso).toLocaleTimeString(intl, { hour: '2-digit', minute: '2-digit' });
}

/** Local calendar day key, e.g. 2026-12-07 (not UTC — a 1am entry belongs to that local day). */
export function dayKey(date: Date): string {
	const y = date.getFullYear();
	const mo = (date.getMonth() + 1).toString().padStart(2, '0');
	const d = date.getDate().toString().padStart(2, '0');
	return `${y}-${mo}-${d}`;
}

export function nowIso(): string {
	return new Date().toISOString();
}
