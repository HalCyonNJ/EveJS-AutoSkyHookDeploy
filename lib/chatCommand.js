"use strict";

// The "/ash" command family: anchor, align, remove, unanchor, offset, stop, status, help.
//
// This is the Game Master spelling. The command arrives as a slash.SlashCmd, is
// handed to chatCommands.executeChatCommand, and this module overlays that
// export: a line addressed to this mod is answered here and a line that is not
// is passed to the previous function untouched, so every other command - the
// vendor's and any other loader mod's - keeps working.
//
// The ordinary-chat spelling ("!ash ...") never reaches executeChatCommand at
// all; it is consumed in lib/plainChat.js at the broadcaster instead.

const OVERLAY_MARKER = Symbol.for("evejs.autoSkyHookDeploy.chatCommand");
const OVERLAY_VERSION = "1.0.0";

const COMMAND_NAMES = Object.freeze(["ash"]);
const TRIGGER_NAMES = Object.freeze(["ash"]);
// Every subcommand has exactly two spellings: its word and one short form. The
// single-Skyhook verb is `remove`; the system-wide sweep is `unanchor`, because a
// command that takes an id and a command that takes a system are two commands.
const SUBCOMMANDS = Object.freeze({
  anchor: Object.freeze(["a"]),
  align: Object.freeze(["al"]),
  remove: Object.freeze(["r"]),
  unanchor: Object.freeze(["ua"]),
  offset: Object.freeze(["of"]),
  stop: Object.freeze(["st"]),
  status: Object.freeze(["s"]),
  help: Object.freeze(["h"]),
});
const ROOT_HELP_LINES = Object.freeze([
  "/ash anchor here|system SYSTEMID|region REGIONID [corp CORPID]",
  "/ash align [here|system SYSTEMID|region REGIONID]",
  "/ash remove SKYHOOKID|\"PLANET NAME\"",
  "/ash unanchor here|system SYSTEMID|region REGIONID",
  "/ash stop",
  "/ash offset [VALUE]",
  "/ash status [here|SYSTEMID]",
  "/ash help",
]);
const HELP_DETAIL_LINES = Object.freeze([
  "  /ash a  = /ash anchor",
  "  /ash al = /ash align",
  "  /ash r  = /ash remove",
  "  /ash ua = /ash unanchor",
  "  /ash st = /ash stop",
  "  /ash of = /ash offset",
  "  /ash s  = /ash status",
  "  /ash h  = /ash help",
  "  align moves the Skyhooks already deployed onto the configured offset, paced like a region",
  "  anchor ... corp CORPID gives the new Skyhooks to that player corporation "
    + "(its own current alliance is recorded, never the caller's)",
  "  a region is worked one system at a time, after a countdown: NPC/faction space is "
    + "skipped and named, each system is verified and reported, and /ash stop cancels",
  "  offset takes kilometres (5 or 5km) or metres (5000m) and is saved for the next restart.",
  "Every subcommand also works in ordinary chat as !ash (for example !ash status here).",
]);

// Slow-restart notes used to be printed here and appended to completed anchors.
// EveJS 261223.2 optimised the Skyhook scene/bootstrap path, so 261223.2.0 drops them.

function normalizeWord(value) {
  return String(value == null ? "" : value).trim().toLowerCase();
}

function resolveWord(word, words) {
  const token = normalizeWord(word);
  if (!token) return null;
  for (const name of Object.keys(words)) {
    if (name === token || words[name].includes(token)) return name;
  }
  return null;
}

// The command was called `reanchor` (short form `ra`) before 1.0.0. That name is gone,
// deliberately not kept as an alias: an operator who types it from muscle memory gets a
// pointer at the new spelling instead of the generic refusal. Only these two words are
// matched - every other unknown word keeps its own refusal - and neither of them
// resolves to a subcommand, so nothing runs.
const RETIRED_NAMES = Object.freeze(["reanchor", "ra"]);

