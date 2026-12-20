# Private local Instagram Wrapped

This edition is based on salmanfaraj06/afterscroll at ed23b9c8c2005e5ebb73cd940d0916111711782c. The upstream MIT license and author attribution are retained.

## Run on your computer

Install Node.js, then run `npm ci` once and `npm start` in this folder. Open http://127.0.0.1:5181. Stop with Ctrl+C. The server listens only on the local loopback address. You do not need an Instagram login, hosting account, database, or API key.

Select your Instagram JSON export ZIP or folder using the page. Keep that export in Downloads or another folder outside this repository. Never put real exports, screenshots, or reports into Git. This repository is public.

## Privacy changes

- Removed Google Tag Manager and its initialization script.
- Replaced the analytics event adapter with a no-operation function. Existing UI event calls cannot send telemetry.
- Removed third-party promotional badges, including the remote Product Hunt image.
- Restricted Content Security Policy to local resources, blob URLs, and data URLs. External scripts, images, and network connections are blocked.
- Disabled referrer disclosure and removed the upstream automatic deployment command.
- Fonts, demo photos, ZIP reading, report rendering, and video encoding use bundled dependencies and local files.

Export content is processed in browser memory. Video generation retains only a temporary session marker with card count/progress, which contains no messages, names, or images. Saving or sharing a report is an explicit action; sharing sends the selected report to the app you choose. Credits and help links can still navigate to external sites when you click them.

After installing dependencies and starting the app, you can disconnect from the internet before selecting your export. Closing the tab releases the page's data; downloaded exports and reports remain on your disk until you delete them. Browser history, downloads, extensions, and operating-system backups are outside the app's control.

The upstream README below describes the original project; this document takes precedence for this local edition's privacy and setup behavior.
