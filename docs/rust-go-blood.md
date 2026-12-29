# The same terminal diff viewer in Rust, Go and Blood

ribbon is a side-by-side diff viewer for the terminal. Curved ribbons join the changed blocks on the
two sides, and both sides scroll together. You can also leave a note on a line, and Claude answers it
beside the code.

It exists three times: [in Rust](https://github.com/mcesar/ribbon-diff) (the original),
[in Go](https://github.com/mcesar/ribbon-go) (a port of the Rust version) and
[in Blood](https://github.com/mcesar/ribbon-blood) (a port of the Go version). This is a comparison of
the three, with numbers.

## Read this first

- **AI agents wrote both ports.** Claude wrote the Go and the Blood code; I chose the direction, asked
  for the changes and tested the result. So this says little about how hard Blood is to learn.
- **Later ports have an advantage.** The design was finished before the Blood version began.
- **The three are not equal.** Go and Blood have features that Rust does not have. For this reason I
  measured two Blood versions: the *port* (commit `8206545`), which has the features of the Go
  version, and *today* (`dd6c71a`), which has more features. For the start time I used a third one,
  `17115aa`, which has the same design as the other two languages.
- **Blood is pre-alpha.** I used 0.0.25. The next release may not build this code.

## Size

Code only: no tests, comments or blank lines.

| | Rust | Go | Blood, port | Blood, today |
|---|---|---|---|---|
| Lines | 8,648 | 13,173 | 11,064 | 12,766 |
| Tokens | 101,600 | 102,600 | 119,400 | 141,600 |
| Lines of tests | 1,058 | 3,327 | 4,830 | 5,430 |
| Direct dependencies | 12 | 14 | 5 | 5 |

The Blood port has 16% fewer lines than Go for the same features, but 16% more tokens. Its lines are
fewer and denser. Rust is the smallest, partly because it does less.

Libraries explain another part of the difference. Rust and Go get code colors from `syntect` and
`chroma`. The Blood `syntax` package does not read Go, CSS, HTML or Markdown, so ribbon has its own
lexers for them:

| Lines of code | Rust | Go | Blood, port |
|---|---|---|---|
| Code colors | 139 | 238 | 819 |
| Drawing the ribbons | 142 | 299 | 220 |
| Find a definition | 280 | 431 | 254 |
| Text box | 148 | 182 | 128 |
| Repeated changes | 88 | 158 | 85 |

In the last three rows, where no library does the work, Blood is a little shorter than Rust and much
shorter than Go.

## Build

Release builds on an M1 Max with 10 cores, dependencies already downloaded.

| | Rust | Go | Blood, today |
|---|---|---|---|
| Clean, empty cache | 28.6 s | 4.5 s | 8.4 s |
| After a change in one file | 9.4 s | 0.86 s | 0.68 s |
| Program size | 5.7 MB | 13.3 MB | 3.1 MB |

Rust uses the default release profile, which I did not tune. Go wins the clean build. For the
edit-and-build loop, Go and Blood feel the same.

## Start

The first Blood port, like the other two, ran `git diff` twice at the start and ran its git commands
one after the other. When I made Blood faster, I made the same two changes in Rust and Go, so this
table compares the same design.

Time from the start of the program to the first screen, in a simulated terminal of 180×50, with
default settings. Median of 11 runs.

| Diff | Rust | Go | Blood |
|---|---|---|---|
| 1 file, 10 added lines | 102 ms | 116 ms | 106 ms |
| 57 files, 4,700 added lines | 138 ms | 142 ms | 118 ms |
| 30 files, 9,700 added lines | 129 ms | 127 ms | 86 ms |

On a small diff the three are equal: most of the time is git. On the larger ones Blood is a little
faster.

Today's Blood version also shows the first screen before it has read all the files. That takes 54 to
107 ms on the same three diffs. Rust and Go could do this too, so it is not in the table.

## The option that changed the result

I almost published another table. In my first numbers, Blood was far ahead on every large diff. Then I
measured with a clean configuration, and most of the lead went away.

My own settings turn on `--ignore-comments`, which hides changes that touch only comments. To do that,
ribbon must find the comments near each change before it can show the diff. Time to the first screen
with that option, median of 5 runs:

| Diff | Rust | Go | Blood |
|---|---|---|---|
| 1 file, 10 added lines | 123 ms | 124 ms | 107 ms |
| 57 files, 4,700 added lines | 260 ms | 417 ms | 119 ms |
| 30 files, 9,700 added lines | 376 ms | 709 ms | 96 ms |

You can feel the difference between 0.1 and 0.7 seconds. But is it the language? I checked three
things.

**Is it really the comments?** Yes. This is the time to find them, on one thread:

| Diff | Rust, `syntect` | Go, `chroma` | Blood, own lexers and `syntax` |
|---|---|---|---|
| 57 files, 25,700 lines read | 593 ms | 759 ms | 4 ms |
| 30 files, 15,100 lines read | 468 ms | 850 ms | 8 ms |

In Rust and Go, that is 80 to 95% of all the work to compare the files.

**Do the three find the same comments?** Almost. On the 57-file diff, mostly Go code, Blood differs
from Rust on 32 of 25,669 lines, and from Go on 20. On the 30-file diff, Blood and Go agree on every
line, but both missed the `///` doc comments of Rust code: 965 lines that only `syntect` reported as
comments. That was a bug in both ports, now fixed. It does not explain the time, because the lexers
read those lines too.

**Can Rust and Go be as fast?** Yes. I wrote the same small scanner in both, about 40 lines that know
only `//`, `/* */` and strings:

| Diff | Rust, small scanner | Go, small scanner |
|---|---|---|
| 57 files | 1.7 ms | 1.9 ms |
| 30 files | 1.4 ms | 1.5 ms |

That is faster than the Blood lexers, which do more: they also find keywords, strings and numbers.

So the library made the difference, not the language. `syntect` and `chroma` run general grammars
made of regular expressions. They know a very large number of languages, and I got them for 139 and
238 lines of code. The Blood version uses the small lexers of the `syntax` package, and its own ones for
Go and other languages: few languages, 819 lines of code, and very fast.

The practical lesson has nothing to do with Blood: do not use a full syntax highlighter only to find
comments.

## What was good

**Signatures say what a function can do.** `needs` lists the effects and `fails` lists the errors:

```blood
priv fn git(dir: str, args: [str]) -> Vec<u8> needs { std.sys.Process } fails { Failed }
```

This function can start a process. It cannot read a file or the clock, and the compiler checks that.
It is useful when you review code that an agent wrote: the signature shows how far it can reach.

**Parallel work is one block.** This is a shorter form of the code that opens the viewer:

```blood
let (first, me, top, staged) = all {
    try { ribbon.source.load_first(options, highlighter, FIRST_ROWS)? },
    ribbon.ui.user_name(),
    top_or_dot(),
    ribbon.git.has_staged(""),
}
```

The four expressions run at the same time, and the next line has all four results.

**Property tests found a real bug.** In rare cases, a line disappeared at the edge of an opened fold
when some changes were ignored. The cases recorded from the Rust version expected the same wrong
result, so the bug came from the original and both ports copied it. A stronger property, "each line
shows once, beside the line it pairs with", then found the other cases while I fixed it.

## What was bad

- **You write what other languages import.** The lexers above are the largest example.
- **Small differences in the standard library.** `trim` removes only ASCII spaces. That changed the
  word highlights on some lines with a non-breaking space.
- **The parser has surprises.** A call with a trailing closure does not parse in the header of a
  `match`; you must put the closure inside the parentheses.
- **Ownership errors need practice.** A `match move` with a guard that uses the value does not
  compile. You must take the guard out first.
- **Few examples exist.** The official skill and style guide were the best sources.

## How the port was checked

- Tests replay thousands of cases recorded from the Rust and Go versions.
- A script compares the screens of two builds, cell by cell, in 208 scenarios.
- The Blood version has 220 tests of its own.

I would do it in this order again: record what the old program does, then port.

## Would I use Blood again?

Yes. I like to learn new things, and new programming languages most of all.

What I like is that Blood has the same goals as Rust, with a simpler syntax. The problem today is that
it is not mature yet: the language still changes, and some of the libraries you expect are not there.

The Blood version is also the ribbon I use every day, because it is the fastest of the three for me.
As you saw above, that is not only because of the language: I ignore comments, and I work with large
diffs.

## Repeat the numbers

- Versions: Rust 1.100.1 (`8a5c5c4`), Go 1.27.4 (`e469773`), Blood 0.0.25 (`8206545`, `17115aa`,
  `dd6c71a`).
- The start times of Rust and Go include the two changes above:
  [`61a2e97`](https://github.com/mcesar/ribbon-diff/commit/61a2e97) in Rust and
  [`3bd0561`](https://github.com/mcesar/ribbon-go/commit/3bd0561) in Go.
- The comment times come from copies of the three programs with timers added. They are not published.
- Use an empty `XDG_CONFIG_HOME`, so your own settings do not change the result.
- Diffs: `HEAD~1` and `HEAD~40` in [mcesar/xlsx](https://github.com/mcesar/xlsx) at `d419a0b`, and
  `16f3306` in ribbon-diff at `8a5c5c4`.
- The computer was in normal use, not idle. Expect other absolute numbers.
- Tokens come from a simple regular expression, the same for the three languages.
