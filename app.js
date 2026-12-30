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

// Each game is a container for the client's problem. The players speak and
// move inside it, and the problem surfaces as lines and actions you can point at.
const GAMES = [
  {
    name: 'Good Call, Bad Call',
    cast: '3 players and 1 facilitator',
    space: 'Open floor, one chair and one table as the call desk.',
    dialog: 'A caller makes one offer at a time. Three reps answer in turn: one takes the offer, one blocks it, one makes it worse.',
    action: 'A player steps into the desk chair to answer. A block freezes the whole scene until the facilitator calls "reset".',
    watch: ['A rep talks over the offer before it ends.', 'The scene stops cold after one "no".'],
  },
  {
    name: 'Rewind the Call',
    cast: '2 players and 1 spotter, the team watches',
    space: 'A strip of floor four steps long, taped "start" at one end and "close" at the other.',
    dialog: 'Two players replay a real call from memory. The spotter claps at the moment the deal turns. The pair rewind to that line and try it again.',
    action: 'Each clap sends the players back one step on the tape. They replay from that line with one new choice.',
    watch: ['The spotter claps late, so the team cannot name the turn.', 'The players repeat the same line on the rewind.'],
  },
  {
    name: 'Customer from Mars',
    cast: '2 players, in pairs across the floor',
    space: 'Two chairs facing each other. No table.',
    dialog: 'One player is the buyer. The brief gives them one hidden rule: they answer only questions about risk. The rep must find the rule by asking.',
    action: 'The rep may only speak while seated. Standing up means pitching a fact, and the buyer turns their chair away.',
    watch: ['The rep lists features while the chair turns away.', 'Nobody asks about the buyer\'s last word.'],
  },
  {
    name: 'One-Word Pitch',
    cast: '4 to 6 players in a line',
    space: 'A line facing the room, with one empty chair in front for the client.',
    dialog: 'The team pitches one service one word per player, round the line. Any player may step into the client chair and ask one question.',
    action: 'Players speak in strict order and may not plan with their eyes. If two speak at once, the pitch restarts from the top.',
    watch: ['Two players speak at once, or the line jumps order.', 'The pitch stalls on the same word twice.'],
  },
  {
    name: 'Status Swap',
    cast: '2 players, the rest watch in two rows',
    space: 'One small scene area with two chairs set at an angle.',
    dialog: 'The pair plays one meeting about the client\'s problem. Then the facilitator swaps their status and they play the same meeting again.',
    action: 'Players change only posture, eye contact and who speaks first. The words stay near the same.',
    watch: ['The low-status player still asks permission to speak.', 'The room laughs only at the high-status player.'],
  },
  {
    name: 'Meeting From Hell',
    cast: '4 players and 1 facilitator',
    space: 'A table with four chairs, set as close to the client\'s real meeting room as you can.',
    dialog: 'The team replays its worst recurring meeting. The facilitator freezes it and names the pattern out loud.',
    action: 'Players keep their real seats. On a freeze everyone holds their body while one player says the unsaid thing.',
    watch: ['The same person talks over the same person twice.', 'Nobody says the real objection while frozen.'],
  },
  {
    name: 'Expert Interview',
    cast: '1 expert, 3 interviewers and a hot seat',
    space: 'A stool in front of the group for the expert. Interviewers stand to ask.',
    dialog: 'One player becomes the buyer expert and answers every question as that buyer. The interviewers try to find the real problem.',
    action: 'An interviewer who asks a leading question must sit down and hand the next question to a neighbour.',
    watch: ['Interviewers ask questions that contain the answer.', 'The expert invents a problem nobody follows up on.'],
  },
  {
    name: 'Two-Line Freeze',
    cast: '4 players, pairs take turns, the rest watch',
    space: 'Open floor. No furniture.',
    dialog: 'Two players start a scene from a client problem title. Anyone watching may call "freeze", tap a player out, and start a new scene with one line.',
    action: 'On "freeze" both players hold. The new player takes the exact body pose of the player they tap out.',
    watch: ['The same player calls freeze every time, or nobody calls it.', 'New scenes repeat the old problem instead of testing it.'],
  },
  {
    name: 'Conducted Pitch',
    cast: '4 players in a line and 1 conductor',
    space: 'A line of chairs facing the client\'s seat, with the conductor behind the line.',
    dialog: 'The conductor points at players for one sentence each. The team retells last quarter\'s lost deal as one story.',
    action: 'A pointed player steps forward and speaks. A closed hand from the conductor means finish the sentence now.',
    watch: ['One player holds the story for three points in a row.', 'The story loses the client\'s name.'],
  },
];

