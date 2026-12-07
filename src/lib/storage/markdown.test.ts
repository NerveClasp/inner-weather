import { describe, expect, it } from 'vitest';
import { formatJournalMarkdown } from './markdown.js';
import type { CheckInLogEntry } from '../domain/types.js';

const entry: CheckInLogEntry = {
	v: 1,
	id: '1',
	timestamp: '2026-12-07T10:00:00.000Z',
	kind: 'checkin',
	needs: ['water'],
	energy: 'high',
	valence: 'unpleasant',
	bodyRegions: ['chest'],
	sensations: ['racing'],
	contextTags: ['waiting'],
	suggestedEmotions: ['anxiety', 'panic'],
	confirmedEmotions: ['anxiety'],
	executedTools: ['cyclicSigh'],
	outcome: 'better',
	wasPanic: false,
	sosMode: null,
	note: 'line one\nline two'
};

describe('formatJournalMarkdown', () => {
	it('renders entries in English', () => {
		const md = formatJournalMarkdown([entry], 'en');
		expect(md).toContain('# Inner Weather — journal');
		expect(md).toContain('Anxiety / worry');
		expect(md).toContain('- **Tried:** Cyclic sighing');
		expect(md).toContain('- **Result:** helped');
		expect(md).toContain('  > line two');
	});

	it('renders the same entry in Ukrainian', () => {
		const md = formatJournalMarkdown([entry], 'uk');
		expect(md).toContain('# Внутрішня погода — щоденник');
		expect(md).toContain('Тривога / хвилювання');
		expect(md).toContain('Циклічне зітхання');
	});

	it('handles SOS entries and an empty journal', () => {
		const sos: CheckInLogEntry = {
			...entry,
			kind: 'sos',
			sosMode: 'shutdown',
			confirmedEmotions: [],
			note: ''
		};
		expect(formatJournalMarkdown([sos], 'en')).toContain('SOS — shutdown');
		expect(formatJournalMarkdown([], 'en')).toContain('No entries yet');
	});
});
