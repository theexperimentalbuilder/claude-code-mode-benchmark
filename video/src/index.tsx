import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { Main, TOTAL } from "./Main";
import { Thumbnail, ThumbB, ThumbC } from "./scenes";
import { Short, shortFrames } from "./Short";
import { SHORTS } from "./shorts";
import { FPS, H, W } from "./theme";

const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ captions: true }} />
    {SHORTS.map((s) => (
      <Composition key={s.id} id={s.id} component={Short} durationInFrames={shortFrames(s.ids)} fps={FPS} width={1080} height={1920}
        defaultProps={{ ids: s.ids, title: s.title, kicker: s.kicker }} />
    ))}
    <Still id="Thumbnail" component={Thumbnail} width={1280} height={720} />
    <Still id="ThumbB" component={ThumbB} width={1280} height={720} />
    <Still id="ThumbC" component={ThumbC} width={1280} height={720} />
  </>
);

registerRoot(Root);
