"""Builds plaith.html, agents.html and build.html from audit.html's shell
(head styles, nav, footer, scripts) so the service pages share the original
design. Re-run after editing audit.html's styles:  python3 scripts/build-service-pages.py"""
import re, json, html, pathlib, subprocess
R = pathlib.Path(__file__).resolve().parent.parent
A = (R / 'audit.html').read_text()
# one booking link per service, set in assets/pricing.mjs
BOOK = json.loads(subprocess.check_output(['node', '-e', "import('./assets/pricing.mjs').then(m=>console.log(JSON.stringify(m.BOOKING)))"], cwd=R))

# Plaith on or off across the service pages: nav link, partner mentions and plaith.html.
# To hide it again, set this to False and re-run, drop its slide from index.html and
# redirect /plaith and /audit in vercel.json.
PLAITH_ON = False

def between(a, b, s=A, incl=True):
    i = s.index(a); j = s.index(b, i) + (len(b) if incl else 0)
    return s[i:j]

head = A[:A.index('<header class="nav" id="nav">')]
head = re.sub(r'<script type="application/ld\+json">.*?</script>\n', '', head)
footer = between('<!-- ═══════════ FOOTER', '</footer>')
inline = between('<script>\n/* analytics', '</script>')
if not PLAITH_ON:
    # drop the Plaith partner-link helper and count cal.com bookings instead
    inline = re.sub(r'/\* Plaith partner links:.*?\n\}\);\n', '', inline, flags=re.S)
    inline = inline.replace(r"/plaith\.ai\/(en\/)?elijahrose\/booking/", r"/cal\.com\/elijahrose/")
reel = between('<section class="sec wrap reel" id="ads"', '</section>')

ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
BACK = '<a class="back" href="/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>All services</a>'
SND = '<button class="shead__snd" type="button" aria-pressed="false" aria-label="Turn sound on"><svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/></svg><svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg></button>'


def nav(cur):
    links = [('/plaith', 'Plaith ads'), ('/agents', 'AI agents'), ('/build', 'Product builds'), ('/resources', 'Resources')]
    if not PLAITH_ON: links = links[1:]
    half = (len(links) + 1) // 2
    a = lambda h, t: '<a class="nav__l" href="%s"%s>%s</a>' % (h, ' aria-current="true"' if h == cur else '', t)
    sheet = ''.join('<a href="%s">%s <b>%02d</b></a>' % (h, t, i + 1) for i, (h, t) in enumerate([('/', 'All services')] + links))
    tt = between('<button class="tt" id="themeToggle"', '</button>')
    return f'''<header class="nav stuck" id="nav">
  <nav class="nav__side nav__side--l" aria-label="Primary">{''.join(a(*l) for l in links[:half])}</nav>
  <div class="mast" id="mast"><h1 class="nav__name" id="h1"><a href="/"><span class="clip"><span>Elijah Rose</span></span></a></h1></div>
  <nav class="nav__side nav__side--r" aria-label="Secondary">{''.join(a(*l) for l in links[half:])}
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
          <div class="pf"><label for="pc">Business name <i>(optional)</i></label><input id="pc" name="company" autocomplete="organization"></div>
          <div class="pf"><label for="pp">Phone <i>(optional)</i></label><input id="pp" name="phone" type="tel" autocomplete="tel"></div>
        </div>
        <div class="pr2">
          <div class="pf"><label for="pw">Website or social page <i>(optional)</i></label><input id="pw" name="website" inputmode="url" placeholder="yourbusiness.com"></div>
          <div class="pf"><label for="pt">When do you want to start?</label><select id="pt" name="timeline"><option>This week</option><option>In 2 to 4 weeks</option><option>Next month or later</option></select></div>
        </div>
        <div class="pf"><label for="pg">What should this get you? <i>(optional)</i></label><textarea id="pg" name="goals" placeholder="What you sell, who buys it, and what a win looks like in 90 days."></textarea></div>
        <input type="text" name="company_url" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
      </div>'''

LINK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>'
DOWN_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>'

