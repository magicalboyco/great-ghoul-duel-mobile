# Isolated browser-rendering diagnostics

Purpose: distinguish three possible causes of slow animation samples: test-host/browser scheduling, the 2D canvas drawing workload, and actual game simulation.

This is a **diagnostic**, not an FPS-based release gate. Linux headless WebKit browser profiles do not establish performance on a physical iPhone or iPad.

## Reproduce

The GitHub Actions workflow `Isolated canvas frame diagnostics` can be started with **Run workflow** or by proposing changes under `qa/perf/`.

Locally (Node 22, Python 3):

```bash
npm install --no-save --package-lock=false @playwright/test@1.55.0
npx playwright install chromium webkit
npx playwright test --config=qa/perf/playwright.config.mjs
```

The test uses one worker and a real served copy of `index.html`. Temporary runtime switches are injected into the response **only in the test browser**; production `index.html` is not modified.

## What the phases mean

| Phase | What runs | What it isolates |
|---|---|---|
| Menu | Inactive canvas; the normal animation loop still operates | Browser timing and menu overhead |
| Normal game | Complete game physics, scenery, flames, ghosts and audio control flow | Full rendering workload |
| No free flames | Physics/ghosts/scenery except unclaimed free-flame visuals | Free spirit drawing overhead |
| No environment | Physics/ghosts/flames, but not graveyard scene drawing | Environment drawing overhead |
| No canvas drawing | Physics and animation loop remain active, draw function returns early | Simulation and scheduling overhead |
| Rendering restored | Same as normal game | Verifies behavior resumes and brackets test noise |

Each phase measures frame callback count, elapsed wall time, median/p95/max callback gaps, document visibility, canvas pixel area and devicePixelRatio. Results appear as `FRAME_DIAGNOSTICS` in the Actions logs and as per-test JSON attachments.

## Interpreting outcomes

- If the menu and no-canvas samples are also slow, investigate headless browser scheduling, CPU contention, visibility and CI resource limits before changing game code.
- If rendering is much slower than no-canvas, drawing consumes significant **CI rendering time**, but hardware GPU acceleration may behave differently.
- Compare the no-free-flames and no-environment samples to locate the major source of drawing work. Do not guess which artwork to delete.
- Any proposed optimization must preserve approved illustrations, colors, shape silhouettes and user experience. Make it opt-in for review until it passes both automated visual diff and human acceptance.
- Never mark real-device FPS or actual audible sound verified from these headless metrics.

## Existing evidence

- Main-branch release QA passed 32 browser checks and two live-room Worker checks following PR #32.
- User confirmed a successful real-world game playtest on November 30, 2026, without reporting a numeric frame rate.
- Initial isolated run: https://github.com/magicalboyco/great-ghoul-duel-mobile/actions/runs/46502121666 (3/3 diagnostics passed; canvas drawing consumed noticeable CI time).
