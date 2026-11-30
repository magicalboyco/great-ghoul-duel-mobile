# Alpha 35 release evidence — 2026-11-30

## Verified
- Production commit ec6fffe73ef3c056727e0179450d1dc30c153508: Pages and multiplayer workflow passed.
- Browser QA run 46363474620: 16/16 passed across desktop Chromium, iPhone WebKit, iPad WebKit, Android Chromium. These are emulated device profiles, not physical devices. Startup, nickname, colors, mode selection, solo HUD, failed join and icon geometry passed. Owner's physical-device playtest is recorded separately in Monday.
- Screenshot comparison against immutable Alpha 35 reference is added in PR #31; final CI result must be verified before acceptance.

## Attribution audit
- Main LICENSE is MIT, copyright 2026 Magical Boy. It does not establish rights to third-party assets.
- Main HTML loads Caprasimo and Fredoka from Google Fonts. Both are SIL OFL 1.1: https://github.com/google/fonts/blob/main/ofl/caprasimo/OFL.txt and https://github.com/google/fonts/blob/main/ofl/fredoka/OFL.txt. Record these fonts in the attribution register; include notices if redistributing font files. No font binaries found in assets directory.
- Assets directory contains six SVG/PNG icon and scenery files. Repository history identifies project-created artwork; source ownership and AI generation provenance are not independently certified.
- Sound is synthesized in game code, including fallback audio; no external audio files identified in assets directory. Melody originality and underlying creative provenance cannot be guaranteed by a source inventory.
- Retain accurate inspiration acknowledgments and non-affiliation wording. Do not merge blanket attribution removal PR #23 as a substitute for rights verification.
- Owner approval remains required for final provenance and credits; audit is not legal clearance.

## Remaining verification
- Full match completion/results regression, sound output and performance evidence; browser startup coverage alone does not prove these.
- Live worker health and multiplayer compatibility, separate from mocked failed-join tests.
- Final release acceptance; no need to repeat owner playtests unless a regression is identified.
