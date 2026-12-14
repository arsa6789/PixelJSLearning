# Build progress — open-world upgrade + visual polish

## Original brief
Polish the site's visual design (landing-page colours/contrast especially), expand the JavaScript
RPG into a more game-like open world with monsters, dungeons and exploration, and review the
whole codebase with the four installed skills (pixel-art-animator, game-art, game-audio,
develop-web-game). Keep the existing Vite / vanilla ES-module / Tailwind multi-page stack, all
10 pages working, accessibility and local saves intact.

## Baseline (before this pass)
- 10 pages, 23 lessons, 35 challenges (12 missions + 10 bosses + 13 practice), 16 achievements,
  70 glossary terms, 10 canvas worlds.
- QA: 14 routes × light/night — 0 axe violations, 0 console errors, 0 broken assets/links,
  0 mobile overflow, 0 taps < 32 px.
- Adventure engine: one authored 1280×720 painted scene per world, NPCs, 3 shards, boss gate.

## Findings this pass
- Landing header links sit on a bright sky with low contrast until the header is scrolled/solid.
- Stale stat on the landing page says "36 code challenges" (actual 35).
- World map is visually sparse: nodes hug edges, little landmark detail.
- Adventure has no roaming monsters, no dungeon sub-scenes, no combat/encounter loop.
- Adventure save only stores x/y per world; no defeated-monster, dungeon or loot state.

## Plan
1. Fix tokens/header hero contrast, refresh section backgrounds and landing details.
2. Enrich world map visuals and fix stat copy.
3. Extend adventure engine: roaming monsters, simple chase AI, encounter combat, dungeon
   entrances + interior maps, loot/shard rewards, code gates for bosses, saved world state.
4. Add original monster sprites and dungeon/tiles art through the Pillow pipeline.
5. Deterministic test hooks (`render_game_to_text` / `advanceTime`) + Puppeteer gameplay QA.
6. Rerun full site QA in both themes, build, update README/ATTRIBUTIONS.

## Status log
- [x] Installed + reviewed the four requested skills.
- [x] Baseline screenshots of all pages.
- [ ] Visual polish pass.
- [ ] Open-world gameplay pass.
- [ ] Art/audio additions.
- [ ] QA + build + docs.
