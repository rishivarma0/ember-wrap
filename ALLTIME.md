# Ember Wrap — All time preview

Developed on `feature/all-time-wrapped` and merged into `main` with owner approval. The yearly edition stays at `/`; the all-time uploader is at `/alltime/`. The yearly landing page includes export instructions and a link to the all-time uploader.

Build: `npx vite build --config alltime.config.js`. Tests: `node --test tests/alltime.test.js`.

The all-time page reads all available dated years without the yearly edition's 20-record threshold. It combines totals, builds a year-by-year timeline, ranks complete conversations across the export, counts typed emoji and words, displays observed activity windows, and offers a manually navigated story and an explicit summary JSON download. A snapshot follower count is not presented as lifetime growth, and recent-retention logs are never extrapolated to lifetime totals. This preview does not reproduce every yearly animation, image/video export, or photo card.

Use all ZIP parts of one JSON export together, or an unzipped folder. Overlapping independent exports can contain duplicate records and should not be mixed. File content stays in browser memory. Wait for Offline ready before disabling the network. Clear releases rendered data; downloaded files remain on the user's device.

The main Pages workflow builds both editions and publishes one artifact: the yearly site at the root and the separate all-time build under `/alltime/`. Future main deployments preserve both editions.

The earlier isolated feature workflow remains as a historical deployment helper. Normal releases use **Deploy Ember Wrap** from `main`.
