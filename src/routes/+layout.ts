// Pure static SPA: every route is prerendered as an empty shell and rendered on the client,
// because all data lives in the browser (localStorage) and locale is chosen client-side.
export const prerender = true;
export const ssr = false;
