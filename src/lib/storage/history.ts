import type { CheckInLogEntry } from '../types.js';
import { EMOTION_PROFILES, SENSORS } from '../domain/somaticMap.js';

const STORAGE_KEY = 'audhd_somatic_debugger_logs_v1';

export function loadCheckInLogs(): CheckInLogEntry[] {
	if (typeof window === 'undefined') return [];
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return [];
		return JSON.parse(raw) as CheckInLogEntry[];
	} catch (e) {
		console.error('Failed to load check-in logs from localStorage', e);
		return [];
	}
}

export function saveCheckInLog(entry: CheckInLogEntry): CheckInLogEntry[] {
	if (typeof window === 'undefined') return [];
	try {
		const current = loadCheckInLogs();
		const updated = [entry, ...current];
		localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
		return updated;
	} catch (e) {
		console.error('Failed to save check-in log to localStorage', e);
		return [];
	}
}

export function deleteCheckInLog(id: string): CheckInLogEntry[] {
	if (typeof window === 'undefined') return [];
	try {
		const current = loadCheckInLogs();
		const updated = current.filter((item) => item.id !== id);
		localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
		return updated;
	} catch (e) {
		console.error('Failed to delete log entry', e);
		return [];
	}
}

export function clearCheckInLogs(): void {
	if (typeof window === 'undefined') return;
	try {
		localStorage.removeItem(STORAGE_KEY);
	} catch (e) {
		console.error('Failed to clear logs', e);
	}
}

export function formatLogsAsMarkdown(entries: CheckInLogEntry[]): string {
	if (entries.length === 0) {
		return '# AuDHD Somatic State Debugger Logs\n\n*Журнал порожній.*';
	}

	const lines: string[] = [
		'# AuDHD Somatic State Debugger — Журнал чекінів',
		`_Експортовано: ${new Date().toLocaleString('uk-UA')}_\n`
	];

	for (const entry of entries) {
		const dateStr = new Date(entry.timestamp).toLocaleString('uk-UA');
		const profile = EMOTION_PROFILES[entry.detectedEmotion];
		const sensorNames = entry.sensors
			.map((sId) => SENSORS.find((s) => s.id === sId)?.label ?? sId)
			.join(', ');

		lines.push(`## [${dateStr}] ${entry.wasPanic ? '🚨 SOS PANIC: ' : ''}${profile.title}`);
		lines.push(`- **Системний код:** \`${profile.systemCode}\``);
		lines.push(`- **Датчики тіла:** ${sensorNames || 'Не вказано'}`);
		lines.push(`- **Контекст:** ${entry.contextTags.join(', ') || 'Без явного тригера'}`);
		lines.push(`- **Виконана команда:** ${entry.executedAction}`);
		lines.push('');
	}

	return lines.join('\n');
}

export async function copyLogsToClipboard(entries: CheckInLogEntry[]): Promise<boolean> {
	if (typeof window === 'undefined' || !navigator.clipboard) return false;
	try {
		const md = formatLogsAsMarkdown(entries);
		await navigator.clipboard.writeText(md);
		return true;
	} catch (e) {
		console.error('Clipboard write failed', e);
		return false;
	}
}
