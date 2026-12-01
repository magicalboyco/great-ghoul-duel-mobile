# Spooktacular Showdown — Attribution and Gratitude Register

Updated for Alpha 35 (2026-11-30); source inventory reviewed, owner provenance approval pending.

This document distinguishes **inspiration and thanks**, **materials currently included in the playable build**, and **third-party source code or media actually incorporated**. Appreciation is not a substitute for license compliance.

## Game studio

**Joy Haus** is the game studio behind **Spooktacular Showdown — The Boo Crew**. During development, the project also used the working name **Ghost Duel**; this is retained here solely to make historical documentation understandable.

The studio websites supplied by the project owner are `http://joy.haus`, `http://www.joy-haus.us`, and `http://www.joy-haus.com`. These are recorded as provided; site availability and the preferred official address remain unverified, so none has been selected as the main in-game link yet.

## Historical creative influences — not bundled assets

- **Google's 2018 Halloween Doodle, *The Great Ghoul Duel*** — documented as a historical gameplay inspiration, particularly its team spirit-flame collection, return-to-base mechanic and stealing. [Original game and credits](https://doodles.google/doodle/halloween-2018/). **This is a historical acknowledgement, not an in-game brand tie-in, sponsorship, endorsement, or source-asset license.**
- No third-party artwork, music recordings, characters or code from that inspiration are included in the distributable game. Do not add any without independent rights verification.
- **My Little Pony** — mentioned here only as a broad example of the colorful fantasy aesthetic considered during early art direction. No franchise characters, artwork, music or logos are intentionally included. There is no affiliation with Hasbro.

## Code and graphics currently shipped

- The current playable web build is the project's own JavaScript/HTML/CSS single-page implementation at [index.html](https://github.com/magicalboyco/great-ghoul-duel-mobile/blob/main/index.html). Game graphics and ghost portraits are drawn at runtime in Canvas/SVG; no original Google Doodle assets are embedded in this build.
- Browser APIs used include Canvas 2D, Web Audio, pointer events, and standard JavaScript. Browser APIs are not themselves third-party code redistributed by the game.
- No code from community multiplayer projects is bundled. The multiplayer Worker in `multiplayer/` is this project's own implementation.
- An earlier [Lovable prototype](https://lovable.dev/projects/1a3002c4-6a10-4152-a534-f9e98a2cdf23) helped inform project exploration. It is cited as project history, not as proof of copied code in the current file.

## Third-party web fonts

- Caprasimo — Caprasimo Project Authors; SIL Open Font License 1.1. [License](https://github.com/google/fonts/blob/main/ofl/caprasimo/OFL.txt).
- Fredoka — Fredoka Project Authors; SIL Open Font License 1.1. [License](https://github.com/google/fonts/blob/main/ofl/fredoka/OFL.txt).
- Both are loaded via Google Fonts; no font binaries are stored in the game's assets directory. Preserve the applicable copyright and license notices if self-hosting or redistributing font files.

## Music and sound currently shipped

- **Moonlit Mischief** — game-specific synthesized melody and effects implemented in `index.html` using Web Audio: main loop, hurry-up sequence, and end-of-match sound effects. The musical note patterns are declared directly in the game source and rendered into audio buffers by the browser.
- **No external sound recordings, identified public-domain tracks, or identified Creative Commons-licensed music files are included in the current browser build.** Therefore no particular external composer, song, recording, or license is falsely listed as an incorporated asset.
- Respect and gratitude are extended to public-domain musicians, archivists, and Creative Commons artists generally, while keeping a verifiable attribution record for any files later introduced.

## AI and creative assistance

- OpenAI ChatGPT was used in the iterative creative and coding workflow; conversational assistance does not provide a reliable list of all copyrighted works present in any AI system's training data.
- Thank you to the researchers, engineers, designers, evaluators, tool builders, open-source contributors and human artists behind the technologies that aid development.
- Do **not** present any unverified song, artist, recording, or image as a training-data source for an AI model.

## Future third-party asset procedure

For each externally sourced asset actually added, record:

| Field | Required value |
|---|---|
| Asset | Exact title/filename and where used |
| Creator | Credited author or organization |
| Source | Direct original URL and retrieval date |
| License / status | Exact license name, version, or verified public-domain basis and jurisdiction if relevant |
| Changes | Cropped, recolored, remixed, adapted, etc. |
| Attribution | Wording and link required by its specific license |
| Verification | Whether the asset is authorized for distribution in this build |

Creative Commons licenses differ: some require attribution, a link to the license, and changes notices; NC and ND restrictions can affect compatibility with intended use. CC0 and public-domain claims should still be verified for the specific work and recording. Record all third-party dependencies and licenses before publication.

The playable game's credits are deliberately brand-neutral; this register is where specific historical influences and licenses are documented transparently. Replacing on-screen acknowledgements does not confer permission to reuse any third-party material.

We are grateful for the work, ideas, and communities behind games and music — and for everyone who plays this one.
