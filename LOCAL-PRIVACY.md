# Ember Wrap privacy and local use

Ember Wrap is maintained by Rishi Varma. Open https://emberwrap.tech or run it locally with `npm ci` followed by `npm start`, then visit http://127.0.0.1:5181.

The app reads selected Instagram JSON exports in browser memory. No Google Analytics, Tag Manager, analytics cookies, or export-upload service is active. Fonts and processing libraries are bundled; the Content Security Policy restricts external connections.

Wait for **Offline ready** before turning off Wi-Fi/mobile data or enabling airplane mode. Keep the loaded tab open. Reopening or refreshing may require internet again.

Video generation stores a temporary session marker with card count and progress only. The app does not persist parsed exports or reports in localStorage or IndexedDB. Closing the tab releases its references; this is not a secure-erasure guarantee. Original exports, downloaded reports, browser history, extensions, and operating-system backups remain under your control.

Save generates files on your device. Share passes a selected report to the destination you choose. Review messages, names, photos, and statistics before sharing. Hosting may record ordinary page requests but the app does not transmit export contents.

Never put real exports or reports in this public repository. See the [privacy policy](https://emberwrap.tech/privacy.html) and [terms](https://emberwrap.tech/terms.html).

The upstream MIT copyright notice remains in [LICENSE](LICENSE), alongside attribution for Ember Wrap modifications. This legal notice is separate from application branding.
