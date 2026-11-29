import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, INTER, MONO } from "./theme";
import { Card, Check, CodeBlock, Counter, ModeBadge, Pill, Rec, clamp, fadeUp, ramp, useIn } from "./ui";
import data from "./data.json";

type D = { dur: number };
const A = data.agg as Record<string, { off: Record<string, number>; on: Record<string, number> }>;
const usd = (n: number) => `$${n.toFixed(3)}`;
const pct = (a: number, b: number) => `${b < a ? "−" : "+"}${Math.abs(Math.round((b / a - 1) * 100))}%`;
const k = (n: number) => `${(n / 1000).toFixed(1)}K`;
export const TASK_NAMES: Record<string, string> = {
  "t1-doc-links": "Find broken doc links", "t2-rename": "Rename across files + run tests",
  "t3-health": "Tests + lint + types, explain failures", "t4-tiny": "One tiny question",
};

/* ===== HOOK ===== */
export const HookTitle: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const letters = "CODE MODE".split("");
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 40 }}>
      <div style={{ fontSize: 30, color: C.muted, fontWeight: 600, letterSpacing: 6, ...fadeUp(ramp(f, 0, 15)) }}>CLAUDE CODE’S HIDDEN SETTING</div>
      <div style={{ display: "flex", fontSize: 220, fontWeight: 900, letterSpacing: -4 }}>
        {letters.map((l, i) => {
          const p = ramp(f, 6 + i * 3, 22 + i * 3);
          return <span key={i} style={{ display: "inline-block", width: l === " " ? 60 : undefined, color: i < 4 ? C.text : C.on, ...fadeUp(p, 80) }}>{l}</span>;
        })}
      </div>
      <div style={{ display: "flex", gap: 20, opacity: ramp(f, 40, 55) }}>
        <Pill color={C.yellow}>EXPERIMENTAL</Pill><Pill color={C.off}>OFF BY DEFAULT</Pill><Pill color={C.on}>CHANGES EVERY TOOL CALL</Pill>
      </div>
      <div style={{ fontFamily: MONO, fontSize: 34, color: C.muted, opacity: ramp(f, dur * 0.55, dur * 0.55 + 15) }}>
        CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=<span style={{ color: C.on }}>1</span>
      </div>
    </AbsoluteFill>
  );
};

export const HookSplit: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const panel = (on: boolean) => {
    const cost = on ? A["t1-doc-links"].on.cost_usd : A["t1-doc-links"].off.cost_usd;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
        <Rec name={on ? "t1-doc-links-on-1" : "t1-doc-links-off-1"} on={on} dur={dur} width={860} />
        <div style={{ fontFamily: MONO, fontSize: 48, fontWeight: 700, color: on ? C.on : C.off }}>
          <Counter from={0} to={cost} at={10} len={dur - 30} fmt={usd} />
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 60, ...fadeUp(ramp(f, 0, 14)) }}>{panel(false)}{panel(true)}</div>
      <div style={{ position: "absolute", top: 70, fontSize: 30, color: C.muted, fontWeight: 600 }}>
        Same task · same model · same repo · <span style={{ color: C.text }}>16 recorded sessions</span>
      </div>
    </AbsoluteFill>
  );
};

export const HookStat: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const q = dur * 0.55;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
      <div style={{ fontSize: 40, color: C.muted, fontWeight: 600, ...fadeUp(ramp(f, 0, 12)) }}>average cost per task with Code Mode on</div>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <Counter from={0} to={-22} at={8} len={40} fmt={(n) => `${n < -0.5 ? "−" : ""}${Math.abs(Math.round(n))}%`}
          style={{ fontSize: 320, fontWeight: 900, color: C.green, letterSpacing: -10 }} />
        <span style={{
          fontSize: 260, fontWeight: 900, color: C.on, opacity: ramp(f, q, q + 10),
          transform: `scale(${1 + 0.06 * Math.sin((f - q) / 6) * (f > q ? 1 : 0)}) rotate(8deg)`, marginTop: 30,
        }}>?</span>
      </div>
      <div style={{ fontSize: 52, fontWeight: 800, opacity: ramp(f, q + 10, q + 25) }}>
        …but not for the reason everyone says.
      </div>
    </AbsoluteFill>
  );
};

