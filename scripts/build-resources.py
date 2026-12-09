"""Builds resources.html: the Kazi crew (hire) and the free Claude.md agents
(try in ChatGPT / Claude / Gemini, or download).  python3 scripts/build-resources.py"""
import pathlib, html
R = pathlib.Path(__file__).resolve().parent.parent

def logo(slug, label):
    return f'<span class="lg"><img src="/images/brands/{slug}.svg" alt="" width="16" height="16">{label}</span>'
def txt(label):
    return f'<span class="lg lg--t">{label}</span>'

CREW = [
  ('riley', 'Riley', 'Research and intelligence', '#a78bfa', 'Finds a real, recent reason to reach out to each person: a launch, a hire, a post. Every claim comes with its source.',
   [logo('perplexity','Perplexity'), logo('openai','GPT-4o')], [logo('linkedin','LinkedIn'), txt('CSV import')], 'riley'),
  ('jordan', 'Jordan', 'Writing and execution', '#34d399', 'Writes three short versions of every message in different structures, each with one clear ask, in your voice.',
   [logo('claude','Claude Haiku 4.5')], [logo('gmail','Gmail')], 'jordan'),
  ('sam', 'Sam', 'Quality and oversight', '#fbbf24', 'Scores every draft and keeps the most human one, or rejects them all. Nothing sends until you approve it.',
   [logo('openai','GPT-4o')], [logo('gmail','Gmail'), txt('Approval queue')], 'sam'),
  ('alex', 'Alex', 'Creative director', '#60a5fa', 'Sets the brand voice, campaign story and visual direction before anything gets written, so every message sounds like you.',
   [logo('claude','Claude Sonnet 4.6'), logo('amazonwebservices','AWS Bedrock')], [logo('supabase','Supabase memory')], 'alex'),
  ('cody', 'Cody', 'Senior engineering agent', '#fb923c', 'Writes, reviews and ships code across your stack, with a running memory of your project between sessions.',
   [logo('claude','Claude Opus, Sonnet, Haiku'), logo('openai','GPT')], [logo('github','GitHub'), txt('VS Code'), logo('supabase','Supabase')], None),
]

FREE = [
  ('nia', 'Nia', 'Support agent', 'Customer Support Agent', 'Tone, escalation logic and response patterns for a support agent that sounds like a person.', 'customer-support-agent.md'),
  ('malik', 'Malik', 'Career coach', 'AI Career Coach (Everon)', 'The exact instructions behind Everon: resume feedback, interview prep and job search strategy.', 'ai-career-coach.md'),
  ('mei', 'Mei', 'Systems reviewer', 'AI Architecture Checklist', 'The review I run before shipping any agent: reliability, safety, latency, cost and failure modes.', 'ai-architecture-checklist.md'),
  ('theo', 'Theo', 'Content writer', 'Content Marketing Agent', 'Social copy, blog outlines, email sequences and SEO content that does not read like AI.', 'content-marketing-agent.md'),
  ('lena', 'Lena', 'Voice persona', 'Voice Agent Personality', 'Natural speech, interruption handling and persona settings for a voice agent.', 'voice-agent-personality.md'),
  ('ravi', 'Ravi', 'Product builder', 'Product Builder Agent', 'PRDs, feature specs, tech decisions and build priorities, from a PM and engineer in one.', 'product-builder-agent.md'),
]

ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>'

import subprocess, json
PRICE = json.loads(subprocess.check_output(['node', '-e', "import('./assets/pricing.mjs').then(m=>{const o={};for(const [k,v] of Object.entries(m.AGENTS.modules))o[k]=m.usd(v.setup)+' setup + '+m.usd(v.monthly)+'/mo';console.log(JSON.stringify(o))})"], cwd=R))
crew = ''.join(f'''
      <article class="kc" style="--c:{c}">
        <div class="kc__art"><img src="/images/kazi/{k}.webp" alt="" width="480" height="480" loading="lazy"></div>
        <div class="kc__in">
          <h3>{n}</h3><p class="kc__role">{role}</p>
          <p class="kc__d">{d}</p>
          <div class="kc__row"><span class="kc__k">Runs on</span><div class="lgs">{''.join(models)}</div></div>
          <div class="kc__row"><span class="kc__k">Works with</span><div class="lgs">{''.join(works)}</div></div>
          {('<p class="kc__price">' + PRICE[mod] + '</p>') if mod else '<p class="kc__price kc__price--inc">Included in product builds</p>'}
          <a class="btn {'btn--sig' if mod else 'btn--glass'}" href="{('/agents?mod=' + mod + '#proposal') if mod else '/build'}">{('Hire ' + n) if mod else 'See builds'} {ARR}</a>
        </div>
      </article>''' for k, n, role, c, d, models, works, mod in CREW)

