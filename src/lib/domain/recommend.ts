import { TOOLS, FALLBACK_TOOLS } from './content/tools.js';
import { TOOL_IDS } from './types.js';
import type { CheckInLogEntry, EmotionId, Quadrant, ToolId } from './types.js';

export interface RecommendInput {
	emotions: readonly EmotionId[];
	quadrant: Quadrant | null;
	avoidBodyFocus: boolean;
	history: readonly CheckInLogEntry[];
}

const OUTCOME_SCORE = { better: 1.5, same: -0.25, worse: -2 } as const;
const PERSONAL_CLAMP = 4;

/**
 * How well a tool has worked for this person before, in similar states.
 * Past entries with overlapping emotions count fully; others count a little.
 */
export function personalScore(tool: ToolId, input: RecommendInput): number {
	let total = 0;
	for (const entry of input.history) {
		if (!entry.outcome || !entry.executedTools.includes(tool)) continue;
		const similar =
			entry.confirmedEmotions.some((e) => input.emotions.includes(e)) ||
			(input.emotions.length === 0 && entry.confirmedEmotions.length === 0);
		total += OUTCOME_SCORE[entry.outcome] * (similar ? 1 : 0.3);
	}
	return Math.max(-PERSONAL_CLAMP, Math.min(PERSONAL_CLAMP, total));
}

export function scoreTool(id: ToolId, input: RecommendInput): number {
	const tool = TOOLS[id];
	let base = 0;
	for (const e of input.emotions) base += tool.fits.emotions[e] ?? 0;
	if (input.quadrant) base += (tool.fits.quadrants[input.quadrant] ?? 0) * 0.75;
	if (base <= 0) return 0; // personal history can re-order, not invent relevance
	return base + personalScore(id, input);
}

/** Tools ranked best-first. Never empty. */
export function rankTools(input: RecommendInput): ToolId[] {
	const allowed = (id: ToolId) => !(input.avoidBodyFocus && TOOLS[id].bodyFocus);

	const ranked = TOOL_IDS.filter(allowed)
		.map((id) => ({ id, score: scoreTool(id, input) }))
		.filter((t) => t.score > 0)
		.sort((a, b) => b.score - a.score)
		.map((t) => t.id);

	for (const id of FALLBACK_TOOLS) {
		if (allowed(id) && !ranked.includes(id)) ranked.push(id);
	}
	return ranked;
}
