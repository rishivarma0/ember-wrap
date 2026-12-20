# Ember Wrap — All time preview

Developed on `feature/all-time-wrapped` and merged into `main` with owner approval. The yearly edition stays at `/`; the all-time uploader is at `/alltime/`. The yearly landing page includes export instructions and a link to the all-time uploader.

Build: `npx vite build --config alltime.config.js`. Tests: `node --test tests/alltime.test.js`.

The all-time page reads all available dated years without the yearly edition's 20-record threshold. It uses the same animated player and story cards as the yearly edition: colour wipes, odometers, message bubbles, emoji rain, photo strips, charts, keyboard/touch navigation, pause, name hiding, and image/video save controls. Only cards supported by the export appear. The chronology chart and messaging chart use years rather than merging separate years into one calendar. Story month bars represent seasonality across years and are labeled accordingly. Recent-retention logs are observed counts, never extrapolated lifetime totals. Video encoding support depends on the browser.

Use all ZIP parts of one JSON export together, or an unzipped folder. Overlapping independent exports can contain duplicate records and should not be mixed. File content stays in browser memory. Wait for Offline ready before disabling the network. Clear releases rendered data; downloaded files remain on the user's device.

The main Pages workflow builds both editions and publishes one artifact: the yearly site at the root and the separate all-time build under `/alltime/`. Future main deployments preserve both editions.

The earlier isolated feature workflow remains as a historical deployment helper. Normal releases use **Deploy Ember Wrap** from `main`.

## Mobile verification

### Follow-up saved for later

Owner reported that trying to scroll an animated card advances to the next slide instead. Review touch/pointer gesture handling so vertical scrolling within long card content is distinct from tap-to-advance, while keeping horizontal navigation and hold-to-pause. Do not treat this as fixed; the owner deferred this interaction change.

Mobile Chrome emulation was checked at 320×568, 360×800, 390×844, and 430×932. A synthetic multi-year ZIP containing JPEG photos was imported with the browser offline, all 23 supported animated cards were traversed, and cover/story/post images decoded successfully. Pause, name hiding, PNG download, and a full 28-second 1080×1920 MP4 render/download passed without page errors or external requests. The MP4 was approximately 10.8 MB for this fixture; duration and size vary with selected cards and content.

The checks caught and fixed unloaded story fonts before the Offline ready signal and a Content Security Policy omission that blocked local blob-video previews. Native iPhone/Safari share sheets and older devices still need physical-device validation; unsupported video encoders continue to show the existing capability message.

Optional repeatable QA: install `playwright-core` separately, then run `PLAYWRIGHT_MODULE=/absolute/path/to/playwright-core/index.mjs TEST_URL=http://127.0.0.1:5184/alltime/ node tests/mobileAlltime.browser.mjs` against a combined build served locally. It uses fictional data and licensed demo images only, forces the download fallback, and writes a generated test MP4 to `/private/tmp/ember-mobile-alltime.mp4` by default. No real Instagram data is needed.
