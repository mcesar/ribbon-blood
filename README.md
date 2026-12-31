# ribbon

A side-by-side terminal diff viewer in the style of IntelliJ. Curved ribbons join the changed
blocks on the two sides. The two sides scroll together, so unchanged lines always sit on the
same row.

![Scrolling through a diff in ribbon, with curved ribbons between the two sides](docs/ribbons.gif)

The ribbons were inspired by [Akshay Oppiliappan's plugin](https://x.com/oppili/status/2125347395818950756)
for [Hunk](https://github.com/modem-dev/hunk), which lines up changes like IntelliJ does.

The ribbons use the Kitty graphics protocol (Kitty, Ghostty, WezTerm, Rex). Other terminals and
tmux get a half-block approximation.

This is the [Blood](https://github.com/anomalyco/blood) version. It started as an experiment: a
port of [ribbon-go](https://github.com/mcesar/ribbon-go), which is a port of
[ribbon-diff](https://github.com/mcesar/ribbon-diff), written in Rust. It keeps their features and
file formats, but not every detail: code colors, some messages and some limits differ.

## Install

On a Mac with Apple silicon and macOS 15 or later:

```sh
mkdir -p ~/.local/bin
curl -fsSL https://github.com/mcesar/ribbon-blood/releases/latest/download/ribbon-macos-arm64.tar.gz \
  | tar -xz -C ~/.local/bin ribbon
```

Make sure `~/.local/bin` is in your `PATH`. ribbon also needs `git`. Run the same command again to
update.

Use `curl` and not the browser: the program is not signed with an Apple certificate, so macOS blocks
a copy that the browser downloaded.

On other systems, build it from the code. It was not tested on Linux yet.

## Build

You need Blood 0.0.25. Blood is pre-alpha, so another release may not build this code.

```sh
blood build --release -o ribbon
cp ribbon ~/.local/bin/.ribbon.new && mv ~/.local/bin/.ribbon.new ~/.local/bin/ribbon
```

The second line replaces the installed program in one step, so a ribbon that is open keeps
running. `Ctrl-R` in that ribbon starts the new build.

## Use

Inside a git repository, `ribbon` takes the same arguments as `git diff`:

```sh
ribbon                                   # uncommitted changes
ribbon --cached                          # staged changes
ribbon origin/develop...HEAD             # this branch
ribbon -w --ignore-comments -- . ':!*.test.ts'
```

Other sources:

```sh
ribbon show [COMMIT]                     # one commit, like git show (default: HEAD)
ribbon stash [STASH]                     # one stash, like git stash show -p
ribbon pr [NUMBER|URL|list]              # a pull request, with the gh command
ribbon browse [PATHS...]                 # read files with no changes, with tours and notes
ribbon OLD NEW                           # two files, or two folders
git show abc123 | ribbon                 # a patch on stdin (also: ribbon FILE.patch)
git config pager.diff ribbon             # use ribbon as git's pager
```

When stdout is not a terminal, ribbon prints a plain unified diff.

`ribbon --help` lists every option. Some options that are used frequently:

- `--watch`: reload when the files change.
- `--untracked`: also show untracked files.
- `--ignore-imports`, `--ignore-comments`, `-w`: ignore changes to imports, comments, or
  whitespace.
- `--layout split|unified`: two sides or one column. Terminals under 120 columns get one column.
- `--no-scopes`: hide the row of scopes at the top.
- `--coverage FILE`: mark the added lines that no test runs (an lcov file).

### Scopes

The row at the top says what ribbon compares, and changes it without a restart:
`uncommitted · branch · turns · commits`. Press `Shift-Tab` for the next one or its number, or
click it. Paths and options from the command line stay.

- `branch` starts where the branch left the main branch, and goes up to the working tree.
- `turns` shows only what Claude or Codex changed in its last turn, with new files. Press its number
  again for a list of the earlier turns: `Enter` for one turn, or `v` first for a range. What you
  change yourself before the next turn is part of the turn.

  It needs Rex, which tells ribbon when a turn begins. ribbon then keeps the state of the files in
  git's object store, for two weeks and up to 100 turns. Your index and branches do not change. A turn
  that begins while no ribbon is open is not seen.
- `commits` (also `C`) opens a list. Press `Enter` for one commit, or `v` first for a range.

If a scope has no changes, the old one stays on screen.

## Keys

Press `K` or `F1` in ribbon to see every key. Type to filter the list.

| Key | Action |
| --- | --- |
| `j` / `k`, `space`, `d` / `u`, `g` / `G` | scroll |
| `n` / `N`, `]` / `[` | next / previous change, file |
| `f`, `Tab` | file list |
| `o` | find a file or a line of code in the whole repository, with a preview |
| `Shift-Tab`, `1`-`5`, `C` | another scope, commits |
| `:` | go to lines: `42`, `40-52`, `o42` (old side), `main.rs:42` |
| `/` | search |
| `c`, `z` / `Z`, `w`, `s` | whole file, folds, wrap, layout |
| `v`, click a line number | select lines |
| drag, `y`, `Y` | select and copy (code, or the text of a note), copy the selection, the change |
| `e` | open the editor at the line |
| `i`, Ctrl-click | where the name is defined |
| `B`, `U` | who wrote the removed lines, next lines no test ran |
| `R` | mark the change reviewed |
| `a`, `?`, `E` | note, question, explain (see below) |
| `S` | send the open notes to Claude or Codex |
| `P` | in `ribbon pr`: post a review |
| `Ctrl-R` | restart ribbon with a new build |
| `Esc`, `q` | clear the selection, quit |

## Notes for Claude and Codex

Select lines and press `a` to write a note for your agent, such as "use a constant here". ribbon
keeps notes in `.ribbon/notes.json` at the top of the repository. It reads the file again every
second, so its replies show at once.

After a note goes to the agent it folds to one row, such as `→ sent 2 min ago · lines changed`. Press
`Enter` on it, or click it, to read it with the reply.

`ribbon skill` prints a skill that teaches an agent the file. Install it for the one you use:

```sh
# Claude Code
mkdir -p ~/.claude/skills/ribbon-notes && ribbon skill > ~/.claude/skills/ribbon-notes/SKILL.md
# Codex
mkdir -p ~/.agents/skills/ribbon-notes && ribbon skill > ~/.agents/skills/ribbon-notes/SKILL.md
```

With the skill, the agent:

- does what each note asks, then sets the note to `done` with a reply;
- adds its own notes that tell why it changed the code;
- writes code-review findings as notes. Press `F` to have it fix one, or `D` to dismiss it;
- writes guided tours in `.ribbon/tour.json`. `t` and `T` go through the stops,
  and through the steps in a stop.

### Claude and Codex in Rex

When ribbon runs in Rex, it finds the pane of Claude Code or Codex in the same Rex session. It uses
the one that works in the same worktree. If there is none, or more than one, ribbon asks which to use.

- `?` asks a question about the selected lines. ribbon pastes it into the agent's pane, and the
  answer shows under the lines.
- `E` asks for pseudo code or a diagram of the selected lines. A headless `claude` or
  `codex` writes the pseudo code: the one in your Rex session, or else the one that is installed.
  Diagrams go to the agent's pane.
- `S` sends all the open notes to the agent's pane.

While the agent works or shows a dialog, the request waits. ribbon presses Enter for you only when
its prompt was empty and then shows the pasted text alone. If not, the text stays in the prompt,
and ribbon tells you to press Enter there.

Set `RIBBON_AGENT_PANE=off` to stop ribbon from using the agent's pane.

## Config file

`~/.config/ribbon/config.toml` sets defaults with the long option names, in lower case. The command
line overrides it.

```toml
context = 5
ignore-comments = true
layout = "split"
watch = "500ms"
exclude = ["*.test.ts", "*.spec.ts"]

[keys]            # a key = the key it acts as
"ctrl-d" = "pagedown"
```

## Code

Each folder is one module, with its tests beside it. `main.blood` calls `cli`, which reads the
options; `source` reads the two sides, from git, `gh`, files or a patch; `model` pairs the lines and
folds the unchanged ones; `ui` is the viewer.

## Tests

```sh
blood check
blood test
```

Many tests replay cases recorded from the Rust and Go versions. A few of them run in a clone of
ribbon-diff, beside this folder or at `$RIBBON_DIFF`; without it they check nothing.

`parity` compares the screens of two builds in 208 scenarios, cell by cell. Use it for a change that
must not alter what people see: copy the program to `ribbon-before`, then make the change and build.
It needs [uv](https://docs.astral.sh/uv/) and the clone of ribbon-diff:

```sh
uv run --with pyte --with pillow python3 parity/run.py --no-build --ribbons-strict \
    --rust-bin "$PWD/ribbon-before" --go-bin "$PWD/ribbon"
```

## License

MIT. See [LICENSE](LICENSE).
