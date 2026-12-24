# Changelog

All notable changes to this mod are recorded here. One section per release; the
version matches `MOD_VERSION` in `loader.js` and the version in
`evejs-launcher.mod.json`.

## 1.1.12 - 2026-12-24

**EveJS 261223.2 compatibility + obsolete slow-restart warnings removed.**

- 261223.2 optimised the Skyhook scene/bootstrap path. The old `###WARNING###`
  slow-restart notices are removed: `/ash help`, the region-anchor start reply and
  the completed region-run summary no longer warn about a slow next boot and no
  longer recommend a restart. The docked/online gate for region runs stays
  (refusal and abort messages still use the warning framing). Suite 149/149.
- 261223.2 rewrote many server files from CRLF to LF. Comparing content modulo
  line endings: 16 of the 20 vendor files inspected for this mod are identical,
  including `chatRuntime`, `chatHub`, `sessionRegistry`, `sovModernState`,
  `sovSystemRules`, `structureState`, `structureLocation`, `planetOrbitalState`,
  `warpInPointParity`, `identityAllocator`, `worldData`, `space/runtime.js` and
  its `dynamicEntities` / `sceneDisposal` / `sceneRegistry` mixins.
- Four files carry real additions: `chatCommands.js` adds a GM `/nuke` command
  (an entry in `AVAILABLE_SLASH_COMMANDS` and `COMMANDS_HELP_TEXT`, plus one
  dispatcher branch); its exported functions and both arrays are still plain
  writable properties, so the `/ash` overlay still installs. `characterState.js`
  adds implant/booster signature data around `writeCharacterRecord`;
  `itemStore.js` adds dogma-change bookkeeping and idempotent grant-receipt
  cleanup; `gameStore/index.js` adds transient-path handling. None of the
  functions or 13 runtime vendor entry points this mod uses was removed or
  changed in contract. Suite 149/149; loader/installer/helper unchanged.
- `compatibility.evejsVersions` now also lists `261223.2`.
- No server source edit; only the obsolete warning text and docs changed.

## 1.1.11 - 2026-12-02

**Compatibility only: re-checked against EveJS 261130.2.**

- Every vendor entry point this mod calls is still present in 261130.2, and the
  function bodies it relies on are byte-identical to 261126.2: the chat seams
  (`executeChatCommand` / `executeClientChatCommand`, `broadcastLocalMessage` /
  `sendChannelMessage`), `sovModernState` (`getSkyhook`, `listLocalSkyhooks`,
  `buildSkyhookGatewayState`, `requireSkyhookAccess`), `structureState`
  (`listStructuresForSystem`, `listStructures`), `planetOrbitalState` (orbital
  reads/ensure/mark-destroyed), `space/runtime.js` (prototype assembly plus
  `ensureScene` / `spawnDynamicInventoryEntity` / `destroyDynamicInventoryEntity`
  / `isSolarSystemSceneLoaded` / `getSceneByDescriptor`), `identityAllocator`,
  `itemStore`, `characterState` and `gameStore.read`.
- The two chat callers still route through the same seams: the client dispatcher
  still exports `executeClientChatCommand` (an array `COMMANDS_HELP_TEXT` stays
  writable), and `xmppStubServer` still turns a thrown `broadcastLocalMessage`
  into a sender-only system line.
- Suite 149/149; the loader, the installer and the launcher helper are unchanged.
- `compatibility.evejsVersions` now also lists `261130.2`.
- No behaviour change, no server source edit.

## 1.1.10 - 2026-11-29

**Compatibility only: re-checked against EveJS 261126.2.**

- Every vendor entry point this mod calls is still present in 261126.2: the chat
  seams (`executeChatCommand` / `executeClientChatCommand` and
  `broadcastLocalMessage` / `sendChannelMessage`), `sovModernState`
  (`getSkyhook`, `listLocalSkyhooks`), `space/runtime.js` (`ensureScene`,
  `spawnDynamicInventoryEntity`, `destroyDynamicInventoryEntity`,
  `isSolarSystemSceneLoaded`, `getSceneByDescriptor`), `warpInPointParity`,
  `structureState`, `planetOrbitalState`, `itemStore`, `identityAllocator`,
  `gameStore`, `sovSystemRules`, `sessionRegistry` and `structureLocation`.
- The two chat callers still route through the same seams: the client dispatcher
  still exports `executeClientChatCommand`, and `xmppStubServer` still turns a
  thrown `broadcastLocalMessage` into a sender-only system line.
- Suite 149/149; the loader, the installer and the launcher helper are unchanged.
- `compatibility.evejsVersions` now also lists `261126.2`.
- No behaviour change, no server source edit.

