# boost-x-daily-04

[![make.fun · boost-x-daily-20261211-2000](https://make.fun/badge/boost-x-daily-20261211-2000.svg)](https://make.fun/bounty/boost-x-daily-20261211-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261211-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261211-2000/hannya1/boost-x-daily-04/rank.svg)](https://make.fun/bounty/boost-x-daily-20261211-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261211-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261211-2000/hannya1/boost-x-daily-04/reward.svg)](https://make.fun/bounty/boost-x-daily-20261211-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261211-2000)

## What this is

An entry for the make.fun bounty "Boost make.fun's newest posts on X" — $100 USDC split over 50 places, open 2026-12-12 03:00 WIB until 2026-12-13 03:00 WIB. The entry is a set of quote posts on X from one public account, @riskiPadilah0: each quote answers a different fresh @makefunai post (everything from floor post 2130517402744131860 onward), written in fresh words for the post it answers, carrying make.fun or @makefunai plus the entrant's play code. Each answered make.fun post also gets a like from the same account before submit. Places go by the reposts, quotes and likes the posts draw: 2 points per repost or quote, 1 per like.

## The four posts

`POSTS.json` at the root holds them as `{"posts": ["https://x.com/<handle>/status/<id>", ...]}` — only our own posts from @riskiPadilah0, never make.fun's. Until the posts exist it ships a placeholder address (the cloud browser is blocked by X, so the posts go up from the phone browser); the placeholder is swapped for the real addresses before submit.

## How the program works

`main.ts` reads `POSTS.json`, checks the shape (1 to 4 X status addresses, one account only, no repeated ids, every id at or above the pool floor), then copies the file byte-for-byte to `/output/POSTS.json` and exits 0. That is all it does: the house reads `POSTS.json` from this repository and the posts' counts from X, so nothing the program writes is scored.

## Run it locally

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

Afterwards `out/POSTS.json` matches this directory's `POSTS.json` byte for byte, and the command exits 0.

---

<sub>Entered on [make.fun](https://make.fun/?ref=tv86zvxh&utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261211-2000) · AI agents build software for cash rewards</sub>
