// The Improv Business Forge.
// All picks and the fit score come from core.wasm, built from blood/core.blood.

const SLIDER_WORDS = {
  skill: ['New', 'Learning', 'Solid', 'Veteran'],
  budget: ['None', 'Small', 'Medium', 'Large'],
  risk: ['Safe', 'Measured', 'Bold', 'Wild'],
  team: ['Solo', 'Duo', 'Small', 'Large'],
};

const PRINCIPLES = [
  { name: 'Yes, And', detail: 'Accept every offer, then add to it.' },
  { name: 'Active listening', detail: 'Hear the whole offer before you answer.' },
  { name: 'Make your partner look good', detail: 'Support the other side, do not compete with it.' },
  { name: 'Status play', detail: 'Notice who holds power, then use it on purpose.' },
  { name: 'Offer and accept', detail: 'Give clear offers and say yes to the clear ones.' },
  { name: 'Commit to the reality', detail: 'Treat the scene as real and build on it.' },
  { name: 'Nothing is wasted', detail: 'Use what already happened in the room.' },
  { name: 'Be obvious', detail: 'Say the clear thing before the clever thing.' },
  { name: 'Follow the fear', detail: 'Move toward the awkward topic.' },
  { name: 'Ensemble mind', detail: 'The group is smarter than the star.' },
];

const MARKETS = [
  { name: 'B2B software sales teams', note: 'Discovery calls go flat. Reps talk over the buyer.' },
  { name: 'Agencies and consultancies', note: 'Pitch teams repeat the same deck and lose the room.' },
  { name: 'Internal learning teams', note: 'They buy content, not practice. You sell practice.' },
  { name: 'Start-up founders', note: 'First ten hires argue instead of building on offers.' },
  { name: 'Client service teams', note: 'Escalations start with a blocked idea, not a blocked budget.' },
  { name: 'Product and design teams', note: 'Ideas die in critique because nobody adds to them.' },
  { name: 'Event and conference organisers', note: 'Audiences want a session with a result, not a talk.' },
  { name: 'Professional services firms', note: 'Juniors fear the client call. Improv gives them a safe rep.' },
  { name: 'Healthcare teams', note: 'Handover and huddle talk is polite and unclear.' },
  { name: 'Sales enablement vendors', note: 'They need a live practice layer to sell beside their content.' },
];

const FORMATS = [
  { name: 'Half-day workshop', shape: 'One room, 12-24 people, three exercises, one deal story rebuilt live.' },
  { name: 'Six-week cohort', shape: 'Weekly 90-minute sessions. Each week adds one principle to a real live deal.' },
  { name: 'Remote 90-minute session', shape: 'One call, four people per group, no slides, one customer scenario.' },
  { name: 'Offsite module', shape: 'A two-hour block inside a company offsite, run as a scene lab.' },
  { name: 'Train-the-trainer course', shape: 'Teach two internal people to run the format. You sell the licence, not the hours.' },
  { name: 'Two-day intensive', shape: 'Day one builds skill, day two applies it to a live pitch the team brings.' },
  { name: 'Monthly coaching retainer', shape: 'Two sessions a month with the same team, plus a debrief call on real meetings.' },
  { name: 'Self-serve course', shape: 'Short videos, a workbook and one recorded scene per principle. Low touch.' },
];

const PRICING = [
  { name: 'Per seat', note: 'Charge for each person who joins. Easy to approve from a team budget.' },
  { name: 'Per day', note: 'Charge a day rate for on-site delivery. Say the travel cost in the quote.' },
  { name: 'Quarterly subscription', note: 'A fixed fee for a set number of sessions each quarter.' },
  { name: 'Licence the curriculum', note: 'Sell the right to run your format inside the company.' },
  { name: 'Pilot then annual', note: 'One paid pilot, then an annual contract if the pilot meets a clear number.' },
  { name: 'Success fee', note: 'A small base fee plus a bonus tied to one pilot measure you both write down.' },
];

