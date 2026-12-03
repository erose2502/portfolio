import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Story} from './Story';
import {FPS, TOTAL_SECONDS} from './timing';

const Root: React.FC = () => (
  <>
    <Composition id="StoryDesktop" component={Story} durationInFrames={TOTAL_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="StoryMobile" component={Story} durationInFrames={TOTAL_SECONDS * FPS} fps={FPS} width={1080} height={1920} />
  </>
);

registerRoot(Root);