/* ===== WHAT IT IS ===== */
export const LoopDiagram: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const loopLen = Math.max(40, Math.floor((dur - 30) / 4));
  const trips = Math.min(4, Math.floor(Math.max(0, f - 20) / loopLen) + (f > 20 ? 1 : 0));
  const t = ((Math.max(0, f - 20)) % loopLen) / loopLen;
  const nodes = [
    { x: 420, y: 300, t: "Claude", sub: "decides next step", c: C.on },
    { x: 1000, y: 300, t: "Tool", sub: "Bash · Read · Grep…", c: C.blue },
    { x: 710, y: 720, t: "Full result", sub: "back into context", c: C.yellow },
  ];
  const seg = Math.floor(t * 3), st = (t * 3) % 1;
  const a = nodes[seg], b = nodes[(seg + 1) % 3];
  const dot = { x: a.x + (b.x - a.x) * st, y: a.y + (b.y - a.y) * st };
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {nodes.map((n, i) => { const m = nodes[(i + 1) % 3]; return <line key={i} x1={n.x} y1={n.y} x2={m.x} y2={m.y} stroke={C.border} strokeWidth={4} strokeDasharray="10 10" />; })}
        {f > 20 && trips <= 4 ? <circle cx={dot.x} cy={dot.y} r={16} fill={C.on} style={{ filter: `drop-shadow(0 0 14px ${C.on})` }} /> : null}
      </svg>
      {nodes.map((n, i) => (
        <Card key={i} glow={n.c} style={{ position: "absolute", left: n.x - 170, top: n.y - 75, width: 340, height: 150, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", ...fadeUp(ramp(f, i * 6, i * 6 + 15)) }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: n.c }}>{n.t}</div>
          <div style={{ fontSize: 22, color: C.muted, marginTop: 6 }}>{n.sub}</div>
        </Card>
      ))}
      <div style={{ position: "absolute", right: 150, top: 220, width: 300 }}>
        <div style={{ fontSize: 26, color: C.muted, fontWeight: 600 }}>trips to the model</div>
        <div style={{ fontSize: 110, fontWeight: 900, fontFamily: MONO }}>{trips}</div>
        <div style={{ fontSize: 26, color: C.muted, fontWeight: 600, marginTop: 30 }}>context</div>
        <div style={{ width: 80, height: 420, border: `2px solid ${C.border}`, borderRadius: 12, marginTop: 10, display: "flex", flexDirection: "column-reverse", overflow: "hidden" }}>
          <div style={{ height: `${Math.min(100, 18 + trips * 20 + t * 18)}%`, background: `linear-gradient(0deg, ${C.yellow}, ${C.red})` }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const DOC_EXAMPLE = `const files = await $\`rg -l "function retryPolicy" src\`.text();
const target = files.trim().split("\\n")[0];
await edit(target, "maxAttempts: 3", "maxAttempts: 5");
({ edited: target, tests: $\`npm test -- retryPolicy\`.nothrow() });`;

export const CodeModeDiagram: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const typeF = Math.min(110, dur * 0.45);
  const steps = [["search", 1], ["edit", 3], ["run tests", 4]] as const;
  return (
    <AbsoluteFill style={{ padding: "150px 90px", flexDirection: "row", gap: 60, alignItems: "center" }}>
      <div style={{ width: 1150 }}>
        <div style={{ fontSize: 30, color: C.on, fontWeight: 700, marginBottom: 18 }}>Claude writes ONE program…</div>
        <CodeBlock code={DOC_EXAMPLE} title="code mode · example from the docs" typeFrames={typeF} fontSize={25} />
        <div style={{ display: "flex", gap: 18, marginTop: 26 }}>
          {steps.map(([s], i) => (
            <Pill key={s} color={C.blue} style={{ opacity: ramp(f, typeF * ((i + 1) / 3), typeF * ((i + 1) / 3) + 10) }}>{i + 1}. {s}</Pill>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 30, opacity: ramp(f, typeF, typeF + 15) }}>
        <div style={{ fontSize: 30, color: C.on, fontWeight: 700 }}>…and gets back only this:</div>
        <Card glow={C.green} style={{ padding: 30, fontFamily: MONO, fontSize: 26, lineHeight: 1.6 }}>
          {"{ edited: "}<span style={{ color: "#A5D6A7" }}>"src/retry.ts"</span>,<br />{"  tests: "}<span style={{ color: C.green }}>"12 passed"</span>{" }"}
        </Card>
        <div style={{ display: "flex", gap: 40, marginTop: 20 }}>
          <div><div style={{ fontSize: 24, color: C.muted }}>trips to the model</div><div style={{ fontSize: 96, fontWeight: 900, color: C.green }}>1</div></div>
          <div><div style={{ fontSize: 24, color: C.muted }}>tool calls inside</div><div style={{ fontSize: 96, fontWeight: 900 }}>3</div></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const PriorArt: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const cards = [
    { who: "Cloudflare", what: "“Code Mode” for MCP", sub: "MCP tools → a TypeScript API the model codes against", c: "#F6821F" },
    { who: "Anthropic Engineering", what: "Code execution with MCP", sub: "agents write code instead of calling tools directly", c: C.on },
  ];
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 60 }}>
      <div style={{ display: "flex", gap: 50 }}>
        {cards.map((c, i) => (
          <Card key={i} glow={c.c} style={{ width: 720, padding: 40, ...fadeUp(ramp(f, i * 12, i * 12 + 18), 50) }}>
            <div style={{ fontSize: 26, color: c.c, fontWeight: 800, letterSpacing: 1 }}>{c.who.toUpperCase()}</div>
            <div style={{ fontSize: 46, fontWeight: 800, marginTop: 10 }}>{c.what}</div>
            <div style={{ fontSize: 26, color: C.muted, marginTop: 12 }}>{c.sub}</div>
          </Card>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 40, opacity: ramp(f, dur * 0.4, dur * 0.4 + 12) }}>
        <Counter from={150000} to={150000} at={0} len={1} fmt={(n) => Math.round(n).toLocaleString("en-US")} style={{ fontSize: 120, fontWeight: 900, color: C.red }} />
        <span style={{ fontSize: 80, color: C.muted }}>→</span>
        <Counter from={150000} to={2000} at={dur * 0.45} len={40} fmt={(n) => Math.round(n).toLocaleString("en-US")} style={{ fontSize: 120, fontWeight: 900, color: C.green }} />
        <span style={{ fontSize: 40, color: C.muted }}>tokens</span>
      </div>
      <div style={{ fontSize: 34, fontWeight: 700, opacity: ramp(f, dur * 0.75, dur * 0.75 + 12) }}>
        New: it now runs <span style={{ color: C.on }}>inside your own Claude Code session</span>
      </div>
    </AbsoluteFill>
  );
};

/* ===== TURN IT ON ===== */
export const Requirements: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const yes = ["Claude Code v2.1.323+", "Native install", "Interactive terminal session"];
  const no = ["VS Code panel", "Desktop app", "Headless  claude -p"];
  const step = (dur * 0.7) / 6;
  const col = (items: string[], ok: boolean, off: number, title: string) => (
    <Card glow={ok ? C.green : C.red} style={{ width: 700, padding: 44 }}>
      <div style={{ fontSize: 30, fontWeight: 800, color: ok ? C.green : C.red, marginBottom: 26, letterSpacing: 1 }}>{title}</div>
      {items.map((t, i) => (
        <div key={t} style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 24, ...fadeUp(ramp(f, (off + i) * step, (off + i) * step + 12), 20) }}>
          <Check ok={ok} size={44} /><span style={{ fontSize: 38, fontWeight: 700, fontFamily: t.includes("claude -p") ? MONO : undefined }}>{t}</span>
        </div>
      ))}
    </Card>
  );
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 60 }}>
      {col(yes, true, 0, "YOU NEED")}{col(no, false, 3, "DOESN’T WORK IN")}
    </AbsoluteFill>
  );
};

