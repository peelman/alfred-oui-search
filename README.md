# OUI Search for Alfred

Look up the vendor behind a MAC address or OUI prefix, straight from Alfred, without touching the network.

![OUI Search icon](icon.png)

## Usage

Type `oui` followed by a MAC address or just its first six hex digits. Separators (`:`, `-`, `.`) and case do not matter.

```
oui 3c:22:fb:aa:bb:cc
oui 3C22FB
oui d8-3a-dd
```

| Action | Result |
| --- | --- |
| Enter | Copy the vendor name (also shown as a notification) |
| Cmd + Enter | Copy the OUI prefix itself |
| Alt + Enter | Copy the lookup URL |
| Cmd + L | Show vendor and OUI in large type |

Randomised / locally administered addresses, the kind iOS and Android generate for private Wi-Fi, are recognised from the flag bit and reported as such instead of being looked up.

## How it works

macOS ships the IEEE OUI registry inside the AudioVideoBridging framework: a 24-bit MA-L table with roughly 39,000 entries and a 36-bit MA-S table with roughly 7,000. The workflow reads those first, so lookups are instant, offline and need no API key. Apple refreshes the tables with each macOS release.

Only when a prefix is missing from both local tables does the workflow ask [api.maclookup.app](https://maclookup.app), which is keyless. That is the one and only network request the workflow can make, and it never fires for randomised addresses. If the request fails or times out (8 s), Alfred shows a "Lookup failed" row instead of an error.

The script is JavaScript for Automation (`osascript -l JavaScript`), so there are no bundled binaries and nothing to install. Source is in [`oui.js`](oui.js).

## Install

Download `OUI Search.alfredworkflow` from the [latest release](https://github.com/peelman/alfred-oui-search/releases/latest) and open it. Alfred 5 or later.

## Build

`./build.sh` injects `oui.js` into `src/info.plist` and packages `src/` into `dist/OUI Search.alfredworkflow`.

## Licence

MIT. See [LICENCE](LICENCE).
