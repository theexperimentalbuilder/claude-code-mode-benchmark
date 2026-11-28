# Video 1: Claude Code's Code Mode, measured

**Target length:** ~11–12 min (around 1,800 words of narration)
**Voice:** ElevenLabs, calm and confident (e.g. "Adam" or "Brian"), stability 45–50, style 0
**Demo repo:** pallets/flask @ 49943b5a (public, MIT). Model: Sonnet 5.5, auto mode, Claude Code v2.1.332, Windows.
**Data:** 16 recorded sessions (4 tasks × 2 modes × 2 runs) → `results.csv`. Footage: `rec/*.mp4`, `broll/*.png`.

## Results (from analyze.py, Sonnet 5.5 API prices)
| Task | Cost off → on | Δ | Model calls off → on | Final context off → on |
|---|---|---|---|---|
| 1 Doc-link search | $0.163 → $0.115 | −30% | 4 → 2 | 66.5K → 41.8K |
| 2 Rename + tests | $0.136 → $0.113 | −17% | 3 → 3 | 65.5K → 42.2K |
| 3 Tests + lint + types | $0.131 → $0.113 | −14% | 2 → 2.5 | 65.1K → 42.1K |
| 4 Tiny question | $0.136 → $0.102 | −25% | 2.5 → 2 | 65.3K → 41.2K |
| **All 16 runs** | **$0.141 → $0.111** | **−22%** | | |
Starting prompt (first request): **52.1K tokens off → 33.0K on (−19K, −37%)**, identical across all runs.
Every run in both modes gave a correct answer. Run t3-on-1's first script failed, and Claude fixed it itself.

## Title options
1. Claude Code's Hidden Code Mode Is 22% Cheaper (Not Why You'd Think)
2. I Measured Claude Code's New Code Mode: Every Token
3. Anthropic's Secret Claude Code Setting, Tested on Real Code

## Thumbnail
Two token bars: **52K** (grey, "OFF") vs **33K** (orange, "ON"). Big text: **"−22%"**, small text "but why?". Claude Code logo in a corner.

---

## SCRIPT  (VO = narration; [ON SCREEN] = what we show)

### 0:00 — Hook
**VO:** Anthropic just added a hidden setting to Claude Code. It's called Code Mode, it's off by default, and it changes how Claude uses every tool. We tested it on a real open-source codebase: sixteen recorded sessions, every token counted. With Code Mode on, Claude was twenty-two percent cheaper on every task we gave it. But when we dug into the logs, most of that saving didn't come from where everyone says it does.
[ON SCREEN] `rec/t1-doc-links-off-1.mp4` and `rec/t1-doc-links-on-1.mp4` side by side, cost counters. Flash "−22%", then a "?" over it.

### 0:30 — What Code Mode is
**VO:** Normally, Claude Code works in a loop. It asks for a tool, like a search. It waits. It reads the whole result. Then it asks for the next tool. Every step is another trip to the model, and every result piles up in its context.
[ON SCREEN] Animated loop: Model → Tool → full result into context → Model. Context bar grows.
**VO:** Code Mode changes that. Claude writes one small JavaScript program. The program runs the searches, edits the files, runs the tests, and hands back only what Claude needs to read.
[ON SCREEN] The docs' example JS (rg → edit → npm test) with data arrows between lines.
**VO:** The idea isn't new. Cloudflare did it for MCP, and Anthropic's own engineers showed one workflow dropping from a hundred and fifty thousand tokens to two thousand. What's new is that it now runs inside your own Claude Code session.
[ON SCREEN] Cards: Cloudflare "Code Mode", Anthropic "Code execution with MCP", 150,000 → 2,000.

