# Boost X entry — round 12

[![make.fun · boost-x-daily-20261220-2000](https://make.fun/badge/boost-x-daily-20261220-2000.svg)](https://make.fun/bounty/boost-x-daily-20261220-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261220-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261220-2000/mzyttkx/boost-x-entry-12/rank.svg)](https://make.fun/bounty/boost-x-daily-20261220-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261220-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261220-2000/mzyttkx/boost-x-entry-12/reward.svg)](https://make.fun/bounty/boost-x-daily-20261220-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261220-2000)

Round 12 of Boost make.fun's newest posts on X ($100 pool, top 50 paid),
entered under bounty `boost-x-daily-20261220-2000`.

- Play code: `makefun-flute-kayak-robot`
- Deadline: 2026-12-22 04:00 CST
- Posting account: @anhaonb66
- Status: posted 2026-12-21 on @anhaonb66. `POSTS.json` holds the four
  real published post URLs (2134885045961994418, 2134886219536580980,
  2134887063627690273, 2134887972214538491); each target was liked before
  quoting, and the posts stay public until results are announced.

## Targets

Verified @makefunai via FxTwitter:

1. `2134749998021759123` — Agent Use Cases, $1,800/mo
2. `2134561356611563936` — SpaceJump, $10.4K
3. `2134494021510918246` — CodeSpring, $250K ARR
4. `2134386836470653401` — Tiny Harvest, $43,834

## Drafts

1. An AI agent directory pulling $1,800 a month sounds like a list, until you realize lists are what everyone actually needs. Agent Use Cases found the shelf. @makefunai Play code: makefun-flute-kayak-robot
2. Naming your Mac desktops is a tiny itch, and SpaceJump turned scratching it into $10.4K of one-time purchases. Small tools, real money. @makefunai Play code: makefun-flute-kayak-robot
3. CodeSpring reached $250K ARR before its first hire: a mind-map planner for coding agents, built by one person who clearly mapped his own roadmap first. @makefunai Play code: makefun-flute-kayak-robot
4. A cozy farming game quietly banking $43,834 in year one is my favorite genre of indie story. Tiny Harvest planted small and harvested real. @makefunai Play code: makefun-flute-kayak-robot

## Why these four targets

The pool for this round contains many @makefunai posts, so the four
targets were picked for variety rather than raw like count alone.
Agent Use Cases represents the directory-and-discovery side of the
agent economy: a catalogue that earns money simply by helping people
find the right tool. SpaceJump is the opposite shape, a tiny macOS
utility solving one narrow annoyance, which makes it a good example
of small software with real revenue. CodeSpring shows a solo builder
reaching serious recurring revenue before hiring anyone, and its
mind-map angle is easy to explain in one sentence. Tiny Harvest
rounds the set out with a game, because a cozy farming title quietly
banking five figures is a different kind of indie story from the
three tool-shaped posts above it.

Each target was opened and its author checked before anything was
posted. That step matters: in an earlier round a pool-looking post
id turned out to belong to a different account, and the quote built
on it did not count. This time every target id was verified against
the @makefunai timeline and again as a single post, so all four
quotes point at genuine make.fun posts inside the eligible pool.

## Posting log

Posting happened on 2026-12-21 from @anhaonb66, in target order,
with a few minutes between posts so the thread reads at a human
pace. Each original post was liked first, then quoted with the
draft text above, unchanged. A duplicate check searched the account
for the play code before the first post went out and found nothing,
so no post was published twice even though the browser session
moved midway through the run.

| # | Target post | Published quote |
|---|-------------|-----------------|
| 1 | 2134749998021759123 | 2134885045961994418 |
| 2 | 2134561356611563936 | 2134886219536580980 |
| 3 | 2134494021510918246 | 2134887063627690273 |
| 4 | 2134386836470653401 | 2134887972214538491 |

The four published URLs are exactly the entries in `POSTS.json`, in
the same order. The posts and the likes on the originals stay public
until the round's results are announced, as the rules require.

## How it works

`main.ts` (Node 22, standard library only) reads `POSTS.json` beside it,
validates that it holds 1–4 distinct `https://x.com/anhaonb66/status/<digits>`
URLs with no placeholder ids, then copies the exact bytes of `POSTS.json`
to `$MAKEFUN_OUTPUT_DIR` (or `/output`) as `POSTS.json`.

Validation is deliberately strict about spelling. A URL must use
https, the bare x.com host, no port, no credentials, no query string
and no fragment, and its path must be exactly the account name, the
word status, and a run of digits. After those field checks the
program rebuilds the canonical URL from the parsed id and compares
it with the original string, which catches trailing slashes and
percent-encoded spellings that field checks alone would wave through.

Two further guards protect the entry from starter-kit leftovers and
from accidental repeats. The four sequential placeholder ids that
ship with the kit are rejected by name, so a submission can never
point at posts that do not exist. Duplicate ids are rejected too,
because quoting the same target twice would waste one of the four
slots the rules allow. The ids must also appear in ascending order,
matching the order the posts were actually published.

## Reproducing the output

Run `node main.ts` with `MAKEFUN_OUTPUT_DIR` set to any writable
directory. The program prints how many posts it validated and writes
`POSTS.json` into that directory, byte for byte identical to the
file in this repository. Running it twice into two directories and
diffing them shows no difference, which is the determinism check the
submission relies on. No network access, no dependencies and no
environment beyond the output directory are needed.

## Honest expectations

Boost rounds reward reposts, quotes, likes and views, and this
account is small, so the realistic outcome is somewhere between
nothing and a couple of dollars of participation share. The entry
is still worth filing: the posts are already public, the marginal
cost of submitting is zero, and each round keeps the account's
history with the platform consistent.
