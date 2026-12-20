# Ember Wrap security policy

Ember Wrap is maintained by Rishi Varma. The live app is https://emberwrap.tech. Export files are processed in browser memory; analytics and export uploads are disabled.

## Supported versions

Security fixes target the latest `main` release. Experimental features are developed separately and should be treated as previews until verified.

## Report privately

Use this repository's **Security → Report a vulnerability** option when available. Do not disclose exploitable details in a public issue. Never attach real Instagram exports, messages, account names, credentials, or private photos. Provide a minimal fictional example, affected version, browser, expected behavior, and reproduction steps.

Do not send reports to the original upstream maintainer: Ember Wrap is maintained independently. There is no guaranteed response time. If the private reporting option is unavailable, contact Rishi Varma through an available private contact on the maintainer's [GitHub profile](https://github.com/rishivarma0) before sending sensitive details.

## Security boundaries

A file picker selection is local processing, not an upload. Downloads remain on the user's device; explicit sharing passes the selected report to a chosen application. The host can receive ordinary website requests. Browser extensions, malicious devices, and content a user shares are outside the application's control. Keep dependencies reviewed, preserve the restrictive Content Security Policy, and never add trackers or export transmission.