def doc(service):
    pay = '<button class="btn %s" type="button" id="docPay">Accept proposal ' + ARR + '</button>'
    snd = '<button class="btn %s" type="button" id="docSend">Send me this proposal</button>'
    # a build is a big first step, so sending the proposal is the main action there
    acts = snd % 'btn--sig' + '\n          ' + pay % 'btn--line' if service == 'build' else pay % 'btn--sig' + '\n          ' + snd % 'btn--line'
    return DOC.replace('%ACTS%', acts).replace('%BOOK%', BOOK[service])

DOC = '''    <aside class="doc" id="propDoc">
      <div class="doc__top"><span><img class="doc__logo" src="/images/email-logo.png" alt="" width="32" height="32">Elijah Rose<em> · Live proposal</em></span><i>Updates as you choose</i></div>
      <div id="docBody" style="display:flex;flex-direction:column;gap:16px">
        <div><h3 id="docTitle">Proposal for <em>your business</em></h3><p class="doc__for" id="docFor"></p></div>
        <div class="doc__lines" id="docLines"></div>
        <div class="doc__big">
          <div><small>Upfront</small><b id="docUp">$0</b><span id="docUpL"></span></div>
          <div><small id="docMoK">Then monthly</small><b id="docMo">$0</b><span id="docMoL"></span></div>
        </div>
        <p class="doc__note" id="docNote" hidden></p>
        <div class="doc__plan"><b>What happens next</b><ol id="docSteps"></ol></div>
        <div class="doc__act">
          %ACTS%
        </div>
        <div class="doc__keep"><button type="button" id="docCopy">''' + LINK_IC + '''<span>Copy link</span></button><button type="button" id="docPdf">''' + DOWN_IC + '''<span>Save as PDF</span></button></div>
        <p class="doc__msg" id="docMsg" role="alert"></p>
        <p class="doc__fine"><span id="docFine">Accepting charges nothing on this page.</span> <a href="#faq">Common questions</a> or <a href="%BOOK%" target="_blank" rel="noopener">book a call</a>.</p>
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
{doc(service)}
  </div>
</section>'''