export const TerminalEnable: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const cmd1 = "export CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1";
  const t1 = Math.min(60, dur * 0.4);
  const typed = cmd1.slice(0, Math.floor(ramp(f, 5, t1, 0, cmd1.length)));
  const cmd2 = "claude";
  const typed2 = cmd2.slice(0, Math.floor(ramp(f, t1 + 8, t1 + 18, 0, cmd2.length)));
  const banner = f > t1 + 28;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 40 }}>
      <Card style={{ width: 1500, padding: 50, fontFamily: MONO, fontSize: 40, lineHeight: 1.8 }}>
        <div><span style={{ color: C.green }}>$ </span>{typed.replace("=1", "")}{typed.endsWith("=1") ? <><span>=</span><span style={{ color: C.on, fontWeight: 700 }}>1</span></> : null}</div>
        {f > t1 + 6 ? <div><span style={{ color: C.green }}>$ </span>{typed2}</div> : null}
        {banner ? <div style={{ marginTop: 20, fontSize: 30, color: C.text, opacity: ramp(f, t1 + 28, t1 + 40) }}>
          <span style={{ color: C.yellow }}>⚠</span> Code Mode (experimental) is on · this session can be resumed only with Code Mode on</div> : null}
      </Card>
      <div style={{ fontSize: 30, color: C.muted, opacity: ramp(f, t1 + 40, t1 + 55) }}>
        or set it once in <span style={{ fontFamily: MONO, color: C.text }}>~/.claude/settings.json</span> → <span style={{ fontFamily: MONO, color: C.text }}>"env"</span>
      </div>
    </AbsoluteFill>
  );
};

export const ImageFocus: React.FC<D & { src: string; focus: [number, number, number, number]; label?: string; aspect?: number; zoomTo?: number }> = ({ dur, src, focus, label, aspect = 832 / 1229, zoomTo = 1.7 }) => {
  // focus = [x, y, w, h] as fractions of the image; zooms toward it and draws a box
  const f = useCurrentFrame();
  const z = interpolate(f, [dur * 0.25, dur * 0.6], [1, zoomTo], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cx = (focus[0] + focus[2] / 2) * 100, cy = (focus[1] + focus[3] / 2) * 100;
  const imgW = 1380, imgH = imgW * aspect;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 30 }}>
      <Card style={{ width: imgW, height: imgH, overflow: "hidden", padding: 0, ...fadeUp(ramp(f, 0, 14)) }}>
        <div style={{ width: imgW, height: imgH, transform: `scale(${z})`, transformOrigin: `${cx}% ${cy}%`, position: "relative" }}>
          <Img src={staticFile(src)} style={{ width: imgW, height: imgH }} />
          <div style={{
            position: "absolute", left: `${focus[0] * 100}%`, top: `${focus[1] * 100}%`, width: `${focus[2] * 100}%`, height: `${focus[3] * 100}%`,
            border: `3px solid ${C.on}`, borderRadius: 8, boxShadow: `0 0 30px ${C.on}88`, opacity: ramp(f, dur * 0.55, dur * 0.65),
          }} />
        </div>
      </Card>
      {label ? <div style={{ fontSize: 32, fontWeight: 700, opacity: ramp(f, dur * 0.6, dur * 0.7) }}>{label}</div> : null}
    </AbsoluteFill>
  );
};

export const SafetyAndCtrlO: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const half = dur * 0.42;
  return (
    <AbsoluteFill style={{ padding: "150px 90px", flexDirection: "row", gap: 60, alignItems: "center" }}>
      <div style={{ width: 620, display: "flex", flexDirection: "column", gap: 40 }}>
        <Card glow={C.green} style={{ padding: 36, ...fadeUp(ramp(f, 0, 14)) }}>
          <div style={{ fontSize: 26, color: C.green, fontWeight: 800 }}>SAFE BY DEFAULT</div>
          <div style={{ fontSize: 36, fontWeight: 700, marginTop: 10 }}>A cloned repo can’t turn it on</div>
          <div style={{ fontSize: 24, color: C.muted, marginTop: 10 }}>project settings ignore the flag</div>
        </Card>
        <div style={{ opacity: ramp(f, half, half + 12) }}>
          <div style={{ fontSize: 28, color: C.muted, marginBottom: 16 }}>see the code Claude wrote</div>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            {["Ctrl", "O"].map((kk, i) => (
              <React.Fragment key={kk}>
                {i ? <span style={{ fontSize: 40, color: C.muted }}>+</span> : null}
                <div style={{
                  padding: "18px 34px", fontSize: 48, fontWeight: 800, fontFamily: MONO, borderRadius: 16, border: `2px solid ${C.border}`,
                  background: C.card2, boxShadow: `0 8px 0 ${C.border}`, transform: `translateY(${f > half + 15 && f < half + 25 ? 6 : 0}px)`,
                }}>{kk}</div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
      <div style={{ flex: 1, opacity: ramp(f, half + 20, half + 35) }}>
        <CodeBlock code={data.code.t1} title="Code row · real script from our doc-links run" fontSize={17} maxLines={26} scrollFrames={Math.max(1, dur - half - 30)} />
      </div>
    </AbsoluteFill>
  );
};

/* ===== THE TEST ===== */
export const RepoStats: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const stats = [["24", "source files"], ["9,566", "lines of Python"], ["491", "tests passing"]];
  const method = ["Sonnet 5.5", "same prompts", "repo reset every run", "2× off · 2× on per task", "tokens read from session logs"];
  const step = (dur * 0.5) / method.length;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 60 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 30, ...fadeUp(ramp(f, 0, 14)) }}>
        <div style={{ fontSize: 90, fontWeight: 900 }}>pallets/<span style={{ color: C.on }}>flask</span></div>
        <Pill color={C.muted}>public · MIT</Pill>
      </div>
      <div style={{ display: "flex", gap: 40 }}>
        {stats.map(([n, l], i) => (
          <Card key={l} style={{ width: 420, padding: 36, textAlign: "center", ...fadeUp(ramp(f, 8 + i * 8, 22 + i * 8), 40) }}>
            <div style={{ fontSize: 96, fontWeight: 900 }}>{n}</div><div style={{ fontSize: 30, color: C.muted }}>{l}</div>
          </Card>
        ))}
      </div>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center", width: 1600 }}>
        {method.map((m, i) => <Pill key={m} color={C.blue} style={{ fontSize: 28, opacity: ramp(f, dur * 0.35 + i * step, dur * 0.35 + i * step + 10) }}>{m}</Pill>)}
      </div>
    </AbsoluteFill>
  );
};

