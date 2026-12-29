# Redstone Studio · Java Workbench

[Open the 3D workbench](https://wamblingshoe.github.io/Redstone-Studio/) · [Pulse staircase](https://wamblingshoe.github.io/Redstone-Studio/?build=0) · [Piston lift](https://wamblingshoe.github.io/Redstone-Studio/?build=2) · [Progress](PROGRESS.md)

A browser-based redstone prototyping tool with **Minecraft Java Edition 26.4.1** as the default profile. Build by clicking block faces, inspect signals at game-tick resolution and transfer supported layouts using a structure or Litematica file. English and Spanish. No account, external assets or server needed.

**Experimental simulation.** This is an independent approximation, not the Java Edition engine. Use a test world to verify timing-sensitive circuits. No affiliation with Mojang or Microsoft. All materials are original procedural drawings.

## Studio 13.1 · test different input loads

In **Throughput**, expand **Try a different load**. Pick a single inventory, an item and a quantity. The test replaces its contents in a temporary copy. Paired chests and crafting grids are excluded. In the [compactor](https://wamblingshoe.github.io/Redstone-Studio/?build=19&java=26.4.1), try 80, 81 and 243 gold nuggets, or 162 iron nuggets. Start from the untouched design to reproduce the included tests.

## Studio 13 · automatic crafting

[Open the gold compactor](https://wamblingshoe.github.io/Redstone-Studio/?build=19&java=26.4.1) · [Blank Java 1.21 workspace](https://wamblingshoe.github.io/Redstone-Studio/?build=6&java=1.21)

**En español** abre la [compactadora](https://wamblingshoe.github.io/Redstone-Studio/?build=19&java=26.4.1) y pulsa **Caudal → Ejecutar prueba**. La prueba de 720 ticks incluye los dos fabricadores y la tolva que los conecta. Pulsa **Iniciar fabricación** para seguir el circuito en vivo. Las cuadrículas A y B abren los inventarios. Los otros dos fabricadores tienen las nueve ranuras bloqueadas y sirven de referencia para los comparadores.

- Choose **Throughput → Run test** before starting the live input. The supplied 81 nuggets become nine ingots, then one gold block. With the stock arrangement, the simulator produces the last ingot at tick 655 and the block at tick 669. See the production timeline or export the CSV to check the ingredients and any uncollected output.
- **Recipes and slots** lets you load one batch from 59 supported layouts into the draft. It replaces the draft and disables unused slots. Select **Apply** to commit or **Cancel** to leave the machine unchanged. Hoppers fill empty slots first and then the smallest matching stack. A pulse schedules one attempt after four game ticks. Each occupied or disabled slot adds one comparator point.
- The model supports 73 plain inventory items. Output without storage is recorded as ejected and removed from the model. There is no item-entity recovery. Recipe alternatives such as different plank species, custom recipes and historical recipe changes are outside the current set. The test clock and timings are internal simulator results. Verify your build in a Java test world.
- References include the [Java 1.21 release notes](https://www.minecraft.net/en-us/article/minecraft-java-edition-1-21), [crafter behavior](https://minecraft.wiki/w/Crafter) and [block entity data](https://minecraft.wiki/w/Block_entity_format).

## Try a storage system in one minute

[Open the triple sorter](https://wamblingshoe.github.io/Redstone-Studio/?build=15&java=26.4.1) and choose **Throughput → Run test**. At the default 400 game ticks the four destination barrels should gain **8 iron, 7 gold, 6 diamonds and 5 stone**. The report counts the filter stock too. Click a destination to find it in 3D.

En español, abre el [clasificador triple](https://wamblingshoe.github.io/Redstone-Studio/?build=15&java=26.4.1) y pulsa **Caudal → Ejecutar prueba**. Para verlo en directo, pulsa **Iniciar clasificación** en el inspector. Con **Plano** puedes introducir las coordenadas del mundo y marcar las piezas que ya has colocado.

## Studio 12.1 · reusable circuits

- **Sandbox** makes a temporary copy with independent edits and history. **Return** restores the starting tick, including pending events, inventories and probes. **Keep trial** applies it as one undoable edit. Temporary changes disappear on reload. Interacting with the controls of an unedited example leaves your autosave untouched. Structural edits in the normal editor still autosave.
- **Modules** stores a whole circuit or a two-corner selection in this browser. Include supports and both halves of multipart blocks. Pick a template or saved module, choose the destination, rotate or mirror and place. Reuse the same module until you exit paste mode.
- In the inspector, flip slabs and straight stairs to use their flat top as a wire support. Double slabs use two material units. Panes and bars connect to adjacent faces. [Wire support](https://minecraft.wiki/w/Redstone_Dust) and [vertical transmission](https://minecraft.wiki/w/Redstone_circuits/Transmission) are modeled approximately. Verify critical designs in game.
- At rest the timeline can share unchanged snapshots without redrawing the entire scene. The UI test compares signals and encoded states against full stepping on every sample.

## Studio 12 · build and debug

[Triple sorter](https://wamblingshoe.github.io/Redstone-Studio/?build=15&java=26.4.1) · [4-bit countdown](https://wamblingshoe.github.io/Redstone-Studio/?build=16&java=26.4.1) · [2×2 piston door](https://wamblingshoe.github.io/Redstone-Studio/?build=17&java=26.4.1) · [Signal meter](https://wamblingshoe.github.io/Redstone-Studio/?build=18&java=26.4.1)

- Try **Throughput** in the triple sorter. Toggle the input in the test and run 400 ticks. The expected outputs are 8 iron, 7 gold, 6 diamonds and 5 overflow. Transfers run on a worker copy. Rates include idle time. Open the two CSV reports to distinguish items stored from transfers between cells.
- Place two matching chests side by side facing the same way to create a double chest. Both halves share the comparator reading and the 54-slot editor.
- **I** inspects without toggling. **G** draws dust or material paths. Hold Shift to flip the bend. **V** shows directions, probes and changes. **Changes** takes you back to a recorded event. **B** opens an assembly plan with your Java coordinates, a checklist and a CSV. Set the minimum corner first. The plan excludes the stone foundation and generated upper door halves. Build supports before powering.
- Import via **Projects**. Structures, multi-region Litematica and Sponge v2/v3 .schem are supported for compatible builds within 32 × 24 × 32. Export .schem uses [Sponge v3](https://github.com/SpongePowered/Schematic-Specification/blob/master/versions/schematic-3.md). Occupied region collisions, entities, invalid inventories and unsupported states may prevent import. Model properties are retained when possible. Always keep your original file. These exports do not preserve arbitrary block entity data, biomes, scheduled events, world offsets or all state transformations.
- Run `node transfer-test.cjs` alongside the four suites below for storage, imported state, multi-region and Sponge tests. Older sections describe previous releases.

## Studio 11 · block families and local materials

[Try the mechanism lab](https://wamblingshoe.github.io/Redstone-Studio/?build=13&java=26.4.1) · [Test straight rails](https://wamblingshoe.github.io/Redstone-Studio/?build=14&java=26.4.1)

Use **Send diamond** to transfer one item to the chest. Try the pressure plate, iron door, wooden button, oxidized bulb and composter. In the rail demo, simulate a cart and toggle the lever. Select **Projects → Local textures** for an optional Java ZIP or version JAR you own. The browser reads PNG files locally and uses the first frame. The loader only handles standard block texture paths, with partial material matching and original art for unmatched faces. It ignores custom models, shaders and other assets. Reloading clears the pack. Try Cobalt to test a built-in 12-texture ZIP without selecting a local file. No file is uploaded or run.

In Java 26.4.1 the editor lists 412 workbench types with different levels of support, 893 model-only IDs and 6 technical entries. The counts include variants and simple geometry such as straight stairs. Features include timed buttons, manual pressure plates, straight powered and detector rails, linked door halves, gates, trapdoors, chest and shulker inventories, dropper transfers into adjacent inventories, copper bulb states, manual daylight levels, notes, analog containers and approximate falling blocks. Tune a note once to enable audio. Front-facing dispensers track inventory and trigger timing. Entities, actual projectile emission, curved rails, full fluid physics, arbitrary recipes and exact update order remain outside this model. Dropper slot selection uses a deterministic first transferable stack. Old single-cell doors from Studio 10 should be placed again for paired halves.

## Studio 10 · Java block explorer

[Empty world in 1.7.10](https://wamblingshoe.github.io/Redstone-Studio/?build=6&java=1.7.10) · [1.20.1](https://wamblingshoe.github.io/Redstone-Studio/?build=6&java=1.20.1) · [26.4.1](https://wamblingshoe.github.io/Redstone-Studio/?build=6&java=26.4.1)

Open **Catalog** above the quick palette to browse all IDs, including technical states. Filter by channel and version, compare added or missing IDs with the current world, switch in place or start an empty world with undo. Type an exact ID like `minecraft:pale_oak_log` or keywords such as `diamante` in the sidebar. The quick palette prioritizes the 26 original types. Model-only blocks are schematic models with original procedural materials, approximate geometry, default state and limited solid support. These have no dedicated behavior. Air, piston heads and moving pistons are technical states. Place redstone wall torches using the torch on a side face.

The offline index follows the [Java launcher manifest](https://piston-meta.mojang.com/mc/game/version_manifest_v2.json) through 26.4.1. It covers the 936 entries in this manifest snapshot (105 release, 770 snapshot including prereleases, 26 old beta, 35 old alpha). It excludes builds absent from the launcher. 482 profiles use direct block ID lists, including every stable release from 1.13. Stable palettes exclude known feature-flag additions in 1.19.3–4, 1.20.3–6 and 1.21.2–3. Test registries can include experiments. The 454 profiles marked ≈ are estimates. Old metadata variants use normalized names, nearby builds share palettes where data is missing, and special editions, early builds, name changes and individual snapshot boundaries can be incomplete.

The compact registry stores only names, version facts and palette differences. Sources include [mcmeta registries](https://github.com/misode/mcmeta), [minecraft-data numeric mappings and 1.13 names](https://github.com/PrismarineJS/minecraft-data) and [supplemental blockstate filenames](https://github.com/InventivetalentDev/minecraft-assets). No game textures or game code are included.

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

Select a release in the header. Each project keeps its profile in JSON and share links. Older unversioned designs open as 1.20.1. Incompatible changes are refused without removing blocks. All builds share an approximate simulation core. JSON and PNG are available for historical profiles. Structure and Litematic transfers require a known DataVersion. Model-only imports with unsupported block entity data are rejected to prevent silent loss.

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
- Import accepts one or more Litematica regions, positive or negative extents, within 32 × 24 × 32, supported block states only. The reader bounds input size and rejects unsupported block types. Imported coordinates are centered in X/Z and start at Y 0. No entity, arbitrary block entity or scheduled tick preservation. The reader checks DataVersion against the registry. Barrels and hoppers keep exact slot positions for 73 plain item types with stack sizes 1, 16 or 64. The importer rejects unsupported item IDs and custom components. Schematic placement alone may not restore contents.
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

Run `node transfer-test.cjs`, `node mechanics-test.cjs`, `node check.cjs`, `node catalog-test.cjs` and `node ui-test.cjs` with Node 22+ for engine, file and input regression checks. Codec tests cover 120 compressed round trips, including sparse mixed inventories in four profiles. These are internal checks, not in-game certification. For reproducible parity reports include a native JSON, Java version, orientation, game tick and expected versus observed output.

Try the [interactive quasi-connectivity lab](https://wamblingshoe.github.io/Redstone-Studio/?build=5). Toggle the lever, add the side stone, turn off the lever and remove the stone. The two traces show lever power and piston extension. Pause and step to inspect pending events.

Reference material: [block updates](https://techmcdocs.github.io/pages/GameMechanics/BlockUpdates/), [scheduled tick priority](https://minecraft.wiki/w/Tick), [Redstone mechanics](https://minecraft.wiki/w/Redstone_mechanics), [dust](https://minecraft.wiki/w/Redstone_Dust), [repeaters](https://minecraft.wiki/w/Redstone_Repeater), [quasi-connectivity](https://minecraft.wiki/w/Tutorial:Quasi-connectivity), [Litematic format](https://github.com/SmylerMC/litemapy/blob/master/docs/source/litematics.rst).

## Legacy designs

[Archived Aurora source](https://github.com/WamblingShoe/Redstone-Studio/tree/archive/aurora-4.1) remains available. Download its ZIP, extract and open its index locally. Load the old JSON there. The Java editor keeps separate storage and exposes downloads of prior local saves under Projects. Old links offer a JSON download. Virtual vias, inverters and clock components have no automatic one-to-one translation.
