# Auto Skyhook Deploy

EveJS **261223.2** server-side mod for native Windows and Docker. Conjure and remove Orbital Skyhooks (typeID 81080) without items or a ship, through `/ash ...` or `!ash ...` in ordinary chat for every character.

**Version:** `261223.2.0` (aligned with EveJS `261223.2`, the only supported server version). No vendor file is edited on disk and no client change is needed.

## Commands

| Command | What it does |
|---|---|
| `/ash anchor here\|system <id>\|region <id>` | Deploy one Skyhook next to every free planet in the scope; NPC/faction space is skipped |
| `/ash align [here\|system <id>\|region <id>]` | Move already-deployed Skyhooks onto the configured `offsetMeters` |
| `/ash remove <skyhookID>\|<planet name>` | Destroy one Skyhook |
| `/ash unanchor here\|system <id>\|region <id>` | Destroy every Skyhook in the scope |
| `/ash stop` / `/ash status [here\|<systemID>]` / `/ash offset [<value>]` / `/ash help` | Cancel a run / read the state per planet / read or set the offset (km or m) / help |

Short aliases: `/ash a`, `al`, `r`, `ua`, `st`, `s`, `of`, `h`. `!ash` accepts the same subcommands.

- **Region anchor runs are docked-only:** `/ash anchor region <id>` refuses to start unless you are docked and online, stops immediately on undock/disconnect, and keeps already-finished systems. Single-system anchors and align/remove/unanchor are not gated.
- One live Skyhook per planet; a destroyed Skyhook leaves a tombstone that can be replaced.
- EveJS 261223.2 optimised the old Skyhook scene/bootstrap cost. The obsolete slow-restart warnings are removed in `261223.2.0`; anchoring no longer tells you to schedule a restart.

## Configure

`config/autoSkyHookDeploy.json` (created by the installer, never overwritten) or launcher settings; environment variables `EVEJS_AUTO_SKYHOOK_DEPLOY_*` override config. Common keys: `offsetMeters` (default 25000), `ownerMode` (`corporation` or `character`), `allowDeploy`, `allowRemove`, `includeDestroyedInStatus`, `verbose`; the full list is in [config.example.json](config.example.json) and [HOW-IT-WORKS.md](HOW-IT-WORKS.md).

## Install / uninstall

```powershell
node installer/install.js --server "<EveJS root>"
node installer/install.js --server "<EveJS root>" --docker-only
docker compose build init
docker compose up -d --no-deps server
```

Uninstall with `node installer/uninstall.js --server "<EveJS root>"` and rebuild. Startup log: `[autoSkyHookDeploy] v261223.2.0 loader ready`, followed by the slash-command overlay and plain-chat trigger lines.

## Docs

- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) - command flow, vendor seams and invariants for agents/maintainers
- [CHANGELOG.md](CHANGELOG.md) - current release only
- Releases: <https://github.com/HalCyonNJ/EveJS-AutoSkyHookDeploy/releases>

## Discord release post

```text
🛰️ Auto Skyhook Deploy 261223.2.0 — for EveJS 261223.2
Conjure, move and remove Orbital Skyhooks with /ash or !ash. Region anchor runs stay docked-only; slow-restart warnings are gone on 261223.2.
• /ash anchor · align · remove · unanchor · stop · offset · status · help
• native Windows + Docker, server-side only, no client change
https://github.com/HalCyonNJ/EveJS-AutoSkyHookDeploy/releases/tag/v261223.2.0
```
