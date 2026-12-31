# ribbon and other tools

This page has the details behind [How it compares](../README.md#how-it-compares) in the README, which
also says what each tool is and how it works with the agent.

A dash means that we did not find it, not that the tool cannot do it.

## Reading the change

| | ribbon | T3 Code | Claude Desktop | Hunk | revdiff |
| --- | --- | --- | --- | --- | --- |
| Layout | two sides joined by ribbons, or one column | two sides or one column | two sides or one column | two sides or one column | one column |
| Marks the words that changed | yes | no | yes | yes | yes, with `W` |
| Can ignore | whitespace, comments, imports | whitespace | whitespace | – | – |
| Moved code | marks it, and jumps to the other end | – | – | colors it | – |
| Repeated edits | lists every place | – | – | – | – |
| Who wrote the lines | for removed lines | – | – | – | for every line |
| Where a name is defined | yes | – | – | – | – |
| Lines that no test ran | yes, from an lcov file | – | – | – | – |
| Marks what you reviewed | each change | each file, in pull requests | each file | each file, in the browser | each file |
| Images | – | yes | – | – | – |

## What you can review

| | ribbon | T3 Code | Claude Desktop | Hunk | revdiff |
| --- | --- | --- | --- | --- | --- |
| Uncommitted changes, the branch | yes | yes | yes | yes | yes |
| One commit | yes | yes | – | yes | yes |
| One turn of the agent | any turn, or a range (in Rex) | any turn | – | – | – |
| Pull requests | GitHub: read, comment, approve | GitHub, GitLab and others: also create and merge | GitHub: create, fix, merge | GitHub: read | from `gh pr diff` |
| Plans of the agent | – | – | – | – | yes |
| Other than git | – | – | – | Jujutsu, Sapling | Mercurial, Jujutsu |

## Where it runs

| | ribbon | T3 Code | Claude Desktop | Hunk | revdiff |
| --- | --- | --- | --- | --- | --- |
| Place | any terminal, in a pane or a tab | desktop, browser, phone | desktop app | a terminal or the browser | over the agent, in many terminals |
| Ready to install on | Mac with Apple silicon | macOS, Linux, Windows | macOS, Windows, Linux (beta) | macOS, Linux, Windows | macOS, Linux |

This is from the documentation of each tool in December 2026, from the code of T3 Code, and from the
screen of Claude Desktop. The tools were not tested side by side. If something is wrong or out of
date, please open an issue.
