/* The one price list, shared by the service pages (live estimates) and
   /api/checkout (what Stripe actually charges). The server recomputes every
   amount from the visitor's selections; it never trusts a number from the
   browser. All amounts in cents.

   PLACEHOLDER PRICES: Plaith numbers are Plaith's published prices; the
   agent and build numbers are first guesses for Elijah to set. */

export const PLAITH = {
  setup: 169900,
  plans: {
    start:  { label: 'Start',  monthly: 89900 },
    growth: { label: 'Growth', monthly: 169900 },
    scale:  { label: 'Scale',  monthly: 559900 }
  },
  terms: { monthly: { label: 'Monthly', off: 0 }, six: { label: '6 months', off: 0.05 }, twelve: { label: '12 months', off: 0.10 } },
  /* Plaith's tiers are marginal: each rate applies only to its own slice of the budget (dollars in, dollars out). */
  mgmtFee: b => Math.min(b, 2250) * 0.10 + Math.max(0, Math.min(b, 5500) - 2250) * 0.08 + Math.max(0, b - 5500) * 0.06
};

/* Per-agent prices. Benchmark (2026 agency guides): a single assistant or
   agent runs about $1,500-$5,000 setup + $500-$1,500/mo at an agency. These
   sit 35-70% under that low end; model + hosting cost is tens of dollars a
   month per agent, so the monthly fee is mostly margin. */
export const AGENTS = {
  modules: {
    riley:  { label: 'Riley', who: 'Research: a real reason to reach out to every lead', setup: 79000, monthly: 24900 },
    jordan: { label: 'Jordan', who: 'Writing: three short versions of every message, in your voice', setup: 69000, monthly: 19900 },
    sam:    { label: 'Sam', who: 'Quality: keeps the most human draft, or rejects them all', setup: 49000, monthly: 14900 },
    alex:   { label: 'Alex', who: 'Creative direction: brand voice and campaign story', setup: 89000, monthly: 24900 }
  },
  crm: { none: 0, hubspot: 15000, gohighlevel: 15000, salesforce: 30000, other: 25000 },
  crmLabel: { hubspot: 'HubSpot', gohighlevel: 'GoHighLevel', salesforce: 'Salesforce', other: 'your CRM' },
  bundleOff: n => n >= 4 ? 0.20 : n === 3 ? 0.15 : n === 2 ? 0.10 : 0
};

export const BUILD = {
  types: {
    web:      { label: 'Web app',        base: 600000 },
    mobile:   { label: 'Mobile app',     base: 900000 },
    agent:    { label: 'AI agent or chatbot', base: 450000 },
    internal: { label: 'Internal tool',  base: 500000 }
  },
  features: {
    auth:     { label: 'User accounts and login', add: 50000 },
    payments: { label: 'Payments or subscriptions', add: 80000 },
    ai:       { label: 'AI features (chat, search, generation)', add: 120000 },
    integ:    { label: 'Connect to your tools (CRM, calendar, APIs)', add: 80000 },
    admin:    { label: 'Admin dashboard', add: 70000 },
    design:   { label: 'Full brand and UI design', add: 100000 }
  },
  rush: 0.20,     // start this week, ship in under 4 weeks
  deposit: 0.50
};

/* Digital products sold through /api/checkout + /api/download. Empty for
   now: the six agent files are free on /resources, so selling them as a
   pack would charge for what is given away. Add a real product here
   ({ name, amount, file in api/_lib/products/ }) when there is one. */
export const PRODUCTS = {};

const pick = (obj, k, d) => Object.prototype.hasOwnProperty.call(obj, k) ? k : d;

/* Each quote: { name, lines:[[label, cents, agent?]], upfront, upfrontLabel, monthly, total? }
   An agent's setup line carries its key (riley, jordan...) so the proposal can show its avatar. */
