# EXT knowledge

What is known about S.T.A.L.K.E.R. Anomaly and GAMMA mods: what they need, what clashes, and how crashes
are fixed. EXT downloads `mods/` from
the default branch, at most once a day. **What is pushed there reaches users**, so run `node check.js` first.

## Licence

[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), see `LICENSE`. You may use and change the entries, also
commercially, if you credit "EXT knowledge by strangerism and contributors", link to this repository and the licence, say
what you changed, and share your version under the same licence. By proposing an entry, you agree to publish it under this
licence.

The mods belong to their authors. This repository contains facts about them, and none of their files.

## Mods

`mods/` has one JSON file for each mod, with the facts about it.

| Field | Meaning |
|---|---|
| `recognize.pages` | Web pages of the mod. Several mods can share a page |
| `recognize.files` | Files that together identify the mod. All have to be there |
| `facts[].kind` | `needs`, `after` (loads after, so its files win), `clashes`, or `works-with` |
| `facts[].mod` | The other mod |
| `facts[].when` | The fact only counts if these mods are there too |
| `facts[].status` | `draft`, or `confirmed` after a test in the game |
| `facts[].why` | What the player should know |
| `facts[].basis` | How it was checked: `code`, `files`, `crash`, or `played` |

A fact is only for things that break. Which mod *should* win when two change the same thing is often taste.

`candidates/` has findings of a program that nobody has reviewed. EXT must not use them.

Check all entries with `node check.js`.

## Crashes

`crashes/` has one JSON file for each kind of crash. The tool `tools/crash-patterns` in EXT creates them from
game logs, and a person adds the rest.

| Field | Meaning |
|---|---|
| `format` | Version of the file format |
| `id` | Same as the file name; made from the pattern |
| `status` | `draft` until somebody confirms the remedy, then `confirmed` |
| `pattern` | What identifies the crash. Do not edit it by hand |
| `trace` | Scripts that were running, if the log names them |
| `relation` | Kind of knowledge: needs, works better with, clashes with, order, or fix |
| `explanation` | Why it happens |
| `remedy` | What the player can do |
| `basis` | How the explanation was checked, and what was not checked |
| `evidence` | Checksums of the logs, script lines, and versions of the game |

## Rules

- Never add a log. Logs contain user names and folders.
- Read an entry before committing it, because a script can put any text into its error message.
- Say in `basis` what is only a guess.
