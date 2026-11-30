# Spooktacular Showdown — Alpha 35 Release Evidence

Updated November 30, 2026. The numbers and URLs below refer to specific GitHub Actions runs. A successful automated test is not proof of physical hardware FPS or audible sound.

## Production and owner approval

- Game is deployed at https://magicalboyco.github.io/great-ghoul-duel-mobile/
- PR #31 (`b5aacf26`) merged automated cross-browser startup, menu, screenshot comparison and attribution inventory. Main-branch browser QA, Pages and publishing workflows passed.
- PR #32 (`9981ccf4`) merged full-round Classic/Four-Way result and replay tests, audio-control flow, canvas-liveness checks, and a real live-room multiplayer protocol test.
- Main branch CI for `9981ccf4`: [Browser release QA](https://github.com/magicalboyco/great-ghoul-duel-mobile/actions/runs/46500414662), [Live Worker contract](https://github.com/magicalboyco/great-ghoul-duel-mobile/actions/runs/46500414649), [Pages](https://github.com/magicalboyco/great-ghoul-duel-mobile/actions/runs/46500412192), [publish](https://github.com/magicalboyco/great-ghoul-duel-mobile/actions/runs/46500414533) — all completed successfully.
- User stated **“Play test was successful”** on November 30, 2026. This confirms owner acceptance of the experienced game, but does not specify device, numerical FPS or precise audio conditions.

## Functionally exercised

- 32/32 browser regression tests passed pre-merge, including four browser profiles (desktop Chromium, iPhone WebKit, iPad WebKit, Android Chromium), game startup, character and nickname selection, high contrast, gameplay HUD, Classic and Four-Way match endings, superlatives, results, replay, audio-control response, and pixel-diff screenshot comparisons. [Evidence](https://github.com/magicalboyco/great-ghoul-duel-mobile/actions/runs/46499661343).
- 2/2 live Cloudflare Worker checks passed: GET /health and one temporary real two-player room over WebSockets, reservation, host/guest seat allocation, ready/start handshake, movement relay, control acknowledgement, finish and room status. [Evidence](https://github.com/magicalboyco/great-ghoul-duel-mobile/actions/runs/46499661073).
- These tests do **not** confirm that speakers produced sound or that the game has server-authoritative, anti-cheat game physics. Reconnection support remains deferred.

## Accessibility and performance

- Screenshot comparisons keep an immutable Alpha 35 release reference. Any intentional visual changes must update their approved baseline deliberately.
- Headless Linux WebKit in shared CI showed irregular requestAnimationFrame cadence. [Initial isolated instrumentation](https://github.com/magicalboyco/great-ghoul-duel-mobile/actions/runs/46502121666) found that disabling canvas drawing temporarily improved that environment's frame callback rate. This is not a physical iPhone FPS measurement.
- A more granular (free-flame/environment) diagnostic is being developed in PR #33. See `qa/perf/README.md`. Do not remove approved artwork based on CI samples.

## Source and licensing inventory

- The project is MIT-licensed for code. This does not grant third-party artwork or song rights.
- The game loads Caprasimo and Fredoka through Google Fonts; both carry the SIL Open Font License 1.1. Their source licenses are linked in `ATTRIBUTIONS.md`.
- JavaScript synthesizes musical notes and sound effects in-browser. No external recorded audio is identified in the assets inventory; this does not independently certify underlying melody originality or any AI-generated art's full provenance.
- Credits and inspiration include Google’s 2018 Halloween Doodle and a general pastel-fantasy aesthetic; the build is independent and not represented as affiliated with those owners.
- Final attribution/provenance acceptance remains an owner review item. The provenance audit is **not legal clearance**.

## Open items tracked in monday.com

- AI: investigate WebKit frame timing on isolated CI; optimize only if evidence and review support a non-disruptive change.
- Shared: final release gate can close when remaining technical evidence is properly classified; do not demand repeated human playtesting without a regression.
- Owner: provenance approval; separately, iMessage link preview was reported successful, while other sharing platforms have not been independently verified.
- Deferred features: reconnect/anti-cheat and decorative color-swatch changes.
