# Kue Bertingkat — 3D Isometric Cake Builder

An interactive 3-tier 3D isometric cake builder and kids math game built with Three.js (with a high-DPI 2D canvas fallback), Web Audio API sound effects, bilingual ID/EN support, and printable PNG photo export.

**Live Demo:** https://fadhwork.github.io/cake-builder/

## Features

- **Welcome / Setup Screen**: Start each session from a friendly setup page with quick `ID`/`EN` language and audio mute/unmute buttons, child name input, and multi-select question number ranges (`1–5`, `6–10`, `11–15`, `16–20`).
- **3-Tier 3D Isometric Cake Customization**: Choose from **18 cake shapes** (3×3 paginated grid), **6 sponge flavors**, **9 glossy fillings** (3×3 grid), **6 piped creams & drips**, and **18 sculpted toppings** (3×3 paginated grid including Oreo, Mini Donut, Marshmallow, Wafer Sticks, Star Candy, Gummy Bear, Raspberry, Kiwi, Orange, Mango, Truffle, and Almond) across three stacked tiers with 360° drag-to-spin preview.
- **Realistic Bakery Rendering**: Procedural sponge crumb, frosting swirl & piped-ridge relief, glossy filling ripples, a marble cake stand on a warm wood table surface, an alpha-masked lace doily, warm soft sunlight shadows, tier bounce animations, and ambient-occlusion contact darkening where tiers, toppings, and candles meet.
- **Interactive Math Challenges**: Counting tokens, plate comparisons with a compact counting area and **right-side checklist button**, Ten-Frame / Double Ten-Frame subitizing, and missing-number sequences tailored to selectable number ranges (`1–5`, `6–10`, `11–15`, `16–20`). Each color or theme choice pulls from **3 related themed quiz objects** (e.g., chocolate bar/chips/cookie, matcha tea cup/green leaf/green apple, sprinkles/rainbow/colorful candy).
- **Parent Controls**: Customize child name, toggle Challenge Mode, switch between Bahasa Indonesia (`ID`) and English (`EN`), mute/unmute audio, and save preferences locally in `localStorage`.
- **Final Touch — Name Spelling Decor & Age Candles**: Spell the child's name by tapping scrambled soft pastel letter tiles one by one to wrap pastel letter plaques around the bottom tier, then choose their age (`1`–`7`) for the number of birthday candles on top.
- **Celebration, Gallery & Photo Export**: Blow out (by button or **microphone**) and relight striped birthday candles (matching the chosen age) with animated smoke puffs, save creations to the **My Cakes Gallery (`Kueku`)**, and export a framed PNG snapshot of the cake.
- **Responsive Design**: Works across phones, tablets, and desktop viewports with keyboard and multi-touch-safe pointer controls.

## Project Structure

```text
├── index.html          # App shell, setup screen, workspace, modals & script loader
├── css/
│   └── style.css       # Responsive layout, theme variables & component styles
└── js/
    ├── data.js         # Cake shapes, flavors, fillings, creams, toppings, SVG icons & theme pools
    ├── state.js        # Game state, steps, localStorage preferences & spelling/candle helpers
    ├── audio.js        # Web Audio API sound effects
    ├── cake3d.js       # Three.js isometric renderer, procedural textures, wood table, doily, AO & animations
    ├── fallback2d.js   # High-DPI 2D canvas fallback renderer
    ├── quiz.js         # Math quiz generator, themed item selector & tracking grids
    ├── ui.js           # Start screen, step/quiz UI, gallery modal, mic blow-out & overlays
    └── main.js         # Event bindings, settings modal, photo export & app boot
```
