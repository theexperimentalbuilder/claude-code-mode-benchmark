#!/usr/bin/env bash
# Usage: ./run.sh <task-name> <on|off>      e.g. ./run.sh t2-rename on
# Resets the Flask clone, then opens an interactive Claude Code session with the task prompt.
set -e
cd "$(dirname "$0")"
task="$1"; mode="$2"
[ -f "tasks/$task.txt" ] || { echo "no task tasks/$task.txt"; ls tasks; exit 1; }
cd flask
# Start Claude Code as a normal top-level session even if launched from another agent
# (inherited CLAUDE_* markers turn transcript saving off).
for v in $(env | grep -o '^CLAUDE[A-Z_]*'); do unset "$v"; done
git reset -q --hard 49943b5a && git clean -qfd -e .venv
if [ "$mode" = on ]; then export CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1; else export CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=0; fi
echo "$(date -u +%FT%TZ) $task $mode" >> ../runs.log
echo ">>> $task  Code Mode: $mode   (type /exit when Claude finishes)"
claude --model sonnet --permission-mode auto "$(cat ../tasks/$task.txt)"