const MARKETS = [
  { name: 'B2B software sales teams', note: 'Discovery calls go flat. Reps talk over the buyer.', scene: 'A discovery call, ten minutes in. The buyer has gone quiet and the rep still has a demo to get through.' },
  { name: 'Agencies and consultancies', note: 'Pitch teams repeat the same deck and lose the room.', scene: 'A pitch to a client who has already heard the same deck twice. The room has stopped asking questions.' },
  { name: 'Internal learning teams', note: 'They buy content, not practice. You sell practice.', scene: 'A budgeting meeting where the learning lead asks for practice time and gets offered another video licence.' },
  { name: 'Start-up founders', note: 'First ten hires argue instead of building on offers.', scene: 'A Monday stand-up where two founders back rival launches and neither hears the other.' },
  { name: 'Client service teams', note: 'Escalations start with a blocked idea, not a blocked budget.', scene: 'An escalation call where the client is angry and the account lead opens with the contract.' },
  { name: 'Product and design teams', note: 'Ideas die in critique because nobody adds to them.', scene: 'A design critique where the first comment kills the idea and the next four build on the kill.' },
  { name: 'Event and conference organisers', note: 'Audiences want a session with a result, not a talk.', scene: 'A planning call where the speaker asks for a keynote slot and the sponsor wants a demo booth.' },
  { name: 'Professional services firms', note: 'Juniors fear the client call. Improv gives them a safe rep.', scene: 'A junior consultant\'s first client call. The partner is listening on mute.' },
  { name: 'Healthcare teams', note: 'Handover and huddle talk is polite and unclear.', scene: 'A shift handover where the first nurse says "all fine" and the second finds the missed dose.' },
  { name: 'Sales enablement vendors', note: 'They need a live practice layer to sell beside their content.', scene: 'A partner call where the vendor sells a content library and the buyer keeps saying "we need reps to practise".' },
];

