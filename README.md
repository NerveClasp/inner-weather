# Inner Weather · Внутрішня погода

Feelings are like weather: real, changing, nobody's fault, and they pass.

A calm, private, offline tool for figuring out what you're feeling, **starting from the body**, and what to do about it.
It's made for autistic / ADHD people and anyone with alexithymia, for whom "what do you feel?" often comes back as static.

English and Ukrainian. No account, no server, no tracking: everything stays in your browser.

## How it works

1. **Body basics:** hungry, thirsty, tired, in pain, too loud? Unmet needs often feel exactly like emotions.
2. **Energy and pleasantness:** two taps, and "can't tell" is a fine answer.
3. **Body map:** where you notice something, and what kind of sensation (tight, heavy, hot, buzzing, hollow, numb…).
4. **Context:** anything that happened in the last few hours (optional).
5. **Guesses, not verdicts:** 2–3 likely emotions with how they feel and what they're for. Confirm, pick from the full list, or say "I don't know".
6. **One thing to do:** a single suggestion, with "something else" if it doesn't fit. Then "did it help?". Over time it learns what works **for you**.

**SOS** is one tap away on every screen. It asks no questions and offers separate help for overload, panic and shutdown, because they need different things. There's always a non-breathing option, and crisis lines are listed.

**History:** a month calendar coloured by feeling, entry details, an optional note, Markdown export, and JSON backup/restore.

## Grounded in research

- Emotion-recognition difficulties in autism are linked to alexithymia and interoception ([Shah et al. 2016](https://pubmed.ncbi.nlm.nih.gov/27253723/)).
- Emotions have characteristic but overlapping body patterns ([Nummenmaa et al. 2014](https://pubmed.ncbi.nlm.nih.gov/24379370/)). That's why the app combines several signals and offers guesses.
- Cyclic sighing improved mood more than mindfulness in an RCT ([Balban et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/)). Breath holds are avoided.
- Interoceptive training reduced anxiety in autistic adults ([ADIE trial, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8350004/)), which is why every check-in ends with "did it help?".
- Body-focused exercises can make some autistic people more anxious, so an "avoid body focus" setting swaps them for outward grounding.

**This is a self-help tool, not a medical device or a diagnosis.**

## Development

```sh
yarn install
yarn dev                 # local dev server
yarn run check           # types (app + service worker); note: `yarn check` is a different, built-in command
yarn vitest run          # unit tests
yarn run lint            # prettier + eslint
BASE_PATH=/inner-weather yarn build && BASE_PATH=/inner-weather npx vite preview
```

Stack: SvelteKit (static adapter, client-only), Svelte 5 runes, XState v5, Tailwind CSS 4, Paraglide. See [`AGENTS.md`](AGENTS.md) for the conventions.

## Deploying to GitHub Pages

Create the repository as `inner-weather`: the site is served at `/<repo-name>/`, which CI reads from the repo name. Pushing to `main` runs `.github/workflows/deploy.yml`. In the repository settings, set **Pages → Source** to **GitHub Actions** once.

### Temp to test the deploy
