import { self } from '$app/service-worker';
import { assets, immutable, prerendered } from '$app/manifest';

// Offline-first: the whole app (code, prerendered pages, static files) is cached on install.
// No user data ever passes through here — the journal lives in localStorage.

/** The worker is served from the app root, so its directory is the base path (e.g. "/ohwhatafeeling/"). */
const BASE = new URL('./', self.location.href).pathname;

const toUrl = (path: string) => BASE + path.replace(/^\//, '');

/** Content-hashed build files: a given name never changes content, so serve straight from cache. */
const STATIC = immutable.map((f) => toUrl(f.path));
/** HTML pages: precached for offline, but fetched fresh first when online. */
const PAGES = prerendered.map((f) => toUrl(f.path));
/** Un-hashed static files (icons, manifest). Dotfiles like .nojekyll aren't served by most hosts. */
const EXTRAS = assets
	.filter((f) => !f.path.split('/').some((part) => part.startsWith('.')))
	.map((f) => toUrl(f.path));
const ASSETS = [...STATIC, ...PAGES, ...EXTRAS];

/** Immutable file names are content-hashed, so this changes on every deploy that changes code. */
function hash(text: string): string {
	let h = 0;
	for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
	return (h >>> 0).toString(36);
}
const CACHE = `cache-${hash(ASSETS.join('|'))}`;

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE)
			.then(async (cache) => {
				// App code and pages are required for offline use: all-or-nothing.
				await cache.addAll([...STATIC, ...PAGES]);
				// Extras are best-effort, so one missing icon can't block offline support.
				await Promise.allSettled(EXTRAS.map((url) => cache.add(url)));
			})
			.then(() => self.skipWaiting())
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
			)
			.then(() => self.clients.claim())
	);
});

self.addEventListener('fetch', (event) => {
	if (event.request.method !== 'GET') return;
	const url = new URL(event.request.url);
	if (url.origin !== self.location.origin) return;

	event.respondWith(
		(async () => {
			const cache = await caches.open(CACHE);

			// Hashed files never change: serve from cache.
			// Pages are NOT served cache-first: after a deploy, stale HTML would point at
			// JS files that no longer exist and the app would load blank.
			if (STATIC.includes(url.pathname)) {
				const cached = await cache.match(url.pathname);
				if (cached) return cached;
			}

			// Anything else: network first, fall back to cache, then to the app shell (offline).
			try {
				const response = await fetch(event.request);
				if (response.ok && response.type === 'basic')
					void cache.put(event.request, response.clone());
				return response;
			} catch {
				const cached = (await cache.match(event.request)) ?? (await cache.match(BASE));
				if (cached) return cached;
				throw new Error('Offline and not cached');
			}
		})()
	);
});
