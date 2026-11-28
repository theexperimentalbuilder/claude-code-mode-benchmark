"""Reads Claude Code session logs for the Flask clone and compares Code Mode on vs off.
Usage: python analyze.py      -> prints table, writes results.csv"""
import json, glob, os, csv, statistics as st
from datetime import datetime
PROJ = os.path.expanduser("~/.claude/projects/D--Code-yt-codemode-flask")
TASKS = {open(f, encoding="utf8").read().strip()[:60]: os.path.basename(f)[:-4]
         for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "tasks", "*.txt"))}
# Sonnet 5.5, USD per million tokens (platform.claude.com pricing, Nov 2026)
P = dict(inp=2.00, w5m=2.50, w1h=4.00, read=0.10, out=10.00)

def ts(s): return datetime.fromisoformat(s.replace("Z", "+00:00"))

rows = []
for f in sorted(glob.glob(os.path.join(PROJ, "*.jsonl"))):
    recs = [json.loads(l) for l in open(f, encoding="utf8") if l.strip()]
    task = None; reqs = {}; tools = 0; repl = 0; times = []
    for r in recs:
        if r.get("timestamp"): times.append(ts(r["timestamp"]))
        m = r.get("message") or {}
        if r.get("type") == "user" and task is None:
            c = m.get("content"); c = c if isinstance(c, str) else " ".join(x.get("text", "") for x in c if isinstance(x, dict))
            task = TASKS.get(c.strip()[:60])
        if r.get("type") == "assistant":
            u0 = m.get("usage"); rid = r.get("requestId")
            # Code Mode logs the tool calls made inside a script as zero-usage records: not model calls
            if u0 and rid and (u0.get("input_tokens", 0) + u0.get("cache_read_input_tokens", 0) + u0.get("cache_creation_input_tokens", 0)) > 0:
                reqs[rid] = u0
            for b in m.get("content") or []:
                if isinstance(b, dict) and b.get("type") == "tool_use":
                    tools += 1; repl += b.get("name") == "REPL"
    if not task or not reqs: continue
    u = lambda k: sum(x.get(k, 0) or 0 for x in reqs.values())
    w1h = sum((x.get("cache_creation") or {}).get("ephemeral_1h_input_tokens", 0) for x in reqs.values())
    w5m = u("cache_creation_input_tokens") - w1h
    cost = (u("input_tokens")*P["inp"] + w5m*P["w5m"] + w1h*P["w1h"] + u("cache_read_input_tokens")*P["read"] + u("output_tokens")*P["out"]) / 1e6
    last_ctx = list(reqs.values())[-1]
    ctx = last_ctx.get("input_tokens", 0) + last_ctx.get("cache_read_input_tokens", 0) + last_ctx.get("cache_creation_input_tokens", 0)
    f0 = list(reqs.values())[0]
    start_ctx = f0.get("input_tokens", 0) + f0.get("cache_read_input_tokens", 0) + f0.get("cache_creation_input_tokens", 0)
    rows.append(dict(task=task, code_mode="on" if repl else "off", session=os.path.basename(f)[:8], start_context=start_ctx,
        api_calls=len(reqs), tool_calls=tools, repl_scripts=repl, output_tokens=u("output_tokens"),
        input_total=u("input_tokens")+u("cache_read_input_tokens")+u("cache_creation_input_tokens"),
        final_context=ctx, cost_usd=round(cost, 4), seconds=round((max(times)-min(times)).total_seconds())))

rows.sort(key=lambda r: (r["task"], r["code_mode"]))
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "results.csv"), "w", newline="") as fh:
    if rows: w = csv.DictWriter(fh, rows[0].keys()); w.writeheader(); w.writerows(rows)
cols = ["task","code_mode","session","start_context","api_calls","tool_calls","repl_scripts","input_total","output_tokens","final_context","cost_usd","seconds"]
print(" | ".join(cols)); [print(" | ".join(str(r[c]) for c in cols)) for r in rows]
print("\nAverages (on vs off):")
for t in sorted({r["task"] for r in rows}):
    g = {m: [r for r in rows if r["task"]==t and r["code_mode"]==m] for m in ("off","on")}
    if not all(g.values()): print(f"  {t}: need runs in both modes"); continue
    a = {m: {k: st.mean(r[k] for r in g[m]) for k in ("cost_usd","api_calls","final_context","seconds","start_context")} for m in g}
    d = lambda k: f"{(a['on'][k]/a['off'][k]-1)*100:+.0f}%" if a['off'][k] else "n/a"
    print(f"  {t}: cost {a['off']['cost_usd']:.3f}->{a['on']['cost_usd']:.3f} ({d('cost_usd')}), api calls {a['off']['api_calls']:.1f}->{a['on']['api_calls']:.1f}, start ctx {a['off']['start_context']:.0f}->{a['on']['start_context']:.0f}, final context {d('final_context')}, time {d('seconds')}  [n={len(g['off'])}/{len(g['on'])}]")