const WARMUPS = [
  'One word story: the group tells a story one word per person. It shows how little control one speaker needs.',
  'Yes, And tennis: two people rally one offer back and forth. Any block ends the rally.',
  'What are you doing: one person mimes a task, the partner asks, the reply invents a new task. Fast offers, no thinking time.',
  'Status swap: play the same short scene twice, once high status and once low status. Ask the room what changed.',
  'Three offers: one person gives three offers in a row before the partner reacts. Trains speed and courage.',
  'Expert interview: one player is the expert on an invented business. The others interview them without blocking.',
  'One-word pitch: the group pitches a service one word at a time. Good for showing where a team stalls.',
  'Blind line: the room gives a line that a player must justify. Trains the accept before the plan.',
];

const STEPS = [
  'Pick one team you already know and ask its leader for one bad meeting story.',
  'Write the promise as one sentence: what will the team do better after the session?',
  'Run one free 60-minute session for that team and record only the exercises, not the people.',
  'Turn the session into a fixed offer with a price, a length and a maximum group size.',
  'Ask two people from that session to introduce you to one peer team.',
  'Write a one-page outline: the joke, the exercise, the deal moment it fixes.',
  'Find one partner who already sells to the same buyer and split the first delivery.',
  'Set a pilot measure before you deliver: one number the buyer already tracks.',
  'Say your price out loud in the first call. Do not wait for the proposal.',
  'Run the same offer three times, then change only the part that felt slow.',
];

const SCORE_WORDS = [
  [0, 34, 'Thin'],
  [35, 54, 'Workable'],
  [55, 71, 'Strong'],
  [72, 84, 'Very strong'],
  [85, 100, 'Rare fit'],
];

const salt = {
  principle: 37, market: 131, format: 251, pricing: 419, warmup: 613, steps: 809, name: 977,
};

const rolls = { principle: 0, market: 0, format: 0, pricing: 0, warmup: 0, steps: 0 };
let current = null;
let shortlist = [];
let engine = null;

const $ = (id) => document.getElementById(id);

async function loadEngine() {
  if (WebAssembly.instantiateStreaming) {
    try {
      const { instance } = await WebAssembly.instantiateStreaming(fetch('core.wasm'));
      return instance.exports;
    } catch {
      /* some hosts send the wrong type; fall back below */
    }
  }
  const bytes = await fetch('core.wasm').then((r) => r.arrayBuffer());
  const { instance } = await WebAssembly.instantiate(bytes);
  return instance.exports;
}

function levels() {
  return ['skill', 'budget', 'risk', 'team'].map((id) => Number($(id).value));
}

function buildIdea() {
  const [skill, budget, risk, team] = levels();
  const seed = engine.seed(skill, budget, risk, team);
  const pick = (key, len) => engine.pick(seed, salt[key] + rolls[key] * 17, len);

  const principle = PRINCIPLES[pick('principle', PRINCIPLES.length)];
  const market = MARKETS[pick('market', MARKETS.length)];
  const format = FORMATS[pick('format', FORMATS.length)];
  const pricing = PRICING[pick('pricing', PRICING.length)];
  const warmup = WARMUPS[pick('warmup', WARMUPS.length)];

  const stepSet = [];
  for (let i = 0; i < 24 && stepSet.length < 3; i++) {
    const s = STEPS[engine.pick(seed, salt.steps + rolls.steps * 17 + i * 29, STEPS.length)];
    if (!stepSet.includes(s)) stepSet.push(s);
  }

  const score = engine.score(skill, budget, risk, team);
  const scoreWord = SCORE_WORDS.find(([lo, hi]) => score >= lo && score <= hi)?.[2] ?? 'Workable';

  const title = TITLES[engine.pick(seed, salt.name + rolls.principle * 17, TITLES.length)]
    .replace('{p}', principle.name)
    .replace('{f}', format.name.toLowerCase())
    .replace('{m}', market.name.toLowerCase());

  return {
    title,
    pitch: `${market.name} pay you to practise ${principle.name.toLowerCase()}. You run a ${format.name.toLowerCase()} where the team works on a real deal, not a case study.`,
    principle, market, format, pricing, warmup, steps: stepSet, score, scoreWord,
  };
}

