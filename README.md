# Redstone Studio

[**Open the workbench →**](https://wamblingshoe.github.io/Redstone-Studio/) · [Try a two-input OR gate](https://wamblingshoe.github.io/Redstone-Studio/#r1.330201143010105301010630101073010107401010370201047010105701010670101077010107601010750101085010109501010a501010b503010)

Build a circuit, follow its pulses one tick at a time, then send someone a working copy in a link. Runs in English and Spanish, with no dependencies or accounts.

## First experiment

1. Choose **AND gate** and let the circuit settle for two ticks.
2. Select **Interact** and click either lever. Watch the lamp turn off after two ticks.
3. Enable **15** to reveal signal levels. Select a dust segment to trace the last 64 ticks.
4. Choose **Share** to copy a self-contained URL. The fragment encodes components and switches, not the clock phase or pending pulses.

## Workbench

| Control | Action |
| --- | --- |
| 0, 1–9, X | Interact, choose a component, erase |
| R | Aim the next component |
| Right-click, Shift + drag, wheel | Erase, pan, zoom |
| Space, period | Pause or resume, single step |
| Ctrl/Cmd + Z, Ctrl/Cmd + Y | Undo or redo layout changes |
| File | Export JSON, import a circuit or save a PNG |

Use Interact to toggle a lever, press a button, change a repeater delay or clock period, and switch comparator mode. Stack two vias at matching coordinates to link adjacent layers. The editor displays one layer at a time. Local edits save to this browser. Export a JSON file before loading a different design if you want to keep both.

## Simulation model

The 15 × 11 × 3 board uses synchronous logic ticks. Sources drive adjacent dust at 15. Each subsequent conductor drops one level. A repeater restores power after 1–4 ticks. Inverters and comparators sample once per tick. Clock periods are 4, 8, 12 or 16 ticks. Lamps are passive indicators. Timing and history restart on import and undo.

This is an independent teaching tool with original graphics. It does not emulate Minecraft block updates, piston mechanics, repeater locking, torch burnout or quasi-connectivity. Vias, clocks and directional inverters are abstractions. No schematic import or export. Not affiliated with Mojang or Microsoft.

## Development

Open `index.html` directly or serve this directory as a static site. Run `node test.js` to check the engine. No build step.

- `engine.js` — discrete logic and validated circuit codec
- `studio.js` — projection, rendering, editor and persistence
- `style.css` — responsive layout

When reporting a bug, include a circuit URL, the tick where the issue appears and what you expected to happen.
