import { describe, it, expect } from 'vitest';
import { formatLogsAsMarkdown } from './history.js';
import type { CheckInLogEntry } from '../types.js';

describe('storage/history - formatLogsAsMarkdown', () => {
	it('formats empty logs properly', () => {
		const md = formatLogsAsMarkdown([]);
		expect(md).toContain('Журнал порожній');
	});

	it('formats entries with sensors, context and actions', () => {
		const entries: CheckInLogEntry[] = [
			{
				id: 'test-1',
				timestamp: '2026-10-15T12:00:00.000Z',
				sensors: ['jaw'],
				contextTags: ['Побут / Невизначеність / Хаос'],
				detectedEmotion: 'rage',
				executedAction: 'Фізична розрядка контуру',
				wasPanic: false
			}
		];

		const md = formatLogsAsMarkdown(entries);
		expect(md).toContain('AuDHD Somatic State Debugger — Журнал чекінів');
		expect(md).toContain('Прихована лють / Фрустрація');
		expect(md).toContain('ERR_BOUNDARY_VIOLATION [0x501]');
		expect(md).toContain('Щелепа / Шия / Кулаки');
		expect(md).toContain('Побут / Невизначеність / Хаос');
		expect(md).toContain('Фізична розрядка контуру');
	});
});
