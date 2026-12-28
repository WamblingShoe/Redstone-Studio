# Redstone Studio

[**Open the workbench →**](https://wamblingshoe.github.io/Redstone-Studio/) · [Try a two-input OR gate](https://wamblingshoe.github.io/Redstone-Studio/#r1.330201143010105301010630101073010107401010370201047010105701010670101077010107601010750101085010109501010a501010b503010)

Build a circuit, follow its pulses one tick at a time, then send someone a working copy in a link. Runs in English and Spanish, with no dependencies or accounts.

## [Aurora · live 3D demo](https://wamblingshoe.github.io/Redstone-Studio/?demo=aurora)

A 130-part circuit with one clock, a vertical bus and 36 lamps. Drag to orbit, scroll to zoom, Shift-drag to pan. Use the spacing slider to separate the three floors. Select a component in 3D and toggle **3D** off to edit that floor. **Top** gives a straight-down view.

### Build once, reuse anywhere

Select a rectangle with **S** and drag. Copy or cut with the toolbar or Ctrl/Cmd+C / X. Choose the top-left target cell, rotate with **R**, mirror with **M**, and click **Place**. Use **Paste** or Ctrl/Cmd+V to reuse the internal clipboard on a different floor. Occupied destinations and partial piston selections are rejected. **Esc** returns to Interact.

**Projects** stores named copies in your current browser. Export JSON to move designs between devices. The Aurora demo opens without loading or overwriting your autosave. Editing a demo makes it your new autosave.

### Signal analyzer

Choose **Delay bench** to compare three outputs driven by synchronized clocks with different repeater delays. Each row tracks a cell for up to 64 ticks. A period estimate appears after three matching rising-edge intervals. Click a trace label to remove it. Select and pin any other cell, even across floors. Measurements use simulator ticks, independent of playback speed.

## Mechanical lab

[**Run the motion sensor**](https://wamblingshoe.github.io/Redstone-Studio/#r2.1507030250101035010104501010550c010640f010650f010660f010630e010670e010830d0109301010a301010b301010c301010d303010850d0109501010a501010b501010c501010d503010870d0109701010a701010b701010c701010d703010)

A sticky piston slides a five-block carriage. Three observers see the incoming blocks and pulse the lamps. Select a lamp, enable **Break on change**, then rewind with the timeline. Use **Piston test** to compare pull and push, or **Slime & honey** to see how adjacent materials separate.

- Drag the timeline to review the last 128 ticks. Comma goes back, period goes forward. Editing a past tick starts a new timeline branch.
- An observer watches the cell on its eye side. A change to its contents, orientation, settings or power sends a one-tick pulse through the red output on the next sample.
- Pistons accept power from the sides or rear. They move up to 12 connected blocks on one layer. Blocks, lamps, slime and honey move. Other components stay fixed. Only sticky pistons pull the nearest movable block and its attached group.
- Slime and honey attach to ordinary payloads and to their own material. They push but do not stick to each other.
- New links use r2. Existing r1 designs still open. Links save the current layout, including extended pistons, without recorded history.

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

Use Interact to toggle a lever, press a button, change a repeater delay or clock period, and switch comparator mode. Stack two vias at matching coordinates to link adjacent layers. The editor supports a three-layer overview and single-layer editing. Local edits save to this browser. Export a JSON file before loading a different design if you want to keep both.

## Simulation model

The 15 × 11 × 3 board uses synchronous logic ticks. Sources drive adjacent dust at 15. Each subsequent conductor drops one level. A repeater restores power after 1–4 ticks. Inverters and comparators sample once per tick. Clock periods are 4, 8, 12 or 16 ticks. Lamps are passive indicators. Timing and history restart on import and undo.

This is an independent teaching tool with original graphics. It does not emulate Minecraft block updates, vanilla piston timing, vertical piston motion, repeater locking, torch burnout or quasi-connectivity. Vias, clocks and directional inverters are abstractions. No schematic import or export. Not affiliated with Mojang or Microsoft.

## Development

Open `index.html` directly or serve this directory as a static site. Run `node test.js` to check the engine. No build step.

- `engine.js` — discrete logic and validated circuit codec
- `studio.js` — projection, rendering, editor and persistence
- `style.css` — responsive layout

When reporting a bug, include a circuit URL, the tick where the issue appears and what you expected to happen.
