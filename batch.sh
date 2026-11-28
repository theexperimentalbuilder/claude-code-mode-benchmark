#!/usr/bin/env bash
# Records all remaining benchmark runs, alternating off/on.
cd "$(dirname "$0")"
plan="t4-tiny:off:2 t4-tiny:on:2"
for t in t1-doc-links t2-rename t3-health; do plan="$plan $t:off:1 $t:on:1 $t:off:2 $t:on:2"; done
for p in $plan; do
  IFS=: read task mode n <<<"$p"
  [ -f "rec/$task-$mode-$n.mp4" ] && { echo "skip $task $mode $n"; continue; }
  echo "=== $(date +%T) $task $mode $n"
  python rec.py "$task" "$mode" "$n"
  sleep 5
done
python analyze.py
