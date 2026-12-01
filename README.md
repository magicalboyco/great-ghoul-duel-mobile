# Spooktacular Showdown — The Boo Crew

**A Joy Haus game.** Little ghosts, big competition: collect wandering spirit flames, carry them home to your base, and steal your rivals' trails before time runs out.

**Play it:** <https://jonathanjoyner.com/ghost/> (also <https://magicalboyco.github.io/great-ghoul-duel-mobile/>)

**Current release:** Playable in modern browsers on iPhone, Android and desktop. Install it from the browser to get an app-like, full-screen window (iPhone: Share → Add to Home Screen; Android: Install app).

## What's in the game

- **Pick a color, pick a ghost, press Play.** Seven pastel team colors (plus an optional high-contrast palette) and eight Boo Crew characters.
- **Three modes:** Four-Way Haunt (four teams, larger cemetery), Classic Duel (two teams, up to eight players) and Boo Crew Co-op (friends vs. rival bots).
- **Play with friends:** create a private room, share the invite link, and friends join with one tap. The host's browser runs the game, so the host has to keep their tab open. Group rematch voting is supported.
- **Powers from carried flames:** Speed at 8, Glow at 23, Magnet at 53, Phase at 113. They reset after a deposit or loss.
- **Solo play** against Easy, Normal or Hard bots, a Top 13 high-score board, original generated music and sound effects.
- Optional nickname, accessibility-minded options (high-contrast colors, pinch zoom left enabled).

## Run it locally

No build step. It is a single `index.html` plus a few assets.

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Tests

```bash
# Local Worker behavior and multiplayer protocols
cd multiplayer && node --test tests/*.test.mjs && cd ..

# Cross-browser menu, full-match, results, and screenshot regression tests
npm install --no-save --package-lock=false @playwright/test@1.55.0 pixelmatch@7.1.0 pngjs@7.0.0
npx playwright install chromium webkit
npx playwright test

# Optional one-worker performance diagnostics (not a physical-device FPS test)
npx playwright test --config=qa/perf/playwright.config.mjs
```

GitHub Actions run browser tests on desktop Chrome, emulated iPhone/iPad WebKit and emulated Android Chrome. A separate live Worker workflow creates a temporary room to check the actual two-player handshake and gameplay relay. A fourth workflow profiles game rendering in isolated headless browsers when the performance tests change or it is manually started. See `qa/RELEASE-EVIDENCE.md` for verified runs and important limitations.

## How it's put together

| Path | What it is |
| --- | --- |
| `index.html` | The whole game: menu, canvas rendering, bots, audio, lobby and match logic |
| `multiplayer/` | Cloudflare Worker + Durable Object that hosts private rooms and the shared Top 13 |
| `assets/` | Backdrop art, icons (SVG and PNG for home-screen install) |
| `manifest.webmanifest` | Web app install metadata |
| `preview/fourway/`, `preview/start-menu/` | Retired preview addresses; forward to the current game while preserving invite codes |
| `.github/workflows/` | Pages publishing and test automation |

Pushes to `main` are published automatically with GitHub Pages. The multiplayer Worker deploys through Cloudflare Workers Builds.

## Known limits

- Multiplayer is an experiment: the host runs the physics, there is no reconnecting, and there is no anti-cheat. High scores are unverified.
- Audio is generated in the browser; iPhone Safari occasionally needs a tap to wake sound (use **Test sound**).

## Roadmap

- [x] Playable web game with bots, rooms, rematches and high scores
- [x] Redesigned, low-text menu (color first, one big Play button)
- [x] Installable web app icons
- [ ] Confirm audio and touch controls on physical iPhone and Android devices
- [ ] Original-art and audio provenance review before any app-store submission
- [ ] iOS and Android store builds (wrap the web game; needs developer accounts)

## Credits and licensing

Spooktacular Showdown is an independent Joy Haus game. Its player-facing credits thank the creators, artists, musicians, toolmakers and players who helped bring it to life.

The [attribution and provenance register](ATTRIBUTIONS.md) documents specific historical inspirations, fonts, creative tools, and the sources actually incorporated in the build. Keep that record accurate. The game's art is rendered with Canvas/SVG and its music and effects are synthesized in the browser; verify the rights and provenance of any third-party materials before adding them.
