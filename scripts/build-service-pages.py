"""Builds plaith.html, agents.html and build.html from audit.html's shell
(head styles, nav, footer, scripts) so the service pages share the original
design. Re-run after editing audit.html's styles:  python3 scripts/build-service-pages.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
A = (R / 'audit.html').read_text()

def between(a, b, s=A, incl=True):
    i = s.index(a); j = s.index(b, i) + (len(b) if incl else 0)
    return s[i:j]

head = A[:A.index('<header class="nav" id="nav">')]
head = re.sub(r'<script type="application/ld\+json">.*?</script>\n', '', head)
footer = between('<!-- ═══════════ FOOTER', '</footer>')
inline = between('<script>\n/* analytics', '</script>')
reel = between('<section class="sec wrap reel" id="ads"', '</section>')

ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
BACK = '<a class="back" href="/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>All services</a>'
SND = '<button class="shead__snd" type="button" aria-pressed="false" aria-label="Turn sound on"><svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/></svg><svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg></button>'

def nav(cur):
    links = [('/plaith', 'Plaith ads'), ('/agents', 'AI agents'), ('/build', 'Product builds'), ('/resources', 'Resources')]
    a = lambda h, t: '<a class="nav__l" href="%s"%s>%s</a>' % (h, ' aria-current="true"' if h == cur else '', t)
    sheet = ''.join('<a href="%s">%s <b>%02d</b></a>' % (h, t, i + 1) for i, (h, t) in enumerate([('/', 'All services')] + links))
    tt = between('<button class="tt" id="themeToggle"', '</button>')
    return f'''<header class="nav stuck" id="nav">
  <nav class="nav__side nav__side--l" aria-label="Primary">{a(*links[0])}{a(*links[1])}</nav>
  <div class="mast" id="mast"><h1 class="nav__name" id="h1"><a href="/"><span class="clip"><span>Elijah Rose</span></span></a></h1></div>
  <nav class="nav__side nav__side--r" aria-label="Secondary">{a(*links[2])}{a(*links[3])}
  {tt}
    <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="sheet"><span></span><span></span><span></span></button>
  </nav>
</header>
<nav class="sheet" id="sheet" aria-label="Menu">{sheet}</nav>
'''

def you():
    return '''      <div class="pcard">
        <div class="pcard__h"><span class="n">03</span><b>About you</b></div>
        <div class="pr2">
          <div class="pf"><label for="pn">Full name</label><input id="pn" name="name" autocomplete="name" required></div>
          <div class="pf"><label for="pe">Email</label><input id="pe" name="email" type="email" autocomplete="email" required></div>
        </div>
        <div class="pr2">
          <div class="pf"><label for="pc">Business name</label><input id="pc" name="company" autocomplete="organization" required></div>
          <div class="pf"><label for="pp">Phone <i>(optional)</i></label><input id="pp" name="phone" type="tel" autocomplete="tel"></div>
        </div>
        <div class="pr2">
          <div class="pf"><label for="pw">Website or social page <i>(optional)</i></label><input id="pw" name="website" inputmode="url" placeholder="yourbusiness.com"></div>
          <div class="pf"><label for="pt">When do you want to start?</label><select id="pt" name="timeline"><option>This week</option><option>In 2 to 4 weeks</option><option>Next month or later</option></select></div>
        </div>
        <div class="pf"><label for="pg">What should this get you?</label><textarea id="pg" name="goals" required placeholder="What you sell, who buys it, and what a win looks like in 90 days."></textarea></div>
        <input type="text" name="company_url" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
      </div>'''

DOC = '''    <aside class="doc" id="propDoc" aria-live="polite">
      <div class="doc__top"><span>Live proposal</span><i>Updates as you choose</i></div>
      <div id="docBody" style="display:flex;flex-direction:column;gap:16px">
        <div><h3 id="docTitle">Proposal for <em>your business</em></h3><p class="doc__for" id="docFor"></p></div>
        <div class="doc__lines" id="docLines"></div>
        <div class="doc__big">
          <div><small>Upfront today</small><b id="docUp">$0</b><span id="docUpL"></span></div>
          <div><small id="docMoK">Then monthly</small><b id="docMo">$0</b><span id="docMoL"></span></div>
        </div>
        <p class="doc__note" id="docNote" hidden></p>
        <div class="doc__plan"><b>What happens next</b><ol id="docSteps"></ol></div>
        <div class="doc__act">
          <button class="btn btn--sig" type="button" id="docPay">Accept and pay ''' + ARR + '''</button>
          <button class="btn btn--line" type="button" id="docSend">Send me this proposal</button>
        </div>
        <p class="doc__msg" id="docMsg" role="alert"></p>
        <p class="doc__fine">Secure checkout by Stripe. Rather talk it through? <a href="https://calendly.com/elijahrose/discovery-call" target="_blank" rel="noopener">Book a call</a></p>
      </div>
    </aside>'''

def prop(service, tools, title='Build your <em>proposal</em>', note='Pick what fits. The proposal on the right updates as you go. Send it to me, or accept it and start today.'):
    return f'''<section class="psec wrap prop" id="proposal">
  <div class="sec__head">
    <span class="tag sec__num">Proposal</span>
    <h2 class="h2 sec__ttl">{title}</h2>
    <p class="lede sec__note">{note}</p>
  </div>
  <div class="prop__g">
    <form class="prop__f" id="propForm" data-service="{service}" novalidate>
{tools}
{you()}
    </form>
{DOC}
  </div>
</section>'''

def page(slug, title, desc, body):
    h = head.replace('<title>Free Meta Ads Audit | Elijah Rose</title>', f'<title>{title}</title>')
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', h)
    h = h.replace('https://www.elijahrose.us/audit', f'https://www.elijahrose.us/{slug}')
    h = re.sub(r'<link rel="preload" as="image" href="images/opt/plate.webp"[^>]*>\n', '', h)
    h = h.replace('</head>', '<link rel="stylesheet" href="/assets/proposal.css?v=2">\n</head>')
    return (h + nav('/' + slug) + '\n<main id="top">\n' + body + '\n</main>\n\n' + footer + '\n\n'
        + '<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>\n'
        + '<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script>\n'
        + inline + '\n<script src="/assets/site.js?v=20261206a" defer></script>\n<script type="module" src="/assets/proposal.js?v=3"></script>\n</body>\n</html>\n')

# ── PLAITH ──
r = reel.replace('<section class="sec wrap reel" id="ads"', '<section class="sec wrap reel" id="ads" style="padding-top:clamp(110px,12vw,150px)"')
r = r.replace('<div class="sec__head">', BACK + '\n  <div class="sec__head">', 1)
r = re.sub(r'<a class="btn btn--sig" href="#contact" data-need="Paid social ads" id="calcGo">.*?</a>',
           '<a class="btn btn--sig" href="#proposal" id="calcGo">Build my proposal ' + ARR + '</a>', r, flags=re.S)
r = r.replace('Estimate from Plaith&#x27;s published prices. Confirmed on the call.', 'Estimate from Plaith&#x27;s published prices. Your numbers carry into the proposal below.')
chips = lambda name, opts: '<div class="chips">' + ''.join(f'<label><input type="radio" name="{name}" value="{o}"{" checked" if i == 0 else ""}><span>{o}</span></label>' for i, o in enumerate(opts)) + '</div>'
plaith_tools = f'''      <div class="pcard">
        <div class="pcard__h"><span class="n">01</span><b>Your plan</b></div>
        <p class="hint">Your plan, ad budget and term come from the calculator above. Change them there and the proposal follows.</p>
        <a class="btn btn--line btn--sm" href="#ads" style="align-self:flex-start">Back to the calculator</a>
      </div>
      <div class="pcard">
        <div class="pcard__h"><span class="n">02</span><b>Your business</b></div>
        <div class="pf"><span class="lb">What kind of business?</span>{chips('industry', ['Home services', 'Health and beauty', 'Restaurant or cafe', 'Retail or ecommerce', 'Fitness', 'Professional services', 'Other'])}</div>
        <div class="pf"><span class="lb">What do you want more of?</span>{chips('goal', ['Calls and leads', 'Booked appointments', 'Online sales', 'Walk-ins'])}</div>
        <div class="pr2">
          <div class="pf"><label for="av">Average sale or customer value</label><select id="av" name="customerValue"><option>Under $100</option><option>$100 to $500</option><option>$500 to $2,000</option><option>$2,000+</option></select></div>
          <div class="pf"><label for="cs">Running Meta ads now?</label><select id="cs" name="currentAds"><option>No, starting fresh</option><option>Yes, under $1k a month</option><option>Yes, $1k to $5k a month</option><option>Yes, over $5k a month</option></select></div>
        </div>
        <div class="pf"><label for="fb">Facebook or Instagram page <i>(optional)</i></label><input id="fb" name="socialPage" placeholder="facebook.com/yourbusiness"></div>
      </div>'''
(R / 'plaith.html').write_text(page('plaith', 'Paid Social Ads with Plaith | Elijah Rose',
    'Elijah Rose x Plaith: AI-made Facebook and Instagram ads, tested every week. See the cost, build your proposal, start today.',
    r + '\n\n' + prop('plaith', plaith_tools)))

# ── AGENTS ──
def tile(name, val, img, title, desc, price_attr, checked=False, kind='checkbox'):
    im = f'<img src="{img}" alt="" width="40" height="40" loading="lazy">' if img else ''
    return f'<label><input type="{kind}" name="{name}" value="{val}"{" checked" if checked else ""}><span class="tile">{im}<b>{title}<small {price_attr}></small></b><span>{desc}</span></span></label>'
agent_tiles = ''.join([
    tile('mod', 'riley', 'images/kazi/riley.webp', 'Riley', 'Research. Finds a real, recent reason to reach out to every lead, with the source.', 'data-agent="riley"', True),
    tile('mod', 'jordan', 'images/kazi/jordan.webp', 'Jordan', 'Writing. Three short versions of every message, each with one clear ask, in your voice.', 'data-agent="jordan"', True),
    tile('mod', 'sam', 'images/kazi/sam.webp', 'Sam', 'Quality. Keeps the most human draft or rejects them all. Nothing sends without you.', 'data-agent="sam"', True),
    tile('mod', 'alex', 'images/kazi/alex.webp', 'Alex', 'Creative direction. Sets your brand voice and campaign story before anything is written.', 'data-agent="alex"'),
])
agents_tools = f'''      <div class="pcard">
        <div class="pcard__h"><span class="n">01</span><b>Pick your crew</b></div>
        <p class="hint">Two agents take 10% off, three take 15%, the full crew takes 20%, on setup and monthly.</p>
        <div class="tiles">{agent_tiles}</div>
      </div>
      <div class="pcard">
        <div class="pcard__h"><span class="n">02</span><b>Your setup</b></div>
        <div class="pf"><span class="lb">Where do your leads come from?</span><div class="chips">{''.join(f'<label><input type="checkbox" name="channels" value="{c}"><span>{c}</span></label>' for c in ['Website form', 'Facebook and Instagram', 'Google', 'Phone calls', 'Email', 'Referrals'])}</div></div>
        <div class="pr2">
          <div class="pf"><label for="crm">Connect it to</label><select id="crm" name="crm"><option value="none">No CRM yet</option><option value="hubspot">HubSpot</option><option value="gohighlevel">GoHighLevel</option><option value="salesforce">Salesforce</option><option value="other">Something else</option></select></div>
          <div class="pf"><label for="lv">New leads or contacts a month</label><select id="lv" name="leads"><option>Under 50</option><option>50 to 200</option><option>200 to 1,000</option><option>1,000+</option></select></div>
        </div>
      </div>'''
agents_head = f'''<section class="psec wrap shead">
  <div>
    {BACK}
    <span class="tag">AI agents</span>
    <h2 class="h2" style="margin-top:14px"><img class="ttl__ic ttl__ic--av" src="images/opt/avatar-face.webp" alt="" width="88" height="88">Elijah<br><em>&times; <img class="ttl__ic ttl__ic--logo" src="images/opt/kazi-icon.webp" alt="" width="96" height="96" style="border-radius:22px">Kazi</em></h2>
    <p class="lede">The same agents I run my own outreach with, set up for your business. They research, write, reply and book, and you approve how they sound before anything goes out.</p>
    <div class="shead__cta"><a class="btn btn--sig" href="#proposal">Build my proposal {ARR}</a><a class="btn btn--line" href="https://www.kazi-orchestrate.com" target="_blank" rel="noopener">See Kazi live</a><a class="btn btn--line" href="https://www.facebook.com/kaziorchestrate" target="_blank" rel="noopener"><img src="/images/brands/facebook.svg" alt="" width="16" height="16">Kazi on Facebook</a></div>
  </div>
  <div class="shead__vid"><video src="media/promo/outreach-d.mp4" data-m="media/promo/outreach-m.mp4" poster="media/promo/outreach-d.jpg" data-pm="media/promo/outreach-m.jpg" muted loop playsinline autoplay preload="metadata" aria-label="Kazi Orchestrate promo"></video>{SND}</div>
</section>'''
(R / 'agents.html').write_text(page('agents', 'AI Agents | Elijah Rose',
    'AI outreach, lead reply, support and voice agents, set up for your business by Elijah Rose. Price it, build your proposal, start today.',
    agents_head + '\n\n' + prop('agents', agents_tools)))

# ── BUILD ──
type_tiles = ''.join(tile('ptype', k, None, t, d, f'data-type="{k}"', k == 'web', 'radio') for k, t, d in [
    ('web', 'Web app', 'Runs in the browser, works on phones too.'),
    ('mobile', 'Mobile app', 'iPhone and Android, in the app stores.'),
    ('agent', 'AI agent or chatbot', 'An assistant for your customers or your team.'),
    ('internal', 'Internal tool', 'Dashboards and automations for your team.')])
feat_tiles = ''.join(tile('feat', k, None, t, d, f'data-feat="{k}"') for k, t, d in [
    ('auth', 'User accounts', 'Sign up, log in, profiles.'),
    ('payments', 'Payments', 'One-off payments or subscriptions with Stripe.'),
    ('ai', 'AI features', 'Chat, search or generation built on Claude.'),
    ('integ', 'Connect your tools', 'CRM, calendar, email or any API you use.'),
    ('admin', 'Admin dashboard', 'See users, orders and numbers in one place.'),
    ('design', 'Full brand and UI design', 'No designs yet? I design it first.')])
build_tools = f'''      <div class="pcard">
        <div class="pcard__h"><span class="n">01</span><b>What are we building?</b></div>
        <div class="tiles">{type_tiles}</div>
      </div>
      <div class="pcard">
        <div class="pcard__h"><span class="n">02</span><b>What does it need?</b></div>
        <div class="tiles">{feat_tiles}</div>
        <label class="tog"><input type="checkbox" name="rush" value="yes"> I need it live in under 4 weeks (+20%)</label>
        <div class="pf"><label for="us">Who will use it?</label><input id="us" name="users" placeholder="Busy travelers, my sales team, clinic patients…"></div>
      </div>'''
build_head = f'''<section class="psec wrap shead">
  <div>
    {BACK}
    <span class="tag">AI product build</span>
    <h2 class="h2" style="margin-top:14px"><img class="ttl__ic ttl__ic--av" src="images/opt/avatar-face.webp" alt="" width="88" height="88">Idea to<br><em>live product</em></h2>
    <p class="lede">I design and build production-grade AI apps: tested on every screen size, secure by default and ready to launch. Meguaz, my travel planner, was built this way.</p>
    <div class="shead__cta"><a class="btn btn--sig" href="#proposal">Build my proposal {ARR}</a><a class="btn btn--line" href="https://www.meguaz.com" target="_blank" rel="noopener">Try Meguaz</a><a class="btn btn--line" href="https://www.facebook.com/profile.php?id=61593183039260" target="_blank" rel="noopener"><img src="/images/brands/facebook.svg" alt="" width="16" height="16">Meguaz on Facebook</a></div>
  </div>
  <div class="shead__vid"><video src="media/promo/build2-d.mp4" data-m="media/promo/build2-m.mp4" poster="media/promo/build2-d.jpg" data-pm="media/promo/build2-m.jpg" muted loop playsinline autoplay preload="metadata" aria-label="How Elijah builds AI products: six shipped apps, the stack, the process, priorities and working style"></video></div>
</section>'''
(R / 'build.html').write_text(page('build', 'AI Product Builds | Elijah Rose',
    'Elijah Rose designs and builds production-grade AI apps. Scope it, see the estimate, build your proposal, start today.',
    build_head + '\n\n' + prop('build', build_tools, 'Scope your <em>build</em>')))
print('ok')
