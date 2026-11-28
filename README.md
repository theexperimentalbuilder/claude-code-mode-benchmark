# Claude Code Code Mode benchmark

These are the scripts behind the video *"Claude Code's Hidden Code Mode, Measured"*. They run the same tasks with Claude Code's experimental Code Mode off and on, then read Claude Code's own session logs to compare tokens, cost, model calls and time.

## Our results (Sonnet 5.5, Claude Code 2.1.332, Flask @ 49943b5a, 2 runs per task per mode)

| Task | Cost off → on | Δ |
|---|---|---|
| Find broken doc links | $0.163 → $0.115 | −30% |
| Rename across files + run tests | $0.136 → $0.113 | −17% |
| Tests + lint + types, explain failures | $0.131 → $0.113 | −14% |
| One tiny question | $0.136 → $0.102 | −25% |
| **Average** | **$0.141 → $0.111** | **−22%** |

Most of the saving came from a smaller starting prompt, not from batching. With Code Mode on, Claude Code sends 3 tool definitions instead of 20, so the first request drops from about 52K to about 33K tokens. Full per-run data: [`results.csv`](results.csv).

## Run it yourself

Requirements: Claude Code ≥ 2.1.323 (native install), an interactive terminal, Python 3, and Git Bash on Windows.

```bash
git clone https://github.com/pallets/flask.git flask && cd flask && git checkout 49943b5a
python -m venv .venv && .venv/Scripts/python -m pip install -e . pytest asgiref ruff mypy   # .venv/bin on macOS/Linux
cd ..
./run.sh t2-rename off   # resets the repo, opens Claude Code with the task prompt; /exit when done
./run.sh t2-rename on
python analyze.py        # prints the comparison and writes results.csv
```

- `tasks/*.txt`: the four prompts.
- `run.sh <task> <on|off>`: resets the repo to the pinned commit, sets `CLAUDE_CODE_EXPERIMENTAL_CODE_MODE`, and launches `claude --model sonnet --permission-mode auto`.
- `analyze.py`: parses `~/.claude/projects/<project>/*.jsonl` and reports cost (Sonnet 5.5 API prices), model calls, starting and final context, and wall time. Edit `PROJ` if your clone lives somewhere other than `D:\Code\yt-codemode\flask`.
- `rec.py` / `batch.sh` (Windows): record every run unattended (mintty + ffmpeg) and stop when Claude finishes.

To use your own repo, point `run.sh` at it, write prompts that fit your codebase, and do at least 2 runs per mode, alternating off/on.

## Notes
- Code Mode is experimental and may change or be removed in any release. Docs: https://code.claude.com/docs/en/code-mode
- Costs are computed at API list prices. On a subscription, the same tokens count against your usage limits instead.
- `video/` contains the Remotion source for the video's graphics.