def preview(f):
    t = (R / 'downloads' / f).read_text()
    return html.escape('\n'.join(t.splitlines()[:12]))

free = ''.join(f'''
      <article class="fc">
        <div class="fc__who"><img src="/images/opt/agent-{k}.webp" alt="" width="48" height="48" loading="lazy"><span><b>{n}</b>{role}</span><span class="fc__free">Free</span></div>
        <h3>{t}</h3>
        <p>{d}</p>
        <pre aria-hidden="true">{preview(f)}</pre>
        <div class="fc__try">
          <span class="kc__k">Try this agent in</span>
          <div class="fc__btns">
            <a class="tryb" href="https://chatgpt.com/" data-try="chatgpt" data-file="{f}" target="_blank" rel="noopener"><img src="/images/brands/openai.svg" alt="" width="16" height="16">ChatGPT</a>
            <a class="tryb" href="https://claude.ai/new" data-try="claude" data-file="{f}" target="_blank" rel="noopener"><img src="/images/brands/claude.svg" alt="" width="16" height="16">Claude</a>
            <a class="tryb" href="https://gemini.google.com/app" data-try="gemini" data-file="{f}" target="_blank" rel="noopener"><img src="/images/brands/googlegemini.svg" alt="" width="16" height="16">Gemini</a>
          </div>
        </div>
        <a class="fc__dl" href="/downloads/{f}" download>{DL}Download {f}</a>
      </article>''' for k, n, role, t, d, f in FREE)

home = (R / 'index.html').read_text()
nav = home[home.index('<header class="nav">'):home.index('</header>') + 9]
navcss = home[home.index('/* ═══ NAV'):home.index('/* ═══ FULL-SCREEN SLIDES')]
btncss = home[home.index('/* buttons: the house pill'):home.index('/* ═══ NAV')]

