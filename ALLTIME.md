# Ember Wrap — All time preview

Developed on `feature/all-time-wrapped`. The yearly app source and the main branch's application code are not changed by this feature.

Build: `npx vite build --config alltime.config.js`. Tests: `node --test tests/alltime.test.js`.

The all-time page reads all available dated years without the yearly edition's 20-record threshold. It combines totals, builds a year-by-year timeline, ranks complete conversations across the export, counts typed emoji and words, displays observed activity windows, and offers a manually navigated story and an explicit summary JSON download. A snapshot follower count is not presented as lifetime growth, and recent-retention logs are never extrapolated to lifetime totals. This preview does not reproduce every yearly animation, image/video export, or photo card.

Use all ZIP parts of one JSON export together, or an unzipped folder. Overlapping independent exports can contain duplicate records and should not be mixed. File content stays in browser memory. Wait for Offline ready before disabling the network. Clear releases rendered data; downloaded files remain on the user's device.

Deployment uses the existing successful main-branch Pages artifact and verifies the SHA-256 digest of every existing file after adding `/alltime/`. It does not rebuild, modify, or replace root-site files with feature-branch files. GitHub Pages publishes one artifact for the domain; this feature's workflow appends the new path to that artifact.

Because the main workflow is intentionally left unchanged, a future yearly-site deployment can remove the all-time path. Rerun **Deploy all-time path only** afterward to append the feature to the new yearly artifact. A permanent combined workflow would require explicit approval to change the main deployment configuration.
