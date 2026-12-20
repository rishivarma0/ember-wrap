# Contributing to Ember Wrap

Ember Wrap is maintained by Rishi Varma. It is a static browser application built with Vite and JavaScript. Keep personal export processing local.

## Set up

```sh
npm ci
npm run dev        # http://localhost:5180
```

Add `?demo` to the URL to see every card with sample data, or `?persona=<id>` for one of the fake exports in `src/dev/personas.js`.

## Before you open a pull request

```sh
npm run build
npm run edge             # about 40 fake exports through every card
npm run audit -- --demo  # every total matches its breakdown
```

- Keep everything in the browser. No servers, no uploads, no new trackers.
- **Never commit a real Instagram export**, yours or anyone's. Put test exports in `private/`, which git ignores.
- New cards should cope with missing files and tiny or huge numbers. Add a persona to `src/dev/personas.js` if `npm run edge` doesn't already cover your case.
- Check new cards on a small phone (320 × 568) for text that overflows.
- One change per pull request, with a short note on what it does and how you checked it.

## Reporting bugs and ideas

Use this repository's Issues tab for bugs and ideas. For security problems, follow [SECURITY.md](SECURITY.md). Never attach real export data.
