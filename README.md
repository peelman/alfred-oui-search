# OUI Search

## Usage

Look up the vendor for a MAC address or OUI prefix via the `oui` keyword. Separators (`:` `-` `.`) and case are ignored; the first six hex digits are enough.

![Looking up the vendor for a MAC address](images/oui.png)

* <kbd>↩</kbd> Copy the vendor name.
* <kbd>⌘</kbd><kbd>↩</kbd> Copy the OUI prefix.
* <kbd>⌥</kbd><kbd>↩</kbd> Copy the lookup URL.
* <kbd>⌘</kbd><kbd>L</kbd> Show vendor and OUI in Large Type.

Randomised / locally administered addresses, the kind iOS and Android use for private Wi‑Fi, are recognised from the flag bit and reported as such rather than looked up.

Change the keyword in the Workflow's Configuration.

## How it works

macOS bundles the IEEE OUI registry inside the AudioVideoBridging framework: a 24‑bit MA‑L table of about 39,000 entries and a 36‑bit MA‑S table of about 7,000, refreshed with each macOS release. The workflow reads those first, so lookups are instant, offline and need no API key.

Only when a prefix is missing from both local tables does the workflow query [api.maclookup.app](https://maclookup.app), which is keyless. That is the only network request the workflow can make. It never fires for randomised addresses, and it times out after 8 seconds with a "Lookup failed" row instead of an error.

The workflow is a single JavaScript for Automation script filter: no bundled binaries, no dependencies, nothing downloaded at install or run time. Source is in [`oui.js`](oui.js).

## Install

Download `OUI Search.alfredworkflow` from the [latest release](https://github.com/peelman/alfred-oui-search/releases/latest) and open it. Requires Alfred 5 or later.

## Build

`./build.sh` injects `oui.js` into `src/info.plist` and packages `src/` into `dist/OUI Search.alfredworkflow`.

## Disclosure

This is a rewrite of a Ruby workflow in use since 2017, after its lookup service shut down. The JavaScript in this version was written with help from Claude (Anthropic's LLM, via Claude Code), then reviewed and tested by the author, including the offline, fallback, randomised‑address and timeout paths.

## Licence

MIT. See [LICENCE](LICENCE).