# ── FAQ + ABOUT ──
# Answers a buyer asks before paying. Plaith facts are from plaith.ai/pricing.
# The cancel, refund, ownership and volume answers are Elijah's terms: change
# them here, then re-run this script.
PART = ", and I'm a Plaith partner for paid social."
MAIL = '<a class="ul" href="mailto:info@elijahrose.us">info@elijahrose.us</a>'
WHO = ('Who am I working with?', "I'm Elijah Rose, an AI marketing developer in Lancaster, PA. I built Kazi Orchestrate, Kazi Coder and Meguaz" + (PART if PLAITH_ON else '.') + " You work with me directly from the first call, and I reply within a day at " + MAIL + '.')
ACCEPT = ('What happens when I accept?', 'Accepting sends me your proposal, and you get a copy by email. You then pay the upfront amount by invoice or secure card checkout, and work starts when it is paid. If the final scope differs from the live estimate, I confirm it with you first.')
ACCEPT_PLAITH = ('What happens when I accept?', 'Accepting sends me your proposal and charges nothing on this page. Plaith bills the setup and the monthly plan, your ad budget goes straight to Meta, and I email your kickoff steps within one business day.')
FAQ = {
  'plaith': [
    WHO,
    ('What is Plaith, and what do you do?', "Plaith runs paid social on Facebook and Instagram. It launches new ads every week, keeps the winners running and replaces the rest, and a person checks every ad before it goes live. I'm a Plaith partner, so I set you up and stay your contact while Plaith's team runs the ads. The prices here are Plaith's published prices with nothing added, and Plaith bills you directly."),
    ('What is the difference between the plans?', 'Start covers one campaign theme and up to 4 new AI videos a month, up to 15 seconds each. Growth covers three themes and up to 12 videos, up to 30 seconds. Scale covers ten themes, up to 40 videos of up to 60 seconds, and an hour of strategy each week with a dedicated contact. Every plan includes ongoing image variations and fresh ad creative. Prices exclude tax.'),
    ('What does the setup fee cover?', 'A kickoff call of 30 to 60 minutes, a review of your offer, goals and existing materials, the route your enquiries will take, checked with a test enquiry, and agreed budgets and approvals. It is charged once.'),
    ('Do I keep my ad account and my data?', "Yes. The ad account and payment method stay yours and Plaith only gets partner access. Your ad budget goes to Meta directly. When we're done you keep the ad accounts and the data."),
    ('I already run ads. What changes?', 'The ads run in your own ad account, so your history and audiences stay where they are. Budgets and approvals are agreed with you at kickoff, and you approve every ad before it runs.'),
    ('Do I need a website?', 'Not necessarily. For many services people can fill in a form right on Facebook or Instagram. If you have a site, the connection is set up with you and checked with a test. A new enquiry page is a possible add-on, agreed before you pay.'),
    ('Will the ads show my real products?', 'Yes. It starts from your own product photos and your offer. The ads on this page were made for invented businesses to show the style, and they are not client work.'),
    ('Do I have to sign a long contract?', 'No. Plaith plans cancel monthly. The 6 and 12 month terms trade a commitment for 5% or 10% off the plan price.'),
    ('Do you guarantee results?', 'No, and nobody honest can. Results depend on your offer, market, budget and how enquiries are handled. What you get is new ads tested every week, with the budget moved to what works.'),
    ACCEPT_PLAITH,
  ],
  'agents': [
    WHO,
    ('Is this for my existing leads or cold outreach?', 'Both, by email. Give the agents leads you already have, like a CRM export, or a list of people you want to reach. They research each one, write the message and check it. They do not answer phones, run a live chat or book meetings on their own.'),
    ('Which agents do I need?', 'Most businesses start with Riley, Jordan and Sam: research, writing and a quality check. Add Alex if you want your brand voice set first. Jordan can work alone from notes you supply. Sam only judges drafts, so pair Sam with Jordan.'),
    ('Where do the messages send from?', 'From your own Gmail address, so replies come straight to you. Nothing sends until you approve it.'),
    ('How much of my time does it take?', 'Sam cuts three drafts down to one, so you read one message per lead and approve or reject it. You also get a weekly report of what the agents handled.'),
    ('What does the monthly fee cover?', 'Hosting, monitoring and tuning, for up to 1,000 leads a month. Above that I confirm the price in your final proposal before you pay anything.'),
    ('Where does my lead data go?', "Into your agents and nowhere else. Research runs on Perplexity and OpenAI models, writing on Anthropic's Claude, and the agents' memory sits in a Supabase database. I don't sell or share it, and I delete it on request when we stop."),
    ('Is there a contract?', 'No long contract. It runs month to month and you can cancel before the next billing date. Setup is paid once and is not refunded after setup work starts.'),
    ('Do you guarantee replies or sales?', 'No. Results depend on your offer, your list and your market. What I do promise is that nothing goes out without your approval, and every claim Riley makes comes with its source.'),
    ACCEPT,
  ],
  'build': [
    WHO,
    ('Do I own the code?', "Yes. Once the final invoice is paid, the code, designs and accounts are yours, in your own GitHub and hosting. I'm happy to sign an NDA before you share the idea."),
    ('What does it cost to run after launch?', "The proposal shows no monthly fee because I don't charge a retainer. Hosting and AI usage are billed by the providers to your own accounts, and I estimate both in your final proposal."),
    ('Is the price fixed?', 'Yes, for the scope in your final proposal. If you want to add something mid-build, I price it before I start it.'),
    ('What is in the core build?', 'The main thing your app does, designed, built, tested on phones and desktop, and put live. The items in step 02 are add-ons. Your final proposal lists every screen.'),
    ('How do payments work?', 'Half to start and half on delivery, which means the app is live and you have used it. The deposit is not refunded once the design round starts, and everything made up to that point is yours.'),
    ('Is it just you, and how much is AI?', 'Just me. I use AI coding agents to write and review code faster, and I read and test everything before it ships.'),
    ('Can a mobile app really be live in five weeks?', 'The build can. Apple and Google then review it on their own clock, usually a few days. The store accounts are opened in your name: Apple charges $99 a year and Google $25 once.'),
    ('What happens after launch?', 'Two weeks of fixes are included. After that I quote fixes and new features per piece, with no retainer.'),
    ('What else have you built?', '<a class="ul" href="https://www.meguaz.com" target="_blank" rel="noopener">Meguaz</a>, a community for life abroad launching in 2027, <a class="ul" href="https://www.kazi-orchestrate.com" target="_blank" rel="noopener">Kazi Orchestrate</a>, the outreach agents on this site, and Kazi Coder, a coding agent for VS Code.'),
    ACCEPT,
  ],
}

