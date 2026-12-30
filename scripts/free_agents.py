"""The six free marketing agents: one list for the homepage deck, /resources and the unlock emails.
Their instructions live in api/_lib/agents/<slug>.md. A CRM is listed only where the agent uses its
data and the CRM's own help pages (checked Dec 30, 2026) say ChatGPT and Claude can read it."""
import html

# key, name, role, title, line, slug, CRMs, example: who, says, steps, answer, tag
AGENTS = [
  dict(k='theo', n='Theo', role='Content writer', t='Content Marketing Agent', slug='content-writer', crm=['hubspot'],
       d="Turns one brief into a post, an email and a blog outline in your client's voice.",
       who='You', says='Our dental client opens on Saturdays from March 6. Write to busy parents.',
       steps=['Reads the brief', 'Writes one for each platform'],
       out='LinkedIn: Saturday mornings just got easier for parents. From March 6, you can book a check-up without leaving work early.', tag='3 drafts to approve',
       uses='Theo can read past blog posts and emails to match how the client writes.'),
  dict(k='nia', n='Nia', role='Lead follow-up', t='Lead Follow-up Agent', slug='lead-follow-up', crm=['hubspot', 'salesforce', 'apollo'],
       d='Reads a new inquiry, checks the fit and drafts the reply for your team to approve.',
       who='New inquiry', says="Hi, we're a 12-person agency. Can you help with our monthly reports? Maya",
       steps=['Checks the fit', "Finds what's missing"],
       out='Hi Maya, thanks for writing. Monthly reports are something we do. How many clients do you report on, and when are the reports due?', tag='Reply ready to approve',
       uses='Nia can read the contact, the company and past notes before drafting.'),
  dict(k='malik', n='Malik', role='Campaign planner', t='Campaign Planning Agent', slug='campaign-planner', crm=['hubspot', 'salesforce'],
       d='Turns a client brief into a dated plan with channels, owners and open questions.',
       who='Client brief', says='Spring open house on April 17. Goal: 60 sign-ups. Email and social only.',
       steps=['Works back from April 17', "Flags what's missing"],
       out='Week 1: page and sign-up form. Weeks 2 and 3: two emails, six posts. Week 4: a reminder. Missing: who approves the copy?', tag='4-week plan to approve',
       uses='Malik can read past campaigns and how they did.'),
  dict(k='mei', n='Mei', role='Report writer', t='Client Reporting Agent', slug='client-report-writer', crm=['hubspot', 'salesforce', 'apollo'],
       d="Turns the month's numbers into a clear client report, with nothing made up.",
       who='You', says='December: 40 leads, up from 27 in November. 22 of them came from email.',
       steps=['Compares the two months', 'Checks every number'],
       out='Leads grew 48% in December, from 27 to 40. Email brought in 22 of them, a little more than half.', tag='Every number from your data',
       uses='Mei can read campaign, deal and email numbers.'),
  dict(k='lena', n='Lena', role='Brand voice editor', t='Brand Voice Agent', slug='brand-voice-editor', crm=['hubspot'],
       d="Checks any draft against your client's voice and shows what to fix and why.",
       who='Draft', says='We leverage cutting-edge solutions to elevate your smile.',
       steps=['Reads the voice guide', 'Marks 3 words'],
       out="Try: “We'll help you feel good about your smile.” This client writes the way people talk, so “leverage”, “cutting-edge” and “elevate” don't fit.", tag='1 rewrite to approve',
       uses='Lena can read published posts and emails as samples of the voice.'),
  dict(k='ravi', n='Ravi', role='Market researcher', t='Market Research Agent', slug='market-researcher', crm=['hubspot', 'salesforce', 'apollo'],
       d='Sums up an audience and its competitors, with a source for every fact.',
       who='You', says='Research the family dentists our client is up against.',
       steps=['Reads current pages', 'Links each source'],
       out="Parents book for the whole family, so Saturday hours matter most. 3 competitors compared, each with a link. Prices weren't listed, so I left them blank.", tag='A source for every fact',
       uses='Ravi can read who already buys, and Apollo adds companies in the same market.'),
]

BR = '/images/brands/'
AI = [('openai', 'ChatGPT'), ('claude', 'Claude'), ('googlegemini', 'Gemini')]
# what each CRM needs, from its own help page
CRM = {
  'hubspot': ('HubSpot', 'hubspot', 'any HubSpot plan. In Claude you need a paid plan.'),
  'salesforce': ('Salesforce', 'salesforce', 'a business plan of ChatGPT (in beta) or Claude, set up by your Salesforce admin.'),
  'apollo': ('Apollo', None, 'any Apollo plan with a work email. Some lookups use Apollo credits.'),
}

def chip(label, icon):
    return '<span class="bd__c">' + (f'<img src="{BR}{icon}.svg" alt="" width="14" height="14">' if icon else '') + label + '</span>'

def badges(a):
    """Two rows of badges and a tap note that says what the visitor has to connect."""
    e = html.escape
    names = [CRM[c][0] for c in a['crm']]
    need = ''.join(f'<li><b>{CRM[c][0]}:</b> {e(CRM[c][2])}</li>' for c in a['crm'])
    return ('<div class="bd"><div class="bd__r"><span class="bd__k">Opens in</span>' + ''.join(chip(l, i) for i, l in AI) + '</div>'
      '<div class="bd__r"><span class="bd__k">CRM data</span>' + ''.join(chip(CRM[c][0], CRM[c][1]) for c in a['crm']) +
      f'<details class="bd__d"><summary aria-label="What to connect for {a["n"]}">Connect first</summary>'
      f'<div class="bd__n"><b>Connect your CRM first</b><p>{e(a["uses"])} Link {"it" if len(names) == 1 else "one"} inside ChatGPT or Claude, or paste an export, which also works in Gemini.</p><ul>{need}</ul></div></details></div></div>')

def example(a, src):
    e = html.escape
    return (f'<div class="ex" role="group" aria-label="Example with {a["n"]}"><div class="ex__in"><span class="ex__who">{e(a["who"])}</span><p>{e(a["says"])}</p></div>'
      '<div class="ex__steps">' + ''.join(f'<span class="ex__s"><i aria-hidden="true"></i>{e(x)}</span>' for x in a['steps']) + '</div>'
      f'<div class="ex__out"><span class="ex__who"><img src="{src}" alt="" width="18" height="18">{a["n"]}</span><p>'
      + ''.join(f'<span class="{c}"{h}>{e(a["out"])}</span>' for c, h in (('ex__ghost', ' aria-hidden="true"'), ('ex__live', ' aria-hidden="true"'), ('ex__sr', '')))
      + f'</p></div><span class="ex__tag">{e(a["tag"])}</span></div>')
