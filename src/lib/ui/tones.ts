import type { Tone } from '../domain/types.js';

export interface ToneClasses {
	/** Selected tile / card surface. */
	surface: string;
	/** Accent text. */
	text: string;
	/** Small calendar/timeline dot. */
	dot: string;
	/** Small pill / chip. */
	chip: string;
}

// Written out in full so Tailwind can see every class name at build time.
export const TONES: Record<Tone, ToneClasses> = {
	amber: {
		surface: 'border-amber-800/70 bg-amber-950/40',
		text: 'text-amber-300',
		dot: 'bg-amber-500/80',
		chip: 'border-amber-800/70 bg-amber-950/60 text-amber-200'
	},
	rose: {
		surface: 'border-rose-800/70 bg-rose-950/40',
		text: 'text-rose-300',
		dot: 'bg-rose-500/80',
		chip: 'border-rose-800/70 bg-rose-950/60 text-rose-200'
	},
	violet: {
		surface: 'border-violet-800/70 bg-violet-950/40',
		text: 'text-violet-300',
		dot: 'bg-violet-500/80',
		chip: 'border-violet-800/70 bg-violet-950/60 text-violet-200'
	},
	sky: {
		surface: 'border-sky-800/70 bg-sky-950/40',
		text: 'text-sky-300',
		dot: 'bg-sky-500/80',
		chip: 'border-sky-800/70 bg-sky-950/60 text-sky-200'
	},
	slate: {
		surface: 'border-slate-600/70 bg-slate-900/60',
		text: 'text-slate-300',
		dot: 'bg-slate-400/80',
		chip: 'border-slate-600/70 bg-slate-900/80 text-slate-200'
	},
	emerald: {
		surface: 'border-emerald-800/70 bg-emerald-950/40',
		text: 'text-emerald-300',
		dot: 'bg-emerald-500/80',
		chip: 'border-emerald-800/70 bg-emerald-950/60 text-emerald-200'
	},
	yellow: {
		surface: 'border-yellow-800/70 bg-yellow-950/40',
		text: 'text-yellow-200',
		dot: 'bg-yellow-400/80',
		chip: 'border-yellow-800/70 bg-yellow-950/60 text-yellow-100'
	},
	lime: {
		surface: 'border-lime-800/70 bg-lime-950/40',
		text: 'text-lime-300',
		dot: 'bg-lime-500/80',
		chip: 'border-lime-800/70 bg-lime-950/60 text-lime-200'
	}
};

/** Neutral selected state for non-emotion tiles. */
export const SELECTED = 'border-zinc-400/60 bg-zinc-800 text-zinc-50';
export const UNSELECTED = 'border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-700';

export const BTN_PRIMARY =
	'min-h-14 w-full rounded-2xl bg-emerald-800 px-4 text-base font-semibold text-emerald-50 hover:bg-emerald-700 disabled:opacity-40';
export const BTN_SECONDARY =
	'min-h-14 w-full rounded-2xl border border-zinc-700 bg-zinc-900 px-4 text-base font-medium text-zinc-200 hover:border-zinc-500 disabled:opacity-40 disabled:hover:border-zinc-700';
export const BTN_QUIET = 'min-h-12 rounded-xl px-3 text-sm text-zinc-400 hover:text-zinc-200';
