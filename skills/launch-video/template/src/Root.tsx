import { Composition } from 'remotion';
import { Launch, type LaunchProps } from './Launch.tsx';
import { FPS, TOTAL_FRAMES } from './timing.ts';

const defaults: LaunchProps = { music: true, sfx: true };
const cut = (id: string, width: number, height: number) => (
  <Composition id={id} component={Launch} width={width} height={height} fps={FPS} durationInFrames={TOTAL_FRAMES} defaultProps={defaults} />
);

export const Root = () => (
  <>
    {cut('Launch', 1920, 1080)}
    {cut('LaunchSquare', 1080, 1080)}
    {cut('LaunchVertical', 1080, 1920)}
  </>
);