## 1.1.9 - 2026-11-18

**Live fix: the launcher helper spoke the wrong protocol.**

- The launcher's helper protocol value is the string `evejs_launcher_mod_v1` and
  its reply states are `ready`, `pending` and `failed`. 1.1.8 replied with the
  integer `1` and used `error` for failures, so every helper action was rejected
  with "The helper reply does not match this request and protocol." and the mod
  could not be installed at all (the launcher asked for it to be removed).
- The helper now answers with the exact protocol string and the three allowed
  states. A test drives the real CLI (`node launcher/helper.js --request
  <file> --result <file>`) and asserts the reply keys, protocol, request id and
  state, so a drift in either constant fails the suite.
- No gameplay change.

## 1.1.8 - 2026-11-17

**Third-party launcher metadata: the package is accepted again, and it offers updates.**

- The launcher validates `description` as plain text of at most 1000 characters;
  1.1.7 shipped 2,972 and was reported as
  `Description must be bounded plain text` (the mod could not be imported at
  all). The description is now 982 characters; the long details stay in this
  README and MANUAL.md.
- No behaviour change and no payload changes beyond the manifest; the update,
  settings and helper contracts are unchanged.

## 1.1.7 - 2026-11-17

**Live fix: 261115.2 moved client slash commands behind `executeClientChatCommand`.**

- 261115.2 added `executeClientChatCommand` in `chatCommands.js`: `slashService`,
  `lscService` and `xmppStubServer` now call it instead of `executeChatCommand`, and
  it gates player commands against an allowlist before delegating. The 1.1.6
  overlay only wrapped `executeChatCommand`, so `/ash` never reached it: the gate
  refused it as "not a player command" and the reply was swallowed.
- The overlay now wraps **both** exports (`executeChatCommand` and, when present,
  `executeClientChatCommand`), so `/ash` is handled before the gate and every other
  command still goes through the vendor gate untouched. `!ash` is unaffected.
- Log line per command unchanged: `/ash <args>: N chars, delivered via chat-hub`.

## 1.1.6 - 2026-11-16

**Compatibility only: re-checked against EveJS 261115.2.**

- Every vendor entry point this mod calls is still present in 261115.2: the chat
  seams (`executeChatCommand`, `broadcastLocalMessage`/`sendChannelMessage`),
  `sovModernState` (`getSkyhook`, `listLocalSkyhooks`, same destroyed-row
  semantics - the module is byte-identical to 261108.1), `space/runtime.js`
  (`runtimeExports`, `destroyDynamicInventoryEntity`), `warpInPointParity`,
  `structureState`, `planetOrbitalState` and `itemStore`. The live-tree test
  passes unchanged (147/147).
- `compatibility.evejsVersions` now also lists `261115.2`.
- No behaviour change, no server source edit.

## 1.1.5 - 2026-11-09

**Live fix, round two: 1.1.4's direct path did not render - use the vendor's `/help` path.**

