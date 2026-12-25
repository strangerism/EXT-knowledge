# EXT knowledge

What is known about S.T.A.L.K.E.R. Anomaly and GAMMA mods: what they need, what clashes, and how crashes
are fixed. It is meant for EXT, which does not read it yet.

The name and the licence are not decided, so this repository is not published.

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
