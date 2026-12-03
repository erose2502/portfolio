# My Story — cinematic film (Remotion)

Two cuts from one composition: `StoryDesktop` (1920×1080) and `StoryMobile` (1080×1920), 81 s @ 30 fps.

- `src/timing.ts` — ElevenLabs word timestamps; every cut and caption is keyed to them.
- `src/Story.tsx` — the edit, scene by scene.
- `public/vo/` — voiceover (ElevenLabs, voice "Seff Echo – Cinematic Storyteller", eleven_v4).
  `vo-story.mp3` = the journey, `vo-2027.mp3` = 2027 + sign-off (swap this one alone to change the 2027 lines).
- `public/music/bed.m4a` — synthesized with `scripts/make-music.sh` (no licensed music).

```bash
npm install
npm run studio          # preview
./scripts/render.sh     # renders both cuts + web copies into ../media/
```

If you replace a voiceover file, paste its new word timestamps into `src/timing.ts`.
