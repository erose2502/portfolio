import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, Easing} from 'remotion';
import {Lottie} from '@remotion/lottie';
import everonStartup from './everon-startup.json';
import {C, Captions, FilmLook, Label, rise, SANS, SERIF, Shot, useInOut, useLayout} from './ui';
import {f, s, y, TOTAL_SECONDS, VO_2027_AT, VO_STORY_AT} from './timing';

const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** Sequence placed by absolute seconds */
const At: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => (
  <Sequence from={f(from)} durationInFrames={f(to) - f(from)}>{children}</Sequence>
);
const dur = (a: number, b: number) => f(b) - f(a);

/* ───────── A · cold open ───────── */
const Open: React.FC<{d: number}> = ({d}) => {
  const frame = useCurrentFrame();
  const {portrait, u} = useLayout();
  const o = useInOut(d, 1, 10);
  const lit = interpolate(frame, [10, d], [0, 0.55], {extrapolateRight: 'clamp'});
  const at = (sec: number) => f(s(sec)) - 0; // sequence starts at 0
  return (
    <AbsoluteFill style={{background: '#000', opacity: o}}>
      <AbsoluteFill style={{alignItems: portrait ? 'center' : 'flex-end', justifyContent: 'flex-end', paddingRight: portrait ? 0 : 220 * u}}>
        <Img
          src={staticFile('photos/portrait-cutout.webp')}
          style={{height: (portrait ? 1150 : 900) * u, opacity: lit, filter: 'grayscale(1) contrast(1.1)', transform: `scale(${interpolate(frame, [0, d], [1.06, 1])})`, transformOrigin: 'bottom'}}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: portrait ? 'flex-start' : 'center', padding: portrait ? `${300 * u}px ${80 * u}px` : `0 ${160 * u}px`}}>
        <div style={{fontFamily: SERIF, color: C.ink, fontSize: (portrait ? 112 : 120) * u, lineHeight: 1.02}}>
          <div style={rise(frame, at(0))}>Before the code.</div>
          <div style={rise(frame, at(1.52))}>Before the clients.</div>
          <div style={{...rise(frame, at(3.24)), fontStyle: 'italic', color: C.ink2, fontSize: (portrait ? 72 : 64) * u, marginTop: 30 * u}}>
            I was just trying to find my lane.
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── typographic card over a dimmed photo ───────── */
const TypeCard: React.FC<{d: number; bg?: string; lines: Array<{text: React.ReactNode; at: number; italic?: boolean; small?: boolean}>}> = ({d, bg, lines}) => {
  const frame = useCurrentFrame();
  const {portrait, u} = useLayout();
  const o = useInOut(d, 8, 8);
  return (
    <AbsoluteFill style={{background: C.bg, opacity: o}}>
      {bg && (
        <AbsoluteFill style={{transform: `scale(${interpolate(frame, [0, d], [1.15, 1.05])})`, filter: 'blur(10px) brightness(.32) grayscale(.4)'}}>
          <Img src={staticFile(bg)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: (portrait ? 80 : 200) * u, textAlign: 'center'}}>
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              ...rise(frame, l.at), fontFamily: l.small ? SANS : SERIF, fontStyle: l.italic ? 'italic' : 'normal', color: l.small ? C.ink2 : C.ink,
              fontSize: (l.small ? 32 : portrait ? 104 : 116) * u, letterSpacing: l.small ? 6 * u : 0, textTransform: l.small ? 'uppercase' : 'none',
              lineHeight: 1.04, marginBottom: (l.small ? 28 : 10) * u,
            }}
          >
            {l.text}
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Accent: React.FC<{children: React.ReactNode}> = ({children}) => <span style={{color: C.accent, fontStyle: 'italic'}}>{children}</span>;

/* ───────── two phone screens side by side (Bell) ───────── */
const Phones: React.FC<{d: number; a: string; b: string; kicker: string; title: string}> = ({d, a, b, kicker, title}) => {
  const frame = useCurrentFrame();
  const {portrait, u, height} = useLayout();
  const o = useInOut(d, 8, 8);
  const h = portrait ? height * 0.42 : height * 0.78;
  const phone = (src: string, i: number) => (
    <div
      style={{
        height: h, width: h * 0.46, borderRadius: 44 * u, overflow: 'hidden', border: `${6 * u}px solid #1d1d24`, boxShadow: '0 40px 100px rgba(0,0,0,.6)',
        transform: `translateY(${interpolate(frame, [i * 5, i * 5 + 18], [80, i ? 40 : 0], {extrapolateRight: 'clamp', easing: ease})}px) rotate(${i ? 4 : -4}deg)`,
      }}
    >
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} />
    </div>
  );
  return (
    <AbsoluteFill style={{opacity: o, background: 'radial-gradient(ellipse at 50% 40%, #2a1f6b 0%, #0B0B10 70%)'}}>
      <AbsoluteFill style={{flexDirection: 'row', gap: 50 * u, alignItems: portrait ? 'flex-start' : 'center', justifyContent: portrait ? 'center' : 'flex-end', paddingRight: portrait ? 0 : 180 * u, paddingTop: portrait ? 280 * u : 0}}>
        {phone(a, 0)}
        {phone(b, 1)}
      </AbsoluteFill>
      <Label kicker={kicker} title={title} />
    </AbsoluteFill>
  );
};

