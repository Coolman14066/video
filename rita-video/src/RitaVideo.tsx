import React from "react";
import { AbsoluteFill } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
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
 * 6 scenes with smooth dissolve transitions between them.
 * Each scene handles its own title/subtitle internally.
 * Total: ~40 seconds at 30fps = 1200 frames.
 */

const TRANSITION_FRAMES = 25;

export const RitaVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ fontFamily: FONT.family }}>
      <ParticleBackground />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENE_FRAMES.scene1}>
          <Scene1Foundation />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
          presentation={fade()}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_FRAMES.scene2}>
          <Scene2MeetRita />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
          presentation={fade()}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_FRAMES.scene3}>
          <Scene3Configured />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
          presentation={fade()}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_FRAMES.scene4}>
          <Scene4Inputs />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
          presentation={fade()}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_FRAMES.scene5}>
          <Scene5FactoryLoop />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
          presentation={fade()}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_FRAMES.scene6}>
          <Scene6Deliverables />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