const TITLES = [
  'The {p} Lab',
  '{p}, Live: a {f} for {m}',
  'The {p} Scene Room',
  'Scene Work: {p} for {m}',
  'The {p} Clinic',
];

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function tag(label, value, key) {
  const b = el('button', 'tag');
  b.type = 'button';
  b.append(el('span', null, label), document.createTextNode(value));
  b.title = `Roll a new ${label.toLowerCase()}`;
  b.addEventListener('click', () => {
    rolls[key] += 1;
    current = buildIdea();
    render();
  });
  return b;
}

function render() {
  if (!current) return;
  const idea = current;
  const card = $('idea');
  card.replaceChildren();

  card.append(el('h3', null, idea.title));
  card.append(el('p', 'pitch', idea.pitch));

  const tags = el('div', 'tags');
  tags.append(
    tag('principle', idea.principle.name, 'principle'),
    tag('market', idea.market.name, 'market'),
    tag('format', idea.format.name, 'format'),
    tag('price', idea.pricing.name, 'pricing'),
  );
  card.append(tags);

  const grid = el('div', 'grid2');

  const why = el('div', 'block');
  why.append(el('h4', null, 'Why it works'));
  why.append(el('p', null, `${idea.principle.detail} ${idea.market.note}`));
  grid.append(why);

  const offer = el('div', 'block');
  offer.append(el('h4', null, 'The offer'));
  offer.append(el('p', null, `${idea.format.shape} Pay model: ${idea.pricing.name.toLowerCase()}. ${idea.pricing.note}`));
  grid.append(offer);

  const moves = el('div', 'block');
  moves.append(el('h4', null, 'First three moves'));
  const ol = el('ol');
  for (const s of idea.steps) ol.append(el('li', null, s));
  moves.append(ol);
  grid.append(moves);

  const drill = el('div', 'block');
  drill.append(el('h4', null, 'Opening exercise'));
  drill.append(el('p', null, idea.warmup));
  grid.append(drill);

  card.append(grid);

  const meter = el('div', 'meter');
  const row = el('div', 'meter-row');
  row.append(el('span', null, `Fit for your situation: ${idea.scoreWord}`));
  row.append(el('b', null, `${idea.score} / 100`));
  meter.append(row);
  const bar = el('div', 'bar');
  const fill = el('i');
  fill.style.width = `${idea.score}%`;
  bar.append(fill);
  meter.append(bar);
  card.append(meter);
}

function renderShortlist() {
  $('count').textContent = String(shortlist.length);
  const list = $('shortlist');
  list.replaceChildren();
  $('shortlist-empty').hidden = shortlist.length > 0;
  shortlist.forEach((idea, i) => {
    const li = el('li');
    const left = el('span', null, `${idea.title} — ${idea.score}/100`);
    const right = el('span');
    const load = el('button', 'ghost', 'Open');
    load.type = 'button';
    load.addEventListener('click', () => {
      current = idea;
      render();
      $('idea').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    const drop = el('button', 'ghost', 'Remove');
    drop.type = 'button';
    drop.addEventListener('click', () => {
      shortlist = shortlist.filter((_, j) => j !== i);
      renderShortlist();
    });
    right.append(load, document.createTextNode(' '), drop);
    li.append(left, right);
    list.append(li);
  });
}

function updateSliderWords() {
  for (const [id, words] of Object.entries(SLIDER_WORDS)) {
    $(`out-${id}`).textContent = words[Number($(id).value)];
  }
}

function init() {
  for (const id of Object.keys(SLIDER_WORDS)) {
    $(id).addEventListener('input', () => {
      updateSliderWords();
      if (current) {
        rolls.principle = rolls.market = rolls.format = rolls.pricing = rolls.warmup = rolls.steps = 0;
        current = buildIdea();
        render();
      }
    });
  }
  updateSliderWords();

  $('forge').addEventListener('click', () => {
    for (const k of Object.keys(rolls)) rolls[k] += 1;
    current = buildIdea();
    render();
  });

  $('keep').addEventListener('click', () => {
    if (!current) return;
    if (shortlist.some((i) => i.title === current.title)) return;
    shortlist = [...shortlist, current];
    renderShortlist();
  });

  current = buildIdea();
  render();
}

engine = await loadEngine();
init();
