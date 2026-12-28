# Redstone Studio · Java Workbench

[Open the 3D workbench](https://wamblingshoe.github.io/Redstone-Studio/) · [Pulse staircase](https://wamblingshoe.github.io/Redstone-Studio/?build=0) · [Piston lift](https://wamblingshoe.github.io/Redstone-Studio/?build=2) · [Progress](PROGRESS.md)

A browser-based redstone prototyping tool with **Minecraft Java Edition 26.4.1** as the default profile. Build by clicking block faces, inspect signals at game-tick resolution and transfer supported layouts using a structure or Litematica file. English and Spanish. No account, external assets or server needed.

**Experimental simulation.** This is an independent approximation, not the Java Edition engine. Use a test world to verify timing-sensitive circuits. No affiliation with Mojang or Microsoft. All materials are original procedural drawings.

## Studio 9 · circuit lab

[Open the AND gate](https://wamblingshoe.github.io/Redstone-Studio/?build=11&java=26.4.1). Open **Tests**, leave the lamp selected, enter **0001** and run. The two lever inputs are enumerated in binary order. A nonzero output counts as high. Each row forks the current simulation and samples after the chosen number of game ticks. Increase the interval for slow circuits. A passing table describes these samples only.

- **Tests** runs the truth table for up to five levers or applies a timed pulse to a switch in a separate worker. Select an output or the pinned probes. With no stimulus, record the circuit running freely. Export samples as CSV.
- **Signals** displays recent traces with period, last complete pulse width, high percentage and edges. Select a row to rewind. A period requires three equally spaced rising edges.
- **Review** locates possible issues including depleted dust lines, open inputs, locked hoppers, blocked pistons and burned torches. Inspect each observation in context.
- **Build guide** offsets coordinates to a world origin, filters by height and lists relevant settings, supports and container contents. Check mounting order before powering. The first 500 rows appear on screen. CSV includes all rows in the selected range.
- **Materials** includes stored items separately from placed parts and computes whole stacks and remainders. Fixed floor excluded.
- **3D edit** fills empty space, builds a shell, replaces a material or repeats a module with spacing. Specify two corners with Select or coordinates. Collisions and unsupported parts cancel the whole operation. Undo reverts the entire batch.
- Search by localized name or identifier using **/**. Alt-click to pick a block and its orientation. Use the camera menu for seven fixed angles. History keeps up to 12 previous local autosaves within a size budget. Download JSON for durable backups.

Try [stack sizes](https://wamblingshoe.github.io/Redstone-Studio/?build=12) to compare stone, ender pearls and minecarts. The comparator measures [relative fullness](https://techmcdocs.github.io/pages/GameMechanics/ComparatorSignalStrength/). The 41 + 4 preset is available for 64-stack items only.

## Java profiles

Select a release in the header. Each project keeps its profile in JSON and share links. Older unversioned designs open as 1.20.1. Incompatible changes are refused without removing blocks. All builds share an approximate simulation core. Version profiles cover these tested differences, not every patch or engine change.

| Java | DataVersion | Available in the editor |
| --- | ---: | --- |
| 1.20.1 | 3465 | Original palette plus hopper. Legacy byte Count for stored items |
| 1.21.11 | 4671 | Adds copper bulb memory and modern integer count |
| 26.2 | 4903 | Adds sulfur and cinnabar |
| 26.4.1 | 5141 | Adds snow bricks |

Try [hopper transport](https://wamblingshoe.github.io/Redstone-Studio/?build=8&java=26.4.1) or [copper memory](https://wamblingshoe.github.io/Redstone-Studio/?build=9&java=26.4.1). Unlock the hopper to move stone from the top barrel to the side barrel. Select a container to edit the exact count. Hoppers push then pull one item with an eight-game-tick cooldown. R cycles through four sides and down. A rising input toggles the bulb. A comparator reads 15 while lit.

Release references include [26.4.1](https://www.minecraft.net/en-us/article/minecraft-java-edition-26-4-1), [26.4](https://www.minecraft.net/en-us/article/minecraft-java-edition-26-4), [26.2](https://www.minecraft.net/en-us/article/minecraft-java-edition-26-2), [1.21](https://www.minecraft.net/en-us/article/minecraft-java-edition-1-21) and [hopper mechanics](https://minecraft.wiki/w/Hopper).

## Iron sorter

[Run the sorter](https://wamblingshoe.github.io/Redstone-Studio/?build=10&java=26.4.1). Start input and follow the comparator, torch and output traces. The hopper in the middle holds 41 iron ingots and one stick in each remaining slot. When a matching ingot enters, the comparator goes from 2 to 3, unlocking the extraction hopper. That hopper starts and ends with one buffered ingot. The demo separates 12 iron ingots from five gold ingots and three diamonds. Keep sticks out of the input because they match the filler.

Choose Use, click a hopper or barrel, then Edit slots. Select a slot, item and quantity. Apply commits the draft as one undoable edit. Filter 41 + 4 replaces the entire draft using the selected item and four fillers. The quick stone control only appears for compact stone stacks or empty inventories. See the [hopper sorter reference](https://minecraft.wiki/w/Tutorial:Hopper).

## First build

1. Choose **Empty world**. Click the stone ground to place a block. Click another face to attach a lever or a redstone torch. Aim repeaters, comparators, pistons and observers with R before placing. R denotes the output direction. Observer eyes look in the opposite direction.
2. Select **Use** to toggle, change delay, switch comparator mode or simulate a target hit. Right-click removes a block. An unsupported attachment breaks.
3. Drag to orbit, Shift-drag to pan and scroll to zoom. F frames the build. The height cutoff only changes visibility. The world spans X/Z −16…15, Y 0…23 above a fixed stone base.
4. Pin three signals, use Watch to pause when a cell changes, or scrub the recent timeline. Space pauses. Comma and period step backward and forward. One redstone tick is two game ticks. History holds up to 128 ticks, fewer for large builds.
5. Press S, pick two opposite corners of a box, then copy or cut. Choose the destination face, rotate or mirror and confirm. Occupied cells, missing supports and incomplete piston heads are rejected.
6. Save a named project or export JSON before clearing browser data. Share embeds the build in the URL fragment. Treat the URL as a public copy. Clipboard, local saves and export contain layout and configuration, not scheduled events or complete simulation history.

## Transfer

- **.litematic** — gzip NBT, version 6, subversion 1, data version matching the selected profile. Put the file in the instance's schematics directory. Load as a schematic, check orientation and rebuild in creative first.
- **.nbt** — gzip Java structure. Load in a creative test world with a structure block. Unspecified positions are omitted. Include the optional foundation when the circuit needs ground support.
- **.json** — native design. Use this to retain the editor's exact positions and settings.
- Import accepts a single region, positive or negative extents, within 32 × 24 × 32, supported block states only. The reader bounds input size and rejects unsupported block types. Imported coordinates are centered in X/Z and start at Y 0. No entity, arbitrary block entity or scheduled tick preservation. Only the four listed DataVersion values are supported. Barrels and hoppers keep exact slot positions for 28 plain item types with stack sizes 1, 16 or 64. The importer rejects unsupported item IDs and custom components. Schematic placement alone may not restore contents.
- A design at the 24-block height limit may become 25 blocks tall with a foundation. Disable the foundation for reimport. Retract pistons before exporting if you want to rebuild from rest.

## Current fidelity

| System | Implemented | Not guaranteed |
| --- | --- | --- |
| Power | Dust shapes, ramps, attenuation, support, strong and weak power, torches and burnout | All shape and update-order edge cases |
| Timing | Repeater delay and side lock, comparators, lamps, buttons, observer pulses | Scheduled tick priorities, sub-tick interactions and instant circuits |
| Mechanics | Six-axis pistons, sticky retraction, adhesion, 12-block limit, quasi-power input | Exact neighbor notifications, collisions between moving assemblies, zero-tick behavior and block events |
| Other | Hopper and barrel slots, comparator levels, copper memory, simulated arrow hits | Other items, custom tags, item entities, exact hopper chain timing, projectiles, chunks, fluids, mobs and unsupported blocks |

The simulator recomputes power across a discrete grid. Pistons sample power separately from neighbor notifications. A change to remote quasi-power can leave a piston waiting until a local update. The detector compares six neighboring states and can miss transient changes. Scheduled events use diode priority and scheduling order, with approximate ties. Observer detection is sampled. Piston movement is displayed across two game ticks. Logical occupancy changes at the start of motion. Do not rely on this tool alone to validate storage systems, farms, flying machines or synchronization.

## Verification

Run `node check.cjs` and `node ui-test.cjs` with Node 22+ for engine, file and input regression checks. Codec tests cover 28 compressed round trips, including sparse mixed inventories in four profiles. These are internal checks, not in-game certification. For reproducible parity reports include a native JSON, Java version, orientation, game tick and expected versus observed output.

Try the [interactive quasi-connectivity lab](https://wamblingshoe.github.io/Redstone-Studio/?build=5). Toggle the lever, add the side stone, turn off the lever and remove the stone. The two traces show lever power and piston extension. Pause and step to inspect pending events.

Reference material: [block updates](https://techmcdocs.github.io/pages/GameMechanics/BlockUpdates/), [scheduled tick priority](https://minecraft.wiki/w/Tick), [Redstone mechanics](https://minecraft.wiki/w/Redstone_mechanics), [dust](https://minecraft.wiki/w/Redstone_Dust), [repeaters](https://minecraft.wiki/w/Redstone_Repeater), [quasi-connectivity](https://minecraft.wiki/w/Tutorial:Quasi-connectivity), [Litematic format](https://github.com/SmylerMC/litemapy/blob/master/docs/source/litematics.rst).

## Legacy designs

[Archived Aurora source](https://github.com/WamblingShoe/Redstone-Studio/tree/archive/aurora-4.1) remains available. Download its ZIP, extract and open its index locally. Load the old JSON there. The Java editor keeps separate storage and exposes downloads of prior local saves under Projects. Old links offer a JSON download. Virtual vias, inverters and clock components have no automatic one-to-one translation.
