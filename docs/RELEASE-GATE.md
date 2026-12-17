# PassGen release gate — RL-123 / RL-124

Candidate only. Production remains on baseline main 53986f0d21830a3fc8dd8f3ea098ca461d121f4e. Do not merge draft PR #1 until independent acceptance and explicit release authorization.

## CI
The review workflow uses no deployment credentials, has read-only contents permission, and checks out the exact public commit without a third-party checkout action. Unit and deterministic tests, allowlisted static output, vendor baseline Git blob integrity and local Chromium privacy/lifecycle checks are mandatory. Browser driver is version-pinned; runner Chrome and runner image are managed versions, not immutable artifacts. Review dependency integrity/lock before release.

## Vendor
Current QR code blob f7a45ac45218fcf3dd456704080244e0973735c3; attribution file 07e74fd549beb4325c0f05f1085713d60fdca9f3. Attribution identifies Kazuhiko Arase and qrcode-terminal, but no exact upstream version/commit. Hash checks detect changes to the reviewed baseline; they do not prove upstream provenance or absence of vulnerabilities. Identify upstream revision, compare local adaptations, verify complete applicable licenses and perform independent review before acceptance.

## Owner-controlled repository gate
In Settings > Rules > Rulesets, protect main with an active ruleset: require pull request, independent approval, dismiss stale approvals, require the security check from this workflow, require up-to-date branch, block force pushes and deletion, no routine bypass. Verify rule and rejected direct update via settings/evidence, not by making a production push. CI workflow modifications require review. Keep PR draft until acceptance. If no independent reviewer exists, do not claim independent approval.

## Cloudflare gate
Existing xpassgen Pages Git integration auto-deploys main. Before release, owner must verify both production projects and their actual settings; disable automatic production deploy until authorized cutover (including legacy project), reconcile old deployment and restrict published paths. Configure build command node scripts/build-static.cjs, output directory dist; do not expose repository test/CI files. Do not modify the live project during candidate development. Publish only the accepted commit, verify deployed commit, HTTPS headers, no analytics/injected scripts, browser network/storage and QR lifecycle on custom domain. Roll back to known-good deployment on failure. WP3 must explicitly reconcile all legacy domains and deployment paths. No ads or shared scripts.

## Test evidence
A successful GitHub run tied to the candidate commit is needed. Local browser test uses a mock Pages header server, not actual Cloudflare; production verification is separate. No real user password is used.
