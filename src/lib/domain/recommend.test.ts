import { describe, expect, it } from 'vitest';
import { rankTools, type RecommendInput } from './recommend.js';
import { TOOLS, FALLBACK_TOOLS } from './content/tools.js';
import type { CheckInLogEntry, ToolId } from './types.js';

function input(partial: Partial<RecommendInput>): RecommendInput {
	return { emotions: [], quadrant: null, avoidBodyFocus: false, history: [], ...partial };
}

function pastEntry(tool: ToolId, outcome: CheckInLogEntry['outcome']): CheckInLogEntry {
	return {
		v: 1,
		id: crypto.randomUUID(),
		timestamp: new Date().toISOString(),
		kind: 'checkin',
		needs: [],
		energy: 'high',
		valence: 'unpleasant',
		bodyRegions: [],
		sensations: [],
		contextTags: [],
		suggestedEmotions: ['panic'],
		confirmedEmotions: ['panic'],
		executedTools: [tool],
		outcome,
		wasPanic: false,
		sosMode: null,
		note: ''
	};
}

describe('rankTools', () => {
	it('falls back to safe tools when nothing is known', () => {
		expect(rankTools(input({}))).toEqual(FALLBACK_TOOLS);
	});

	it('suggests calming tools for panic', () => {
		const top3 = rankTools(input({ emotions: ['panic'], quadrant: 'highUnpleasant' })).slice(0, 3);
		expect(top3).toEqual(expect.arrayContaining(['cyclicSigh', 'grounding54321', 'coldWater']));
	});

	it('suggests rest for shutdown, not intense movement', () => {
		const ranked = rankTools(input({ emotions: ['shutdown'], quadrant: 'lowUnpleasant' }));
		expect(ranked.slice(0, 2)).toContain('rest');
		expect(ranked).not.toContain('shakeOut');
	});

	it('never offers body-focused tools when the person opted out', () => {
		const ranked = rankTools(input({ emotions: ['panic', 'sadness'], avoidBodyFocus: true }));
		for (const id of ranked) expect(TOOLS[id].bodyFocus).toBe(false);
	});

	it('learns from history: tools that repeatedly made things worse stop being offered first', () => {
		const baseline = rankTools(input({ emotions: ['panic'] }));
		expect(baseline[0]).toBe('cyclicSigh');

		const history = [pastEntry('cyclicSigh', 'worse'), pastEntry('cyclicSigh', 'worse')];
		const adjusted = rankTools(input({ emotions: ['panic'], history }));
		expect(adjusted[0]).not.toBe('cyclicSigh');
	});

	it('learns from history: tools that helped move up', () => {
		const history = [pastEntry('orient', 'better'), pastEntry('orient', 'better')];
		const baseline = rankTools(input({ emotions: ['panic'] }));
		const adjusted = rankTools(input({ emotions: ['panic'], history }));
		expect(adjusted.indexOf('orient')).toBeLessThan(baseline.indexOf('orient'));
	});
});