export const TaskCards: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const tasks = [
    ["1", "Search + filter", "find broken doc links", true], ["2", "Change across files", "rename + run tests", true],
    ["3", "Parallel commands", "tests · lint · types", true], ["4", "Tiny question", "one function, one answer", false],
  ] as const;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 34 }}>
        {tasks.map(([n, t, s, built], i) => {
          const at = i < 3 ? i * 10 : dur * 0.55;
          return (
            <Card key={n} glow={built ? C.on : C.yellow} style={{ width: 400, height: 470, padding: 36, display: "flex", flexDirection: "column", ...fadeUp(ramp(f, at, at + 16), 50) }}>
              <div style={{ fontSize: 100, fontWeight: 900, color: built ? C.on : C.yellow }}>{n}</div>
              <div style={{ fontSize: 40, fontWeight: 800, marginTop: 10 }}>{t}</div>
              <div style={{ fontSize: 26, color: C.muted, marginTop: 10 }}>{s}</div>
              <div style={{ flex: 1 }} />
              <Pill color={built ? C.green : C.yellow} style={{ fontSize: 20, alignSelf: "flex-start" }}>{built ? "WHAT IT’S BUILT FOR" : "SHOULDN’T HELP"}</Pill>
            </Card>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ===== TASK SHOTS ===== */
export const RecShot: React.FC<D & { name: string; on: boolean; from?: number; to?: number; callouts?: { at: number; t: string; c?: string }[]; zoom?: { at: number; scale: number; x: number; y: number } }> = ({ dur, name, on, from, to, callouts = [], zoom }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 50 }}>
      <div style={fadeUp(ramp(f, 0, 12))}><Rec name={name} on={on} dur={dur} from={from} to={to} width={callouts.length ? 1240 : 1420} zoom={zoom} /></div>
      {callouts.length ? (
        <div style={{ width: 480, display: "flex", flexDirection: "column", gap: 26 }}>
          {callouts.map((c, i) => {
            const at = c.at * dur;
            return (
              <Card key={i} glow={c.c ?? C.on} style={{ padding: 28, fontSize: 34, fontWeight: 800, ...fadeUp(ramp(f, at, at + 12), 30) }}>{c.t}</Card>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const ResultCard: React.FC<D & { task: string; circle?: "calls"; extra?: string }> = ({ dur, task, circle, extra }) => {
  const f = useCurrentFrame();
  const a = A[task];
  const max = Math.max(a.off.cost_usd, a.on.cost_usd);
  const bar = (on: boolean, i: number) => {
    const v = on ? a.on.cost_usd : a.off.cost_usd;
    const p = ramp(f, 10 + i * 10, 40 + i * 10);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 170 }}><ModeBadge on={on} size={18} /></div>
        <div style={{ width: 900, height: 70, background: C.bg2, borderRadius: 14, overflow: "hidden" }}>
          <div style={{ width: `${(v / max) * 100 * p}%`, height: "100%", background: on ? `linear-gradient(90deg, ${C.on}AA, ${C.on})` : `linear-gradient(90deg, ${C.off}88, ${C.off})`, borderRadius: 14 }} />
        </div>
        <div style={{ fontFamily: MONO, fontSize: 46, fontWeight: 700, width: 200 }}>{usd(v * p)}</div>
      </div>
    );
  };
  const stats = [
    ["model calls", `${+a.off.api_calls.toFixed(1)} → ${+a.on.api_calls.toFixed(1)}`, circle === "calls"],
    ["final context", `${k(a.off.final_context)} → ${k(a.on.final_context)}`, false],
    ["time", `${Math.round(a.off.seconds)}s → ${Math.round(a.on.seconds)}s`, false],
  ] as const;
  const d = pct(a.off.cost_usd, a.on.cost_usd);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Card style={{ width: 1560, padding: 60, ...fadeUp(ramp(f, 0, 12)) }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 26, color: C.muted, fontWeight: 700, letterSpacing: 2 }}>RESULT · AVERAGE OF 2 RUNS EACH</div>
            <div style={{ fontSize: 52, fontWeight: 800, marginTop: 8 }}>{TASK_NAMES[task]}</div>
          </div>
          <div style={{ fontSize: 110, fontWeight: 900, color: C.green, opacity: ramp(f, 45, 58), transform: `scale(${0.7 + 0.3 * ramp(f, 45, 58)})` }}>{d}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 40 }}>{bar(false, 0)}{bar(true, 1)}</div>
        <div style={{ display: "flex", gap: 30, marginTop: 44 }}>
          {stats.map(([l, v, c], i) => (
            <div key={l} style={{
              flex: 1, padding: "22px 28px", borderRadius: 16, background: C.bg2, position: "relative",
              border: `2px solid ${c && f > dur * 0.5 ? C.yellow : "transparent"}`, ...fadeUp(ramp(f, 55 + i * 6, 68 + i * 6), 16),
            }}>
              <div style={{ fontSize: 24, color: C.muted }}>{l}</div>
              <div style={{ fontSize: 40, fontWeight: 800, fontFamily: MONO, marginTop: 6 }}>{v}</div>
              {c && f > dur * 0.5 ? <div style={{ position: "absolute", right: 24, top: 18, fontSize: 70, fontWeight: 900, color: C.yellow }}>?</div> : null}
            </div>
          ))}
        </div>
        {extra ? <div style={{ fontSize: 30, color: C.muted, marginTop: 30, opacity: ramp(f, dur * 0.45, dur * 0.55) }}>{extra}</div> : null}
      </Card>
    </AbsoluteFill>
  );
};

export const CodeAndRec: React.FC<D & { code: string; title: string; rec: string; from?: number; hl?: number[] }> = ({ dur, code, title, rec, from, hl = [] }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ padding: "140px 60px", flexDirection: "row", gap: 40, alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 760, ...fadeUp(ramp(f, 0, 12)) }}>
        <CodeBlock code={code} title={title} fontSize={21} highlightLines={hl} hlAt={20} wrap />
      </div>
      <div style={{ ...fadeUp(ramp(f, 12, 26)) }}><Rec name={rec} on dur={dur} from={from} width={1000} /></div>
    </AbsoluteFill>
  );
};

