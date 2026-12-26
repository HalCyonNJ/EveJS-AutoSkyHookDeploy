# Changelog

Auto Skyhook Deploy for EveJS 261223.2. Only the current release is documented here; older releases remain available on the repository's GitHub Releases page.

## 261223.2.3 - 2026-12-26

**Choose the owner corporation: `/ash anchor ... corp <corpID>`.**

- `anchor` accepts an optional trailing `corp <corpID>` for `here`, `system <id>`, `region <id>` and bare system ids; `/ash a` and `!ash` work the same. Without the suffix, commands and `ownerMode` behave as before.
- The target must be an existing, non-deleted player corporation. NPC corporations, character ids, non-numeric values and trailing rubbish are refused before anything is created. No configuration key was added.
- The item row, orbital record and sovereignty ledger are owned by the target corporation. `ownerID` and `corporationID` are the target; the orbital `allianceID` is the target corporation's current alliance (or none), never the caller's. An explicit target overrides `ownerMode`, and `requireClaimedSystemOwnership` checks the target organisation's claim.
- Region runs keep the target for every system. The reply names the owner; post-deploy read-back and verification use the owner's context and check the corporation/alliance on the item, orbital record and ledger.
- Suite: **156/156** passing, including single-system, region, owner-alliance, ownerMode override, ownership-gate and refusal cases.

## 261223.2.1 - 2026-12-25

**Performance fix: cached `require()` no longer touches the disk.** Fixes [#1](https://github.com/HalCyonNJ/EveJS-AutoSkyHookDeploy/issues/1).

- `hookedLoad()` used to resolve the filename and canonicalize it with `fs.realpathSync.native()` on every `require()`, including cached require calls. Hot loops (NPC mining with Living Universe, and regular EveJS too) paid roughly 80-120 us per cached require. The reporter measured the affected scene at 813 ms per tick before the fix and 10 ms after it.
- The hook now returns immediately unless the request names `chatCommands` or `chatRuntime` (the names are derived from `TARGETS`, so they stay in step), and memoizes canonical filename to target so the disk is checked once per file. Commands, settings and the two chat overlays are unchanged.
- New regression test in `test/run.js`: 100 cached requires of an unrelated file cost 0 canonical lookups; each target costs 1. Suite 150/150. Local benchmark: 81.24 us to 0.36 us per cached require (no-mod baseline 0.30 us).
- Reported and patched by TNWanderer in #1; adapted to the current 261223.2 loader. Version stays in the EveJS-aligned scheme: `261223.2.1` is mod revision 1 for EveJS 261223.2; `compatibility.evejsVersions` remains only `261223.2`.
- Docs: README (short user guide + Discord release post), HOW-IT-WORKS (agent-readable mechanics), CHANGELOG (current release only).
