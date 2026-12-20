# Ember Wrap — All time preview

Developed on `feature/all-time-wrapped` and merged into `main` with owner approval. The yearly edition stays at `/`; the all-time uploader is at `/alltime/`. The yearly landing page includes export instructions and a link to the all-time uploader.

Build: `npx vite build --config alltime.config.js`. Tests: `node --test tests/alltime.test.js`.

The all-time page reads all available dated years without the yearly edition's 20-record threshold. It uses the same animated player and story cards as the yearly edition: colour wipes, odometers, message bubbles, emoji rain, photo strips, charts, keyboard/touch navigation, pause, name hiding, and image/video save controls. Only cards supported by the export appear. The chronology chart and messaging chart use years rather than merging separate years into one calendar. Story month bars represent seasonality across years and are labeled accordingly. Recent-retention logs are observed counts, never extrapolated lifetime totals. Video encoding support depends on the browser.

Use all ZIP parts of one JSON export together, or an unzipped folder. Overlapping independent exports can contain duplicate records and should not be mixed. File content stays in browser memory. Wait for Offline ready before disabling the network. Clear releases rendered data; downloaded files remain on the user's device.

The main Pages workflow builds both editions and publishes one artifact: the yearly site at the root and the separate all-time build under `/alltime/`. Future main deployments preserve both editions.

The earlier isolated feature workflow remains as a historical deployment helper. Normal releases use **Deploy Ember Wrap** from `main`.