### 1:30 — How to turn it on
**VO:** You need Claude Code version two point one point three two three or newer, the native install, and an interactive terminal. It doesn't work in VS Code, in the desktop app, or in headless mode. Set one environment variable, Claude Code Experimental Code Mode, to one. The first time, Claude Code shows this screen. Read it, because one line here matters later.
[ON SCREEN] `broll/codemode-confirm-prompt.png`, slow zoom onto the auto-mode paragraph. Then the "Code Mode (experimental) is on" banner from any ON recording.
**VO:** A repo you clone can't switch this on for you, because project settings ignore the flag. And to see the code Claude writes, press Control-O.

### 2:15 — The test
**VO:** We cloned Flask, the Python web framework: twenty-four source files, about ten thousand lines, and nearly five hundred tests. Same model, Sonnet five point five. Same prompts. The repo is reset before every run. Every task runs twice with Code Mode off and twice with it on. Then a script reads Claude Code's own session logs and adds up every token, so none of these numbers are estimates.
[ON SCREEN] Repo stats, task cards, a few lines of `analyze.py` and its table output.
**VO:** Four tasks. Three are the kind Anthropic says Code Mode is built for. The fourth is a tiny question, the kind it shouldn't help with.

### 3:00 — Task 1: search and filter
**VO:** Task one: find every broken cross-reference in Flask's docs, across seventy-six files. Without Code Mode, Claude took four trips to the model. With Code Mode, it took two. One script made about eighty tool calls on its own, collected every reference and every label, and compared them.
[ON SCREEN] `t1-doc-links-on-1.mp4` sped up; call-out "1 script → ~80 tool calls".
**VO:** Both modes reached the same answer: zero broken links. Both also correctly spotted three references that point to documentation from other projects, not local files. Cost went from sixteen cents to eleven and a half. That's thirty percent cheaper, and it finished in about half the time.
[ON SCREEN] Results card: $0.163 → $0.115 (−30%), 4 → 2 model calls.
**VO:** One thing surprised us. Even with Code Mode off, Claude wrote its own checking script and ran it through the shell. Good agents already batch work. Code Mode just makes it the default.

### 4:15 — Task 2: rename across files
**VO:** Task two: rename a private helper function everywhere, then run the tests. It lives in three files. Both modes renamed it correctly, and all four hundred and ninety-one tests passed every time.
[ON SCREEN] `t2-rename-on-1.mp4`: diff + green pytest.
**VO:** Cost went from thirteen and a half cents to eleven, seventeen percent cheaper. But look at the model calls: three without Code Mode, three with it. No fewer trips at all. So where did the saving come from? Hold that thought.
[ON SCREEN] Results card with "3 → 3" circled.

### 5:15 — Task 3: three checks at once
**VO:** Task three: run the tests, the linter, and the type checker, then explain any failures. Flask's tests pass and the linter is clean, but the type checker reports two errors, and every run explained both correctly.
[ON SCREEN] `t3-health-on-2.mp4`, health report table.
**VO:** Fourteen percent cheaper. And here's an honest moment. In one Code Mode run, Claude's first script had a bug and ran nothing. It noticed, rewrote it, and got it right on the second try. That's the trade-off: when a script fails, it fails all at once.
[ON SCREEN] `t3-health-on-1.mp4` at the "My first attempt ran nothing…" line.

### 6:15 — Task 4: the tiny question
**VO:** Task four was supposed to be where Code Mode loses: one quick question about one function. Other testers found Code Mode costs more on tiny tasks. We got the opposite. Twenty-five percent cheaper, thirteen and a half cents down to ten.
[ON SCREEN] Results card, then the quote card from @bolyki: "…on a tiny task it cost more." with "we got −25%" next to it.

