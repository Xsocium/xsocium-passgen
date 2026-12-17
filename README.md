# Xsocium Password Generator & QR Utility

A small, privacy-first browser utility. Vanilla HTML, CSS, and JavaScript; no backend, accounts, cookies, analytics, APIs or database.

## Features
- Length 16–64 (default 16); three character sets: letters, letters + digits, letters + digits + symbols. Internal legacy option identifiers remain unchanged. Length and character set determine the search space; labels are not strength guarantees.
- Cryptographically secure Web Crypto random values, unbiased character selection and whole-candidate rejection for uniform sampling over valid strings. No insecure fallback; bounded retries fail closed.
- Mask/reveal/copy password; opt-in QR creation and PNG download.
- German default, English toggle, responsive design and keyboard-accessible controls.
- Strict `connect-src 'none'` content security policy and exclusively local assets.

### QR security
QR codes include **the password in plain text**. Reveal/download one only if you know how it will be shared and stored. Passwords and QR images are generated in browser memory; application code does not upload, persist or log them. Hiding or clearing a QR resets its canvas; clearing, regeneration and page exit discard the application reference and display. JavaScript cannot guarantee physical memory erasure. Downloaded files remain on the device until the user removes them. Clipboard contents are controlled by the user's browser/OS and may be retained by clipboard managers. Do not share screenshots.

### Usage
Open `index.html` in a modern browser. For local HTTPS-equivalent development, serve the directory:

```sh
python -m http.server 8000
```

Visit http://localhost:8000. `navigator.clipboard` requires a secure context (localhost or HTTPS).

### Tests
```sh
node --test tests/*.test.cjs
```

### Deploy to Cloudflare Pages
1. Create repository `xsocium-passgen` in the `Xsocium` GitHub account.
2. Upload these files to the repository's `main` branch.
3. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git. Select this repository.
4. Framework preset: **None**; Build command: **empty**; Build output directory: **/** or `.`; production branch: `main`.
5. Deploy; optionally add a custom domain later.

Cloudflare's `_headers` file configures the HTTP security headers on Pages. No Workers Functions or other resources are required.

## Branding
Public branding: **Powered by Xsocium**. No ownership links or other brand credits in the public interface.
The public header wordmark (`assets/xsocium-wordmark.svg`) and favicon (`favicon.svg`) are exact copies of the approved SVGs in the private `Xsocium/xsocium-brand` repository. SVG shape paths are unchanged. Web copies of these assets are publicly retrievable by visitors.
The user-interface colors complement the official Xsocium navy/teal palette.

## Third-party license
The locally bundled QR generator is based on Kazuhiko Arase's MIT-licensed QRCode for JavaScript, via `qrcode-terminal`. Its license and attributions are preserved in `vendor/QR-LICENSE.txt`.

## Live application

https://xpassgen.pages.dev

Deployment source: the `main` branch of this GitHub repository. The older Pages project remains available during the migration.
