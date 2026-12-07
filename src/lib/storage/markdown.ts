import type { Locale } from '#lib/paraglide/runtime.js';
import { EMOTIONS } from '../domain/content/emotions.js';
import { TOOLS } from '../domain/content/tools.js';
import {
	BODY_REGIONS,
	CONTEXTS,
	ENERGY_LABELS,
	NEEDS,
	SENSATIONS,
	VALENCE_LABELS
} from '../domain/content/inputs.js';
import type { CheckInLogEntry, Localized, Outcome, SosMode } from '../domain/types.js';

const L = {
	title: { en: 'Inner Weather — journal', uk: 'Внутрішня погода — щоденник' },
	exported: { en: 'Exported', uk: 'Експортовано' },
	empty: { en: '_No entries yet._', uk: '_Записів поки нема._' },
	sos: { en: 'SOS', uk: 'SOS' },
	unknownFeeling: { en: 'Not sure what it was', uk: 'Не зрозуміло, що це було' },
	feeling: { en: 'Felt like', uk: 'Схоже на' },
	suggested: { en: 'App suggested', uk: 'Підказки застосунку' },
	energy: { en: 'Energy / tone', uk: 'Енергія / тон' },
	body: { en: 'Body', uk: 'Тіло' },
	context: { en: 'Context', uk: 'Контекст' },
	needs: { en: 'Unmet needs', uk: 'Незадоволені потреби' },
	tried: { en: 'Tried', uk: 'Спробувано' },
	result: { en: 'Result', uk: 'Результат' },
	note: { en: 'Note', uk: 'Нотатка' },
	mode: { en: 'Mode', uk: 'Режим' }
} satisfies Record<string, Localized>;

const OUTCOME: Record<Outcome, Localized> = {
	better: { en: 'helped', uk: 'допомогло' },
	same: { en: 'no change', uk: 'без змін' },
	worse: { en: 'worse', uk: 'гірше' }
};

const SOS_MODE: Record<SosMode, Localized> = {
	overload: { en: 'too much input', uk: 'забагато подразників' },
	panic: { en: 'panic / fear', uk: 'паніка / страх' },
	shutdown: { en: 'shutdown', uk: 'шатдаун' }
};

function labelOf<T extends string>(
	list: { id: T; label: Localized }[],
	id: T,
	locale: Locale
): string {
	return list.find((x) => x.id === id)?.label[locale] ?? id;
}

function intlTag(locale: Locale): string {
	return locale === 'uk' ? 'uk-UA' : 'en-GB';
}

export function entryHeading(entry: CheckInLogEntry, locale: Locale): string {
	const names = entry.confirmedEmotions.map((e) => EMOTIONS[e].name[locale]);
	if (entry.kind === 'sos') {
		return [L.sos[locale], entry.sosMode ? SOS_MODE[entry.sosMode][locale] : '']
			.filter(Boolean)
			.join(' — ');
	}
	return names.length > 0 ? names.join(', ') : L.unknownFeeling[locale];
}

export function formatEntryMarkdown(entry: CheckInLogEntry, locale: Locale): string {
	const when = new Date(entry.timestamp).toLocaleString(intlTag(locale), {
		dateStyle: 'medium',
		timeStyle: 'short'
	});
	const lines = [`## ${when} — ${entryHeading(entry, locale)}`];
	const add = (label: Localized, value: string) => {
		if (value) lines.push(`- **${label[locale]}:** ${value}`);
	};

	if (
		entry.kind === 'checkin' &&
		entry.confirmedEmotions.length === 0 &&
		entry.suggestedEmotions.length > 0
	) {
		add(L.suggested, entry.suggestedEmotions.map((e) => EMOTIONS[e].name[locale]).join(', '));
	}
	add(
		L.energy,
		[
			entry.energy ? ENERGY_LABELS[entry.energy].label[locale] : '',
			entry.valence ? VALENCE_LABELS[entry.valence].label[locale] : ''
		]
			.filter(Boolean)
			.join(' · ')
	);
	add(
		L.body,
		[
			...entry.bodyRegions.map((r) => labelOf(BODY_REGIONS, r, locale)),
			...entry.sensations.map((s) => labelOf(SENSATIONS, s, locale).toLowerCase())
		].join(', ')
	);
	add(L.context, entry.contextTags.map((c) => labelOf(CONTEXTS, c, locale)).join(', '));
	add(L.needs, entry.needs.map((n) => labelOf(NEEDS, n, locale)).join(', '));
	add(L.tried, entry.executedTools.map((tool) => TOOLS[tool].title[locale]).join(', '));
	add(L.result, entry.outcome ? OUTCOME[entry.outcome][locale] : '');
	if (entry.note.trim()) {
		lines.push(`- **${L.note[locale]}:**`);
		for (const noteLine of entry.note.trim().split('\n')) lines.push(`  > ${noteLine}`);
	}
	return lines.join('\n');
}

export function formatJournalMarkdown(
	entries: readonly CheckInLogEntry[],
	locale: Locale,
	now = new Date()
): string {
	const header = [
		`# ${L.title[locale]}`,
		`_${L.exported[locale]}: ${now.toLocaleString(intlTag(locale), { dateStyle: 'medium', timeStyle: 'short' })}_`,
		''
	];
	if (entries.length === 0) return [...header, L.empty[locale]].join('\n');
	return (
		[...header, entries.map((e) => formatEntryMarkdown(e, locale)).join('\n\n')].join('\n') + '\n'
	);
}
