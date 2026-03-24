import { Composition } from "remotion";
import { RitaVideo } from "./RitaVideo";
import { TOTAL_FRAMES, VIDEO } from "./styles";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RitaVideo"
        component={RitaVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
      />
    </>
  );
};