/* ───────── six systems → the live projects, as the site's work cards ───────── */
// only projects that are live today; media and copy come from the portfolio site
type Proj = {name: string; kicker: string; note: string; icon: string; ib: string; iconFill?: boolean; video?: string; startSec?: number; pillarboxed?: boolean; fitContent?: boolean; pos?: string; img?: string; everon?: boolean};
const PROJECTS: Proj[] = [
  {name: 'Kazi Orchestrate', kicker: 'AI agents', note: 'Three agents, one job each.', icon: 'work/kazi-icon.webp', ib: '#000', video: 'work/work-agents.mp4', startSec: 1},
  {name: 'Meguaz', kicker: 'AI travel', note: 'Your whole trip, door to door.', icon: 'work/meguaz-icon.webp', ib: '#fff', video: 'work/work-meguaz.mp4', startSec: 8},
  {name: 'Kazi Coder', kicker: 'AI coding agent', note: 'A VS Code agent with memory.', icon: 'work/kazi-icon.webp', ib: '#000', video: 'work/cody-wave.mp4', startSec: 0.5, pillarboxed: true, pos: 'center 30%'},
  {name: 'Everon', kicker: 'AI career coach', note: 'Resume, coaching and live voice.', icon: 'work/everon-icon.webp', ib: '#16213e', iconFill: true, everon: true},
  {name: 'Rhema', kicker: 'AI companion', note: 'A mobile-first spiritual companion.', icon: 'work/rhema-icon.png', ib: '#0f172a', iconFill: true, video: 'work/rhema-intro.mp4', startSec: 1.5, pillarboxed: true, fitContent: true},
];