- 1.1.4 delivered through `xmppStubServer.sendSessionSystemMessage(session, msg, null)`
  (the client's last room). The log showed `delivered via direct`, but the client
  rendered nothing, while the vendor's own `/help` reply (chatHub + Local channel) did
  render in the same session.
- Replies and follow-ups now go through `chatHub.sendSystemMessage(session, msg, null)`:
  the exact path `/help` uses. The client-supplied feedback channel is ignored - 1.1.3
  passed it through and the reply never rendered.
- Log line per command: `/ash <args>: N chars, delivered via chat-hub`.
- No change to planning, deployment or the remove path.

## 1.1.4 - 2026-11-09

**Live fix: `/ash` replies and region-run progress were invisible while docked.**

- Every `/ash` reply and every paced follow-up (countdown tick, per-system result,
  summary) was delivered to the Local chat room through the vendor hub. A pilot docked
  at a structure with no Local window open saw nothing: the command itself ran (68
  Skyhooks were deployed in the live run) but the client displayed no reply and no
  progress.
- Replies and follow-ups now go straight to the client's own chat connection
  (`xmppStubServer.sendSessionSystemMessage` with the client's last room), with the
  vendor hub and the Local broadcaster kept as fallbacks.
- The loader logs one line per `/ash` command (`/ash <args>: <n> chars, delivered via
  direct|hub|none`) so a delivery problem is visible in `docker compose logs`.
- No change to planning, deployment or the remove path.

## 1.1.3 - 2026-11-09

**Compatibility with EveJS 261108.1: the ledger tombstone is gone, the orbital one stays.**

- 261108.1 removed `sovModernState.destroySkyhooks` (and `acquireSkyhooks`), so the
  second step of the removal sequence no longer exists. The mod now detects the
  export and retires a Skyhook from the orbital tombstone alone, the same shape the
  vendor's own `skyhookCleanup.retireSkyhook` uses. The reply says which path ran -
  on 261108.1 it reads "ledger row retired with the orbital tombstone".
- Every other vendor entry point the mod calls is still present in 261108.1; the
  live-tree test verifies each one, including `destroyDynamicInventoryEntity`.
- `compatibility.evejsVersions` now lists `261018.1`, `261028.1` and `261108.1`.
- No behaviour change on 261018.1 or 261028.1.

## 1.1.2 - 2026-10-29

**Fix the help/error placeholders that the chat client swallowed.**

- Chat renders `<systemID>`, `<regionID>`, `<skyhookID>`, `<planet name>` and
  `<value>` as unknown HTML tags, so `/ash help` showed broken examples such as
  `/ash remove |""` and `/ash anchor here|system |region`.
- Those placeholders are now plain words (`SYSTEMID`, `REGIONID`, `SKYHOOKID`,
  `PLANET NAME`, `VALUE`); no command syntax changed.
- Compatibility with 261028.1 is unchanged.
## 1.1.1 - 2026-10-29

**Compatibility only: re-checked against EveJS 261028.1.**

- All vendor modules the mod calls still exist with unchanged signatures; the
  functions it uses in `sovModernState`, `itemStore`, `planetOrbitalState`,
  `structureState`, `characterState` and `sessionRegistry` are byte-identical to
  261018.1, and `chatCommands`/`chatRuntime` keep the same overlay seams.
- `compatibility.evejsVersions` now lists `261018.1` and `261028.1`.
- No behaviour change, no server source edit; an in-game smoke test is still
  recommended after installation.
## 1.1.0 - 2026-10-20

**Re-anchored on EveJS 261018.1, where the sovereignty ledger no longer has a free
per-planet slot.**

- **The synthetic `SKYHOOK_ITEM_ID_OFFSET + planetID` slot is gone from the vendor.**
  261018.1 derives ledger rows from orbitals that carry `deployedItem` and retires
  every row it cannot derive, so the mod's slot probe, its "free (game-created
  slot)" status text and its slot-keyed tombstone wording were dead code. Any
  ledger row that is not destroyed is now occupancy; a claimed planet with nothing
  on it simply has no row and is `free`.
- **The ownership gate no longer loses the claim in an empty system.** With no
  slots there is no ledger row to read the owner from, so
  `requireClaimedSystemOwnership` now falls back to the system's own sovereignty
  row (`gameStore.read("sovereignty", "/systems/<id>")`). Only a system with no row
  at all is unclaimed.
- **Removal writes the ledger tombstone before it deletes the item row.** The
  ledger is derived from the live item on 261018.1, so the old order (entity, then
  ledger) made the tombstone a no-op. The reply's `ledger tombstoned` flag is
  accurate again.
- **A deploy now verifies the ledger row.** After `ensureOrbitalForItem` the mod
  reads `getSkyhook(itemID)` back; a refused read logs a loud error instead of
  reporting a clean deploy, because 261018.1 only derives a row when the item still
  matches its orbital exactly.
- **Docker installs keep `mods/` in the build context.** 261018.1's `.dockerignore`
  is `**` plus an allowlist that does not mention `mods/`, and the image is built
  with `COPY . .`, so the installer now adds `!mods/` and `!mods/**` (idempotent,
  backed up, left in place on uninstall).
- **Region anchors require the caller to be docked and online.** A region run
  refuses to start otherwise, and polls both on every countdown tick and before
  every system: undock, log off or relog and the run stops immediately - the
  systems already finished stay committed and verified. This is a safety gate,
  not a formality: the run's cost lands on the next server boot, and that boot
  must happen while the operator is docked and watching. A single system
  (`anchor here` / `anchor system <id>`) is a handful of Skyhooks and stays
  ungated, so it still runs from anywhere.
- **The replies explain the slow restart, in `###WARNING###` blocks.** Every
  region anchor start says the first restart will be slow (the vendor initialises
  each new Skyhook's raid/silo record on that boot, one at a time, seconds each),
  and every completed region run recommends restarting the game server once
  yourself while docked; `/ash` and `/ash help` carry the same explanation.
- Verified with the development suite at **143/143 PASS**, including the live-tree
  probes against 261018.1.

### Known upstream cost: a region full of Skyhooks slows the game down

This is a property of EveJS 261018.1 itself, not of this mod's code. It is
measured on a live server (917 Skyhooks in 108 systems), and it is the reason the
mod says so in every anchor reply:

- **The first restart after a region anchor is slow.** Each new Skyhook has no
  raid/silo record, so on that boot the vendor runs
  `ensureSilo(initializeRecord(record))` for every one of them, one at a time
  (`server/src/services/sovereignty/skyhookRaidRuntime.js:536/543`), each with its
  own synchronous flush. Measured: **24 min 42 s** for 917 Skyhooks. It is not a
  hang, and later restarts are fast again - after that boot every row has its
  `raid`/`siloID` (measured: 917/917).
- **Jumping and undocking get slower as a system fills up.** Every scene entry
  re-hydrates that system's items and orbitals
  (`server/src/space/runtime/solarSystemScene.js:253/261-299`), and the client
  bind waits for it (`server/src/services/ship/beyonceService.js:4431-4437`).
  Measured per transition in an anchored system: undock handler **1.7-2.4 s**,
  bind bootstrap **7.9-9.8 s** with 5-11 Skyhooks - roughly **0.6-0.9 s per
  Skyhook**. The same server is otherwise idle and healthy: **0.4 ms** median
  in-process `/health`, ~9% CPU.
- **Each Skyhook is three rows in `items`**: the Skyhook, its
  `Skyhook Reagent Silo` (group 4745, created by the vendor on boot) and one
  `item-custody` receipt row (typeID 81933). A 9-Skyhook system therefore holds
  37 item rows, all re-hydrated on every jump or undock.
- **What this mod does about it:** nothing, deliberately - it creates the
  Skyhooks through the vendor's own `createSpaceItemForOwner` and then does no
  background work at all (`tickScene` is a version check). The cost is in the
  vendor's scene bootstrap and first boot. The replies warn about the slow
  restart, region runs require you to be docked and online, and a single system
  stays cheap.

## 1.0.0 - 2026-10-02

First release.

- **`/ash anchor here|<systemID>`** (alias `/ash a`) deploys one Orbital Skyhook
  (typeID 81080) next to every planet in a solar system that does not already
  have one. No item is consumed, no ship is needed, and the caller does not have
  to be in the target system.
- **`/ash remove <skyhookID>`** (alias `/ash r`) destroys **one** Skyhook, named either
  by the id the scanner shows and `/ash status` uses, or by the name of the planet it
  orbits in quotes (`/ash remove "RYQC-I III"`). A planet name is resolved inside the
  caller's own system and only against the Skyhooks deployed there, so an operator can
  use the name they read off the screen instead of a number. An id must name a Skyhook
  this server knows (an orbital record, or a derived ledger row), and must not be a
  structure-shaped one - that case is reported instead of touched. The vendor's
  destruction sequence then runs for that one Skyhook - orbital tombstone, scene entity
  (which removes the `items` row), then the sovereignty ledger tombstone - and every
  refusal is text, never an exception: a name matching no planet, a planet with no
  Skyhook, an ambiguous name and an unknown id each get a sentence. Asking twice about
  the same Skyhook is answered gracefully.
- **`/ash unanchor here|<systemID>`** (alias `/ash ua`) destroys every Skyhook in a
  system, whoever deployed it, exactly as `/ash remove here` used to, with the same
  per-id sequence and the same reporting. `remove` no longer accepts a system, and
  `unanchor` no longer accepts an id; `/ash remove here` answers with a pointer to
  `/ash unanchor here`, and so does a bare system id.
- **The item-id counter is calibrated after a removal.** A removal deletes an `items`
  row, so the game's own "next item id" counter is re-synced once per command through
  the vendor's allocator: `getItemReferenceHighWaterMark()` is compared with the stored
  counter, and only when the counter is not above that mark is
  `reserveItemIDs(1)` called to force it forward (that call consumes an id, so it is
  never made when the counter is already correct). The mod never writes the identity
  table itself, and the reply carries one short clause -
  `item id counter: 9988400003304 (already ahead of the highest id)` or
  `raised to ... (was ..., highest id ...)`. If the allocator is unavailable the
  removal still happens, the clause is omitted, and a verbose run says why.
- **`/ash offset [<value>]`** (alias `/ash of`) reads or sets how far past a planet's
  landing point a Skyhook is placed. A bare number is kilometres (`5`), and either unit
  can be spelled out (`5km`, `5000m`); the reply always echoes metres and kilometres,
  and out-of-range or unparsable input is refused with text without changing anything.
  The value is written into **whichever configuration file is in force** - the launcher's
  `settings.json` when there is one, the installer's `config/autoSkyHookDeploy.json`
  otherwise - and that file is re-read on every command, so a change takes effect
  immediately and survives a restart with no restart flag and no image rebuild. A file
  that cannot be parsed is reported in text and never rewritten: the last good value
  stays in force.
- **`/ash anchor|unanchor region <regionID>` and `system <systemID>`** scope a command
  to a whole region or to one named system (`here` and a bare numeric id keep working).
  Which systems are workable is decided by the game's own
  `isSovereigntyClaimableSolarSystem` and never reimplemented: a single system in
  NPC/faction space (or high-sec/low-sec) is refused, those systems are skipped and named
  inside a region, and a region where every system is NPC space is refused.
- **A region command is paced and abortable.** Mass-creating structures can stall the
  server, so `region` announces a countdown (`regionCountdownSeconds`, default 15 s,
  ticking at 10 s and 5 s), then works **one system at a time**, verifies what that system
  wrote (item row present, position equal to the landing point plus the configured offset,
  live orbital record attached to the right planet), reports it
  (`MVUO-F: deployed 9, verified 9 at the landing point + 25000 m, 0 anomalies
  [1/40 systems done, 39 systems left, about 2 m 02 s remaining]`) and waits
  `regionStepDelayMs` (default 2000 ms) before the next one. A failing system
  is reported and the run continues. New `/ash stop` (`/ash st`) cancels during the
  countdown with nothing done, or ends the run after the system being worked has been
  finished and verified; one run exists per process, a second is refused with a pointer at
  it, and a server restart simply ends a run - nothing resumes half-way.
- **Reports are written in names, with progress and time left.** `describeSystemLabel`
  returns the vendor's own `solarSystemName` alone (no `(id)` suffix, falling back to
  `system <id>`), a region is named from the generated table in `lib/regionNames.js`
  (built from CCP's public ESI `universe/regions` endpoints on 2026-10-03, with
  `region <id>` as the unknown-id fallback), and every object is
  `orbital skyhook at <planet name>` rather than an item id. Every per-system line and
  the closing line carry `[X/N systems done, Y left, about <duration> remaining]`, with
  `Y` counting Skyhooks for an align run; `/ash status` prints the same bracket while a run
  is active. Distances read with thousands separated (`10,506 m`), and a raw item, system
  or region id no longer appears in any user-facing line - the one deliberate exception is
  the item-id counter clause after a removal, which is an instruction-shaped value rather
  than a label. A test walks every message the fixtures produce and fails on a bare id.
- **EveJS Launcher support**: the manifest now carries the `settings`, `updates` and
  `launcherApi` blocks, `settings.json` in the mod folder is a real configuration
  source (precedence **process environment > `settings.json` > config JSON > `.env` >
  default`), `launcher/helper.js` implements the helper protocol for all six
  capabilities, and `tools/build-package.js` + `tools/BuildPackage.bat` build
  `dist/EveJS-AutoSkyHookDeploy-<version>.zip`. The launcher path was derived from a working
  third-party package because no launcher and no schema document are available here, so it
  is **implemented but untested by us**; the assumptions are listed in
  `HOW-IT-WORKS.md` and `LAUNCHER.md`.
- **`/ash align [here|system <systemID>|region <regionID>]`** (alias `/ash al`) moves the
  Skyhooks already in the world onto the configured `offsetMeters` - the placement a fresh
  deploy would produce - because changing the offset only affects new deploys. The command is
  named `align`, spelled out or as `/ash al`; the earlier working name `reanchor` and its `ra`
  short form are not accepted and answer with a pointer at `align`. With no
  argument it covers every system that holds a Skyhook, including ones deployed by hand. Each
  move is written through the vendor's own `itemStore.updateInventoryItem` (never a direct
  store write), followed by `spaceRuntime.refreshInventoryBackedEntityPresentation` when the
  vendor exposes it, and verified by re-reading the row. It is paced exactly like a region run
  and `/ash stop` applies; a planet with no usable landing point and a missing item row are
  reported as skips, and a destroyed tombstone is counted as a marker rather than a skip (see
  the marker bullet below). Nothing is created or removed, so the item-id
  counter is untouched.
- **Region and align runs estimate their own time.** The countdown reply now carries a line
  such as `estimated 4 m 12 s: 85 systems, 612 planets, 84 x 2000 ms step delay, 15 s
  countdown (measured 48 ms per planet so far)`, and the final line reports the actual
  elapsed time against that estimate (`finished - 40 of 40 systems done, 0 left, in
  2 m 41 s (including the countdown; estimated 3 m 05 s; 49 ms per planet measured)`). The
  figures come from a process-level moving average of the real per-planet and per-system cost,
  so the first estimate is approximate and later ones are closer; the per-system lines use the
  same machinery over what is still outstanding, which is where their "about ... remaining"
  comes from. The countdown reply also carries a reminder to stay in game and not jump or log
  off until the run finishes.
- **Fixed: `/ash align` counted attempts as successes, and its moves were thrown away in a
  system whose scene was loaded.** Writing `spaceState.position` through
  `itemStore.updateInventoryItem` is right for an item nobody has realised, and a live test
  proved it: twelve systems nobody was in ended up at exactly `landingPoint + offsetMeters`. But
  in the system the operator was standing in, all ten Skyhooks were reported `moved` while every
  one of them was byte-identical in the store afterwards - `moved 10, verified 0`, with the ten
  `ANOMALY ... sits <n> m from the landing point` lines that made the failure visible. A
  realised entity is authoritative for its position, so a move now goes through the vendor's own
  authority first when the item is realised in a scene that is already loaded
  (`scene.setEntityPosition` - the scene is the clock in this vendor - falling back to
  `scene.positionAuthority.setEntityPosition`, `scenePositionAuthority.js:234`), reads it back to
  confirm, and then writes the store row. The counts are what the verification confirms rather
  than what was attempted - the system line reports `M orbital skyhooks moved (of A attempted), V
  verified at the landing point + <offset>, S skipped, K anomalies` - so a run can never claim
  `moved 10, verified 0` again. Verification reads the realised entity when there is one and the
  store row otherwise. The default `offsetMeters` also rose to **25,000 m (25 km)**, from 10,000.
- **Fixed: an align run no longer creates a scene, and no longer calls a clock that does not
  exist.** A live `/ash align region 10000063` reported all **40 of 40** systems as "in use
  (its scene is loaded)" with `0 ... moved ... 9 skipped` and moved nothing - while the operator
  was in exactly one system, and the region deploy they had run just before had deployed nothing
  at all ("all 9 planets already have a skyhook"). Two root causes, both verified against the
  vendor source: (1) the read path called `spaceRuntime.ensureScene(systemID)` for each system,
  and that call *creates and bootstraps* a scene (`sceneRegistry.js:149`) - so the mod itself
  loaded all 40 systems, realised their entities and then reported every one of them as realised
  and unmovable; (2) the move called `scene.clock.setEntityPosition(...)`, but there is no
  `scene.clock` in this vendor - `setEntityPosition` is a method of the scene itself
  (`solarSystemScene.js:140` installs `this.positionAuthority`, and the methods of
  `scene/clock.js` are mixed into `SolarSystemScene.prototype`), so the call was made on
  `undefined`, which is why every system "exposed no position authority". The align read/move
  path now asks the non-creating `spaceRuntime.isSolarSystemSceneLoaded(systemID)`
  (`sceneRegistry.js:56`, a registry read only), fetches the scene with the non-creating
  `getSceneByDescriptor` (`sceneDisposal.js:522`), and calls
  `scene.setEntityPosition(itemID, position, { reason, velocity: 0 })` - falling back to
  `scene.positionAuthority.setEntityPosition` - only when the item is realised in a scene that is
  already loaded. When no scene is loaded the move is the store write alone, the path that always
  worked, and no "in use" note is printed. That note is now accurate and reserved for a real
  loaded-scene refusal: `solar system <name>: its scene is loaded and would not accept the move;
  the vendor unloads an empty scene on its own, so try again later`. The deploy and removal paths
  keep their `ensureScene` calls (a fresh deploy must load the scene to spawn the entity, a
  removal must load it to destroy the entity), so a deploy or removal legitimately leaves a scene
  loaded for a while - which is exactly why an align run's move has to be correct on the scene
  itself. A test spies on the vendor runtime and fails if an align run calls `ensureScene` at all.
- **Fixed: a region run's follow-up messages could be dropped silently.** `deliverFollowUp`
  reached for a `targetMap` binding that exists only inside `install()`, so for a slash-only
  session - where the chatRuntime seam is never patched and no broadcaster has been captured -
  the lazy path threw a ReferenceError that its own try/catch swallowed, and every follow-up
  was lost. The run itself kept working systems for minutes while the operator saw no tick, no
  per-system report and no summary; only the release command (`/ash stop`) answered, which is
  exactly what the live test showed. Follow-ups now go through the **chat hub the command
  arrived on** (`chatHub.sendSystemMessage`, the same channel the command's reply uses) and
  fall back to the captured `broadcastLocalMessage`, with the chatRuntime filename held at
  module scope for the on-demand load. When neither can deliver, the failure is logged at error
  level and the run **aborts immediately** instead of stalling, and `/ash status` reports an
  active run (`run in progress: <kind> on <label>, <phase>, [X/N systems done, Y systems left,
  about <duration> remaining]`).
- **`/ash status [here|<systemID>]`** (alias `/ash s`) reads the system back per
  planet: live, free, or free over a destroyed skyhook (which is deployable).
- **Destroyed markers are counted, not listed, and are no longer called skips.** A record
  carrying `destroyed: true` is the marker that stops the vendor's bootstrap from re-creating
  a destroyed Skyhook (`sovModernState.js:713-718`), so no report prints an
  `is a destroyed tombstone` line per marker any more: an align system line carries its own
  `D destroyed markers` column above one `destroyed markers left alone: D (a destroyed
  skyhook stays destroyed until something is deployed on that planet again)` line, the
  closing summary reads `D destroyed markers left alone, skipped S`, and `/ash status`,
  `/ash remove` and `/ash unanchor` count them the same way - no id, no per-marker line, and
  no behaviour change: the markers are still never deleted, never cleared and never counted
  as failures.
- **`/ash help`** (alias `/ash h`).
- Every subcommand also works in ordinary chat as **`!ash ...`**, so a character
  without staff rights can drive the mod; the line is consumed before it is
  broadcast to the channel.
- **One live Skyhook per planet.** A planet that already has a live Skyhook, a
  structure-shaped Skyhook or a sovereignty ledger row for a real deployment is
  occupied and is skipped. Neither of the two things that look like occupancy is
  one: the free ledger slot a claimed system mints for an empty planet is the room
  a Skyhook goes in, so `/ash anchor` works in exactly the systems it exists for;
  and a **destroyed** Skyhook does not block a replacement (see the next bullet).
  Every deploy reply reports how many were deployed, how many were skipped as
  already present and how many went over a destroyed skyhook; a fully occupied
  system fails with a clear error instead of a silent success.
- **A destroyed Skyhook is replaceable.** Destroying an orbital Skyhook does not
  prevent a new one on that planet: the vendor's launch path has no uniqueness
  check, and `sovModernState.js:713-717` only stops the *bootstrap* from
  re-minting the default slot for a claimed planet. A destroyed orbital tombstone
  and a destroyed planet slot are therefore history, not a "no". The old record is
  never deleted and `destroyedAtMs` is never cleared (a standing invariant); the
  replacement gets its own item id beside it, the deploy reply counts it in its
  own column (`N over a destroyed skyhook`) and names the kind of record it found
  (`old orbital tombstone - kept as history`) without quoting its id, and
  `/ash status` reports the planet as
  `free (destroyed skyhook tombstone - a new one may be placed here)`. A planet is
  deployable again straight after `/ash remove`.
- Partly populated systems deploy only the missing planets; each Skyhook starts
  `ONLINING` with the vendor's own 60 s activation timer and settles to `IDLE` by
  itself.
- **Each Skyhook is placed on the planet's warp-in point** - the one deterministic
  spot a warp to that planet always lands on. The mod reads it from the game's own
  code: `getPlanetWarpInPoint` (`warpInPointParity.js:208`, seeded from the planet's
  itemID) via `getClientParityWarpInPoint` (`:256`), the same point the game appends
  to its structure deployment positions
  (`structureDeploymentPlacement.js:276-294`) and warps a player to
  (`warpCommands.js:523-528`). `position` is that point plus
  `unitVector(planet -> point) * offsetMeters`, `direction` is the
  unit vector from the planet's centre to the landing point - the landing point's
  deliberate small vertical component is kept, the offset does not move it, and
  `direction.y === 0` is now a property of the
  fallback only, not of the rule - and `targetPoint` is the position. A Skyhook at
  the planet's centre is inside the planet, which is why the centre was never an
  option.
- **`offsetMeters` (default 25,000 m = 25 km, range 0..100000) moves the Skyhook past
  the landing point, because warping in collided with its model.** A ship warping to
  a planet materialises exactly on that point, so a Skyhook placed there is a model in
  the ship's face; the offset puts it just beside the arrival spot, along the same
  bearing. `0` puts it exactly on the landing point. It applies to the warp-in branch
  only - the fallback placement has no landing point to keep clear of. Env
  `EVEJS_AUTO_SKYHOOK_DEPLOY_OFFSET_METERS`; the operator's in-game report
  ("everything is findable now, and it works") is where the jitter started; the default is
  now 25 km, because the structure is large and even 10 km left a warp landing against it.
- **`standoffMeters` and `orbitMargin` are the fallback placement's inputs.**
  They are used only when the game has no usable warp-in point for a body (the
  accessor is missing or threw, it answered `null`, the point is not a finite vector,
  or it coincides with the planet's centre - the vendor itself declines bodies under
  `MIN_WARP_IN_POINT_RADIUS` (90,000 m), asteroid belts and wrecks): the Skyhook then
  goes `planetRadius + beyondSurface` from the centre with
  `beyondSurface = Math.max(standoffMeters, planetRadius * orbitMargin)`,
  horizontally on the star-facing side. `standoffMeters` (env
  `EVEJS_AUTO_SKYHOOK_DEPLOY_STANDOFF_METERS`) is the floor, default **5,000,000 m
  (5,000 km)** beyond the surface, range 100,000..100,000,000 m
  (100 km..100,000 km) - the game's own static-scene orbitals use 100,000 m
  (100 km), which a live test showed is too close to interact with comfortably,
  while the operator's manual deployments from a ship sit 4,600,000-7,000,000 m
  beyond the surface (median 5,202,512 m). `orbitMargin` (env
  `EVEJS_AUTO_SKYHOOK_DEPLOY_ORBIT_MARGIN`) is how many planet radii above the
  surface the fallback goes - a float, default **1.0**, range 0..10 - and the larger
  of the two wins there. The planet radius is clamped to the vendor's 1,000 m floor
  in the fallback. The fallback direction is horizontal and star-facing, read from
  `worldData.getCelestialsForSystem` (rows with `kind === "sun"` or `groupID === 6`),
  never by parsing the celestials file; with no star row, an unreadable catalogue or
  a planet sitting on its star it is `+X`.
- **The earlier distance experiments were a red herring.** Two live tests went into
  a fixed standoff and then a planet-scaled one (`standoffMeters * orbitMargin`
  scaling, and a correlation with the client's
  `PUBLIC_GRID_NEARBY_VISIBILITY_RADIUS_METERS = 12_500_000` at
  `server/src/space/destiny/visibility/constants.js:32`). Neither was the cause: a
  Skyhook 5,000 km off in an arbitrary direction is simply not where the player
  lands. The operator's in-game evidence settled it, and the placement now uses the
  landing point. The distance, both fallback keys, the floor-beats-margin and
  margin-beats-floor cases and the clamp are all asserted by the suite.
- **`spaceRadius` parity with a launched Skyhook.** A launched one carries the
  type's radius in `spaceRadius` (`orbitalLaunchRuntime.js:427-437`), and a
  mod-created row was missing exactly that field. The radius is now read from
  `itemStore.getItemMetadata(81080)` and passed explicitly - never hard-coded - and
  omitted again when the metadata is unavailable, which leaves the vendor's own
  `|| null` behaviour in place. With that, a conjured row matches a launched one in
  every field the game reads.
- Configuration with fail-closed validation: `enabled`, `verbose`,
  `allowDeploy`, `allowRemove`, `maxPlanetsPerCommand`, `offsetMeters`,
  `standoffMeters`,
  `orbitMargin` (the last two are the fallback placement's inputs), `ownerMode`,
  `requireClaimedSystemOwnership`,
  `includeDestroyedInStatus`, `regionCountdownSeconds`,
  `regionStepDelayMs`. A
  wrong-typed or out-of-range value installs no hooks at all and logs the
  offending keys. That rule covers the launcher's `settings.json` too (it is a
  configuration source), except that a **missing** `settings.json` is not a problem:
  without a launcher there is simply nothing there.
- Installer for the Docker and the Windows native deployments, with idempotent
  preload registration, backups under `<EveJS root>\_autoskyhookdeploy-backup\`,
  and server configuration seeded into `config/autoSkyHookDeploy.json` once and
  never overwritten.
- **The preload is registered last, so this mod owns the outermost hook.** It
  wraps the chat seams it is handed, so it must load after loaders that replace
  exports wholesale; both the Docker `--require` list and the native
  `NODE_OPTIONS` block are placed after every preload already registered, and a
  stray copy of this mod's own block is removed first. Both positions are
  asserted by the suite.
- Test suite (`node test\run.js`): command parser, plan builder, occupancy rules,
  placement (the Skyhook landing exactly `offsetMeters` past the vendor's warp-in
  point with the unit direction to the landing point, and the fallback with both keys,
  the floor-beats-margin and
  margin-beats-floor cases, the radius clamp and the horizontal star-facing
  direction including its own fallbacks), the offset's chat read/set/persist path
  (including `5`, `5km`, `5000m`, refusals, and a fresh runtime seeing the saved
  value), the single-id removal and its refusals, the sweep, the item-id calibration
  in both directions, `spaceRadius` parity, the destruction
  sequence, chat seams, fail-closed configuration and the installer, all without a
  server, a scene or game data.
