@AGENTS.md

# Project rules

## Never commit or push without permission

Do not run `git commit`, `git push`, `git tag`, or any history-rewriting command
unless I explicitly ask for it in that message. Leave the work in the working
tree and tell me what is ready to be committed.

## Git and GitHub in English

Commit messages, branch names, pull request titles and descriptions, and
review comments are written in English.

## Code and comments in English

Identifiers, comments, JSDoc, type names, and test names are written in English.
User-facing copy stays in French: it is what shows up in the app (labels, empty
states, error messages, relative dates).

## No space before a colon

Write `mot: suite`, never `mot : suite`, even in French copy where typography
would call for a space. This applies to the app's copy, error messages, and
chat replies alike.

## Do not start a server

Never run `pnpm dev` or `pnpm start`, including in the background. I run the dev
server myself on port 3119. Verify with `pnpm lint`, `pnpm test`, `pnpm build`,
or by curling the server I already have running.