/** Everon's own startup screen (StartupAnimation.tsx + App.css), sized to a card */
const EveronStartup: React.FC<{h: number}> = ({h}) => {
  const frame = useCurrentFrame();
  const k = h / 420; // card media height → scale
  const up = (delaySec: number, dist: number) => {
    const p = interpolate(frame, [delaySec * 30, (delaySec + 0.8) * 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
    return {opacity: p, transform: `translateY(${(1 - p) * dist * k}px)`};
  };
  return (
    <AbsoluteFill style={{background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0f0f 100%)', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", opacity: interpolate(frame, [0, 15], [0, 1], {extrapolateRight: 'clamp'})}}>
      <div style={{width: 210 * k, height: 210 * k}}>
        <Lottie animationData={everonStartup as never} loop style={{width: '100%', height: '100%'}} />
      </div>
      <div style={{...up(0.5, 30), fontSize: 44 * k, fontWeight: 700, color: '#fff', letterSpacing: 2 * k, margin: `${14 * k}px 0 ${6 * k}px`}}>Everon</div>
      <div style={{...up(0.7, 20), fontSize: 17 * k, color: 'rgba(255,255,255,.7)', fontWeight: 300, letterSpacing: 1 * k}}>AI Career Coach</div>
      <div style={{...up(0.9, 20), fontSize: 14 * k, color: 'rgba(32,178,170,.8)', fontStyle: 'italic', letterSpacing: 0.5 * k, marginTop: 12 * k}}>Created by Elijah Rose</div>
    </AbsoluteFill>
  );
};

const WorkCard: React.FC<{p: Proj; at: number; w: number; mediaH: number; showNote: boolean}> = ({p, at, w, mediaH, showNote}) => {
  const frame = useCurrentFrame();
  const {u} = useLayout();
  const t = frame - at;
  const z = interpolate(t, [0, 150], [1.12, 1.0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{width: w, ...rise(frame, at, 60, 18)}}>
      <div
        style={{
          position: 'relative', height: mediaH, borderRadius: 28 * u, overflow: 'hidden', background: '#14141A',
          border: '1px solid rgba(244,243,239,.14)', boxShadow: '0 30px 70px -30px rgba(0,0,0,.8)',
        }}
      >
        {p.everon ? (
          <Sequence from={at} layout="none"><EveronStartup h={mediaH} /></Sequence>
        ) : p.video ? (
          <Sequence from={at} layout="none">
            {/* pillarboxed clips: scale up past the black side bars (and the corner watermark).
                fitContent (a logo that must not be cropped) shrinks into narrow cards over a blurred copy */}
            {p.fitContent && w / mediaH < 1 && (
              <OffthreadVideo src={staticFile(p.video)} startFrom={Math.round((p.startSec ?? 0) * 30)} muted
                style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.6)', filter: 'blur(18px) brightness(.8)'}} />
            )}
            {p.fitContent && w / mediaH < 1 ? (
              // full 16:9 frame, centred and shrunk so the logo and its line fit the card's width
              <OffthreadVideo src={staticFile(p.video)} startFrom={Math.round((p.startSec ?? 0) * 30)} muted
                style={{position: 'absolute', top: 0, height: '100%', width: mediaH * 16 / 9, left: (w - mediaH * 16 / 9) / 2,
                  transform: `scale(${Math.min(1, (w / mediaH) / 1.2)})`}} />
            ) : (
            <OffthreadVideo src={staticFile(p.video)} startFrom={Math.round((p.startSec ?? 0) * 30)} muted
              style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos ?? 'center',
                transform: `scale(${(p.pillarboxed ? Math.max(1.05, w / mediaH) : 1) * (1 + (z - 1) * 0.4)})`, transformOrigin: p.pos ?? 'center'}} />
            )}
          </Sequence>
        ) : (
          <Img src={staticFile(p.img!)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos, transform: `scale(${z})`, transformOrigin: 'top left'}} />
        )}
        <div style={{position: 'absolute', top: 16 * u, left: 16 * u, display: 'flex', alignItems: 'center', gap: 8 * u, padding: `${6 * u}px ${14 * u}px`, borderRadius: 999,
          background: 'rgba(11,11,16,.55)', border: '1px solid rgba(255,255,255,.22)', fontFamily: SANS, fontSize: 18 * u, fontWeight: 600, color: '#fff'}}>
          <span style={{width: 9 * u, height: 9 * u, borderRadius: 99, background: C.live, boxShadow: `0 0 ${10 * u}px ${C.live}`}} />Live
        </div>
      </div>
      <div style={{marginTop: 18 * u}}>
        <div style={{fontFamily: SANS, fontSize: 16 * u, fontWeight: 700, letterSpacing: 3 * u, textTransform: 'uppercase', color: C.muted}}>{p.kicker}</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 12 * u, marginTop: 8 * u, fontFamily: SERIF, fontSize: 40 * u, lineHeight: 1.05, color: C.ink, whiteSpace: 'nowrap'}}>
          <span style={{flex: 'none', width: 44 * u, height: 44 * u, borderRadius: 11 * u, background: p.ib, border: '1px solid rgba(255,255,255,.16)', display: 'grid', placeItems: 'center', overflow: 'hidden'}}>
            <Img src={staticFile(p.icon)} style={p.iconFill ? {width: '100%', height: '100%', objectFit: 'cover'} : {width: '80%', height: '80%', objectFit: 'contain'}} />
          </span>
          {p.name}
        </div>
        {showNote && <div style={{marginTop: 8 * u, fontFamily: SANS, fontSize: 19 * u, lineHeight: 1.4, color: C.ink2}}>{p.note}</div>}
      </div>
    </div>
  );
};