export const QuoteVs: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = A["t4-tiny"];
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 60 }}>
      <Card style={{ width: 760, padding: 50, ...fadeUp(ramp(f, 0, 14)) }}>
        <div style={{ fontSize: 28, color: C.muted, fontWeight: 700 }}>OTHER TESTERS</div>
        <div style={{ fontSize: 40, fontWeight: 600, marginTop: 20, lineHeight: 1.4, fontStyle: "italic" }}>
          “…it is not faster, and <span style={{ color: C.red, fontWeight: 800 }}>on a tiny task it cost more.</span>”
        </div>
        <div style={{ fontSize: 24, color: C.muted, marginTop: 24 }}>— @bolyki on X, 8 Sonnet 5.5 runs, Nov 2026</div>
      </Card>
      <div style={{ fontSize: 60, color: C.muted, fontWeight: 800, opacity: ramp(f, dur * 0.35, dur * 0.42) }}>vs</div>
      <Card glow={C.green} style={{ width: 640, padding: 50, textAlign: "center", ...fadeUp(ramp(f, dur * 0.4, dur * 0.4 + 14), 40) }}>
        <div style={{ fontSize: 28, color: C.muted, fontWeight: 700 }}>OUR TINY TASK</div>
        <div style={{ fontSize: 150, fontWeight: 900, color: C.green }}>{pct(a.off.cost_usd, a.on.cost_usd)}</div>
        <div style={{ fontFamily: MONO, fontSize: 40 }}>{usd(a.off.cost_usd)} → {usd(a.on.cost_usd)}</div>
      </Card>
    </AbsoluteFill>
  );
};