function retiredNameHint(word) {
  const token = normalizeWord(word);
  return RETIRED_NAMES.includes(token)
    ? `unknown command "${token}" - it is now /ash align (or /ash al)`
    : null;
}

// A single argument, with one layer of matching quotes removed: a name with spaces has
// to be quoted in chat, and the quotes are not part of the name.
function unquote(value) {
  const text = String(value == null ? "" : value).trim();
  const match = text.match(/^(["'])([\s\S]*)\1$/u);
  return (match ? match[2] : text).trim();
}

function buildHelpText(config = {}) {
  const lines = ["autoSkyHookDeploy - /ash", ...ROOT_HELP_LINES.map((line) => `  ${line}`)];
  lines.push(...HELP_DETAIL_LINES);
  if (config.allowDeploy === false) {
    lines.push("  (server: deploy is switched off)");
  }
  if (config.allowRemove === false) {
    lines.push("  (server: remove is switched off)");
  }
  return lines.join("\n");
}

function buildUsageText(problem) {
  return `${problem}\n${buildHelpText({})}`;
}

// "/ash ..." and "!ash ..." both land here. Returns the argument text when the
// line is addressed to this mod, or null when it belongs to somebody else.
function matchTrigger(trimmed, config = {}) {
  if (config.chatTrigger === false) return null;
  const match = String(trimmed == null ? "" : trimmed)
    .match(/^!\s*([A-Za-z_][A-Za-z0-9_]*)(?:\s+([\s\S]*))?$/u);
  if (!match) return null;
  return TRIGGER_NAMES.includes(normalizeWord(match[1])) ? (match[2] || "") : null;
}

function matchCommand(trimmed, config = {}) {
  const text = String(trimmed == null ? "" : trimmed);
  if (text.startsWith("/")) {
    const match = text.slice(1).match(/^([A-Za-z_][A-Za-z0-9_]*)(?:\s+([\s\S]*))?$/u);
    if (!match) return null;
    return COMMAND_NAMES.includes(normalizeWord(match[1])) ? (match[2] || "") : null;
  }
  return matchTrigger(text, config);
}

// Splits the text after the command name. `token` is deliberately left as typed:
// the runtime decides what "here" and a number mean.
function parseCommand(argumentText) {
  const text = String(argumentText == null ? "" : argumentText).trim();
  if (!text) {
    return { subcommand: null, token: "", rest: "", argumentText: "" };
  }
  const parts = text.split(/\s+/u);
  const subcommand = resolveWord(parts[0], SUBCOMMANDS);
  const token = parts.length > 1 ? parts[1] : "";
  const rest = parts.slice(2).join(" ");
  // Everything after the subcommand word, kept whole: a value that must be a
  // single token (an offset, an id) is validated against this, so trailing
  // rubbish is refused instead of silently ignored.
  const argument = parts.slice(1).join(" ");
  return { subcommand, token, rest, argumentText: argument, typed: parts[0] };
}

// The scope words: `here`, a bare system id, `system <id>` and `region <id>`. The
// runtime owns what a system or a region means; this only splits the words, so a
// missing or non-numeric argument is refused here with text.
function parseScope(parsed) {
  const word = normalizeWord(parsed.token);
  // The retired name is answered before anything is resolved, so `/ash align reanchor`
  // is a pointer rather than a system-id complaint.
  const retired = retiredNameHint(word);
  if (retired) {
    return { ok: false, error: retired };
  }
  if (word === "region") {
    const value = String(parsed.rest || "").trim();
    if (!value) {
      return { ok: false, error: "/ash region needs a region id, for example /ash region 10000043" };
    }
    if (!/^\d+$/u.test(value)) {
      return { ok: false, error: `"${value}" is not a region id (a positive number)` };
    }
    return { ok: true, scope: { kind: "region", regionID: Number(value) } };
  }
  if (word === "system") {
    const value = String(parsed.rest || "").trim();
    if (!value) {
      return { ok: false, error: "/ash system needs a system id, for example /ash system 30000142" };
    }
    if (!/^\d+$/u.test(value)) {
      return { ok: false, error: `"${value}" is not a solar system id (a positive number)` };
    }
    return { ok: true, scope: { kind: "system", token: value } };
  }
  if (parsed.rest) {
    return {
      ok: false,
      error: `/ash takes one system or region, not "${parsed.argumentText}"`,
    };
  }
  return { ok: true, scope: { kind: "system", token: parsed.token } };
}

// `/ash anchor ... corp <corporationID>`: the optional suffix belongs to anchor
// only. It is taken off the argument before the existing scope parser runs, so
// `here`, `system <id>`, `region <id>` and a bare system id all keep working.
function parseAnchorScope(parsed) {
  const words = String((parsed && parsed.argumentText) || "")
    .trim().split(/\s+/u).filter(Boolean);
  const corpIndex = words.findIndex((word) => normalizeWord(word) === "corp");
  if (corpIndex < 0) {
    const scoped = parseScope(parsed);
    if (!scoped.ok) return scoped;
    return { ok: true, scoped, corporationIDText: null };
  }
  if (corpIndex === words.length - 1) {
    return { ok: false, error: "/ash anchor corp needs a corporation id after it" };
  }
  if (corpIndex !== words.length - 2) {
    return {
      ok: false,
      error: "put corp <corporation id> once, at the end of /ash anchor",
    };
  }
  const corporationIDText = words[corpIndex + 1];
  const scopeWords = words.slice(0, corpIndex);
  if (scopeWords.length === 0) {
    return {
      ok: false,
      error: "/ash anchor corp <corporation id> needs here, system SYSTEMID or "
        + "region REGIONID before corp",
    };
  }
  const scoped = parseScope({
    ...parsed,
    token: scopeWords[0],
    rest: scopeWords.slice(1).join(" "),
    argumentText: scopeWords.join(" "),
  });
  if (!scoped.ok) return scoped;
  return { ok: true, scoped, corporationIDText };
}

function handleCommand(runtime, config, session, argumentText) {
  const identity = runtime.callerIdentity(session);
  const parsed = parseCommand(argumentText);

  if (!parsed.subcommand) {
    if (parsed.typed) {
      const retired = retiredNameHint(parsed.typed);
      if (retired) {
        return { message: buildUsageText(`autoSkyHookDeploy: ${retired}.`) };
      }
      return {
        message: buildUsageText(
          `autoSkyHookDeploy: unknown subcommand "${parsed.typed}" `
          + "(anchor, align, remove, unanchor, offset, status or help).",
        ),
      };
    }
    return { message: buildHelpText(config) };
  }

  if (parsed.subcommand === "help") {
    return { message: buildHelpText(config) };
  }

  if (parsed.subcommand === "stop") {
    const result = runtime.stopRegionRun();
    return { message: result.message };
  }

  if (parsed.subcommand === "status") {
    const resolved = runtime.resolveSystemToken(parsed.token || "here", identity);
    if (!resolved.ok) {
      return { message: `autoSkyHookDeploy: ${resolved.error}.` };
    }
    const result = runtime.statusSystem(resolved.solarSystemID, identity);
    const message = runtime.describeStatus(result, {
      includeDestroyed: config.includeDestroyedInStatus !== false,
    });
    // An active run is reported here too, so progress is observable even when the
    // chat channel that carries its follow-ups is not working. The suffix is the same
    // one its per-system lines carry: systems done, time left.
    const run = runtime.regionRunStatus();
    return {
      message: run
        ? `${message}`
          + `\n  run in progress: ${run.kind} on ${run.label}, ${run.phase}, `
          + `${run.progress}`
        : message,
    };
  }

  if (parsed.subcommand === "align") {
    // With no argument this covers every system that holds a Skyhook - including ones
    // a player deployed by hand - so `allowDeploy` does not gate it: nothing is
    // created here, only moved.
    if (config.allowRemove === false) {
      return {
        message: "autoSkyHookDeploy: moving Skyhooks is switched off on this server "
          + "(EVEJS_AUTO_SKYHOOK_DEPLOY_ALLOW_REMOVE=0).",
      };
    }
    const scoped = parsed.token ? parseScope(parsed) : { ok: true, scope: { kind: "all" } };
    if (!scoped.ok) {
      return { message: `autoSkyHookDeploy: ${scoped.error}.` };
    }
    const scope = runtime.resolveAlignScope(scoped.scope, identity);
    if (!scope.ok) {
      return { message: `autoSkyHookDeploy: ${scope.error}` };
    }
    const started = runtime.startRegionRun(scope, identity, session, "align");
    if (!started.ok) {
      return { message: `autoSkyHookDeploy: ${started.error}` };
    }
    return { message: started.message };
  }

  if (parsed.subcommand === "anchor") {
    if (config.allowDeploy === false) {
      return {
        message: "autoSkyHookDeploy: deploy is switched off on this server "
          + "(EVEJS_AUTO_SKYHOOK_DEPLOY_ALLOW_DEPLOY=0).",
      };
    }
    if (!parsed.token) {
      return {
        message: buildUsageText(
          "autoSkyHookDeploy: /ash anchor needs here, system SYSTEMID or region REGIONID.",
        ),
      };
    }
    const anchorScope = parseAnchorScope(parsed);
    if (!anchorScope.ok) {
      return { message: `autoSkyHookDeploy: ${anchorScope.error}.` };
    }
    const scoped = anchorScope.scoped;
    let targetOwner = null;
    if (anchorScope.corporationIDText !== null) {
      const resolvedOwner = runtime.resolveCorporationOwner(anchorScope.corporationIDText);
      if (!resolvedOwner.ok) {
        return { message: `autoSkyHookDeploy: ${resolvedOwner.error}.` };
      }
      targetOwner = resolvedOwner.owner;
    }
    const scope = runtime.resolveScope(scoped.scope, identity);
    if (!scope.ok) {
      return { message: `autoSkyHookDeploy: ${scope.error}` };
    }
    // A region runs paced and abortable: the reply is the plan summary and the
    // countdown, and every later message arrives through the chat hub. A single
    // system is small enough to stay synchronous.
    //
    // The docked/online gate belongs to the region run only. EveJS 261223.2 has
    // optimised the old slow Skyhook bootstrap, so no slow-restart warning is shown.
    if (scope.kind === "region") {
      const presence = runtime.callerPresence(session);
      if (!presence.ok) {
        return { message: runtime.anchorPresenceRefusal(presence) };
      }
      const started = runtime.startRegionRun(scope, identity, session, "deploy", targetOwner);
      if (!started.ok) {
        return { message: `autoSkyHookDeploy: ${started.error}` };
      }
      return { message: started.message };
    }
    const result = runtime.applyScope(scope, identity, targetOwner);
    return { message: runtime.describeScopeDeploy(result) };
  }

  if (config.allowRemove === false) {
    return {
      message: "autoSkyHookDeploy: removal is switched off on this server "
        + "(EVEJS_AUTO_SKYHOOK_DEPLOY_ALLOW_REMOVE=0).",
    };
  }

  if (parsed.subcommand === "offset") {
    const result = runtime.handleOffsetCommand(parsed.argumentText);
    // A configuration file that cannot be read is reported in text, and the last
    // good value is still shown: this must never throw out of a chat handler.
    const readNote = result.readError
      ? ` cannot read the configuration file: ${result.readError}.`
      : "";
    if (!result.ok) {
      return {
        message: `autoSkyHookDeploy: ${result.error}.${readNote} `
          + runtime.offsetUsageLine(result.meters),
      };
    }
    if (!result.changed) {
      return {
        message: `autoSkyHookDeploy:${readNote} ${runtime.offsetUsageLine(result.meters)}`,
      };
    }
    return {
      message: `autoSkyHookDeploy: offset set to ${runtime.describeOffsetValue(result.meters)} - `
        + "saved in the configuration file, and in effect from the next Skyhook onwards",
    };
  }

  if (parsed.subcommand === "remove") {
    // Either spelling: the Skyhook's own id, or the name of the planet it orbits, which
    // is what `/ash status` shows. A name with spaces is quoted.
    const target = unquote(parsed.argumentText);
    if (!target) {
      return {
        message: buildUsageText(
          "autoSkyHookDeploy: /ash remove needs the id of one Skyhook or the name of the "
          + "planet it orbits, for example /ash remove 9988400003181 or "
          + "/ash remove \"RYQC-I III\". To clear a whole system use /ash unanchor here.",
        ),
      };
    }
    // `here` (or a bare system id) is the sweep, which is a different command now.
    if (/^(here|current)$/iu.test(target)) {
      return {
        message: "autoSkyHookDeploy: /ash remove takes one Skyhook, not a system. "
          + "To clear every Skyhook in this system use /ash unanchor here.",
      };
    }
    const result = runtime.removeSkyhook(target, identity);
    if (!result.ok) {
      return { message: `autoSkyHookDeploy: ${result.error}` };
    }
    return { message: runtime.describeRemoval(result) };
  }

  // unanchor: the sweep, which is what /ash remove here used to be. The scope words
  // are the same as anchor's: here, system <id> or region <id>.
  if (!parsed.token) {
    return {
      message: buildUsageText(
        "autoSkyHookDeploy: /ash unanchor needs here, system SYSTEMID or region REGIONID.",
      ),
    };
  }
  const scoped = parseScope(parsed);
  if (!scoped.ok) {
    return { message: `autoSkyHookDeploy: ${scoped.error}.` };
  }
  const scope = runtime.resolveScope(scoped.scope, identity);
  if (!scope.ok) {
    return { message: `autoSkyHookDeploy: ${scope.error}` };
  }
  if (scope.kind === "region") {
    const started = runtime.startRegionRun(scope, identity, session, "unanchor");
    if (!started.ok) {
      return { message: `autoSkyHookDeploy: ${started.error}` };
    }
    return { message: started.message };
  }
  const result = runtime.unanchorScope(scope, identity);
  return { message: runtime.describeScopeRemoval(result) };
}

function install(upstream, options = {}) {
  if (!upstream || typeof upstream.executeChatCommand !== "function") {
    throw new Error("ASHD_CHAT_EXPORT_INVALID");
  }
  if (upstream[OVERLAY_MARKER]) {
    return upstream;
  }
  const runtime = options.runtime;
  const config = options.config || {};
  const logError = typeof options.logError === "function" ? options.logError : () => {};
  const onHub = typeof options.onHub === "function" ? options.onHub : () => {};
  // Preferred reply path: straight to the client's chat connection. Falls back to the
  // vendor hub when the loader could not provide one.
  const deliver = typeof options.deliver === "function" ? options.deliver : null;
  if (!runtime || typeof runtime.buildPlan !== "function") {
    throw new Error("ASHD_CHAT_RUNTIME_INVALID");
  }

  // 261115.2 added `executeClientChatCommand`, a permission gate that slashService,
  // lscService and xmppStubServer call INSTEAD of executeChatCommand (which stays
  // module-internal behind it). Both exports must be wrapped, or /ash never reaches
  // this overlay and the vendor gate refuses it as "not a player command".
  const exportNames = ["executeChatCommand", "executeClientChatCommand"];
  const bound = [];
  for (const name of exportNames) {
    if (typeof upstream[name] !== "function") continue;
    const descriptor = Object.getOwnPropertyDescriptor(upstream, name);
    if (!descriptor || descriptor.writable !== true) {
      logError(`chatCommands.${name} is not writable — /ash hook skipped for it`);
      continue;
    }
    bound.push({ name, previous: upstream[name] });
  }
  if (!bound.some((entry) => entry.name === "executeChatCommand")) {
    logError("chatCommands.executeChatCommand is not writable — no /ash hook installed");
    return upstream;
  }
  const commandList = upstream.AVAILABLE_SLASH_COMMANDS;
  if (Array.isArray(commandList) && Object.isExtensible(commandList)) {
    for (const name of COMMAND_NAMES) {
      if (!commandList.includes(name)) commandList.push(name);
    }
  }
  // A sibling mod may already have coerced this export from the vendor's array
  // into a joined string, so both shapes are handled and the lines are appended.
  const helpDescriptor = Object.getOwnPropertyDescriptor(upstream, "COMMANDS_HELP_TEXT");
  if (helpDescriptor && helpDescriptor.writable) {
    const current = upstream.COMMANDS_HELP_TEXT;
    if (Array.isArray(current)) {
      upstream.COMMANDS_HELP_TEXT = [...current, ...ROOT_HELP_LINES];
    } else {
      upstream.COMMANDS_HELP_TEXT = `${String(current == null ? "" : current)}\n${
        ROOT_HELP_LINES.join("\n")}`;
    }
  }

  function makeWrapper(previous) {
    return function wrapped(session, rawMessage, chatHub, callOptions = {}) {
    let argument = null;
    try {
      argument = matchCommand(rawMessage, config);
    } catch (error) {
      logError(`could not inspect a chat line: ${error && error.message}`);
      return previous.apply(this, arguments);
    }
    if (argument === null) {
      return previous.apply(this, arguments);
    }
    // Report the hub before anything can fail: a paced run started by this command
    // delivers its follow-ups through the same channel this reply uses.
    try {
      onHub(session, chatHub);
    } catch (error) {
      logError(`could not record the chat hub: ${error && error.message}`);
    }
    let message = "";
    try {
      message = handleCommand(runtime, config, session, argument).message;
    } catch (error) {
      logError(`/ash command failed: ${error && error.message}`);
      message = `autoSkyHookDeploy: the command failed (${error && error.message}).`;
    }
    let via = "none";
    if (chatHub && session && callOptions.emitChatFeedback !== false) {
      let delivered = false;
      if (deliver) {
        try {
          delivered = deliver(session, message) === true;
          if (delivered) via = "chat-hub";
        } catch (error) {
          logError(`/ash delivery failed: ${error && error.message}`);
        }
      }
      if (!delivered) {
        try {
          // The client-supplied feedback channel is ignored on purpose: 1.1.3 passed
          // it through and the reply never rendered (2026-11-09). The Local channel is
          // the one the vendor's own /help reply uses.
          chatHub.sendSystemMessage(session, message, null);
          via = "chat-hub";
        } catch (error) {
          logError(`could not deliver an /ash reply: ${error && error.message}`);
          via = "failed";
        }
      }
    }
    if (typeof options.onDelivered === "function") {
      try {
        options.onDelivered(argument, message, via);
      } catch (_error) {
        // A diagnostic callback must never break the reply path.
      }
    }
    return { handled: true, message };
    };
  }

  const wrappers = [];
  for (const entry of bound) {
    const wrapper = makeWrapper(entry.previous);
    wrapper[OVERLAY_MARKER] = true;
    upstream[entry.name] = wrapper;
    wrappers.push({ name: entry.name, previous: entry.previous, wrapper });
  }

  Object.defineProperty(upstream, OVERLAY_MARKER, {
    value: Object.freeze({
      version: OVERLAY_VERSION,
      wrappers,
      exports: bound.map((entry) => entry.name),
      commands: COMMAND_NAMES,
      triggers: TRIGGER_NAMES,
      subcommands: Object.keys(SUBCOMMANDS),
    }),
    enumerable: false,
  });
  return upstream;
}

module.exports = {
  COMMAND_NAMES,
  HELP_DETAIL_LINES,
  OVERLAY_MARKER,
  OVERLAY_VERSION,
  ROOT_HELP_LINES,
  SUBCOMMANDS,
  TRIGGER_NAMES,
  buildHelpText,
  buildUsageText,
  handleCommand,
  install,
  matchCommand,
  matchTrigger,
  parseCommand,
  resolveWord,
};
