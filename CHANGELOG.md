# Changelog

Auto Skyhook Deploy for EveJS 261223.2. Only the current release is documented here; older releases remain available on the repository's GitHub Releases page.

## 261223.2.0 - 2026-12-24

**EveJS 261223.2 release, version aligned with the EveJS version.**

- The mod's version is now `261223.2.0` for EveJS 261223.2. `compatibility.evejsVersions` lists only `261223.2`; install older server versions with the previous releases on GitHub.
- **Obsolete slow-restart warnings removed.** EveJS 261223.2 optimised the Skyhook scene/bootstrap path. `/ash help`, the region-anchor start reply and the completed region-run summary no longer print the old `###WARNING###` slow-boot notices or recommend a restart. The region-anchor docked/online gate stays; refusal and abort messages still use the `###WARNING###` framing.
- Compatibility re-checked: 20 related vendor files compared — 16 identical modulo CRLF→LF; four carry additive changes outside the seams this mod uses (`chatCommands.js` gains the GM `/nuke` command; `characterState.js` implant/booster signature data; `itemStore.js` dogma-change bookkeeping and grant-receipt cleanup; `gameStore/index.js` transient-path handling). Suite 149/149.
- In-game tests passed on the live 261223.2 server (operator confirmed, 2026-12-24); the `/ash help` text no longer shows the slow-restart warning.
- Docs: the README is the single short user guide and carries the Discord release post; HOW-IT-WORKS stays the detailed agent/maintainer reference; older MANUAL/LAUNCHER/installer README retired. No server source edit.
