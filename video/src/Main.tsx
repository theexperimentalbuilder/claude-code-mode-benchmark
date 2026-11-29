import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import { FPS } from "./theme";
import { Bg, Captions, Checklist, SectionTag, ramp } from "./ui";
import * as S from "./scenes";
import data from "./data.json";

type Part = { w: number; el: (dur: number) => React.ReactNode };
const p = (w: number, el: (dur: number) => React.ReactNode): Part => ({ w, el });

const CONFIRM = { src: "broll/confirm-crop.png", aspect: 600 / 1229, focus: [0.012, 0.552, 0.965, 0.135] as [number, number, number, number] };

/** One entry per VO paragraph in SCRIPT.md (vo01…vo26). Each can be split into weighted parts. */
export const VISUALS: Record<string, Part[]> = {
  vo01: [p(0.3, (d) => <S.HookTitle dur={d} />), p(0.4, (d) => <S.HookSplit dur={d} />), p(0.3, (d) => <S.HookStat dur={d} />)],
  vo02: [p(1, (d) => <S.LoopDiagram dur={d} />)],
  vo03: [p(1, (d) => <S.CodeModeDiagram dur={d} />)],
  vo04: [p(1, (d) => <S.PriorArt dur={d} />)],
  vo05: [p(0.42, (d) => <S.Requirements dur={d} />), p(0.3, (d) => <S.TerminalEnable dur={d} />),
         p(0.28, (d) => <S.ImageFocus dur={d} {...CONFIRM} zoomTo={1} />)],
  vo06: [p(1, (d) => <S.SafetyAndCtrlO dur={d} />)],
  vo07: [p(1, (d) => <S.RepoStats dur={d} />)],
  vo08: [p(1, (d) => <S.TaskCards dur={d} />)],
  vo09: [p(1, (d) => <S.RecShot dur={d} name="t1-doc-links-on-1" on callouts={[
    { at: 0.25, t: "Model trips: 4 → 2" }, { at: 0.55, t: "1 script → ~80 tool calls" }]} />)],
  vo10: [p(1, (d) => <S.ResultCard dur={d} task="t1-doc-links" extra="Both modes: 0 broken links, and the same 3 cross-project references correctly set aside." />)],
  vo11: [p(1, (d) => <S.RecShot dur={d} name="t1-doc-links-off-2" on={false} callouts={[
    { at: 0.2, t: "Code Mode OFF…", c: "#7C8BA3" }, { at: 0.45, t: "…still wrote its own checking script" }]} />)],
  vo12: [p(1, (d) => <S.CodeAndRec dur={d} code={data.code.t2} title="Code row · rename + run tests (real)" rec="t2-rename-on-1" hl={[2]} />)],
  vo13: [p(1, (d) => <S.ResultCard dur={d} task="t2-rename" circle="calls" />)],
  vo14: [p(1, (d) => <S.CodeAndRec dur={d} code={data.code.t3} title="Code row · 3 checks in parallel (real)" rec="t3-health-on-2" hl={[1]} />)],
  vo15: [p(1, (d) => <S.RecShot dur={d} name="t3-health-on-1" on from={8} callouts={[
    { at: 0.05, t: "−14% cost", c: "#3FB950" }, { at: 0.3, t: "1st script: bug, ran nothing", c: "#F85149" }, { at: 0.55, t: "Claude noticed and rewrote it ✓", c: "#3FB950" }]} />)],
  vo16: [p(0.4, (d) => <S.ResultCard dur={d} task="t4-tiny" />), p(0.6, (d) => <S.QuoteVs dur={d} />)],
  vo17: [p(1, (d) => <S.StartBars dur={d} />)],
  vo18: [p(1, (d) => <S.ToolStack dur={d} />)],
  vo19: [p(1, (d) => <S.BatchingChart dur={d} />)],
  vo20: [p(1, (d) => <S.Scoreboard dur={d} />)],
  vo21: [p(1, (d) => <S.Caveats dur={d} />)],
  vo22: [p(0.3, (d) => <S.ImageFocus dur={d} {...CONFIRM} zoomTo={1} />), p(0.7, (d) => <S.PermDiagram dur={d} />)],
  vo23: [p(1, (d) => <S.HookRegex dur={d} />)],
  vo24: [p(1, (d) => <S.Guardrails dur={d} />)],
  vo25: [p(1, (d) => <Checklist dur={d} title="Should you turn it on?" fontSize={38} items={[
    { t: "Cheaper on all 4 tasks (−14% to −30%)", ok: true }, { t: "Same correct answers", ok: true },
    { t: "Experimental: can change or disappear", ok: "warn" }, { t: "Resume only with Code Mode on", ok: "warn" },
    { t: "No Remote Control, Claude in Chrome, computer use", ok: "warn" }, { t: "Check your hooks", ok: "warn" }]} />)],
  vo26: [p(1, (d) => <S.EndCard dur={d} />)],
};

type VO = { id: string; section: string; text: string; est_s: number; audio_s: number | null };
export const SHOTS = (vo as VO[]).map((v) => ({ ...v, frames: Math.round(((v.audio_s ?? v.est_s - 0.7) + 0.7) * FPS) }));
export const TOTAL = SHOTS.reduce((s, x) => s + x.frames, 0);

const FadeIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: ramp(f, 0, 8) }}>{children}</AbsoluteFill>;
};

export const Main: React.FC<{ captions: boolean }> = ({ captions }) => {
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#0B0D12" }}>
      {SHOTS.map((s) => {
        const start = at;
        at += s.frames;
        const parts = VISUALS[s.id] ?? [];
        const wsum = parts.reduce((a, b) => a + b.w, 0) || 1;
        let pat = 0;
        return (
          <Sequence key={s.id} from={start} durationInFrames={s.frames} name={`${s.id} · ${s.section}`}>
            <Bg>
              {parts.map((pt, i) => {
                const len = i === parts.length - 1 ? s.frames - pat : Math.round((pt.w / wsum) * s.frames);
                const from = pat;
                pat += len;
                return (
                  <Sequence key={i} from={from} durationInFrames={len}>
                    <FadeIn>{pt.el(len)}</FadeIn>
                  </Sequence>
                );
              })}
              <SectionTag text={s.section} />
              {captions ? <Captions text={s.text} dur={s.frames} /> : null}
            </Bg>
            {s.audio_s ? <Audio src={staticFile(`vo/${s.id}.mp3`)} /> : null}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