/* ===== REAL REASON ===== */
export const StartBars: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const rows = data.rows as { code_mode: string; start_context: number; task: string }[];
  const off = 52074, on = 32991;
  const bar = (v: number, isOn: boolean, i: number) => {
    const p = ramp(f, 10 + i * 12, 45 + i * 12);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ width: 190 }}><ModeBadge on={isOn} size={20} /></div>
        <div style={{ width: (v / 60000) * 1150 * p, height: 110, borderRadius: 16, background: isOn ? C.on : C.off }} />
        <Counter from={0} to={v} at={10 + i * 12} len={35} fmt={(n) => `${Math.round(n / 1000)}K`} style={{ fontSize: 72, fontWeight: 900, fontFamily: MONO }} />
      </div>
    );
  };
  const dotsAt = dur * 0.55;
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 140px", gap: 40 }}>
      <div style={{ fontSize: 34, color: C.muted, fontWeight: 600, ...fadeUp(ramp(f, 0, 12)) }}>tokens in the <b style={{ color: C.text }}>very first request</b> — before Claude does anything</div>
      {bar(off, false, 0)}{bar(on, true, 1)}
      <div style={{ display: "flex", alignItems: "center", gap: 40, opacity: ramp(f, 60, 75) }}>
        <Pill color={C.green} style={{ fontSize: 40, padding: "14px 30px" }}>−19K tokens · −37%</Pill>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 10, opacity: ramp(f, dotsAt, dotsAt + 12) }}>
        <div style={{ fontSize: 24, color: C.muted }}>every one of the 16 runs</div>
        {(["off", "on"] as const).map((m) => (
          <div key={m} style={{ display: "flex", gap: 12 }}>
            {rows.filter((r) => r.code_mode === m).map((r, i) => {
              const pp = ramp(f, dotsAt + i * 3 + (m === "on" ? 12 : 0), dotsAt + 10 + i * 3 + (m === "on" ? 12 : 0));
              return <div key={i} style={{ padding: "8px 16px", borderRadius: 10, fontFamily: MONO, fontSize: 24, fontWeight: 700, background: `${m === "on" ? C.on : C.off}22`, border: `1px solid ${m === "on" ? C.on : C.off}88`, color: m === "on" ? C.on : C.off, opacity: pp, transform: `scale(${0.8 + 0.2 * pp})` }}>{(r.start_context / 1000).toFixed(1)}K</div>;
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const ToolStack: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const off = data.tools.off as [string, number][];
  const keep = new Set(["advisor"]);
  const collapse = dur * 0.45;
  const pOn = ramp(f, collapse + 10, collapse + 30);
  return (
    <AbsoluteFill style={{ padding: "140px 100px", flexDirection: "row", gap: 70 }}>
      <div style={{ width: 1050 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}>
          <ModeBadge on={false} /><span style={{ fontSize: 34, fontWeight: 800 }}>20 tools described in every request</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {off.map(([n, len], i) => {
            const pin = ramp(f, i * 2, i * 2 + 10);
            const gone = !keep.has(n) ? ramp(f, collapse + i, collapse + i + 12) : 0;
            return (
              <div key={n} style={{
                padding: "14px 20px", borderRadius: 12, background: C.card2, border: `1px solid ${C.border}`, fontFamily: MONO, fontSize: 24,
                opacity: pin * (1 - gone * 0.8), transform: `scale(${1 - gone * 0.15})`, textDecoration: gone > 0.5 ? "line-through" : undefined,
              }}>
                {n} <span style={{ color: C.dim, fontSize: 18 }}>{(len / 1000).toFixed(1)}K</span>
              </div>
            );
          })}
        </div>
        <div style={{ fontSize: 30, color: C.muted, marginTop: 30 }}>≈ <b style={{ color: C.text }}>97K characters</b> of tool definitions</div>
      </div>
      <div style={{ flex: 1, opacity: pOn, transform: `translateX(${(1 - pOn) * 60}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}>
          <ModeBadge on /><span style={{ fontSize: 34, fontWeight: 800 }}>3 tools</span>
        </div>
        {[...(data.tools.on as [string, number][])].sort((a, b) => b[1] - a[1]).map(([n, len]) => (
          <Card key={n} glow={n === "REPL" ? C.on : undefined} style={{ padding: "22px 28px", marginBottom: 18, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: MONO, fontSize: 40, fontWeight: 700, color: n === "REPL" ? C.on : C.text }}>{n}</div>
              <div style={{ fontSize: 22, color: C.muted }}>{n === "REPL" ? "runs the JavaScript Claude writes" : n === "Poll" ? "checks on background code" : "built-in"}</div>
            </div>
            <span style={{ fontFamily: MONO, fontSize: 24, color: C.dim }}>{(len / 1000).toFixed(1)}K</span>
          </Card>
        ))}
        <div style={{ fontSize: 30, color: C.muted, marginTop: 20 }}>≈ <b style={{ color: C.text }}>40K characters</b></div>
      </div>
    </AbsoluteFill>
  );
};

export const BatchingChart: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const tasks = Object.keys(A);
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 160px", gap: 30 }}>
      <div style={{ display: "flex", fontSize: 26, color: C.muted, fontWeight: 700, letterSpacing: 1 }}>
        <div style={{ width: 640 }}>TASK</div><div style={{ width: 560 }}>MODEL CALLS off → on</div><div>COST SAVED</div>
      </div>
      {tasks.map((t, i) => {
        const a = A[t];
        const fewer = a.on.api_calls < a.off.api_calls - 0.9;
        const hl = t === "t1-doc-links" && f > dur * 0.25;
        return (
          <Card key={t} glow={hl ? C.green : undefined} style={{ display: "flex", alignItems: "center", padding: "26px 36px", ...fadeUp(ramp(f, i * 8, i * 8 + 14), 20) }}>
            <div style={{ width: 610, fontSize: 36, fontWeight: 700 }}>{TASK_NAMES[t]}</div>
            <div style={{ width: 560, fontFamily: MONO, fontSize: 40, fontWeight: 700, color: fewer ? C.green : C.muted, display: "flex", alignItems: "center", gap: 20 }}>
              {+a.off.api_calls.toFixed(1)} → {+a.on.api_calls.toFixed(1)}
              {fewer ? <Pill color={C.green} style={{ fontSize: 22, padding: "6px 14px" }}>✂ BATCHING</Pill> : null}
            </div>
            <div style={{ fontFamily: MONO, fontSize: 44, fontWeight: 900, color: C.green }}>{pct(a.off.cost_usd, a.on.cost_usd)}</div>
          </Card>
        );
      })}
      <div style={{ fontSize: 34, fontWeight: 700, marginTop: 20, opacity: ramp(f, dur * 0.55, dur * 0.62) }}>
        Short tasks: <span style={{ color: C.on }}>smaller starting prompt</span> wins. Long sessions: <span style={{ color: C.green }}>batching</span> grows.
      </div>
    </AbsoluteFill>
  );
};

/* ===== SCOREBOARD ===== */
export const Scoreboard: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const tasks = Object.keys(A);
  const tot = (m: "off" | "on") => tasks.reduce((s, t) => s + A[t][m].cost_usd, 0) / tasks.length;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Card style={{ width: 1600, padding: "40px 60px" }}>
        <div style={{ display: "flex", fontSize: 24, color: C.muted, fontWeight: 700, letterSpacing: 1, paddingBottom: 18, borderBottom: `1px solid ${C.border}` }}>
          <div style={{ flex: 1 }}>TASK</div><div style={{ width: 230 }}>OFF</div><div style={{ width: 230 }}>ON</div><div style={{ width: 160 }}>Δ</div><div style={{ width: 160 }}>CORRECT</div>
        </div>
        {tasks.map((t, i) => {
          const a = A[t];
          return (
            <div key={t} style={{ display: "flex", alignItems: "center", fontSize: 38, padding: "22px 0", borderBottom: `1px solid ${C.border}`, ...fadeUp(ramp(f, 6 + i * 10, 20 + i * 10), 16) }}>
              <div style={{ flex: 1, fontWeight: 700 }}>{TASK_NAMES[t]}</div>
              <div style={{ width: 230, fontFamily: MONO, color: C.off }}>{usd(a.off.cost_usd)}</div>
              <div style={{ width: 230, fontFamily: MONO, color: C.on }}>{usd(a.on.cost_usd)}</div>
              <div style={{ width: 160, fontFamily: MONO, fontWeight: 800, color: C.green }}>{pct(a.off.cost_usd, a.on.cost_usd)}</div>
              <div style={{ width: 160 }}><Check ok size={40} /></div>
            </div>
          );
        })}
        <div style={{ display: "flex", alignItems: "center", fontSize: 46, padding: "28px 0 6px", fontWeight: 900, opacity: ramp(f, 55, 70) }}>
          <div style={{ flex: 1 }}>All 16 runs</div>
          <div style={{ width: 230, fontFamily: MONO, color: C.off }}>{usd(tot("off"))}</div>
          <div style={{ width: 230, fontFamily: MONO, color: C.on }}>{usd(tot("on"))}</div>
          <div style={{ width: 320, fontFamily: MONO, color: C.green, fontSize: 60 }}>{pct(tot("off"), tot("on"))}</div>
        </div>
      </Card>
    </AbsoluteFill>
  );
};

export const Caveats: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const items = [
    ["2 runs per task", "small sample: directional, not a lab study"],
    ["1 model, 1 repo", "Sonnet 5.5 on Flask; your codebase will differ"],
    ["Cents add up", "hundreds of tasks a day, and more room before the context limit"],
  ];
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 40 }}>
      {items.map(([t, s], i) => (
        <Card key={t} glow={i < 2 ? C.yellow : C.green} style={{ width: 520, padding: 44, ...fadeUp(ramp(f, i * (dur * 0.22), i * (dur * 0.22) + 14), 40) }}>
          <Check ok={i < 2 ? "warn" : true} size={60} />
          <div style={{ fontSize: 44, fontWeight: 800, marginTop: 24 }}>{t}</div>
          <div style={{ fontSize: 28, color: C.muted, marginTop: 12, lineHeight: 1.4 }}>{s}</div>
        </Card>
      ))}
    </AbsoluteFill>
  );
};

/* ===== PERMISSIONS ===== */
export const PermDiagram: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const lane = (on: boolean, y: number, at: number) => {
    const calls = ["Read", "Grep", "Edit", "Bash"];
    return (
      <div style={{ position: "absolute", left: 120, top: y, width: 1680, opacity: ramp(f, at, at + 14) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}><ModeBadge on={on} /><span style={{ fontSize: 30, color: C.muted }}>auto-mode safety check</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          {on ? (
            <>
              <Card glow={C.on} style={{ padding: "22px 30px", fontFamily: MONO, fontSize: 30 }}>script.js</Card>
              <div style={{ fontSize: 60 }}>🛡️</div>
              <span style={{ fontSize: 40, color: C.muted }}>→</span>
              {calls.map((c, i) => (
                <div key={c} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <Card style={{ padding: "22px 30px", fontFamily: MONO, fontSize: 30 }}>{c}{i === 2 ? <span style={{ color: C.yellow }}>(path?)</span> : null}</Card>
                </div>
              ))}
              <Pill color={C.yellow} style={{ opacity: ramp(f, at + 40, at + 55) }}>runtime values unseen</Pill>
            </>
          ) : (
            calls.map((c) => (
              <div key={c} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ fontSize: 48 }}>🛡️</div>
                <Card style={{ padding: "22px 30px", fontFamily: MONO, fontSize: 30 }}>{c}</Card>
                <span style={{ fontSize: 34, color: C.muted }}>→</span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };
  return <AbsoluteFill>{lane(false, 230, 0)}{lane(true, 600, dur * 0.3)}</AbsoluteFill>;
};

export const HookRegex: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const bad = `# PreToolUse hook (naive)
if cmd.startswith("git push"):
    block()`;
  const good = `# check every part of the command
for part in re.split(r"&&|\\|\\||;|\\|", cmd):
    if part.strip().startswith("git push"):
        block()`;
  return (
    <AbsoluteFill style={{ padding: "150px 90px", gap: 40, justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 30, ...fadeUp(ramp(f, 0, 12)) }}>
        <span style={{ fontSize: 30, color: C.muted }}>in Code Mode your hook can receive:</span>
        <Card glow={C.yellow} style={{ padding: "18px 30px", fontFamily: MONO, fontSize: 40 }}>cd 'app' && git push</Card>
      </div>
      <div style={{ display: "flex", gap: 40 }}>
        <div style={{ flex: 1, opacity: ramp(f, dur * 0.2, dur * 0.28) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14 }}><Check ok={false} /><span style={{ fontSize: 32, fontWeight: 800, color: C.red }}>misses it</span></div>
          <CodeBlock code={bad} title="hook.py" fontSize={28} />
        </div>
        <div style={{ flex: 1, opacity: ramp(f, dur * 0.5, dur * 0.58) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14 }}><Check ok /><span style={{ fontSize: 32, fontWeight: 800, color: C.green }}>catches it</span></div>
          <CodeBlock code={good} title="hook.py" fontSize={28} />
        </div>
      </div>
      <div style={{ fontSize: 28, color: C.muted, opacity: ramp(f, dur * 0.75, dur * 0.82) }}>
        or match the <span style={{ fontFamily: MONO, color: C.on }}>REPL</span> tool and read the JavaScript from <span style={{ fontFamily: MONO, color: C.text }}>tool_input.code</span>
      </div>
    </AbsoluteFill>
  );
};

export const Guardrails: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const g = [["Permission rules", true], ["Hooks", true], ["Sandbox / container", true], ["The classifier alone", false]] as const;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 50 }}>
      <div style={{ fontSize: 50, fontWeight: 800, ...fadeUp(ramp(f, 0, 12)) }}>Where your real guardrails belong</div>
      <div style={{ display: "flex", gap: 30 }}>
        {g.map(([t, ok], i) => (
          <Card key={t} glow={ok ? C.green : C.red} style={{ width: 380, padding: 40, textAlign: "center", ...fadeUp(ramp(f, 10 + i * (dur * 0.12), 24 + i * (dur * 0.12)), 30) }}>
            <div style={{ display: "flex", justifyContent: "center" }}><Check ok={ok} size={70} /></div>
            <div style={{ fontSize: 36, fontWeight: 800, marginTop: 22, textDecoration: ok ? undefined : "line-through", color: ok ? C.text : C.muted }}>{t}</div>
          </Card>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ===== OUTRO ===== */
export const EndCard: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.03 * Math.sin(f / 8);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 50 }}>
      <Card glow={C.on} style={{ width: 1300, padding: 50, display: "flex", alignItems: "center", gap: 40, ...fadeUp(ramp(f, 0, 14)) }}>
        <div style={{ fontSize: 90 }}>📦</div>
        <div>
          <div style={{ fontSize: 26, color: C.muted, fontWeight: 700 }}>FREE · LINK IN THE DESCRIPTION</div>
          <div style={{ fontSize: 50, fontWeight: 800, marginTop: 6 }}>The benchmark kit</div>
          <div style={{ fontSize: 28, color: C.muted, marginTop: 6, fontFamily: MONO }}>tasks/ · run.sh · analyze.py</div>
        </div>
      </Card>
      <div style={{ fontSize: 40, fontWeight: 700, opacity: ramp(f, dur * 0.35, dur * 0.45) }}>Run it on your repo → post your numbers in the comments 👇</div>
      <div style={{
        padding: "26px 70px", borderRadius: 18, background: "#FF0033", fontSize: 50, fontWeight: 900, letterSpacing: 2,
        opacity: ramp(f, dur * 0.65, dur * 0.72), transform: `scale(${pulse})`,
      }}>SUBSCRIBE</div>
    </AbsoluteFill>
  );
};

/* ===== THUMBNAIL ===== */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: INTER, color: C.text, padding: 60 }}>
    <AbsoluteFill style={{ background: `radial-gradient(900px 600px at 80% 40%, ${C.on}33, transparent 70%)` }} />
    <div style={{ fontSize: 54, fontWeight: 900, letterSpacing: 1, color: C.on }}>CLAUDE CODE · CODE MODE</div>
    <div style={{ display: "flex", alignItems: "flex-end", gap: 50, marginTop: 50 }}>
      {[["OFF", 52, C.off], ["ON", 33, C.on]].map(([l, v, c]) => (
        <div key={l as string} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{ fontSize: 56, fontWeight: 900, fontFamily: MONO }}>{v}K</div>
          <div style={{ width: 170, height: (v as number) * 7.5, background: c as string, borderRadius: 18 }} />
          <div style={{ fontSize: 40, fontWeight: 900, color: c as string }}>{l}</div>
        </div>
      ))}
      <div style={{ marginLeft: 40, marginBottom: 40 }}>
        <div style={{ fontSize: 230, fontWeight: 900, color: C.green, lineHeight: 0.9, letterSpacing: -8 }}>−22%</div>
        <div style={{ fontSize: 70, fontWeight: 900, marginTop: 10 }}>but <span style={{ color: C.on }}>why?</span></div>
      </div>
    </div>
  </AbsoluteFill>
);


/* ===== THUMBNAIL OPTIONS ===== */
const ThumbFrame: React.FC<{ children: React.ReactNode; glow?: string }> = ({ children, glow = C.on }) => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: INTER, color: C.text, overflow: "hidden" }}>
    <AbsoluteFill style={{ background: `radial-gradient(800px 560px at 78% 45%, ${glow}40, transparent 70%)` }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.border}55 1px, transparent 1px), linear-gradient(90deg, ${C.border}55 1px, transparent 1px)`, backgroundSize: "48px 48px", maskImage: "radial-gradient(ellipse at 70% 50%, black 20%, transparent 75%)" }} />
    {children}
  </AbsoluteFill>
);

/** B: the surprise claim */
export const ThumbB: React.FC = () => (
  <ThumbFrame>
    <div style={{ position: "absolute", left: 60, top: 60, width: 640 }}>
      <div style={{ fontSize: 40, fontWeight: 900, color: C.on, letterSpacing: 2 }}>CLAUDE CODE</div>
      <div style={{ fontSize: 118, fontWeight: 900, lineHeight: 0.95, letterSpacing: -4, marginTop: 14 }}>
        HIDDEN<br />SETTING<br /><span style={{ color: C.green }}>−22%</span>
      </div>
    </div>
    <div style={{ position: "absolute", right: 50, top: 120, width: 520, transform: "rotate(-3deg)" }}>
      <div style={{ background: "#0E1117", border: `3px solid ${C.on}`, borderRadius: 22, padding: "26px 30px", boxShadow: `0 0 80px ${C.on}66` }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}</div>
        <div style={{ fontFamily: MONO, fontSize: 30, lineHeight: 1.5, color: C.muted }}>$ export <span style={{ fontSize: 20 }}>CLAUDE_CODE_EXPERIMENTAL_</span><br /><span style={{ color: C.text }}>CODE_MODE=</span><span style={{ color: C.on, fontWeight: 800, fontSize: 48 }}>1</span></div>
      </div>
      <div style={{ marginTop: 36, marginLeft: 40, background: C.yellow, color: "#111", fontWeight: 900, fontSize: 44, padding: "14px 26px", borderRadius: 14, transform: "rotate(4deg)", display: "inline-block" }}>NOT BATCHING?!</div>
    </div>
  </ThumbFrame>
);

/** C: the mechanism, 20 tools -> 3 */
export const ThumbC: React.FC = () => {
  const off = (data.tools.off as [string, number][]).map((t) => t[0]).slice(0, 20);
  return (
    <ThumbFrame glow={C.green}>
      <div style={{ position: "absolute", left: 50, top: 70, width: 520, display: "flex", flexWrap: "wrap", gap: 10, opacity: 0.85 }}>
        {off.map((n) => <div key={n} style={{ padding: "8px 14px", borderRadius: 10, background: C.card2, border: `1px solid ${C.border}`, fontFamily: MONO, fontSize: 22, color: C.muted, textDecoration: "line-through" }}>{n}</div>)}
      </div>
      <div style={{ position: "absolute", left: 60, bottom: 50, fontSize: 92, fontWeight: 900, letterSpacing: -3, lineHeight: 1 }}>20 TOOLS → <span style={{ color: C.on }}>3</span></div>
      <div style={{ position: "absolute", right: 60, top: 70, width: 560, textAlign: "right" }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.on, letterSpacing: 2 }}>CODE MODE</div>
        <div style={{ fontSize: 190, fontWeight: 900, color: C.green, letterSpacing: -8, lineHeight: 1 }}>−22%</div>
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 6 }}>same answers</div>
      </div>
    </ThumbFrame>
  );
};