export function quote(service, sel = {}){
  if(service === 'plaith'){
    const plan = pick(PLAITH.plans, sel.plan, 'start'), term = pick(PLAITH.terms, sel.term, 'monthly');
    const budget = Math.max(250, Math.min(10000, Math.round((+sel.budget || 1000) / 250) * 250));
    const p = PLAITH.plans[plan], off = PLAITH.terms[term].off;
    const planM = Math.round(p.monthly * (1 - off)), mgmt = Math.round(PLAITH.mgmtFee(budget) * 100);
    return {
      name: 'Paid social ads with Plaith, ' + p.label + ' plan',
      sel: { plan, term, budget },
      lines: [[p.label + ' plan' + (off ? ' (' + PLAITH.terms[term].label + ', -' + off * 100 + '%)' : ''), planM], ['Management', mgmt], ['Ad budget, paid to Meta', budget * 100]],
      monthly: planM + mgmt + budget * 100,
      upfront: PLAITH.setup, upfrontLabel: 'One-time setup with kickoff call, billed by Plaith'
    };
  }
  if(service === 'agents'){
    const mods = (Array.isArray(sel.modules) ? sel.modules : []).filter(m => AGENTS.modules[m]);
    const list = mods.length ? [...new Set(mods)] : ['riley'];
    const crm = pick(AGENTS.crm, sel.crm, 'none');
    let setup = list.reduce((s, m) => s + AGENTS.modules[m].setup, 0);
    const lines = list.map(m => [AGENTS.modules[m].label + ' setup', AGENTS.modules[m].setup, m]);
    const off = AGENTS.bundleOff(list.length);
    let monthly = list.reduce((s, m) => s + AGENTS.modules[m].monthly, 0);
    if(off){ const d = Math.round(setup * off), dm = Math.round(monthly * off); lines.push([(list.length === 4 ? 'Full crew' : list.length + ' agents') + ' bundle (-' + off * 100 + '%)', -d]); setup -= d; monthly -= dm; }
    if(AGENTS.crm[crm]){ lines.push(['Connect to ' + AGENTS.crmLabel[crm], AGENTS.crm[crm]]); setup += AGENTS.crm[crm]; }
    return {
      name: 'Kazi agents: ' + list.map(m => AGENTS.modules[m].label).join(', '),
      sel: { modules: list, crm },
      lines, upfront: setup, upfrontLabel: 'Setup and training, paid upfront',
      monthly
    };
  }
  if(service === 'build'){
    const type = pick(BUILD.types, sel.type, 'web');
    const feats = [...new Set((Array.isArray(sel.features) ? sel.features : []).filter(f => BUILD.features[f]))];
    const rush = sel.rush === true;
    const lines = [[BUILD.types[type].label + ', core build', BUILD.types[type].base]].concat(feats.map(f => [BUILD.features[f].label, BUILD.features[f].add]));
    let total = lines.reduce((s, l) => s + l[1], 0);
    if(rush){ const r = Math.round(total * BUILD.rush); lines.push(['Rush, live in under 4 weeks (+20%)', r]); total += r; }
    return {
      name: 'AI product build: ' + BUILD.types[type].label,
      sel: { type, features: feats, rush },
      lines, total, upfront: Math.round(total * BUILD.deposit), upfrontLabel: '50% deposit to start, balance on delivery', monthly: 0
    };
  }
  return null;
}

/* Booking links, one per service. This is the only place they are set: the
   service pages, the homepage "Prefer a call?" link, the audit page's booking
   panel, /thanks and the proposal emails all read from here. Each URL must be
   a live Cal.com link before it goes in, or visitors hit a 404. After a
   change, re-run scripts/build-service-pages.py. */
export const BOOKING = {
  default: 'https://cal.com/elijahrose',
  plaith:  'https://cal.com/elijahrose/meta-ads-strategy-call',
  agents:  'https://cal.com/elijahrose/ai-agents-strategy-call',
  build:   'https://cal.com/elijahrose/ai-product-build-scoping-call'
};

/* "What happens next", shown on the proposal, in the visitor's email copy and on /thanks. */
export const STEPS = {
  plaith: ['Kickoff call: your offer, customers and numbers', 'Week 1: account access, tracking checked, first AI ads made', 'Week 2: ads live, you approve every one first', 'Every week after: new ads tested, winners get the budget'],
  agents: ['Kickoff call: your leads, tools and tone of voice', 'Week 1: agents trained on your business and connected', 'Week 2: test run on real leads, you approve the replies', 'Live, with a weekly report on what they handled'],
  build:  ['Kickoff call: users, must-haves and what can wait', 'Week 1: clickable design you approve', 'Weeks 2 to 5: built in short rounds with a preview each time', 'Launch, plus two weeks of fixes included']
};

export const usd = c => (c < 0 ? '-' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