const FORMATS = [
  { name: 'Half-day workshop', shape: 'One room, 12-24 people, three games, one deal story rebuilt live.' },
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

const DEBRIEFS = [
  'Ask one question only: "Where did you stop listening?" Let the room point to the exact line, then ask the buyer to say what they needed there.',
  'Replay the last thirty seconds with one rule changed: every answer must start with "yes, and". Compare the two runs out loud.',
  'Ask each player to name the offer they blocked, then write the block as one sentence on the board. That sentence is the problem the team now owns.',
  'Freeze the scene at its quietest point. Ask the quiet player what they wanted to say. Turn their answer into the next game.',
  'Pick the one line that made the room lean in. Ask where that line appears in a real call, and who is allowed to say it on Monday.',
];

const STEPS = [
  'Pick one team you already know and ask its leader for one bad meeting story.',
  'Write the promise as one sentence: what will the team do better after the game?',
  'Run one free 60-minute session for that team and record only the game, not the people.',
  'Turn the session into a fixed offer with a price, a length and a maximum group size.',
  'Ask two people from that session to introduce you to one peer team.',
  'Write a one-page outline: the game, the scene, the line it should surface.',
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
  game: 53, principle: 37, market: 131, format: 251, pricing: 419, warmup: 613, debrief: 719, steps: 809, name: 977,
};

const rolls = { game: 0, principle: 0, market: 0, format: 0, pricing: 0, warmup: 0, debrief: 0, steps: 0 };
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

function resetRolls() {
  for (const k of Object.keys(rolls)) rolls[k] = 0;
}

function buildIdea() {
  const [skill, budget, risk, team] = levels();
  const seed = engine.seed(skill, budget, risk, team);
  const pick = (key, len) => engine.pick(seed, salt[key] + rolls[key] * 17, len);

  const game = GAMES[pick('game', GAMES.length)];
  const principle = PRINCIPLES[pick('principle', PRINCIPLES.length)];
  const market = MARKETS[pick('market', MARKETS.length)];
  const format = FORMATS[pick('format', FORMATS.length)];
  const pricing = PRICING[pick('pricing', PRICING.length)];
  const warmup = WARMUPS[pick('warmup', WARMUPS.length)];
  const debrief = DEBRIEFS[pick('debrief', DEBRIEFS.length)];

  const stepSet = [];
  for (let i = 0; i < 24 && stepSet.length < 3; i++) {
    const s = STEPS[engine.pick(seed, salt.steps + rolls.steps * 17 + i * 29, STEPS.length)];
    if (!stepSet.includes(s)) stepSet.push(s);
  }

  const score = engine.score(skill, budget, risk, team);
  const scoreWord = SCORE_WORDS.find(([lo, hi]) => score >= lo && score <= hi)?.[2] ?? 'Workable';

  const title = TITLES[engine.pick(seed, salt.name + rolls.game * 17, TITLES.length)]
    .replace('{g}', game.name)
    .replace('{p}', principle.name)
    .replace('{f}', format.name.toLowerCase())
    .replace('{m}', market.name.toLowerCase());

  return {
    title,
    pitch: `${market.name} pay you to put their real problem on the floor as a game. The team plays ${game.name}, in character, with the scene below. The problem shows up in what they say and do.`,
    game, principle, market, format, pricing, warmup, debrief, steps: stepSet, score, scoreWord,
  };
}

const TITLES = [
  'The {g} Game: {p} for {m}',
  '{g}, Live: a {f} for {m}',
  'The {p} Scene Room: {g} for {m}',
  'Scene Work: {g} for {m}',
  'The {p} Clinic: {g} for {m}',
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
  b.title = `Roll a new ${label}`;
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
    tag('game', idea.game.name, 'game'),
    tag('principle', idea.principle.name, 'principle'),
    tag('market', idea.market.name, 'market'),
    tag('format', idea.format.name, 'format'),
    tag('price', idea.pricing.name, 'pricing'),
  );
  card.append(tags);

  // The game is the heart of the idea: the client's problem lives in this
  // scene, and the players bring it out through their dialog and action.
  const gameBox = el('div', 'game');
  const gameHead = el('div', 'game-head');
  gameHead.append(el('span', 'game-kicker', 'The game'));
  gameHead.append(el('h4', null, idea.game.name));
  gameBox.append(gameHead);

  const scene = el('p', 'scene');
  scene.append(el('b', null, 'Scene to set: '), document.createTextNode(idea.market.scene));
  gameBox.append(scene);

  const gameGrid = el('div', 'grid2');
  const cast = el('div', 'block');
  cast.append(el('h4', null, 'Cast and space'));
  cast.append(el('p', null, `${idea.game.cast}. ${idea.game.space}`));
  gameGrid.append(cast);

  const dialogBlock = el('div', 'block');
  dialogBlock.append(el('h4', null, 'How they talk'));
  dialogBlock.append(el('p', null, idea.game.dialog));
  gameGrid.append(dialogBlock);

  const actionBlock = el('div', 'block');
  actionBlock.append(el('h4', null, 'How they move'));
  actionBlock.append(el('p', null, idea.game.action));
  gameGrid.append(actionBlock);

  const watchBlock = el('div', 'block');
  watchBlock.append(el('h4', null, 'What to watch for'));
  const watchList = el('ul');
  for (const w of idea.game.watch) watchList.append(el('li', null, w));
  watchBlock.append(watchList);
  gameGrid.append(watchBlock);

  gameBox.append(gameGrid);
  card.append(gameBox);

  const grid = el('div', 'grid2');

  const why = el('div', 'block');
  why.append(el('h4', null, 'Why this game surfaces the problem'));
  why.append(el('p', null, `${idea.principle.detail} ${idea.market.note}`));
  grid.append(why);

  const offer = el('div', 'block');
  offer.append(el('h4', null, 'The offer'));
  offer.append(el('p', null, `${idea.format.shape} Pay model: ${idea.pricing.name.toLowerCase()}. ${idea.pricing.note}`));
  grid.append(offer);

  const debriefBlock = el('div', 'block');
  debriefBlock.append(el('h4', null, 'Debrief the game'));
  debriefBlock.append(el('p', null, idea.debrief));
  grid.append(debriefBlock);

  const moves = el('div', 'block');
  moves.append(el('h4', null, 'First three moves'));
  const ol = el('ol');
  for (const s of idea.steps) ol.append(el('li', null, s));
  moves.append(ol);
  grid.append(moves);

  const drill = el('div', 'block');
  drill.append(el('h4', null, 'Warm-up before the game'));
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

  const share = el('div', 'share');
  share.append(el('h4', null, 'Share this idea'));
  const shareRow = el('div', 'share-row');
  const text = ideaText(idea);

  const copy = el('button', 'ghost', 'Copy text');
  copy.type = 'button';
  copy.addEventListener('click', async () => {
    const ok = await copyText(text);
    copy.textContent = ok ? 'Copied' : 'Copy failed';
    if (ok) setTimeout(() => { copy.textContent = 'Copy text'; }, 1800);
  });
  shareRow.append(copy);

  if (navigator.share) {
    const native = el('button', 'ghost', 'Share to an app');
    native.type = 'button';
    native.addEventListener('click', () => {
      navigator.share({ title: idea.title, text }).catch(() => {});
    });
    shareRow.append(native);
  }

  const mail = el('a', 'share-link', 'Email');
  mail.href = `mailto:?subject=${encodeURIComponent(idea.title)}&body=${encodeURIComponent(text)}`;
  shareRow.append(mail);

  const wa = el('a', 'share-link', 'WhatsApp');
  wa.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  wa.target = '_blank';
  wa.rel = 'noopener';
  shareRow.append(wa);

  const x = el('a', 'share-link', 'X');
  const short = `${idea.title} — ${idea.pitch}`.slice(0, 250);
  x.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(short)}`;
  x.target = '_blank';
  x.rel = 'noopener';
  shareRow.append(x);

  share.append(shareRow);
  card.append(share);
}

function ideaText(idea) {
  const g = idea.game;
  return [
    idea.title,
    '',
    idea.pitch,
    '',
    `THE GAME: ${g.name}`,
    `Scene to set: ${idea.market.scene}`,
    `Cast and space: ${g.cast}. ${g.space}`,
    `How they talk: ${g.dialog}`,
    `How they move: ${g.action}`,
    `What to watch for: ${g.watch.join(' ')}`,
    '',
    `WHY THIS GAME SURFACES THE PROBLEM: ${idea.principle.detail} ${idea.market.note}`,
    '',
    `THE OFFER: ${idea.format.shape} Pay model: ${idea.pricing.name.toLowerCase()}. ${idea.pricing.note}`,
    '',
    `DEBRIEF THE GAME: ${idea.debrief}`,
    '',
    'FIRST THREE MOVES:',
    ...idea.steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    `WARM-UP BEFORE THE GAME: ${idea.warmup}`,
    '',
    `Fit for your situation: ${idea.scoreWord} (${idea.score}/100)`,
    '',
    'Made with The Improv Business Forge: https://pleabargain.github.io/improv-business-forge/',
  ].join('\n');
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall back below */ }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.append(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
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
        resetRolls();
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
    const note = $('keep-note');
    if (shortlist.some((i) => i.title === current.title)) {
      note.textContent = 'This idea is already in your shortlist.';
      $('shortlist-head').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    shortlist = [...shortlist, current];
    renderShortlist();
    note.textContent = `Kept "${current.title}". It is in your shortlist below while this page stays open.`;
    $('shortlist-head').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  current = buildIdea();
  render();
}

engine = await loadEngine();
init();
