# Xsocium Password Generator & QR Utility

A small, privacy-first browser utility. Vanilla HTML, CSS, and JavaScript; no backend, accounts, cookies, analytics, APIs or database.

## Features
- Length 16–64 (default 16); three character sets: letters, letters + digits, letters + digits + symbols. Internal legacy option identifiers remain unchanged. Length and character set determine the search space; labels are not strength guarantees.
- Cryptographically secure Web Crypto random values, unbiased character selection and whole-candidate rejection for uniform sampling over valid strings. No insecure fallback; bounded retries fail closed. Browser generation requires a secure context (HTTPS or a trustworthy localhost development origin).
- Mask/reveal/copy password; opt-in QR creation and PNG download.
- English default, German toggle, responsive design and keyboard-accessible controls.
- Strict `connect-src 'none'` content security policy and exclusively local assets.

### QR security
QR codes include **the password in plain text**. Reveal/download one only if you know how it will be shared and stored. Passwords and QR images are generated in browser memory; application code does not upload, persist or log them. Hiding or clearing a QR resets its canvas; clearing, regeneration and page exit discard the application reference and display. JavaScript cannot guarantee physical memory erasure. Downloaded files remain on the device until the user removes them. Clipboard contents are controlled by the user's browser/OS and may be retained by clipboard managers. Do not share screenshots.

### Local development (disposable test values only)

Build the same allowlisted artifact used by Pages:

```sh
node scripts/build-static.cjs
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open http://localhost:8000. Modern browsers treat loopback as a trustworthy development context. Python's simple HTTP server does **not** apply Cloudflare's `_headers`; it is not a production security configuration. Use the CI browser fixture or a qualified HTTPS preview to verify response headers. Do not use actual account passwords in development or preview.

### Tests

```sh
node --test tests/*.test.cjs
node scripts/build-static.cjs
node tests/static-security.cjs
```

The required GitHub Actions `security` job also installs the locked, test-only browser driver and runs the browser regressions. See [release gate](docs/RELEASE-GATE.md).

### Controlled Cloudflare Pages release

The existing canonical project is `xpassgen` (production branch `main`). The repository remains public; protected pull requests, required security CI and eligible independent review are mandatory. Never upload directly to main or deploy the repository root.

- Build command: `node scripts/build-static.cjs`
- Build output directory: `dist`
- No Pages Functions, production npm dependencies, accounts, ads or analytics.
- Automatic production deployment remains disabled during qualification. Keep the legacy project frozen pending reconciliation.

Follow [RELEASE-GATE.md](docs/RELEASE-GATE.md) for preview evidence, owner authorization, exact approved merged revision, manual deployment, post-release verification and rollback/maintenance decisions. Do not use an unqualified preview or historical release for real passwords.

## Branding
PassGen matches the RandomLab header and footer while keeping its own hosting and release process. The header uses the existing local Xsocium icon (`favicon.svg`), highlights PassGen, and retains the DE/EN control. The footer has one link: Visit Xsocium. All project and Xsocium links are plain HTTPS links with `rel="noreferrer"`; there are no shared scripts, trackers or remote assets. The packaged wordmark and favicon remain exact copies of the approved Xsocium SVGs.
The user-interface colors complement the official Xsocium navy/teal palette.

## Third-party license
The locally bundled QR generator is based on Kazuhiko Arase's MIT-licensed QRCode for JavaScript, via `qrcode-terminal`. Its license and attributions are preserved in `vendor/QR-LICENSE.txt`.

## Live application

https://passgen.xsocium.com/

The canonical Pages project also has aliases. During release qualification, the previous production version remains available and is not the hardened candidate. Do not advertise the legacy endpoint. See the release gate and Jira RL-123/RL-124 for authoritative release disposition.
