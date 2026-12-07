import type { CheckInLogEntry } from '../domain/types.js';
import { parseEntries } from './validate.js';

export const JOURNAL_KEY = 'ohwhatafeeling.journal.v1';
const APP_ID = 'ohwhatafeeling';

function byNewest(a: CheckInLogEntry, b: CheckInLogEntry): number {
	return b.timestamp.localeCompare(a.timestamp);
}

/**
 * Local-only journal. Everything lives in this browser's localStorage — no server, no sync.
 * Writes are explicit (no effects) so a failed write can be reported instead of silently lost.
 */
class Journal {
	entries = $state<CheckInLogEntry[]>([]);
	/** Set when the last write failed (e.g. storage full or disabled). */
	writeFailed = $state(false);
	loaded = $state(false);

	load(): void {
		if (typeof localStorage === 'undefined') return;
		try {
			const raw = localStorage.getItem(JOURNAL_KEY);
			this.entries = raw ? parseEntries(JSON.parse(raw)).entries.sort(byNewest) : [];
		} catch {
			this.entries = [];
		}
		this.loaded = true;
	}

	private persist(next: CheckInLogEntry[]): boolean {
		this.entries = next;
		try {
			localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
			this.writeFailed = false;
			return true;
		} catch {
			this.writeFailed = true;
			return false;
		}
	}

	add(entry: CheckInLogEntry): boolean {
		return this.persist([entry, ...this.entries.filter((e) => e.id !== entry.id)].sort(byNewest));
	}

	update(id: string, patch: Partial<Omit<CheckInLogEntry, 'id' | 'v'>>): boolean {
		return this.persist(this.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)));
	}

	remove(id: string): boolean {
		return this.persist(this.entries.filter((e) => e.id !== id));
	}

	clear(): boolean {
		return this.persist([]);
	}

	get(id: string): CheckInLogEntry | undefined {
		return this.entries.find((e) => e.id === id);
	}

	exportJson(): string {
		return JSON.stringify(
			{ app: APP_ID, version: 1, exportedAt: new Date().toISOString(), entries: this.entries },
			null,
			2
		);
	}

	/** Merges a backup into the journal. Existing entries with the same id are kept as they are. */
	importJson(text: string): { added: number; skipped: number; ok: boolean } {
		let raw: unknown;
		try {
			raw = JSON.parse(text);
		} catch {
			return { added: 0, skipped: 0, ok: false };
		}
		const { entries, skipped, recognized } = parseEntries(raw);
		if (!recognized || (entries.length === 0 && skipped > 0))
			return { added: 0, skipped, ok: false };
		const known = new Set(this.entries.map((e) => e.id));
		const fresh = entries.filter((e) => !known.has(e.id));
		const ok = this.persist([...this.entries, ...fresh].sort(byNewest));
		return { added: ok ? fresh.length : 0, skipped, ok };
	}
}

export const journal = new Journal();
