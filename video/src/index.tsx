import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { Main, TOTAL } from "./Main";
import { Thumbnail } from "./scenes";
import { FPS, H, W } from "./theme";

const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ captions: true }} />
    <Still id="Thumbnail" component={Thumbnail} width={1280} height={720} />
  </>
);

registerRoot(Root);
