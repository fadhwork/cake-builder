# Kue Bertingkat — 3D Isometric Cake Builder

An interactive 3-tier 3D isometric cake builder and kids math game built with Three.js (with a high-DPI 2D canvas fallback), Web Audio API sound effects, bilingual ID/EN support, and printable PNG photo export.

**Live Demo:** https://fadhwork.github.io/cake-builder/

## Features

- **Welcome / Setup Screen**: Start each session from a friendly setup page with quick `ID`/`EN` language and audio mute/unmute buttons, child name input, and multi-select question number ranges (`1–5`, `6–10`, `11–15`, `16–20`).
- **3-Tier 3D Isometric Cake Customization**: Choose from **18 cake shapes** (3×3 paginated grid), **6 sponge flavors**, **9 glossy fillings** (3×3 grid), **6 piped creams & drips**, and **18 sculpted toppings** (3×3 paginated grid including Oreo, Mini Donut, Marshmallow, Wafer Sticks, Star Candy, Gummy Bear, Raspberry, Kiwi, Orange, Mango, Truffle, and Almond) across three stacked tiers with 360° drag-to-spin preview.
- **Realistic Bakery Rendering**: Procedural sponge crumb, frosting swirl & piped-ridge relief, glossy filling ripples, a marble cake stand on a warm wood table surface, an alpha-masked lace doily, warm soft sunlight shadows, tier bounce animations, and ambient-occlusion contact darkening where tiers, toppings, and candles meet.
- **Interactive Math, Geometry & Logic Challenges (18 Types)**: Built on British EYFS & Cambridge Primary Foundation principles across **3 categories** (**Numerik / Numeric**, **Geometri / Geometry**, **Logika / Logic**) and **3 manual difficulty levels** (`Mudah` / `Sedang` / `Sulit`). Combines counting tokens, plate comparisons with a compact right-side checklist, Ten-Frame / Double Ten-Frame, customer order builder, subtraction ("eaten donuts"), candle complements, cake-box counting on, skip-counting sequences, treasure number board, shape mold matching & rotation, fair cutting, mirror symmetry, top-view perspective, repeating patterns, odd-one-out, tier seriation stacking, mystery cake elimination, and balance scale equivalence — all bilingual ID/EN with themed cake SVGs and parent math-talk prompts.
- **Parent Controls**: Customize child name, pick multi-select number ranges (`1–5`, `6–10`, `11–15`, `16–20`), select difficulty (`Mudah`/`Sedang`/`Sulit`), filter active quiz categories (`Numerik`/`Geometri`/`Logika`), switch between Bahasa Indonesia (`ID`) and English (`EN`), mute/unmute audio, and save preferences locally in `localStorage`.
- **Final Touch — Name Spelling Decor & Age Candles**: Spell the child's name by tapping scrambled soft pastel letter tiles one by one to wrap pastel letter plaques around the bottom tier, then choose their age (`1`–`7`) for the number of birthday candles on top.
- **Celebration, Gallery & Photo Export**: Blow out (by button or **microphone** with live blow meter & flame flicker reaction) and relight striped birthday candles (matching the chosen age) with animated smoke puffs, save creations to the **My Cakes Gallery (`Kueku`)**, and export a framed PNG snapshot of the cake.
- **Responsive Design**: Works across phones, tablets, and desktop viewports with keyboard and multi-touch-safe pointer controls.

## Project Structure

```text
├── index.html            # App shell, setup screen, workspace, modals & script loader
├── css/
│   └── style.css         # Responsive layout, theme variables & component styles
└── js/
    ├── data.js           # Cake shapes, flavors, fillings, creams, toppings, SVG icons & theme pools
    ├── state.js          # Game state, steps, localStorage preferences & spelling/candle helpers
    ├── audio.js          # Web Audio API sound effects & Web Speech counting
    ├── cake3d.js         # Three.js isometric renderer, procedural textures, wood table, doily, AO & animations
    ├── fallback2d.js     # High-DPI 2D canvas fallback renderer & animation loop
    ├── quiz_templates.js # 15 EYFS/Cambridge Numerik, Geometri & Logika quiz templates & visual renderers
    ├── quiz.js           # Balanced quiz deck engine, themed item selector & parent talk prompts
    ├── ui.js             # Start screen, step/quiz UI, gallery modal, hardened mic blow-out & overlays
    └── main.js           # Event bindings, settings modal, photo export & app boot
```
