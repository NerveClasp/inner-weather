import { getLocale, setLocale, locales, type Locale } from '#lib/paraglide/runtime.js';
import type { Localized } from './domain/types.js';

/**
 * Reactive wrapper around Paraglide's locale. Paraglide's `m.*()` calls are not reactive by
 * themselves, so the root layout re-renders the tree with `{#key i18n.current}` on change.
 */
class LocaleState {
	current = $state<Locale>(getLocale());

	set(locale: Locale): void {
		void setLocale(locale, { reload: false });
		this.current = locale;
		if (typeof document !== 'undefined') document.documentElement.lang = locale;
	}

	/** BCP-47 tag for Intl date/number formatting. */
	get intl(): string {
		return this.current === 'uk' ? 'uk-UA' : 'en-GB';
	}
}

export const i18n = new LocaleState();
export { locales };
export type { Locale };

/** Pick the current-locale string from domain content. */
export function t(text: Localized): string {
	return text[i18n.current];
}