def faq_sec(slug):
    rows = ''.join(f'\n      <details>\n        <summary>{q}<i aria-hidden="true"></i></summary>\n        <p class="faq__a">{a}</p>\n      </details>' for q, a in FAQ[slug])
    return f'''<section class="psec wrap faqs" id="faq">
  <div class="sec__head">
    <span class="tag sec__num">Questions</span>
    <h2 class="h2 sec__ttl">Before you<br><em>decide</em></h2>
    <p class="lede sec__note">What people ask me before they pay. Tap a question.</p>
  </div>
  <div class="faq faq--chat">
      <div class="faq__head"><img src="images/opt/avatar-face.webp" alt="" width="44" height="44" loading="lazy" decoding="async"><span><b>Elijah Rose</b><small><i></i>Usually replies within a day</small></span></div>{rows}
  </div>
</section>'''

def faq_ld(slug):
    strip = lambda h: html.unescape(re.sub(r'<[^>]+>', '', h))
    return '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in FAQ[slug]]}) + '</script>\n'

# Not a direct child of <main>: site.js turns "main > .cta" into a sticky card.
CONTACT = '''<div class="pend">
<section class="cta" id="contact">
  <div class="wrap">
    <span class="tag">Contact</span>
    <h2 class="h2" style="margin-top:22px">Ask me<br><em>anything</em></h2>
    <div class="cta__g">
      <div>
        <p class="cta__lede">Not ready for a proposal? Email me or book a free call. I reply within a day.</p>
        <div class="abt__cta"><a class="btn btn--sig" href="mailto:info@elijahrose.us">Email me ''' + ARR + '''</a><a class="btn btn--line" href="%BOOK%" target="_blank" rel="noopener">Book a call</a></div>
      </div>
      <div>
        <div class="abt"><img src="images/opt/avatar-face.webp" alt="Elijah Rose" width="64" height="64" loading="lazy" decoding="async">
          <p><b>You work with me, not an account team.</b> I'm Elijah Rose, an AI marketing developer. I built Kazi Orchestrate, Kazi Coder and Meguaz''' + (PART if PLAITH_ON else '.') + '''</p></div>
        <dl class="dl">
          <a href="mailto:info@elijahrose.us"><dt>Email</dt><dd>info@elijahrose.us</dd></a>
          <a href="https://www.linkedin.com/in/elijah-rogito" target="_blank" rel="noopener"><dt>LinkedIn</dt><dd>elijah-rogito</dd></a>
''' + ('''          <a href="https://plaith.ai/elijahrose" target="_blank" rel="noopener"><dt>Partner</dt><dd>Plaith</dd></a>
''' if PLAITH_ON else '') + '''          <div><dt>Based in</dt><dd>Lancaster, PA</dd></div>
        </dl>
      </div>
    </div>
  </div>
</section>
</div>'''

# ── FREE TOOLS ── one section per service page, driven by assets/tools.js
HP = '<input type="text" name="company_url" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">'
def tool(fid, tag, title, hint, fields, button=None, extra=''):
    btn = f'<div class="tool__act"><button class="btn btn--sig btn--sm" type="submit">{button} {ARR}</button>{extra}</div>' if button else ''
    return f"""    <form class="pcard tool" id="{fid}" novalidate>
      <div class="pcard__h"><span class="n">{tag}</span><b>{title}</b></div>
      <p class="hint">{hint}</p>
{fields}
      {btn}
      <div class="tool__out" aria-live="polite" hidden></div>
    </form>"""
def nfield(fid, name, label, value, lo, hi, step=1):
    return f'<div class="pf"><label for="{fid}">{label}</label><input id="{fid}" name="{name}" type="number" inputmode="decimal" min="{lo}" max="{hi}" step="{step}" value="{value}"></div>'

