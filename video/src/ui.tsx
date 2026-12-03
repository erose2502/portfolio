import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadSerif} from '@remotion/google-fonts/InstrumentSerif';
import {loadFont as loadSans} from '@remotion/google-fonts/InstrumentSans';
import {ALL_WORDS, FPS} from './timing';

export const SERIF = loadSerif().fontFamily;
export const SANS = loadSans().fontFamily;

export const C = {
  bg: '#0B0B10',
  ink: '#F4F3EF',
  ink2: '#B9B8B2',
  muted: '#93938C',
  accent: '#647AFF',
  live: '#3DDC84',
};

export const useLayout = () => {
  const {width, height} = useVideoConfig();
  const portrait = height > width;
  // u = one design unit; 1080-wide mobile and 1920-wide desktop read the same size on their screens
  const u = portrait ? width / 1080 : width / 1920;
  return {width, height, portrait, u};
};

const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** 0→1 fade over `inF` frames at the start and 1→0 over `outF` frames at the end of a sequence of length `dur` */
export const useInOut = (dur: number, inF = 10, outF = 10) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [0, inF, dur - outF, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
};

export const rise = (frame: number, at: number, dist = 40, len = 18) => {
  const p = interpolate(frame, [at, at + len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return {opacity: p, transform: `translateY(${(1 - p) * dist}px)`, filter: `blur(${(1 - p) * 8}px)`};
};

/** Film grain + vignette: sits on top of everything */
export const FilmLook: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) % 50;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,.62) 100%)'}} />
      <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: 0.11, mixBlendMode: 'overlay'}}>
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Small uppercase kicker + big serif label, lower-left */
export const Label: React.FC<{kicker?: string; title: string; at?: number}> = ({kicker, title, at = 6}) => {
  const frame = useCurrentFrame();
  const {portrait, u} = useLayout();
  return (
    <div style={{position: 'absolute', left: 90 * u, bottom: (portrait ? 560 : 210) * u, right: 90 * u, color: C.ink}}>
      {kicker && (
        <div style={{...rise(frame, at, 20), fontFamily: SANS, fontSize: 26 * u, letterSpacing: 6 * u, textTransform: 'uppercase', color: C.ink2, marginBottom: 14 * u}}>
          {kicker}
        </div>
      )}
      <div style={{...rise(frame, at + 4, 40), fontFamily: SERIF, fontSize: (portrait ? 120 : 112) * u, lineHeight: 0.95, textShadow: '0 4px 40px rgba(0,0,0,.6)'}}>{title}</div>
    </div>
  );
};

/**
 * A photo shot with a slow Ken Burns push. Portrait photos fill a phone frame;
 * on desktop they sit as a tilted card over a blurred copy of themselves.
 */
export const Shot: React.FC<{
  src: string;
  dur: number;
  kicker?: string;
  title?: string;
  side?: 'left' | 'right' | 'center';
  focus?: string; // object-position
  landscape?: boolean;
  zoom?: [number, number];
}> = ({src, dur, kicker, title, side = 'right', focus = 'center', landscape, zoom = [1.12, 1.0]}) => {
  const frame = useCurrentFrame();
  const {portrait, u, width, height} = useLayout();
  const o = useInOut(dur, 8, 8);
  const z = interpolate(frame, [0, dur], zoom);
  const img = staticFile(src);
  const fillsFrame = portrait ? !landscape : !!landscape;

  return (
    <AbsoluteFill style={{opacity: o, background: C.bg}}>
      {fillsFrame ? (
        <AbsoluteFill style={{transform: `scale(${z})`}}>
          <Img src={img} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: focus}} />
        </AbsoluteFill>
      ) : (
        <>
          <AbsoluteFill style={{transform: `scale(${1.25 * z})`, filter: 'blur(40px) brightness(.45) saturate(1.1)'}}>
            <Img src={img} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </AbsoluteFill>
          {(() => {
            // card size: tall card on desktop, wide card on mobile
            const cardH = portrait ? height * 0.36 : height * 0.82;
            const cardW = portrait ? width * 0.86 : cardH * 0.62;
            const x = portrait ? (width - cardW) / 2 : side === 'left' ? width * 0.1 : side === 'center' ? (width - cardW) / 2 : width * 0.9 - cardW;
            const yPos = portrait ? height * 0.2 : (height - cardH) / 2;
            const tilt = interpolate(frame, [0, dur], side === 'left' ? [-2.5, -1] : [2.5, 1]);
            return (
              <div
                style={{
                  position: 'absolute', left: x, top: yPos, width: cardW, height: cardH, borderRadius: 28 * u, overflow: 'hidden',
                  boxShadow: '0 40px 120px rgba(0,0,0,.7)', border: '1px solid rgba(244,243,239,.14)',
                  transform: `rotate(${portrait ? 0 : tilt}deg) translateY(${interpolate(frame, [0, 14], [40, 0], {extrapolateRight: 'clamp', easing: ease})}px)`,
                }}
              >
                <Img src={img} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: focus, transform: `scale(${z})`}} />
              </div>
            );
          })()}
        </>
      )}
      <AbsoluteFill style={{background: portrait ? 'linear-gradient(180deg, rgba(11,11,16,0) 35%, rgba(11,11,16,.88) 72%, rgba(11,11,16,.95) 100%)' : 'linear-gradient(180deg, rgba(11,11,16,0) 45%, rgba(11,11,16,.75) 100%)'}} />
      {title && (
        <div style={portrait || fillsFrame ? {} : {position: 'absolute', inset: 0, ...(side === 'right' ? {} : {left: width * 0.42})}}>
          <Label kicker={kicker} title={title} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Word-by-word captions built from the voiceover timestamps */
type Line = {words: typeof ALL_WORDS; start: number; end: number};
const LINES: Line[] = (() => {
  const out: Line[] = [];
  let cur: typeof ALL_WORDS = [];
  ALL_WORDS.forEach((w, i) => {
    const next = ALL_WORDS[i + 1];
    cur.push(w);
    const brk = /[.,?!]$/.test(w.text) || !next || next.start - w.end > 0.45 || cur.length >= 7;
    if (brk) {
      out.push({words: cur, start: cur[0].start - 0.08, end: w.end + 0.3});
      cur = [];
    }
  });
  // never overlap: a line ends when the next one starts
  out.forEach((l, i) => {
    if (out[i + 1]) l.end = Math.min(l.end, out[i + 1].start);
  });
  return out;
})();

export const Captions: React.FC<{hide: Array<[number, number]>}> = ({hide}) => {
  const frame = useCurrentFrame();
  const {portrait, u} = useLayout();
  const t = frame / FPS;
  if (hide.some(([a, b]) => t >= a && t < b)) return null;
  const line = LINES.find((l) => t >= l.start && t < l.end);
  if (!line) return null;
  const lineIn = interpolate(t, [line.start, line.start + 0.12], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: (portrait ? 330 : 84) * u, pointerEvents: 'none'}}>
      <div
        style={{
          opacity: lineIn, maxWidth: (portrait ? 920 : 1500) * u, textAlign: 'center', fontFamily: SANS, fontWeight: 600,
          fontSize: (portrait ? 54 : 46) * u, lineHeight: 1.25, color: C.ink, textShadow: '0 2px 18px rgba(0,0,0,.85)',
        }}
      >
        {line.words.map((w, i) => {
          const on = t >= w.start - 0.03;
          return (
            <span key={i} style={{opacity: on ? 1 : 0.32, transition: 'none'}}>
              {w.text.replace('...', '…')}{' '}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