const Six: React.FC<{d: number}> = ({d}) => {
  const frame = useCurrentFrame();
  const {portrait, u, width, height} = useLayout();
  const o = useInOut(d, 8, 10);
  const rel = (sec: number) => f(s(sec)) - f(s(36.95));
  const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
  const n = Math.round(interpolate(frame, [rel(37.2), rel(38.6)], [1, 6], clamp));
  // the big number lifts into a header, then the cards come up beneath it
  const lift = interpolate(frame, [rel(38.9), rel(39.6)], [0, 1], {...clamp, easing: ease});
  const solo = interpolate(frame, [rel(40.2), rel(40.2) + 6], [0, 1], clamp);
  const cardsAt = rel(39.4);

  const pad = (portrait ? 56 : 90) * u, gap = (portrait ? 36 : 28) * u;
  const cols = portrait ? 2 : 5;
  const cardW = (width - pad * 2 - gap * (cols - 1)) / cols;
  const mediaH = portrait ? 300 * u : 420 * u;
  const headTop = portrait ? 150 * u : 70 * u;
  const headScale = interpolate(lift, [0, 1], [1, portrait ? 0.42 : 0.36]);
  const centerY = height / 2 - (portrait ? 330 : 300) * u;
  const headY = interpolate(lift, [0, 1], [centerY, headTop]);

  return (
    <AbsoluteFill style={{background: C.bg, opacity: o}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 0%, rgba(100,122,255,.16), rgba(11,11,16,0) 60%)'}} />
      {/* header: 6 · AI systems · 12 months · Solo */}
      <div style={{position: 'absolute', left: 0, right: 0, top: headY, display: 'flex', flexDirection: 'column', alignItems: 'center', transformOrigin: 'top center', transform: `scale(${headScale})`, opacity: interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'})}}>
        <div style={{fontFamily: SERIF, fontSize: 460 * u, lineHeight: 0.85, color: C.ink}}>{n}</div>
        <div style={{fontFamily: SANS, fontSize: 34 * u * (1 + lift * 1.4), letterSpacing: 8 * u, textTransform: 'uppercase', color: C.ink2, whiteSpace: 'nowrap'}}>AI systems · 12 months</div>
      </div>
      <div
        style={{
          position: 'absolute', top: portrait ? headTop + 260 * u : headTop + 70 * u, left: portrait ? 0 : width / 2 + 300 * u, right: portrait ? 0 : 'auto',
          display: 'flex', justifyContent: 'center', opacity: solo,
        }}
      >
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 72 * u, color: C.accent, transform: `scale(${interpolate(solo, [0, 1], [1.6, 1])}) rotate(-4deg)`,
          border: `${3 * u}px solid ${C.accent}`, borderRadius: 16 * u, padding: `0 ${26 * u}px`}}>Solo.</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: portrait ? headTop + 380 * u : headTop + 230 * u, textAlign: 'center', ...rise(frame, cardsAt - 4, 16, 12),
        fontFamily: SANS, fontSize: 24 * u, letterSpacing: 6 * u, textTransform: 'uppercase', color: C.ink2}}>
        <span style={{display: 'inline-block', width: 11 * u, height: 11 * u, borderRadius: 99, background: C.live, marginRight: 12 * u, boxShadow: `0 0 ${12 * u}px ${C.live}`}} />
        Live today
      </div>
      {/* cards */}
      <div style={{position: 'absolute', left: pad, right: pad, top: portrait ? headTop + 450 * u : headTop + 300 * u,
        display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: gap, rowGap: (portrait ? 40 : 0) * u}}>
        {PROJECTS.map((p, i) => (
          <WorkCard key={p.name} p={p} at={cardsAt + i * 5} w={cardW} mediaH={mediaH} showNote={!portrait} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ───────── today: AI marketing developer ───────── */
const Today: React.FC<{d: number}> = ({d}) => {
  const frame = useCurrentFrame();
  const {portrait, u} = useLayout();
  const o = useInOut(d, 6, 10);
  return (
    <AbsoluteFill style={{background: '#000', opacity: o}}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end'}}>
        <Img
          src={staticFile('photos/portrait-cutout.webp')}
          style={{height: (portrait ? 1250 : 980) * u, filter: 'grayscale(1) contrast(1.05)', transform: `scale(${interpolate(frame, [0, d], [1, 1.07])})`, transformOrigin: 'bottom'}}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.0) 40%, rgba(0,0,0,.85) 100%)'}} />
      <AbsoluteFill style={{justifyContent: portrait ? 'flex-start' : 'center', alignItems: 'center', paddingTop: portrait ? 240 * u : 0}}>
        <div style={{display: 'flex', flexDirection: portrait ? 'column' : 'row', width: '100%', justifyContent: 'space-between', alignItems: 'center', padding: `0 ${(portrait ? 60 : 130) * u}px`, gap: 20 * u}}>
          <div style={{...rise(frame, 2), fontFamily: SANS, fontSize: 30 * u, letterSpacing: 8 * u, textTransform: 'uppercase', color: C.ink2, textAlign: portrait ? 'center' : 'left'}}>
            Today
            <div style={{fontFamily: SERIF, textTransform: 'none', letterSpacing: 0, fontSize: (portrait ? 120 : 130) * u, color: C.ink, lineHeight: 0.95, marginTop: 12 * u}}>AI Marketing</div>
          </div>
          <div style={{...rise(frame, 10), fontFamily: SERIF, fontStyle: 'italic', fontSize: (portrait ? 120 : 130) * u, color: C.accent, lineHeight: 0.95, marginTop: portrait ? 0 : 50 * u}}>Developer</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ADS = [
  'saltline-coffee', 'summit-roofing', 'harbor-smile-dental', 'velvet-room-salon', 'brightwell-plumbing', 'moxie-strength-club',
  'tidewater-homes', 'lumen-yoga-studio', 'northside-barber-co', 'copper-kettle-bakery', 'fernbrook-auto-care', 'willow-lane-flowers',
  'pinecrest-physio', 'ironleaf-landscaping', 'little-orbit-daycare', 'bluecrest-mortgage',
];
const AdWall: React.FC<{d: number}> = ({d}) => {
  const frame = useCurrentFrame();
  const {portrait, u, width} = useLayout();
  const o = useInOut(d, 8, 12);
  const cols = portrait ? 3 : 5;
  const colW = (width - 40 * u * (cols + 1)) / cols;
  return (
    <AbsoluteFill style={{background: C.bg, opacity: o}}>
      <AbsoluteFill style={{flexDirection: 'row', gap: 40 * u, padding: `0 ${40 * u}px`, transform: 'rotate(-6deg) scale(1.25)'}}>
        {Array.from({length: cols}).map((_, c) => {
          const dir = c % 2 ? 1 : -1;
          const off = interpolate(frame, [0, d], [0, 260 * u]) * dir - (c % 2 ? 500 * u : 0);
          return (
            <div key={c} style={{width: colW, display: 'flex', flexDirection: 'column', gap: 40 * u, transform: `translateY(${off}px)`}}>
              {Array.from({length: 6}).map((__, r) => (
                <Img key={r} src={staticFile(`ads/${ADS[(c * 5 + r * 3) % ADS.length]}.webp`)} style={{width: '100%', borderRadius: 22 * u, boxShadow: '0 20px 50px rgba(0,0,0,.5)'}} />
              ))}
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(11,11,16,.82) 20%, rgba(11,11,16,.35) 80%)'}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 90 * u}}>
        <div style={{...rise(frame, 4), fontFamily: SERIF, fontSize: (portrait ? 108 : 120) * u, color: C.ink, lineHeight: 1}}>
          Ads that bring <Accent>real customers</Accent>
          <br />
          through the door.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── 2027 ───────── */
const Next: React.FC<{d: number}> = ({d}) => {
  const frame = useCurrentFrame();
  const {portrait, u} = useLayout();
  const o = useInOut(d, 4, 8);
  const rel = (sec: number) => f(y(sec)) - f(y(0));
  const big = interpolate(frame, [rel(0.4), rel(1.6)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const lift = interpolate(frame, [rel(3.1), rel(3.7)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const items = [
    {at: 3.4, a: 'More businesses', b: 'growing with AI.', bg: 'photos/plaith-wall.jpg'},
    {at: 5.56, a: 'More agents', b: 'doing the heavy lifting.', bg: 'photos/kazi-crew.jpg'},
    {at: 7.68, a: 'More of my own products', b: "in people's hands.", bg: 'photos/meguaz-app.jpg'},
  ];
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% ${portrait ? 30 : 50}%, #1a2266 0%, ${C.bg} 65%)`, opacity: o}}>
      {items.map((it, i) => {
        const nextAt = items[i + 1] ? rel(items[i + 1].at) : d;
        const op = interpolate(frame, [rel(it.at) - 4, rel(it.at) + 10, nextAt, nextAt + 10], [0, 0.3, 0.3, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <AbsoluteFill key={it.bg} style={{opacity: op, transform: `scale(${interpolate(frame, [rel(it.at), d], [1.12, 1.0], {extrapolateLeft: 'clamp'})})`, filter: 'blur(4px) grayscale(.3)'}}>
            <Img src={staticFile(it.bg)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            fontFamily: SERIF, color: C.ink, fontSize: (portrait ? 400 : 520) * u, lineHeight: 0.8, letterSpacing: -10 * u,
            opacity: big, filter: `blur(${(1 - big) * 30}px)`,
            transform: `scale(${interpolate(big, [0, 1], [1.4, 1]) * interpolate(lift, [0, 1], [1, portrait ? 0.55 : 0.42])}) translateY(${lift * (portrait ? -900 : -760) * u}px)`,
          }}
        >
          20<span style={{color: C.accent, fontStyle: 'italic'}}>27</span>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', padding: `${(portrait ? 200 : 140) * u}px ${(portrait ? 70 : 200) * u}px 0`, gap: (portrait ? 50 : 34) * u}}>
        {items.map((it, i) => (
          <div key={i} style={{...rise(frame, rel(it.at), 50), fontFamily: SERIF, fontSize: (portrait ? 84 : 92) * u, color: C.ink, lineHeight: 1.02, textAlign: portrait ? 'left' : 'center'}}>
            {it.a} {portrait && <br />}
            <span style={{fontStyle: 'italic', color: C.ink2}}>{it.b}</span>
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── trucker / designer / builder ───────── */
const Triptych: React.FC<{d: number}> = ({d}) => {
  const frame = useCurrentFrame();
  const {portrait, u} = useLayout();
  const o = useInOut(d, 4, 12);
  const rel = (sec: number) => f(y(sec)) - f(y(10.25));
  const panels = [
    {src: 'photos/trucker.jpg', word: 'The trucker.', at: 10.35, pos: 'center 70%'},
    {src: 'photos/chaos-majik.jpg', word: 'The designer.', at: 11.15, pos: 'center 30%'},
    {src: 'photos/debugging.jpg', word: 'The builder.', at: 12.2, pos: 'center 30%'},
  ];
  const merge = interpolate(frame, [rel(13.1), rel(14.6)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <AbsoluteFill style={{background: '#000', opacity: o}}>
      <AbsoluteFill style={{flexDirection: portrait ? 'column' : 'row', gap: 14 * u, padding: 14 * u, opacity: 1 - merge * 0.85}}>
        {panels.map((p, i) => {
          const pin = interpolate(frame, [rel(p.at), rel(p.at) + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
          return (
            <div key={i} style={{flex: 1, position: 'relative', overflow: 'hidden', borderRadius: 16 * u, opacity: pin}}>
              <Img src={staticFile(p.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos, filter: 'grayscale(1) brightness(.7)', transform: `scale(${1.15 - pin * 0.1})`}} />
              <div style={{position: 'absolute', left: 30 * u, bottom: 26 * u, fontFamily: SERIF, fontStyle: 'italic', fontSize: (portrait ? 84 : 78) * u, color: C.ink}}>{p.word}</div>
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 80 * u}}>
        <div style={{...rise(frame, rel(13.15), 30), fontFamily: SERIF, fontSize: (portrait ? 110 : 128) * u, color: C.ink, lineHeight: 1}}>
          It was always <Accent>the same guy.</Accent>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── end: movie-style title reveal, then the sign-off ───────── */
const End: React.FC<{d: number}> = ({d}) => {
  const frame = useCurrentFrame();
  const {portrait, u} = useLayout();
  const o = useInOut(d, 6, 24);
  const rel = (sec: number) => f(y(sec)) - f(y(15.1));
  const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
  // title: tracks in from wide letter-spacing, sharpens out of a blur, light sweeps across once
  const t = interpolate(frame, [rel(15.3), rel(16.6)], [0, 1], {...clamp, easing: ease});
  const sweep = interpolate(frame, [rel(15.6), rel(17.0)], [-30, 130], clamp);
  // after the title lands, it lifts to make room for the sign-off and the portrait rises behind
  const lift = interpolate(frame, [rel(16.7), rel(17.5)], [0, 1], {...clamp, easing: ease});
  const portraitIn = interpolate(frame, [rel(16.8), rel(18.4)], [0, 0.55], clamp);
  const pulse = 0.55 + 0.45 * Math.sin(frame / 6);
  const titleSize = (portrait ? 150 : 210) * u;
  return (
    <AbsoluteFill style={{background: '#000', opacity: o}}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end'}}>
        <Img
          src={staticFile('photos/portrait-cutout.webp')}
          style={{height: (portrait ? 1150 : 900) * u, filter: 'grayscale(1)', opacity: portraitIn, transform: `scale(${interpolate(frame, [0, d], [1.06, 1])})`, transformOrigin: 'bottom'}}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.2) 30%, rgba(0,0,0,.92) 88%)'}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', transform: `translateY(${lift * (portrait ? -560 : -250) * u}px) scale(${1 - lift * 0.22})`}}>
        <div style={{...rise(frame, rel(15.16), 20, 14), fontFamily: SERIF, fontStyle: 'italic', fontSize: (portrait ? 64 : 70) * u, color: C.ink2, marginBottom: 10 * u}}>I am</div>
        <div
          style={{
            position: 'relative', fontFamily: SERIF, fontSize: titleSize, lineHeight: 1, color: C.ink, whiteSpace: 'nowrap',
            letterSpacing: interpolate(t, [0, 1], [0.5, 0.06]) * titleSize, textTransform: 'uppercase',
            opacity: t, filter: `blur(${(1 - t) * 14}px)`, textShadow: `0 0 ${40 * u}px rgba(100,122,255,${0.35 * t})`,
            paddingLeft: 0.06 * titleSize, // balances the trailing letter-space so the word sits centred
            WebkitMaskImage: 'linear-gradient(90deg, #000, #000)',
          }}
        >
          Elijah Rose
          <span
            style={{
              position: 'absolute', inset: 0, color: 'transparent', paddingLeft: 0.06 * titleSize,
              background: `linear-gradient(100deg, transparent ${sweep - 12}%, rgba(255,255,255,.95) ${sweep}%, transparent ${sweep + 12}%)`,
              WebkitBackgroundClip: 'text', backgroundClip: 'text', letterSpacing: 'inherit',
            }}
          >
            Elijah Rose
          </span>
        </div>
        <div style={{width: interpolate(t, [0, 1], [0, (portrait ? 600 : 900) * u]), height: 1, background: 'rgba(244,243,239,.4)', marginTop: 34 * u}} />
        <div style={{...rise(frame, rel(16.2), 12), fontFamily: SANS, fontSize: 30 * u, letterSpacing: 10 * u, textTransform: 'uppercase', color: C.ink2, marginTop: 30 * u}}>
          AI Marketing Developer
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', textAlign: 'center', paddingBottom: (portrait ? 300 : 110) * u}}>
        <div style={{...rise(frame, rel(16.9), 30), fontFamily: SERIF, fontStyle: 'italic', fontSize: (portrait ? 76 : 80) * u, color: C.accent}}>
          This is just the beginning.
        </div>
        <div style={{...rise(frame, rel(18.8), 20), display: 'flex', alignItems: 'center', gap: 16 * u, marginTop: 34 * u, fontFamily: SANS, fontSize: 34 * u, color: C.ink}}>
          <span style={{width: 16 * u, height: 16 * u, borderRadius: 99, background: C.live, opacity: pulse, boxShadow: `0 0 ${18 * u}px ${C.live}`}} />
          Available now · elijahrose.us
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── the edit ───────── */
export const Story: React.FC = () => {
  const end = TOTAL_SECONDS;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {/* A · open */}
      <At from={0} to={s(5.2)}><Open d={dur(0, s(5.2))} /></At>

      {/* B · the jobs */}
      <At from={s(5.2)} to={s(6.6)}><Shot src="photos/trucker.jpg" dur={dur(s(5.2), s(6.6))} kicker="01 · The road" title="Truck driver" focus="center 70%" /></At>
      <At from={s(6.55)} to={s(8.95)}><Shot src="photos/forklift.jpg" dur={dur(s(6.55), s(8.95))} kicker="02 · The floor" title="Warehouse" side="left" /></At>
      <At from={s(8.9)} to={s(10.65)}><Shot src="photos/real-estate-class.jpg" dur={dur(s(8.9), s(10.65))} kicker="03 · The classroom" title="Real estate" /></At>
      <At from={s(10.6)} to={s(12.2)}><Shot src="photos/just-sold.jpg" dur={dur(s(10.6), s(12.2))} landscape side="center" zoom={[1.0, 1.08]} /></At>

      {/* C · nights */}
      <At from={s(12.15)} to={s(14.4)}>
        <TypeCard d={dur(s(12.15), s(14.4))} bg="photos/blender.jpg" lines={[{text: 'But at night,', at: 4}, {text: <Accent>I was building.</Accent>, at: f(13.6 - 12.15)}]} />
      </At>
      <At from={s(14.35)} to={s(15.5)}><Shot src="photos/blender.jpg" dur={dur(s(14.35), s(15.5))} kicker="3D" title="Blender" focus="center 75%" /></At>
      <At from={s(15.45)} to={s(16.95)}><Shot src="photos/chaos-majik.jpg" dur={dur(s(15.45), s(16.95))} kicker="Design" title="Figma" side="left" focus="center 35%" /></At>
      <At from={s(16.9)} to={s(18.3)}><Shot src="photos/everrose-1.jpg" dur={dur(s(16.9), s(18.3))} kicker="My clothing brand" title="Ever Rose" focus="center 20%" /></At>
      <At from={s(18.25)} to={s(19.8)}><Shot src="photos/everrose-2.jpg" dur={dur(s(18.25), s(19.8))} kicker="Ever Rose Fashion" title="Black Rose" side="left" focus="center 25%" /></At>

      {/* D · feel → think */}
      <At from={s(19.75)} to={s(24.8)}>
        <TypeCard
          d={dur(s(19.75), s(24.8))}
          bg="photos/portfolio-figma.png"
          lines={[
            {text: 'Design taught me how people feel.', at: 4},
            {text: <>Then I wanted to build<br />things that <Accent>think.</Accent></>, at: f(22.08 - 19.75)},
          ]}
        />
      </At>

      {/* E · learning to code */}
      <At from={s(24.75)} to={s(26.85)}>
        <TypeCard d={dur(s(24.75), s(26.85))} bg="photos/first-ai-model.jpg" lines={[{text: 'Self-taught', at: 2, small: true}, {text: <>So I taught myself to <Accent>code.</Accent></>, at: 6}]} />
      </At>
      <At from={s(26.8)} to={s(29.0)}><Shot src="photos/debugging.jpg" dur={dur(s(26.8), s(29.0))} kicker="Debugging" title="4:24 AM" focus="center 40%" /></At>
      <At from={s(28.95)} to={s(31.5)}><Shot src="photos/kazi-backend-night.jpg" dur={dur(s(28.95), s(31.5))} kicker="Pushing to production" title="While the world slept" side="left" focus="center 55%" /></At>
      <At from={s(31.45)} to={s(33.5)}>
        <Phones d={dur(s(31.45), s(33.5))} a="photos/bell-login.jpg" b="photos/bell-welcome.png" kicker="Live video app" title="Bell" />
      </At>
      <At from={s(33.45)} to={s(35.65)}><Shot src="photos/everon-proto.jpg" dur={dur(s(33.45), s(35.65))} kicker="AI career coach" title="Everon" focus="center 35%" /></At>
      <At from={s(35.6)} to={s(37.0)}><Shot src="photos/meetup.jpg" dur={dur(s(35.6), s(37.0))} kicker="Built from scratch" title="Everon, live" side="left" focus="center 60%" /></At>

      {/* F · six systems, then the tool that finds the work */}
      <At from={s(36.95)} to={s(43.75)}><Six d={dur(s(36.95), s(43.75))} /></At>
      <At from={s(43.7)} to={s(46.7)}><Shot src="photos/everlance.jpg" dur={dur(s(43.7), s(46.7))} kicker="Finds the work · writes the proposals" title="Everlance" focus="center 30%" /></At>

      {/* G · today */}
      <At from={s(46.65)} to={s(49.4)}><Today d={dur(s(46.65), s(49.4))} /></At>
      <At from={s(49.35)} to={s(51.5)}><Shot src="photos/plaith-wall.jpg" dur={dur(s(49.35), s(51.5))} kicker="Elijah × Plaith" title="Better ads." focus="center 45%" /></At>
      <At from={s(51.45)} to={s(55.5)}><AdWall d={dur(s(51.45), s(55.5))} /></At>

      {/* H–J · 2027 and the close */}
      <At from={y(-0.2)} to={y(10.3)}><Next d={dur(y(-0.2), y(10.3))} /></At>
      <At from={y(10.25)} to={y(15.15)}><Triptych d={dur(y(10.25), y(15.15))} /></At>
      <At from={y(15.1)} to={end}><End d={dur(y(15.1), end)} /></At>

      {/* sound */}
      <Audio src={staticFile('music/bed.m4a')} volume={(fr) => interpolate(fr, [0, 20, f(end) - 60, f(end)], [0, 0.55, 0.55, 0], {extrapolateRight: 'clamp'})} />
      <Sequence from={f(VO_STORY_AT)}><Audio src={staticFile('vo/vo-story.mp3')} /></Sequence>
      <Sequence from={f(VO_2027_AT)}><Audio src={staticFile('vo/vo-2027.mp3')} /></Sequence>

      {/* captions hide where the big type already says the line */}
      <Captions
        hide={[
          [0, s(5.2)], [s(12.15), s(14.4)], [s(36.95), s(43.75)], [s(19.75), s(26.85)], [s(51.45), s(55.5)],
          [y(-0.2), end],
        ]}
      />
      <FilmLook />
    </AbsoluteFill>
  );
};