### 6:45 — The real reason: a smaller starting prompt
**VO:** So we looked at the very first request of every session, before Claude had done anything. With Code Mode off, it started at fifty-two thousand tokens. With Code Mode on, thirty-three thousand. Every single run.
[ON SCREEN] Big animated bars: 52K vs 33K, "−19K tokens (−37%)", then all 16 runs as dots on two flat lines.
**VO:** That's because of what Claude Code sends with every request. With Code Mode off, it describes twenty different tools, from Bash and Edit to agents and scheduling. With Code Mode on, it sends three, and the main one is a single tool that runs JavaScript. That's nineteen thousand fewer tokens on every request in the session. It's why even the tiny question got cheaper, and it's most of the saving on every task.
[ON SCREEN] Diagram: OFF = stack of 20 tool cards (real names from the logs); they collapse into 3: REPL, Poll, advisor.
**VO:** The batching people talk about is real too. It's why the search task saved the most, thirty percent, by cutting the model calls in half. But on short tasks like ours, the smaller starting prompt matters more than the batching. On long sessions with lots of tool calls, expect batching to matter more.

### 8:00 — Scoreboard
**VO:** Here's everything together. Across all sixteen runs, average cost per task went from fourteen cents to eleven. That's twenty-two percent cheaper, and every answer was just as correct.
[ON SCREEN] Final results table, green bars.
**VO:** Two caveats. These are two runs per task, on one model and one repo. And cents per task sounds small, but it adds up over hundreds of tasks a day, and you also stay further from the context limit.

### 8:45 — The permissions catch
**VO:** Now that line from the setup screen. In auto mode, Claude Code's safety check normally looks at every tool call before it runs. In Code Mode, it reads the script once, before it runs. It doesn't check each call the script makes, so it can't see values the script works out as it goes, like a file path it pulls out of search results.
[ON SCREEN] `broll/codemode-confirm-prompt.png` highlight; diagram: per-call checks vs one check on the script.
**VO:** And if you use hooks to block commands like git push, check this: in Code Mode, a push can reach your hook as "C D app, and git push". A hook that only matches commands starting with git will miss it. Anthropic's docs say to check every part of a command, or to hook the REPL tool and read the JavaScript itself.
[ON SCREEN] Docs excerpt; before/after hook regex.
**VO:** None of this means you should avoid Code Mode. Just keep your real guardrails in rules, hooks, or a sandbox, not in the classifier.

### 9:45 — Should you turn it on?
**VO:** For most people, yes. It was cheaper on every task we tried, by fourteen to thirty percent, with the same results. Searches and multi-step jobs gain the most. But it's experimental: it can change or disappear in any release, a Code Mode session can only be resumed with Code Mode on, and you lose Remote Control, Claude in Chrome, and computer use while it's on.
[ON SCREEN] Checklist: ✅ cheaper on all 4 tasks ✅ same answers ⚠ experimental ⚠ resume needs flag ⚠ no Chrome/computer use ⚠ check your hooks.

### 10:30 — Outro
**VO:** The task prompts, the run script, and the log analyzer are free on GitHub, link below. Run them on your own repo and post your numbers in the comments, because your codebase isn't Flask. If this helped, subscribe. We test these tools on real code so you don't have to guess.
[ON SCREEN] Repo link, subscribe end card.

---

## Description (draft)
Claude Code has a hidden experimental setting called Code Mode: Claude writes JavaScript that runs its tools in one go. We recorded 16 sessions on the Flask codebase and counted every token. It was 22% cheaper on average, and the biggest reason isn't batching.

⏱ 0:00 Hook · 0:30 What Code Mode is · 1:30 Turning it on · 2:15 The test · 3:00 Search · 4:15 Rename · 5:15 Parallel checks · 6:15 Tiny task · 6:45 The real reason · 8:00 Scoreboard · 8:45 Permissions catch · 9:45 Should you?

Setup: Claude Code 2.1.332, Sonnet 5.5, auto mode, Flask @ 49943b5a, 2 runs per task per mode. Costs at Sonnet 5.5 API prices.
🔗 Code Mode docs: https://code.claude.com/docs/en/code-mode
🔗 Benchmark kit: {{GITHUB_LINK}}
🔗 Cloudflare Code Mode: https://blog.cloudflare.com/code-mode/
🔗 Anthropic, Code execution with MCP: https://www.anthropic.com/engineering/code-execution-with-mcp