TOOLS = {
  'plaith': ('Run your <em>numbers</em>', 'Two quick checks before you decide. Both are free, and neither asks for your email.', [
    tool('tBreak', 'Calculator', 'Will it pay for itself?', 'Uses the plan and ad budget you set in the calculator above. Change those and this follows.',
      '      <div class="pr2">' + nfield('tbW', 'worth', 'One customer is worth ($)', 500, 1, 1000000) + nfield('tbR', 'rate', 'Leads that become customers (%)', 20, 1, 100) + '</div>'),
    tool('tAds', 'Lookup', 'What is your competitor running?', 'Paste a competitor&#x27;s Facebook page and see the ads they have live right now, read from Meta&#x27;s public Ad Library.',
      '      <div class="pf"><label for="taP">Competitor&#x27;s Facebook page</label><input id="taP" name="page" inputmode="url" autocomplete="off" placeholder="facebook.com/theirbusiness"></div>',
      'See their ads'),
  ]),
  'agents': ('See it on <em>your leads</em>', 'Work out what slow replies cost you, then watch the crew write one real message. Both are free, and neither asks for your email.', [
    tool('tLost', 'Calculator', 'What are cold leads costing you?', 'Put in your own numbers. The last figure uses the crew you pick in the proposal below.',
      '      <div class="pr2">' + nfield('tlL', 'leads', 'New leads a month', 100, 0, 1000000) + nfield('tlC', 'cold', 'Get a late reply or none (%)', 30, 0, 100) + '</div>\n'
      '      <div class="pr2">' + nfield('tlR', 'rate', 'You close when you reply fast (%)', 20, 0, 100) + nfield('tlS', 'sale', 'Average sale ($)', 500, 1, 1000000) + '</div>'),
    tool('tMsg', 'Live demo', 'Watch the crew write one', 'Name a business you would like as a customer. Riley reads their website for a real reason to reach out, and Jordan writes the email. Nothing is sent.',
      '      <div class="pf"><label for="tmS">Their website</label><input id="tmS" name="site" inputmode="url" autocomplete="off" placeholder="theirbusiness.com"></div>\n'
      '      <div class="pf"><label for="tmO">What you sell, in a few words</label><input id="tmO" name="offer" maxlength="200" autocomplete="off" placeholder="Commercial cleaning for offices in Harrisburg"></div>\n      ' + HP,
      'Write one message', '<small id="tMsgLeft">3 messages a day</small>'),
  ]),
  'build': ('Turn the idea into a <em>one-page spec</em>', 'Describe what you want in your own words. You get a first version, what can wait, and what it needs, ready to drop into your proposal. Free, no email.', [
    tool('tSpec', 'Planner', 'Scope my idea', 'Two or three sentences is enough. It plans only; nothing is built from here.',
      '      <div class="pf"><label for="tsI">What should the app do?</label><textarea id="tsI" name="idea" maxlength="600" placeholder="A booking app for my mobile car detailing business. Customers pick a package, a time and pay a deposit, and my two crews see their day on their phones."></textarea></div>\n'
      '      <div class="pf"><label for="tsU">Who will use it? <i>(optional)</i></label><input id="tsU" name="users" maxlength="160" placeholder="Car owners in my area, and my crews"></div>\n      ' + HP,
      'Scope my idea'),
  ]),
}
def tools_sec(slug):
    title, note, cards = TOOLS[slug]
    return f"""<section class="psec wrap tools" id="tools">
  <div class="sec__head">
    <span class="tag sec__num">Free tools</span>
    <h2 class="h2 sec__ttl">{title}</h2>
    <p class="lede sec__note">{note}</p>
  </div>
  <div class="tools__g{' tools__g--one' if len(cards) == 1 else ''}">
""" + '\n'.join(cards) + """
  </div>
</section>"""

