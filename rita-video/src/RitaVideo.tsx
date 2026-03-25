import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { ParticleBackground } from "./components/ParticleBackground";
import { Scene1Foundation } from "./scenes/Scene1Foundation";
import { Scene2MeetRita } from "./scenes/Scene2MeetRita";
import { Scene3Configured } from "./scenes/Scene3Configured";
import { Scene4Inputs } from "./scenes/Scene4Inputs";
import { Scene5FactoryLoop } from "./scenes/Scene5FactoryLoop";
import { Scene6Deliverables } from "./scenes/Scene6Deliverables";
import { SCENE_FRAMES, FONT } from "./styles";

/**
 * Rita Video - Main Composition
 *
 * 6 scenes played back-to-back with no overlap.
 * Each scene handles its own internal fade-in / fade-out.
 * Total: 1200 frames = 40 seconds at 30fps.
 */

// Cumulative start frames for each scene
const S1_START = 0;
const S2_START = S1_START + SCENE_FRAMES.scene1;  // 150
const S3_START = S2_START + SCENE_FRAMES.scene2;  // 360
const S4_START = S3_START + SCENE_FRAMES.scene3;  // 540
const S5_START = S4_START + SCENE_FRAMES.scene4;  // 720
const S6_START = S5_START + SCENE_FRAMES.scene5;  // 1020

export const RitaVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ fontFamily: FONT.family }}>
      <ParticleBackground />

      <Sequence from={S1_START} durationInFrames={SCENE_FRAMES.scene1} name="Scene1-Foundation">
        <Scene1Foundation />
      </Sequence>

      <Sequence from={S2_START} durationInFrames={SCENE_FRAMES.scene2} name="Scene2-MeetRita">
        <Scene2MeetRita />
      </Sequence>

      <Sequence from={S3_START} durationInFrames={SCENE_FRAMES.scene3} name="Scene3-Configured">
        <Scene3Configured />
      </Sequence>

      <Sequence from={S4_START} durationInFrames={SCENE_FRAMES.scene4} name="Scene4-Inputs">
        <Scene4Inputs />
      </Sequence>

      <Sequence from={S5_START} durationInFrames={SCENE_FRAMES.scene5} name="Scene5-FactoryLoop">
        <Scene5FactoryLoop />
      </Sequence>

      <Sequence from={S6_START} durationInFrames={SCENE_FRAMES.scene6} name="Scene6-Deliverables">
        <Scene6Deliverables />
      </Sequence>
    </AbsoluteFill>
  );
};
