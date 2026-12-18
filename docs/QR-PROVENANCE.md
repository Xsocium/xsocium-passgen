# QR vendor provenance (RL-123 / PG-06)

## Observed origin and comparison, 17 December 2026

- Bundled code: `vendor/qrcode.js`, Git blob `f7a45ac45218fcf3dd456704080244e0973735c3`.
- Matching upstream: [gtanner/qrcode-terminal at 90f66cf5c6b10bcb4358df96a9580f9eb383307b](https://github.com/gtanner/qrcode-terminal/tree/90f66cf5c6b10bcb4358df96a9580f9eb383307b/vendor/QRCode), package.json version 0.12.0. This establishes a matching source revision, not the historical download origin or npm tarball identity.
- All ten modules compared, in bundle order:
  - QRMode.js: 050c8a3037f60d1e034764035394c55bca34f3c3
  - QRErrorCorrectLevel.js: 9b4b30099d033344b7b4da95f6774a36d132511c
  - QRMaskPattern.js: f6fdeb53730c8b5aecec0182543955f112408df9
  - QRMath.js: 8f4a0370ebb32a2e93ae053fb475732215a2cd02
  - QRPolynomial.js: 0c05f38ef324680c1cf53e57159567639177d546
  - QRRSBlock.js: d150af174607997d03d501312c47a6969440a32a
  - QRBitBuffer.js: e2861f68d1b38a93e6630c3403c0769ba41af376
  - QR8bitByte.js: 94bf74f0e897de3d7c432d0d6f6422dcee8e471a
  - QRUtil.js: e5b7d5b3cc542b49373420ee2f3d3b1d14f2863b
  - index.js: 10eb8eb0a06aa50d0d3c508f886a7728f52e5d98

Method: remove CommonJS require declarations and terminal named exports; replace three object-literal exports with named var declarations; concatenate modules in order. Compare against bundled code excluding outer IIFE, strict directive, attribution header and final browser adapter. Trim each line, remove empty/full-line comment lines. Both normalized strings are identical (21,643 characters); no internal line whitespace, operators or literals were normalized. The adapter exposes create(value), constructs QRCode with auto version and M error correction, adds data and creates the matrix. No network, DOM, storage or dynamic execution API references were found in the QR source by targeted lexical inspection; existing browser network and lifecycle tests supplement this but cannot establish absence of every possible defect.

## Licenses

Original bundled QR-LICENSE.txt blob 07e74fd549beb4325c0f05f1085713d60fdca9f3 matches the upstream LICENSE at the pinned revision byte-for-byte, including Apache 2.0 text and MIT attribution. The full MIT text was appended from [Kazuhiko Arase's pinned LICENSE](https://github.com/kazuhikoarase/qrcode-generator/blob/83b7e8fe3fddd3b0368dbafd6ce56995bd25e3c8/LICENSE), Git blob 150770c0fc2994865ccdbef6662735cc083e780d. Existing notices preserved. Updated license blob 871480854fa17f183a934be8e380a9ae83e5478d; static integrity check updated. No QR executable code modified.

## Disposition

Source provenance match and notice preservation evidenced; independent security acceptance still required. This is not a guarantee of absence of vulnerabilities or a legal opinion. Do not fetch or update vendor at runtime. Any vendor changes require new review, hash update and CI.