def page(slug, title, desc, body):
    h = head.replace('<title>Free Meta Ads Audit | Elijah Rose</title>', f'<title>{title}</title>')
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', h)
    if not PLAITH_ON: h = re.sub(r'(<meta (?:property="og:description"|name="twitter:description") content=")[^"]*(">)', lambda m: m.group(1) + desc + m.group(2), h)
    h = h.replace('https://www.elijahrose.us/audit', f'https://www.elijahrose.us/{slug}')
    h = re.sub(r'<link rel="preload" as="image" href="images/opt/plate.webp"[^>]*>\n', '', h)
    h = h.replace('</head>', faq_ld(slug) + '<link rel="stylesheet" href="/assets/proposal.css?v=9">\n</head>')
    return (h + nav('/' + slug) + '\n<main id="top">\n' + body + '\n\n' + faq_sec(slug) + '\n\n' + CONTACT.replace('%BOOK%', BOOK[slug]) + '\n</main>\n\n' + footer + '\n\n'
        + '<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js" defer></script>\n'
        + '<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js" defer></script>\n'
        + '<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js" defer></script>\n'
        + inline + '\n<script src="/assets/site.js?v=20261207c" defer></script>\n<script src="/assets/smooth.js?v=1" defer></script>\n<script src="/assets/flow.js?v=3" defer></script>\n<script type="module" src="/assets/proposal.js?v=9"></script>\n<script type="module" src="/assets/tools.js?v=1"></script>\n</body>\n</html>\n')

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
        <div class="pf"><label for="fb">Facebook or Instagram page <i>(optional)</i></label><input id="fb" name="socialPage" placeholder="fb.com/yourbusiness"></div>
      </div>'''
if PLAITH_ON: (R / 'plaith.html').write_text(page('plaith', 'Paid Social Ads with Plaith | Elijah Rose',
    'Elijah Rose x Plaith: AI-made Facebook and Instagram ads, tested every week. See the cost, build your proposal, start today.',
    r + '\n\n' + tools_sec('plaith') + '\n\n' + prop('plaith', plaith_tools)))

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
    <p class="lede">The same agents I run my own outreach with, set up for your business. They research each lead, write the email and check it. Nothing sends until you approve it.</p>
    <div class="shead__cta"><a class="btn btn--sig" href="#proposal">Build my proposal {ARR}</a><a class="btn btn--line" href="https://www.kazi-orchestrate.com" target="_blank" rel="noopener">See Kazi live</a><a class="btn btn--line" href="https://www.facebook.com/kaziorchestrate" target="_blank" rel="noopener"><img src="/images/brands/facebook.svg" alt="" width="16" height="16">Kazi on Facebook</a></div>
  </div>
  <div class="shead__vid"><video src="media/promo/outreach-d.mp4" data-m="media/promo/outreach-m.mp4" poster="media/promo/outreach-d.jpg" data-pm="media/promo/outreach-m.jpg" muted loop playsinline autoplay preload="metadata" aria-label="Kazi Orchestrate promo"></video>{SND}</div>
</section>'''
(R / 'agents.html').write_text(page('agents', 'AI Agents | Elijah Rose',
    'AI agents that research your leads, write the outreach email and check it before you approve. Set up for your business by Elijah Rose.',
    agents_head + '\n\n' + tools_sec('agents') + '\n\n' + prop('agents', agents_tools)))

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
        <div class="pf"><label for="us">Who will use it?</label><input id="us" name="users" placeholder="Customers, my team"></div>
      </div>'''
build_head = f'''<section class="psec wrap shead">
  <div>
    {BACK}
    <span class="tag">AI product build</span>
    <h2 class="h2" style="margin-top:14px"><img class="ttl__ic ttl__ic--av" src="images/opt/avatar-face.webp" alt="" width="88" height="88">Idea to<br><em>live product</em></h2>
    <p class="lede">I design and build production-grade AI apps: tested on every screen size, secure by default and ready to launch. Meguaz, my community for life abroad, was built this way.</p>
    <div class="shead__cta"><a class="btn btn--sig" href="#proposal">Build my proposal {ARR}</a><a class="btn btn--line" href="https://www.meguaz.com" target="_blank" rel="noopener">See Meguaz</a><a class="btn btn--line" href="https://www.facebook.com/profile.php?id=61593183039260" target="_blank" rel="noopener"><img src="/images/brands/facebook.svg" alt="" width="16" height="16">Meguaz on Facebook</a></div>
  </div>
  <div class="shead__vid"><video src="media/promo/build2-d.mp4" data-m="media/promo/build2-m.mp4" poster="media/promo/build2-d.jpg" data-pm="media/promo/build2-m.jpg" muted loop playsinline autoplay preload="metadata" aria-label="How Elijah builds AI products: six shipped apps, the stack, the process, priorities and working style"></video></div>
