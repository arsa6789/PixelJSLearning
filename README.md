# JavaScript Adventure

A story-driven, beginner-friendly JavaScript course disguised as a cosy 2D pixel RPG. Ten hand-built worlds take a new hero from their first `alert()` to form validation, DOM manipulation, objects and a final mini-project — with every lesson, mission and boss battle built on real, runnable code.

Built with **HTML5, CSS3, Tailwind CSS 4, vanilla JavaScript ES modules and Vite** as a multi-page site. No React, Vue, Next or runtime backend.

---

## Quick start

**Requirements:** Node.js 20 or newer (tested with Node 22.20.0) and npm. A modern evergreen browser.

```bash
npm install
npm run dev
```

Open <http://localhost:5173/>.

### All commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port 5173 with hot reload. |
| `npm run build` | Build the production site into `dist/`. |
| `npm run preview` | Serve the production build locally (default port 4173). |
| `npm run assets` | Regenerate every original image asset (requires Python 3 + Pillow; see [Asset pipeline](#asset-pipeline)). |

The site must be served over HTTP. Opening the `.html` files directly from `file://` will not work because the pages use ES modules and module data imports.

---

## What's inside

### Implemented feature summary

- **10 original pixel-art worlds**, each with its own 1280×720 environment, palette, characters, parallax layers and story.
- **23 lessons** across the worlds, with story framing, analogies, annotated code, live demos and an editable practice step.
- **35 challenges**: 12 story missions, 10 code-driven boss battles and 13 practice challenges.
- **20 achievements** covering lessons, missions, bosses, shards, streaks, monsters and dungeons.
- **70-term glossary** with search, A–Z filtering, related terms and code examples.
- **Playable open-world adventure mode** on a scaled canvas: walking, collision, camera follow, NPC dialogue, collectible shards, quest tracking, boss gates, roaming monsters with chase AI and real-time combat, ten hand-built dungeons with a code-runed gate, vault relics, fast travel, pause/help, victory sequence and auto-save.
- **Progressive unlocking**: completing a world's lessons, missions and boss opens the next world; locked worlds explain what is still missing.
- **Real code execution** in a sandboxed iframe with a custom editor, line gutter, console capture, error capture, keyboard shortcut and a hard timeout.
- **Reward loop**: XP, coins, levels with titles, daily streaks, daily quests and activity history.
- **Profile** with editable name, title, avatar, level progress, per-world progress, streak calendar, achievements and recent activity.
- **Playground** with starter examples, "things to try" snippets, a persistent editor and the same sandboxed console.
- **Settings** for light/night/auto theme, three text sizes, animated details, sound effects, generated background music, keyboard shortcut reference, save export/import and a guarded progress reset.
- **Accessibility work**: skip link, one `h1` per page, landmarks, labelled controls, visible focus states, keyboard-operable adventure, focus-trapped modals, reduced-motion support, 4.5:1 text contrast in both themes, and mobile touch targets of at least 32px (40px+ for primary mobile actions).
- **Responsive and touch-ready**: collapsible mission tracker, on-screen direction pad, ATK and ACT buttons, no horizontal overflow at 390px wide.
- **Local-first persistence**: progress is auto-saved to `localStorage` under `js-adventure.save.v1`, with JSON export/import for backup.

The production site makes **no third-party requests** at runtime: fonts, artwork and scripts are all served locally, and audio is synthesised in the browser.

---

## Pages

| Page | Purpose |
| --- | --- |
| `index.html` | Parallax landing page, world strip, how-it-works, features, cast, journey summary and a continue link that points at your next unfinished lesson. |
| `worlds.html` | Illustrated world map with unlock states, chapter numbers, progress, lesson lists, boss status and fast travel. |
| `adventure.html` | The playable canvas RPG shell: HUD, quest tracker, dialogue box, minimap, pause/help and mobile controls. |
| `lesson.html` | Lesson reader and practice editor. Supports `?lesson=<id>`, previous/next navigation, hints, completion and XP. |
| `playground.html` | Free-form code sandbox with examples, snippet ideas and a persistent editor. |
| `challenges.html` | Searchable/filterable challenge catalogue. Supports deep links via `?challenge=<id>` and opens challenges in a modal player. |
| `achievements.html` | Achievement gallery with filters, unlock dates and progress counts. |
| `profile.html` | Hero profile, avatar/name/title editing, level bar, streak calendar, world progress, daily quests, recent activity and save tools. |
| `glossary.html` | Searchable glossary with A–Z filtering, categories, code examples and related terms. Supports `?term=<slug>`. |
| `settings.html` | Appearance, sound, accessibility notes, keyboard shortcuts, backup/import and reset. |

---

## Learning path

| # | World | Topics | Lessons | Boss |
| --- | --- | --- | --- | --- |
| 1 | Starter Village | Alerts, strings, number variables, naming rules, assignment, basic syntax | 5 | The Broken Messenger |
| 2 | Number Mountains | Arithmetic, modulus, precedence, prompts, conversions, rounding, random numbers | 2 | The Gate of Remainders |
| 3 | Logic Forest | `if`/`else`, comparisons, strict equality, booleans, logical operators, `switch` | 2 | The Logic Guardian |
| 4 | Array Ocean | Creating arrays, indexes, access, add/remove, `splice`, `length`, iteration | 2 | The Index Kraken |
| 5 | Looping Desert | `for`, `while`, `do...while`, nesting, `break`, `continue`, flags | 2 | The Endless Sand Monster |
| 6 | Function Kingdom | Declarations, calls, parameters, arguments, return values, scope | 2 | The Function Wizard |
| 7 | Event City | Script placement, comments, link/button/mouse/form events, reading values | 2 | The Silent Clocktower |
| 8 | DOM Castle | The DOM, selecting, parents/children, attributes, text/images, styles, creating elements | 2 | The Vanishing Hall |
| 9 | Object Academy | Objects, properties, methods, constructors, prototypes, browser location/history | 2 | The Prototype Sphinx |
| 10 | Final Developer Realm | Form validation, text/email checks, dropdowns and radios, `try...catch`, `throw`, events, mini projects | 2 | The Final Bug |

---

## Playing the adventure

| Action | Keyboard | Touch |
| --- | --- | --- |
| Walk | `W` `A` `S` `D` or arrow keys | On-screen direction pad |
| Talk / interact / read | `E` or `Space` | **ACT** button |
| Advance dialogue / choose | `Space`, `Enter` or click | Tap the dialogue box or choices |
| Close dialogue, pause or modal | `Esc` | Close buttons |
| Run code in an editor | `Ctrl`/`⌘` + `Enter` | **Run** button |
| Focus glossary search | `/` (on the glossary page) | Search field |

Shards are optional collectibles that award XP. Missions and bosses are the gates to the next world. If a world is locked, the map and travel dialog tell you exactly which requirement is missing; deep links to locked worlds show a notice rather than skipping progression.

---

## How code checking works

1. The editor sends the learner's code plus a declarative test list over `postMessage`.
2. The code runs inside a throwaway `<iframe sandbox="allow-scripts">` with an opaque origin. It cannot read the parent page, `localStorage` or the site's DOM.
3. The harness captures `console.*`, `alert`, `prompt`, errors and uncaught exceptions, then runs output, expression and structural checks against a fixture.
4. The runner has a default 4-second hard timeout. A timed-out run is reported as an error, and the frame is reset for the next attempt.
5. Results come back as pass/fail items with expected-versus-received feedback, which the challenge UI and lesson page display.

This is a teaching tool, not a security boundary for hostile code. It is intentionally isolated from the parent page, but it is not a substitute for server-side execution if untrusted code ever needs stronger guarantees.

---

## Saving and data

- Save key: `js-adventure.save.v1` in `localStorage`.
- Progress auto-saves after lessons, challenges, missions, shard pickups, world travel and position changes.
- **Settings → Backup & data → Export save file** downloads a JSON backup.
- **Import a save file** restores a previously exported JSON file.
- **Reset all progress** erases the local save after confirmation.
- If `localStorage` is unavailable, the app falls back to in-memory storage for the current tab.

There are no accounts, cookies, analytics or cloud sync. Progress stays in the browser and is only moved when you export/import it.

---

## Accessibility

- Every page has a skip link, one `h1`, landmarks and a logical heading order.
- All controls have accessible names; icon-only buttons are labelled.
- Modals and the mobile menu manage focus, trap it while open and return it on close. The closed mobile menu is `inert` and hidden from assistive technology.
- The adventure is fully keyboard-playable, with visible dialogue focus and `Esc` handling.
- Colour is never the only signal; state also uses text, icons and borders.
- Reduced motion is respected: `prefers-reduced-motion` and the "Animated details" setting disable non-essential animation.
- Text can be set to small, default or large; layouts reflow instead of clipping.
- Night and daylight themes both meet 4.5:1 contrast for normal text.
- Mobile touch targets are at least 32px high; primary mobile game controls are larger.

Automated QA used **axe-core 4.14.1** against WCAG 2.0/2.1 A and AA rules on 14 route variants in both themes, with zero reported violations at the end of the build. Automated rules cannot prove full conformance; see [Known limitations](#known-limitations).

---

## Project structure

```text
.
├── *.html                     # 10 multi-page entry points
├── vite.config.js             # MPA inputs and Tailwind plugin
├── src/
│   ├── css/
│   │   ├── main.css           # Tailwind import, theme tokens, base styles
│   │   ├── components.css     # header, HUD, buttons, modals, toasts, footer
│   │   ├── game.css           # adventure shell, editor, console, lesson UI
│   │   ├── pages.css          # page-specific layouts
│   │   ├── animations.css     # keyframes and reduced-motion rules
│   │   └── fonts.css          # self-hosted @font-face declarations
│   ├── data/
│   │   ├── worlds.json        # world, lesson, mission and boss definitions
│   │   ├── lessons.js         # 23 lesson texts, demos and tests
│   │   ├── challenges.js      # 35 mission/boss/practice challenges
│   │   ├── dungeons.js        # ten dungeons, rune challenges, monsters and camps
│   │   ├── glossary.js        # 70 glossary entries
│   │   └── achievements.json  # 20 achievement definitions
│   └── js/
│       ├── core/              # app shell, state, storage, routing helpers,
│       │                      # achievements, audio, editor, sandbox, UI
│       ├── components/        # challenge player, code views, console, demos
│       ├── pages/             # one controller per HTML page
│       └── utils/             # shared helpers and the inline SVG icon set
├── public/
│   └── assets/
│       ├── backgrounds/       # parallax hero layers
│       ├── characters/        # sprite sheets
│       ├── environments/      # ten 1280×720 world scenes
│       ├── objects/           # props and shard art
│       ├── fonts/             # self-hosted WOFF2 files
│       └── favicon.svg
├── scripts/
│   ├── generate_art.py        # art pipeline entry point
│   ├── art_*.py               # original pixel-art drawing code
│   └── qa-*.mjs               # Puppeteer/axe QA harnesses
└── dist/                      # production build output
```

### Asset pipeline

All artwork is original and generated in code with **Python 3 + Pillow**. To regenerate it:

```bash
python3 -m pip install Pillow
npm run assets
```

The art scripts draw the environments, character sprite sheets, props and hero parallax layers into `public/assets/`. No third-party sprites, textures or stock images are used.

---

## QA scripts

The repository includes the headless-Chrome checks used during development. They require the dev or preview server to be running, plus the installed `puppeteer-core` and `axe-core` dev dependencies. They launch `/usr/bin/google-chrome`; change `executablePath` in the script if Chrome lives elsewhere.

```bash
# Full site audit: titles, h1s, broken images, internal links,
# mobile overflow, tap targets and axe violations on 14 route variants
node scripts/qa-site.mjs

# Audit the production preview instead of the dev server
QA_BASE=http://localhost:4173 node scripts/qa-site.mjs

# Re-run the audit in the night theme
QA_THEME=night node scripts/qa-site.mjs

# Detailed axe output for selected routes
node scripts/qa-axe-detail.mjs /glossary.html /profile.html

# List any mobile buttons below 32px high
node scripts/qa-taps.mjs

# Deeper gameplay checks (movement, collisions, dialogue, travel, bosses)
node scripts/qa-adventure.mjs
node scripts/qa-adventure-deep.mjs
node scripts/qa-adventure-extras.mjs
```

The main audit writes detailed results to `/tmp/opencode/site-audit.json`.

---

## Known limitations

- **Local-only progress.** There are no accounts, cloud sync, leaderboards or cross-device progress. Clearing browser data loses the save unless it was exported first. Use **Settings → Export save file** for backups.
- **Client-side progression.** Saves live in `localStorage` and can be edited by anyone with developer tools. The site is a learning tool, not a certified or tamper-proof assessment platform.
- **Test-based code checking.** Lessons and challenges validate output, expressions and required structures, not full JavaScript semantics. Most reasonable solutions pass, but an unusual valid approach can occasionally be rejected, and there is no partial-credit grading.
- **English only.** All lesson text, UI and glossary content are written in English; there is no localisation layer or RTL layout.
- **Boss battles are code puzzles.** Bosses gate progression with a themed coding challenge; they are not reflex-based or turn-based combat encounters.
- **Programmatic art.** The pixel art is original but intentionally small in scope: limited animation frames, shared character rigs and no cutscenes or voice acting.
- **Synthesised audio.** All sound is generated with the Web Audio API. Browsers block audio until the first interaction, and background music is a short generative loop with no mixer.
- **Mobile is supported, not ideal for portrait play.** Everything works at phone widths with the on-screen controls, but the 16:9 world view is small in portrait; landscape or a tablet gives a better adventure view.
- **Modern browsers only.** The site relies on ES modules, canvas, CSS custom properties, `inert`, Web Audio and other evergreen features. Internet Explorer and legacy browsers are not supported.
- **Automated accessibility is not certification.** Axe-core and manual keyboard/mobile checks found no known violations, but the site has not been tested with every screen reader/browser combination. Manual assistive-technology testing is still recommended before public release.
- **No runtime server.** Pages are static and must be served by a web server or the Vite preview; `file://` opening is unsupported.

---

## Credits

Fonts, artwork, audio and third-party software credits are listed in [ATTRIBUTIONS.md](ATTRIBUTIONS.md).

The curriculum's topic sequence follows the supplied JavaScript course outline; all lesson prose, story, characters, challenges, artwork and code in this project were written specifically for JavaScript Adventure.