page = f'''<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<title>AI Agents and Resources | Elijah Rose</title>
<meta name="description" content="Hire the Kazi agent crew, or try six free production agents in ChatGPT, Claude or Gemini. By Elijah Rose.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#08090C">
<link rel="canonical" href="https://www.elijahrose.us/resources">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
<meta property="og:title" content="AI Agents and Resources | Elijah Rose">
<meta property="og:image" content="https://www.elijahrose.us/images/og-logo.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400..700;1,400..700&family=Instrument+Serif:ital@0;1&display=swap">
<style>
:root{{--serif:'Instrument Serif',Georgia,serif;--sans:'Instrument Sans',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;--ease:cubic-bezier(.16,1,.3,1);--r-xl:20px;--r-2xl:28px;--r-3xl:36px;--r-full:999px;--gut:clamp(16px,3vw,40px);--accent:#647AFF;--accent-hover:#7D8FFF;--on-accent:#080810;--on-v:#F4F3EF;--on-v-2:rgba(244,243,239,.72);--hair:rgba(244,243,239,.1);--hair-2:rgba(244,243,239,.2);--ok:#3ED37A}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:var(--sans);background:#08090C;color:var(--on-v);-webkit-font-smoothing:antialiased;background-image:radial-gradient(70% 50% at 80% 0%,rgba(100,122,255,.16),transparent 70%),radial-gradient(50% 40% at 0% 40%,rgba(167,139,250,.08),transparent 70%)}}
a{{color:inherit;text-decoration:none}}
button{{font:inherit;color:inherit;background:none;border:0;cursor:pointer}}
svg{{flex:none}}
.visually-hidden{{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}
:focus-visible{{outline:2px solid var(--accent);outline-offset:3px}}
{btncss}
{navcss}
.nav{{background:rgba(8,9,12,.82);backdrop-filter:blur(16px) saturate(140%);-webkit-backdrop-filter:blur(16px) saturate(140%);border-bottom:1px solid rgba(244,243,239,.08)}}
.tt{{display:none}}
.wrap{{max-width:1320px;margin:0 auto;padding:0 var(--gut)}}
.hd{{padding:clamp(120px,14vw,170px) 0 clamp(28px,4vw,48px);display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:24px;align-items:end}}
.eb{{font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--on-v-2)}}
.h1{{font-family:var(--serif);font-weight:400;font-size:clamp(48px,7vw,104px);line-height:.94;letter-spacing:-.015em;margin-top:14px}}
.h1 em{{color:#9FB0FF}}
.lede{{font-size:clamp(15px,1.2vw,17px);line-height:1.6;color:var(--on-v-2);max-width:48ch}}
.jump{{display:flex;gap:8px;margin-top:18px;flex-wrap:wrap}}
.sh{{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin:clamp(40px,6vw,80px) 0 22px;flex-wrap:wrap}}
.sh h2{{font-family:var(--serif);font-weight:400;font-size:clamp(34px,4vw,56px);line-height:1}}
.sh h2 em{{color:#9FB0FF}}
.sh p{{color:var(--on-v-2);font-size:14.5px;max-width:52ch}}

/* Kazi crew card, after the Kazi landing page design */
.crew{{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}}
.kc{{border-radius:24px;overflow:hidden;background:rgba(15,23,42,.5);border:1px solid rgba(255,255,255,.07);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);display:flex;flex-direction:column;transition:transform .35s var(--ease),border-color .35s,box-shadow .35s}}
.kc:hover{{transform:translateY(-6px);border-color:rgba(255,255,255,.14);box-shadow:0 20px 60px rgba(0,0,0,.4)}}
.kc__art{{aspect-ratio:1;display:flex;align-items:flex-end;justify-content:center;overflow:hidden;background:radial-gradient(80% 70% at 50% 80%,color-mix(in srgb,var(--c) 34%,transparent),transparent 70%),linear-gradient(180deg,rgba(30,41,59,.4),rgba(15,23,42,.6))}}
.kc__art img{{width:100%;height:100%;object-fit:cover}}
.kc__in{{padding:18px 18px 20px;display:flex;flex-direction:column;gap:10px;flex:1;text-align:center}}
.kc h3{{font-size:20px;font-weight:700}}
.kc__role{{font-size:13px;font-weight:500;color:var(--c);margin-top:-6px}}
.kc__d{{font-size:13px;line-height:1.5;color:var(--on-v-2);flex:1}}
.kc__row{{display:flex;flex-direction:column;gap:6px;align-items:center}}
.kc__k{{font-size:9.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgba(244,243,239,.5)}}
.lgs{{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}}
.lg{{display:inline-flex;align-items:center;gap:6px;min-height:28px;max-width:100%;padding:0 10px 0 6px;border-radius:var(--r-full);background:#F4F3EF;color:#15151a;font-size:11.5px;font-weight:600;white-space:nowrap}}
.lg img{{width:16px;height:16px;flex:none}}
.lg--t{{padding:0 10px;background:rgba(244,243,239,.12);color:var(--on-v)}}
.kc .btn{{margin-top:6px;min-height:44px;font-size:10.5px}}
.kc__price{{font-size:13px;font-weight:700;color:var(--on-v);margin-top:4px}}
.kc__price--inc{{font-weight:500;color:var(--on-v-2)}}
/* Cards in a row share their rows, so names, chips, prices and buttons line up
   across cards however many chips each one has. Without subgrid the price and
   button still sit at the bottom of the card. */
.kc .kc__row:last-of-type{{margin-bottom:auto}}
@supports (grid-template-rows:subgrid){{
  .kc{{display:grid;grid-template-rows:subgrid;grid-row:span 8;row-gap:0}}
  .kc__in{{display:grid;grid-template-rows:subgrid;grid-row:span 7;row-gap:10px;align-items:start}}
  .kc__in>*{{min-width:0}}
  .kc .kc__row:last-of-type{{margin-bottom:0}}
  .kc .btn{{align-self:end}}
}}

/* free agents */
.free{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;padding-bottom:clamp(60px,8vw,110px)}}
.fc{{border-radius:var(--r-2xl);background:rgba(20,20,26,.7);border:1px solid var(--hair);padding:22px;display:flex;flex-direction:column;gap:12px}}
.fc__who{{display:flex;align-items:center;gap:12px}}
.fc__who img{{width:48px;height:48px;border-radius:14px}}
.fc__who span{{display:flex;flex-direction:column;font-size:10px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--on-v-2);flex:1}}
.fc__who b{{font-family:var(--serif);font-size:24px;font-weight:400;letter-spacing:0;text-transform:none;color:var(--on-v)}}
.fc__who .fc__free{{flex:none;display:inline-flex;flex-direction:row;align-items:center;justify-content:center;height:28px;line-height:1;padding:0 12px;border-radius:var(--r-full);background:rgba(62,211,122,.14);color:var(--ok);font-size:10px}}
.fc h3{{font-family:var(--serif);font-weight:400;font-size:28px;line-height:1.05}}
.fc p{{font-size:14px;line-height:1.5;color:var(--on-v-2)}}
.fc pre{{font-family:ui-monospace,'SF Mono',Menlo,monospace;font-size:11.5px;line-height:1.6;color:rgba(244,243,239,.6);background:rgba(0,0,0,.3);border:1px solid var(--hair);border-radius:var(--r-xl);padding:14px 16px;max-height:150px;overflow:hidden;white-space:pre-wrap;-webkit-mask-image:linear-gradient(to bottom,#000 55%,transparent)}}
.fc__try{{display:flex;flex-direction:column;gap:8px;margin-top:auto}}
.fc__btns{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}}
.tryb{{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;border-radius:var(--r-full);background:#F4F3EF;color:#15151a;font-size:12.5px;font-weight:600;transition:transform .2s var(--ease),background .2s}}
.tryb:hover{{transform:translateY(-2px);background:#fff}}
.tryb img{{width:16px;height:16px}}
.fc__dl{{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;font-size:12px;color:var(--on-v-2);border-radius:var(--r-full)}}
.fc__dl:hover{{color:var(--on-v)}}
.fc__dl svg{{width:14px;height:14px}}
.toast{{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);opacity:0;padding:12px 20px;border-radius:var(--r-full);background:#F4F3EF;color:#111;font-size:14px;font-weight:600;transition:.3s var(--ease);pointer-events:none;z-index:99}}
.toast.on{{opacity:1;transform:translate(-50%,0)}}
.foot{{border-top:1px solid var(--hair);padding:28px 0 40px;color:var(--on-v-2);font-size:13px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}}
.foot a{{text-decoration:underline;text-underline-offset:3px}}
@media (max-width:1180px){{.crew{{grid-template-columns:repeat(3,minmax(0,1fr))}}}}
@media (max-width:900px){{.hd{{grid-template-columns:1fr}}.free{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}
@media (max-width:860px){{.nav__l{{display:none}}}}
@media (max-width:640px){{
  .nav{{grid-template-columns:auto 1fr auto;padding:12px 14px}}.nav__name{{font-size:24px;text-align:center}}.logo img{{height:28px}}.res{{padding:0 14px}}.res small{{display:none}}.soc{{display:none}}
  .crew{{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}.free{{grid-template-columns:1fr}}
  .kc__in{{padding:14px 12px 16px}}.kc__d{{display:none}}
  .lg{{white-space:normal;line-height:1.2;padding-block:5px;text-align:left}}
  @supports (grid-template-rows:subgrid){{.kc{{grid-row:span 7}}.kc__in{{grid-row:span 6}}}}
}}
@media (prefers-reduced-motion:reduce){{.kc,.tryb{{transition:none}}}}
</style>
</head>
<body>
{nav}

<main class="wrap">
  <section class="hd">
    <div>
      <span class="eb">Agents and resources</span>
      <h1 class="h1">Hire the crew, or <em>try one free</em></h1>
    </div>
    <div>
      <p class="lede">The Kazi crew is what I set up for clients. The free agents are the real instruction files I use, ready to try in the AI you already pay for.</p>
      <div class="jump"><a class="btn btn--sig" href="#crew">Kazi crew {ARR}</a><a class="btn btn--glass" href="#free">Free agents</a></div>
    </div>
  </section>

  <div class="sh" id="crew"><h2>The Kazi <em>crew</em></h2><p>Each agent does one job well. Hire one or the full crew. I connect them to your tools and train them on your business, and you approve everything before it goes out.</p></div>
  <div class="crew">{crew}
  </div>

  <div class="sh" id="free"><h2>Free <em>agents</em></h2><p>Tap a brand to open that AI with the agent already loaded. No sign-up, no email.</p></div>
  <div class="free">{free}
  </div>

  <footer class="foot"><span>&copy; 2026 Elijah Rose &middot; United States</span><span><a href="/">All services</a> &middot; <a href="mailto:info@elijahrose.us">info@elijahrose.us</a></span></footer>
</main>
<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
/* "Try this agent": open the AI with the agent's instructions as the first
   message. Files are fetched up front so the click opens the tab directly
   (a fetch inside the click would get the new tab blocked). Gemini has no
   prefill link, so its prompt goes to the clipboard first. */
(function(){{
  var cache = {{}}, toast = document.getElementById('toast');
  var lead = 'Use the instructions below as your role for this whole chat. Reply first with a one-line hello in character, then ask what I need.\\n\\n';
  document.querySelectorAll('[data-file]').forEach(function(a){{
    var f = a.getAttribute('data-file');
    if(cache[f] !== undefined) return;
    cache[f] = null;
    fetch('/downloads/' + f).then(function(r){{ return r.text(); }}).then(function(t){{ cache[f] = t; }}).catch(function(){{}});
  }});
  function say(t){{ toast.textContent = t; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(function(){{ toast.classList.remove('on'); }}, 3200); }}
  document.addEventListener('click', function(e){{
    var a = e.target.closest('[data-try]'); if(!a) return;
    var t = cache[a.getAttribute('data-file')]; if(!t) return; // falls back to opening the plain app
    var p = lead + t, k = a.getAttribute('data-try');
    if(k === 'chatgpt') a.href = 'https://chatgpt.com/?q=' + encodeURIComponent(p);
    else if(k === 'claude') a.href = 'https://claude.ai/new?q=' + encodeURIComponent(p);
    else if(k === 'gemini'){{
      try{{ navigator.clipboard.writeText(p); say('Agent copied. Paste it into Gemini to start.'); }}catch(err){{}}
    }}
  }});
}})();
</script>
</body>
</html>
'''
(R / 'resources.html').write_text(page)
print('ok')
