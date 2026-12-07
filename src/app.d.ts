// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
	namespace App {
		interface PageState {
			/** SOS overlay is open (shallow route, so the Back button closes it). */
			sos?: boolean;
		}
	}
}

export {};