</section>'''
(R / 'build.html').write_text(page('build', 'AI Product Builds | Elijah Rose',
    'Elijah Rose designs and builds production-grade AI apps. Scope it, see the estimate, build your proposal, start today.',
    build_head + '\n\n' + tools_sec('build') + '\n\n' + prop('build', build_tools, 'Scope your <em>build</em>')))
# ── THANKS ── where Stripe sends a client after paying (/thanks?session=...)
thanks_body = f"""<section class="psec wrap thx">
  <span class="tag">Thank you</span>
  <h2 class="h2" id="thxT" style="margin-top:14px">Got it,<br><em>thank you</em></h2>
  <p class="lede" id="thxP">I have your details and I reply within one business day.</p>
  <div class="thx__next" id="thxN" hidden><b>What happens next</b><ol id="thxS"></ol></div>
  <div class="abt__cta"><a class="btn btn--sig" id="thxB" href="{BOOK["default"]}" target="_blank" rel="noopener">Book your kickoff call {ARR}</a><a class="btn btn--line" href="/">Back to services</a></div>
</section>"""
thanks_js = """<script type="module">
import { STEPS, BOOKING } from '/assets/pricing.mjs';
const id = new URLSearchParams(location.search).get('session');
const T = document.getElementById('thxT'), P = document.getElementById('thxP');
const say = (a, b, p) => { T.innerHTML = a + '<br><em>' + b + '</em>'; P.textContent = p; };
if(id){
  say('One', 'moment', 'Checking your payment.');
  fetch('/api/checkout?session=' + encodeURIComponent(id)).then(r => r.json()).then(j => {
    if(!j.paid){ say('Not paid', 'yet', 'Your payment has not come through. If your card was charged, email info@elijahrose.us and I will sort it out today.'); return; }
    say('You are', 'in', 'Payment received' + (j.name ? ' for ' + j.name : '') + '. Stripe has emailed your receipt' + (j.email ? ' to ' + j.email : '') + ', and I will be in touch within one business day to set up the kickoff call.');
    const steps = STEPS[j.item];
    if(BOOKING[j.item]) document.getElementById('thxB').href = BOOKING[j.item];
    if(steps){ document.getElementById('thxS').innerHTML = steps.map(s => '<li></li>').join(''); [...document.querySelectorAll('#thxS li')].forEach((li, i) => { li.textContent = steps[i]; }); document.getElementById('thxN').hidden = false; }
    try{ window.track && window.track('Payment confirmed', { service: j.item }); }catch(e){}
  }).catch(() => say('Thank', 'you', 'I could not confirm the payment from here, but Stripe emails a receipt when it goes through. Email info@elijahrose.us with any question.'));
}
</script>"""
h = head.replace('<title>Free Meta Ads Audit | Elijah Rose</title>', '<title>Thank you | Elijah Rose</title>')
h = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Thank you. Your details are with Elijah Rose.">\n<meta name="robots" content="noindex">', h, count=1)
if not PLAITH_ON: h = re.sub(r'(<meta (?:property="og:description"|name="twitter:description") content=")[^"]*(">)', r'\1Thank you. Your details are with Elijah Rose.\2', h)
h = h.replace('https://www.elijahrose.us/audit', 'https://www.elijahrose.us/thanks')
h = re.sub(r'<link rel="preload" as="image" href="images/opt/plate.webp"[^>]*>\n', '', h)
h = h.replace('</head>', '<link rel="stylesheet" href="/assets/proposal.css?v=9">\n</head>')
(R / 'thanks.html').write_text(h + nav('/thanks') + '\n<main id="top">\n' + thanks_body + '\n</main>\n\n' + footer + '\n\n'
    + '<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js" defer></script>\n'
    + '<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js" defer></script>\n'
        + '<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js" defer></script>\n'
    + inline + '\n<script src="/assets/site.js?v=20261207c" defer></script>\n<script src="/assets/smooth.js?v=1" defer></script>\n<script src="/assets/flow.js?v=3" defer></script>\n' + thanks_js + '\n</body>\n</html>\n')
print('ok')
