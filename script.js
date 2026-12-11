// the content plan
// side: 1 = leaves sit right side of stem, -1 = left
// len: how long the little stalk is (made some longer so they don't overlap whit main stem)
// the dates are written for the default rollout/event dates (DEFAULT_SETTINGS),
// if those get changed in the settings every post moves along with them (see remapDay)
// fixed: true = holiday, keeps its date no matter what
// channels: where the post goes (Capoeira groups = European capoeira groups on Facebook and WhatsApp)
// message: the one thing every post in that phase should say
// canva: link to the post's template in Canva, shows a template icon next to the post (empty = no icon)

// year of the dates in the content plan below
const YEAR = 2027;

// shared dates live in a cloudflare worker, so everyone sees the same ones
// paste your worker's address here (Cloudflare dashboard > your worker > Visit)
const API_URL = 'https://batizado-names.matthias-dahm25.workers.dev';

// default dates, used until the shared ones have loaded (or if the worker can't be reached)
const DEFAULT_SETTINGS = {
  rolloutStart: '2027-01-06',
  rolloutEnd: '2027-05-05',
  eventStart: '2027-04-23',
  eventEnd: '2027-04-25'
};
const SETTINGS_KEY = 'batizadoSettings';

// days between the last event day and the end of the rollout (10 = same as the defaults above)
const END_BUFFER = 10;

// only accepts real 'YYYY-MM-DD' dates for all four keys, anything else -> null
function cleanSettings(data) {
  if (!data || typeof data !== 'object') return null;
  const out = {};
  for (const key in DEFAULT_SETTINGS) {
    const value = data[key];
    // the round trip catches dates like 2027-02-30, which JS would quietly turn into 2 March
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const parsed = new Date(value);
    if (isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return null;
    out[key] = value;
  }
  return out;
}

// the browser keeps a copy of the last shared dates, so the page draws right away
function loadSettings() {
  try {
    return cleanSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY))) || { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}
let settings = loadSettings();

function rememberSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch {}
}

const online = API_URL !== '';

// get the shared dates and edited texts (everyone can read them)
async function fetchShared() {
  const res = await fetch(API_URL, { cache: 'no-store' });
  if (!res.ok) throw new Error('Could not load dates (' + res.status + ')');
  return res.json();
}

// sends something to the worker with the team password, returns what it answers (dates + edits)
async function postShared(body) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const answer = await res.json().catch(() => null);
  if (!res.ok) {
    const error = (answer && answer.error) || '';
    if (error === 'wrong password') throw new Error('Wrong team password.');
    if (error === 'invalid dates') throw new Error('Those dates do not work, check start and end.');
    if (error === 'no password set up') throw new Error('No team password is set up in Cloudflare (EDIT_PASSWORD).');
    throw new Error('Could not save, try again in a moment.');
  }
  return answer;
}

// save the shared dates (only works with the team password, checked inside the worker)
async function saveSharedSettings(password, values) {
  const answer = await postShared({ password, data: values });
  if (answer && answer.edits) setEdits(answer.edits);
  return cleanSettings(answer);
}

// texts changed with the edit button (pencil, top right), by post id: { 'post-0-1': { title, text } }.
// they're shared through the worker like the dates, the browser keeps a copy so the page draws right away
const EDITS_KEY = 'batizadoEdits';

// only { 'post-1-2': { title: '...', text: '...' } }, anything else gets dropped
function cleanEdits(data) {
  const out = {};
  if (!data || typeof data !== 'object') return out;
  for (const id in data) {
    if (!/^post-\d+-\d+$/.test(id) || !data[id] || typeof data[id] !== 'object') continue;
    const change = {};
    for (const key of ['title', 'text']) {
      if (typeof data[id][key] === 'string' && data[id][key].trim()) change[key] = data[id][key];
    }
    if (typeof data[id].date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data[id].date)) change.date = data[id].date;
    if (Object.keys(change).length) out[id] = change;
  }
  return out;
}

let edits = {};
try { edits = cleanEdits(JSON.parse(localStorage.getItem(EDITS_KEY))); } catch {}

// takes the edits from the worker, true if they're different from what the page shows
function setEdits(data) {
  const fresh = cleanEdits(data);
  const changed = JSON.stringify(fresh) !== JSON.stringify(edits);
  edits = fresh;
  try { localStorage.setItem(EDITS_KEY, JSON.stringify(edits)); } catch {}
  return changed;
}

// typed text goes into the page as text, never as html
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// the batizado itself, its date comes from the settings
const EVENT_POST = { type: 'Event', text: 'Live Stories: arrivals, workshops, roda, belt ceremony', channels: ['Instagram', 'Facebook'], canva: 'https://canva.link/05ok8o5rw8ggd6d' };

// phase of campaign rollout
const phases = [
  {
    name: 'Seed',
    start: '06-01',
    color: '#e89bbf',
    textColor: '#2e333d',
    petals: 1,
    goal: 'Get noticed',
    message: 'Save the date: Batizado in Zagreb, and every group in Europe is invited',
    audience: 'For capoeira groups all over Europe, in English',
    posts: [
      { date: '12-01', type: 'Post', title: 'Save the date', text: 'Post announcing the date', channels: ['Instagram', 'TikTok', 'Facebook', 'Capoeira groups'], side: 1, len: 46, canva: 'https://canva.link/hbenn3iy4u2yly3' },
      { date: '19-01', type: 'Carousel', title: 'What happens when you come to Zagreb', text: 'The weekend in 5 photos from past years', channels: ['Instagram', 'Facebook'], side: -1, len: 34, canva: '' },
      { date: '26-01', type: 'Post', title: 'Registration opens', text: "It's free, just sign up so we know how many are coming", channels: ['Instagram', 'Facebook', 'Capoeira groups'], side: 1, len: 46, canva: 'https://canva.link/84e0rulhveldtoi' }
    ]
  },
  {
    name: 'Grow',
    start: '01-02',
    color: '#9eb93e',
    textColor: '#2e333d',
    petals: 3,
    goal: 'Show it is worth the trip',
    message: 'Great teachers, an easy trip, worth it for your whole group',
    audience: 'For teachers and groups all over Europe, in English',
    posts: [
      { date: '02-02', type: 'Reel', title: 'Guest teacher 1', text: 'Photo, name, group and country, one signature move, "See you in Zagreb"', channels: ['Instagram', 'TikTok'], side: -1, len: 34, canva: 'https://canva.link/5aw3a4xtey4ehne' },
      { date: '09-02', type: 'Reel', title: 'Carnival Tuesday', text: 'The bateria playing, sound on', fixed: true, channels: ['Instagram', 'TikTok'], side: 1, len: 46, canva: '' },
      { date: '16-02', type: 'Reel', title: 'Guest teacher 2', text: 'Same format: name, group, country, new move', channels: ['Instagram', 'TikTok'], side: -1, len: 34, canva: 'https://canva.link/5aw3a4xtey4ehne' },
      { date: '19-02', type: 'Carousel', title: 'How to convince your group', text: 'Pricing, travel times, where to sleep', channels: ['Instagram', 'Facebook', 'Capoeira groups'], side: 1, len: 46, canva: '' },
      { date: '23-02', type: 'Reel', title: 'Guest teacher 3', text: 'Same format: name, group, country, new move', channels: ['Instagram', 'TikTok'], side: -1, len: 34, canva: 'https://canva.link/5aw3a4xtey4ehne' }
    ]
  },
  {
    name: 'Flow',
    start: '01-03',
    color: '#4e782e',
    textColor: '#ffffff',
    petals: 5,
    goal: 'Get people to join in',
    message: 'Zagreb is waiting for you, come and join the roda',
    audience: 'For capoeiristas all over Europe, in English',
    posts: [
      { date: '08-03', type: 'Carousel', title: "Women's Day", text: 'Women of Amazonas, one quote each', fixed: true, channels: ['Instagram', 'Facebook'], side: 1, len: 46, canva: '' },
      { date: '12-03', type: 'Carousel', title: 'The workshops', text: 'One slide per workshop: teacher, theme, level', channels: ['Instagram', 'Facebook', 'Capoeira groups'], side: -1, len: 72, canva: 'https://canva.link/scjs706y279hqce' },
      { date: '16-03', type: 'Carousel', title: "A capoeirista's guide to Zagreb", text: 'Food, trams, places for a street roda', channels: ['Instagram', 'Facebook'], side: -1, len: 34, canva: '' },
      { date: '19-03', type: 'Reel', title: 'Flow challenge', text: 'Film one move, tag the next group', channels: ['Instagram', 'TikTok', 'Capoeira groups'], side: 1, len: 46, canva: '' },
      { date: '23-03', type: 'Post', title: "Who's coming", text: 'Map of registered groups, all tagged', channels: ['Instagram', 'Facebook'], side: -1, len: 34, canva: '' },
      { date: '30-03', type: 'Reel', title: 'Best of the challenge', text: 'The best clips cut together', channels: ['Instagram', 'TikTok'], side: 1, len: 46, canva: '' }
    ]
  },
  {
    name: 'Bloom',
    start: '01-04',
    color: '#c2342a',
    textColor: '#ffffff',
    petals: 8,
    goal: 'Get everyone there',
    message: 'Last chance to sign up, see you in the roda',
    audience: 'For everyone who signed up, plus their families for the batizado itself, in English + Croatian',
    posts: [
      { date: '06-04', type: 'Carousel', title: 'Bring your family', text: 'The batizado ceremony is the one part guests can watch, in Croatian', channels: ['Instagram', 'Facebook'], side: -1, len: 34, canva: '' },
      { date: '09-04', type: 'Reel', title: 'My first corda', text: 'Portrait of someone about to get theirs', channels: ['Instagram', 'TikTok'], side: 1, len: 46, canva: '' },
      { date: '13-04', type: 'Carousel', title: 'Full programme', text: 'Workshops, rodas, venue and times', channels: ['Instagram', 'Facebook', 'Capoeira groups'], side: -1, len: 34, canva: 'https://canva.link/scjs706y279hqce' },
      { date: '16-04', type: 'Post', title: 'Last day to register', text: 'One clear call to action', channels: ['Instagram', 'Facebook', 'Capoeira groups'], side: -1, len: 72, canva: 'https://canva.link/au7mlttjr17iz3u' },
      { date: '20-04', type: 'Carousel', title: 'Packing list', text: 'What to bring and how to get there', channels: ['Instagram', 'Facebook'], side: -1, len: 34, canva: '' },
      { date: '27-04', type: 'Reel', title: 'Aftermovie', text: 'The weekend in one minute, plus thank you', channels: ['Instagram', 'TikTok', 'Facebook'], side: 1, len: 34, canva: 'https://canva.link/ab183f9z94rsfb6' },
      { date: '30-04', type: 'Carousel', title: 'New cordas', text: 'Everyone who graduated, and "See you in 2028"', channels: ['Instagram', 'Facebook'], side: -1, len: 72, canva: 'https://canva.link/cu9z9447peqwqoh' }
    ]
  }
];








// helpers

const DAY = 1000 * 60 * 60 * 24;

// turns '16-03' (content plan) or '2027-03-16' (settings) into a day number so we can do math with dates
function dayNumber(date) {
  if (date.length === 10) return Date.parse(date) / DAY;
  const day = parseInt(date.slice(0, 2));
  const month = parseInt(date.slice(3));
  return Date.UTC(YEAR, month - 1, day) / DAY;
}

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const longMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// day number -> '16 Mar'
function prettyDay(day) {
  const d = new Date(day * DAY);
  return d.getUTCDate() + ' ' + shortMonths[d.getUTCMonth()];
}

// day number -> '2027-03-16' (for the date pickers)
function isoDay(day) {
  return new Date(day * DAY).toISOString().slice(0, 10);
}

// the date picker that sits on top of a post's date in edit mode (only shows up while editing)
function dateEditor(id, day, title) {
  return `<input type="date" class="date-edit" data-date-post="${id}" value="${isoDay(day)}" min="${settings.rolloutStart}" max="${settings.rolloutEnd}" aria-label="Date of ${title}">`;
}

// moves a date from the default timeline onto the current one, like stretching a rubber band:
// before the event everything stretches between rollout start and event start,
// during the event between event start and end, after it between event end and rollout end.
// so posts keep their order and stay on the right side of the event
function remapDay(day) {
  const keys = ['rolloutStart', 'eventStart', 'eventEnd', 'rolloutEnd'];
  let from = keys.map(key => dayNumber(DEFAULT_SETTINGS[key]));
  let to = keys.map(key => dayNumber(settings[key]));
  // if the event is not inside the rollout, just stretch everything between start and end
  const inOrder = list => list[0] < list[1] && list[1] <= list[2] && list[2] < list[3];
  if (!inOrder(from) || !inOrder(to)) {
    from = [from[0], from[3]];
    to = [to[0], to[3]];
  }
  let i = 0;
  while (i < from.length - 2 && day > from[i + 1]) i++;
  const span = from[i + 1] - from[i];
  const k = span === 0 ? 0 : (day - from[i]) / span;
  return Math.round(to[i] + k * (to[i + 1] - to[i]));
}

// the content plan with real day numbers for the current settings
function currentPlan() {
  const first = dayNumber(settings.rolloutStart);
  const last = dayNumber(settings.rolloutEnd);
  const eventStart = dayNumber(settings.eventStart);
  const holidays = [];
  const moved = [];
  const plan = phases.map((phase, p) => {
    const posts = [];
    phase.posts.forEach((post, i) => {
      const id = `post-${p}-${i}`;
      // a date picked in edit mode ('2027-03-04') wins, as long as it's inside the rollout
      const { date: newDate, ...textEdits } = edits[id] || {};
      const item = { ...post, ...textEdits, id };
      if (newDate && dayNumber(newDate) >= first && dayNumber(newDate) <= last) moved.push({ ...item, day: dayNumber(newDate) });
      else if (post.fixed) holidays.push({ ...item, day: dayNumber(post.date) });
      else posts.push({ ...item, day: remapDay(dayNumber(post.date)), color: phase.color });
    });
    return { ...phase, start: remapDay(dayNumber(phase.start)), posts };
  });

  // goes into the phase its date is in
  function addToPhase(post) {
    let home = plan[0];
    for (const phase of plan) if (phase.start <= post.day) home = phase;
    home.posts.push({ ...post, color: home.color });
  }
  // holidays keep their date: they only stay if they fall between rollout start and the event
  for (const post of holidays) {
    if (post.day >= first && post.day < eventStart) addToPhase(post);
  }
  // posts moved in edit mode keep their new date too (so they don't move when the settings change)
  for (const post of moved) addToPhase(post);

  // the month name of a phase = the month its middle falls in
  plan.forEach((phase, i) => {
    phase.posts.sort((a, b) => a.day - b.day);
    const end = i < plan.length - 1 ? plan[i + 1].start : dayNumber(settings.rolloutEnd);
    phase.month = longMonths[new Date(Math.round((phase.start + end) / 2) * DAY).getUTCMonth()];
  });
  return plan;
}

// all the ways the event dates get written on the page
function eventInfo() {
  const start = dayNumber(settings.eventStart);
  const end = dayNumber(settings.eventEnd);
  const a = new Date(start * DAY);
  const b = new Date(end * DAY);
  const sameMonth = a.getUTCMonth() === b.getUTCMonth() && a.getUTCFullYear() === b.getUTCFullYear();
  const info = { middle: Math.round((start + end) / 2), count: end - start + 1 };

  if (start === end) {
    info.days = String(a.getUTCDate());
    info.month = longMonths[a.getUTCMonth()];
    info.long = `${a.getUTCDate()} ${info.month}`;
  } else if (sameMonth) {
    info.days = `${a.getUTCDate()}–${b.getUTCDate()}`;
    info.month = longMonths[a.getUTCMonth()];
    info.long = `${a.getUTCDate()} to ${b.getUTCDate()} ${info.month}`;
  } else {
    info.days = `${a.getUTCDate()}–${b.getUTCDate()}`;
    info.month = `${shortMonths[a.getUTCMonth()]}/${shortMonths[b.getUTCMonth()]}`;
    info.long = `${a.getUTCDate()} ${longMonths[a.getUTCMonth()]} to ${b.getUTCDate()} ${longMonths[b.getUTCMonth()]}`;
  }
  return info;
}

// the "o" from the logo but as a flower
function drawBloom(x, y, r, petals, color, bgColor, holeSize = 0.52) {
  let out = '';
  for (let i = 0; i < petals; i++) {
    // always spaced like there are 8, otherwise 3 petals would spread around the whole ring
    const angle = -Math.PI / 4 + i * 2 * Math.PI / Math.max(petals, 8);
    const px = x + Math.cos(angle) * r * 1.06;
    const py = y + Math.sin(angle) * r * 1.06;
    out += `<circle cx="${px}" cy="${py}" r="${r * 0.32}" fill="${color}"/>`;
  }
  out += `<circle cx="${x}" cy="${y}" r="${r * 1.1}" fill="${bgColor}"/>`;
  out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  out += `<circle cx="${x}" cy="${y}" r="${r * holeSize}" fill="${bgColor}"/>`;
  return out;
}

// one leaf growing up from the point 0,0
const LEAF = 'M0 0C-9 -5 -8 -18 0 -24C8 -18 9 -5 0 0Z';

// how the leaves fan out (in degrees)
const leafAngles = {
  Post: [0],
  Carousel: [-35, 35],
  Reel: [-45, 0, 45]
};

// post = 1 leaf, carousel = 2 leaves, reel = 3 leaves, event = flower
// turn = which way the leaves grow, 0 = up, 180 = down, 90 = right, -90 = left
function drawMark(type, x, y, color, turn = 0) {
  if (type === 'Event') {
    return drawBloom(x, y, 10, 8, color, '#f2efe0');
  }
  let out = `<g fill="${color}" transform="translate(${x} ${y}) rotate(${turn}) translate(0 12)">`;
  for (const angle of leafAngles[type]) {
    out += `<path d="${LEAF}" transform="rotate(${angle})"/>`;
  }
  return out + '</g>';
}

function smallIcon(type, color) {
  return `<svg viewBox="-17 -17 34 34">${drawMark(type, 0, 0, color)}</svg>`;
}











// legend + phase lists 

const legend = [['Reel', 'Reels'], ['Carousel', 'carousels'], ['Post', 'single posts']];

function drawPhases() {
  const ev = eventInfo();
  const plan = currentPlan();

  // the counts change when holiday posts drop out
  const allPosts = plan.flatMap(phase => phase.posts);
  let keyHtml = '';
  for (const [type, label] of legend) {
    keyHtml += `<li>${smallIcon(type, '#2e333d')}${allPosts.filter(p => p.type === type).length} ${label}</li>`;
  }
  // posting rhythm: all posts spread over the rollout, so it follows the dates in the settings
  const weeks = (dayNumber(settings.rolloutEnd) - dayNumber(settings.rolloutStart)) / 7;
  const perWeek = (allPosts.length / weeks).toFixed(1).replace(/\.0$/, '');
  keyHtml += `<li class="rhythm"><img src="icons/time.svg" alt="">Posting rhythm: ${perWeek} posts per week</li>`;
  document.getElementById('key').innerHTML = keyHtml;
  checkRhythmLine();

  // the event goes into the phase it falls in (last phase that started before it)
  let eventPhase = plan[0];
  for (const phase of plan) {
    if (phase.start <= ev.middle) eventPhase = phase;
  }

  let phasesHtml = '';
  for (const phase of plan) {
    const items = [...phase.posts];
    if (phase === eventPhase) {
      items.push({ ...EVENT_POST, day: ev.middle });
      items.sort((a, b) => a.day - b.day);
    }

    let listHtml = '';
    for (const post of items) {
      const isEvent = post.type === 'Event';
      const id = isEvent ? 'post-event' : post.id;
      const dateText = isEvent ? ev.days : prettyDay(post.day);
      // title and text are marked with data-field, so the edit mode can make them editable
      const title = isEvent ? 'Batizado, ' + ev.long : escapeHtml(post.title);
      const titleHtml = isEvent ? `<b>${title}</b>` : `<b data-post-id="${id}" data-field="title">${title}</b>`;
      const textHtml = isEvent ? post.text : `${post.type}: <span data-post-id="${id}" data-field="text">${escapeHtml(post.text)}</span>`;
      // template icon, opens the Canva page in a new tab
      const template = post.canva
        ? `<a class="template-link" href="${post.canva}" target="_blank" rel="noopener" title="Open the template in Canva" aria-label="Canva template: ${title}"><img src="icons/template.svg" alt=""></a>`
        : '';
      // small tags for the channels the post goes to
      const channels = (post.channels || []).map(c => `<i>${c}</i>`).join('');
      // the data- bits are for the vine on desktop
      listHtml += `<li id="${id}" data-type="${post.type}" data-color="${phase.color}" data-side="${post.side || 0}" data-len="${post.len || 0}">
        ${smallIcon(post.type, phase.color)}
        <span class="post-date"><time>${dateText}</time>${isEvent ? '' : dateEditor(id, post.day, title)}</span>
        <span>${titleHtml}${textHtml}<span class="channels">${channels}</span></span>
        ${template}
      </li>`;
    }

    phasesHtml += `
      <section class="phase">
        <div class="panel" style="--bg:${phase.color}; --fg:${phase.textColor}">
          <div>
            <h2>${phase.name}</h2>
            <p><b>${phase.month}: ${phase.goal}</b></p>
            <p class="message">“${phase.message}”</p>
            <p>${phase.audience}</p>
          </div>
          <svg viewBox="-50 -50 100 100">${drawBloom(0, 0, 34, phase.petals, phase.textColor, phase.color)}</svg>
        </div>
        <ul class="posts">${listHtml}</ul>
      </section>`;
  }
  document.getElementById('phases').innerHTML = phasesHtml;
  applyEditMode();

  document.getElementById('event-line').textContent =
    `${ev.count} Day Event | ${ev.long} | Zagreb, Croatia`;
}







// the plant (top main thingy)

const plant = document.getElementById('plant');

function drawPlant() {
  const W = plant.clientWidth;
  const H = plant.clientHeight;
  const startDay = dayNumber(settings.rolloutStart);
  const endDay = dayNumber(settings.rolloutEnd);
  const ev = eventInfo();
  const plan = currentPlan();

  // 0 = start of the timeline, 1 = end
  function progress(day) {
    return (day - startDay) / (endDay - startDay);
  }

  // only draw things that fall inside the rollout
  function inside(day) {
    const k = progress(day);
    return k >= 0 && k <= 1;
  }

  // point on the stem at k (0 to 1) (sin makes it wiggle a bit)
  function pointAt(k) {
    const wiggle = Math.sin(k * 15);
    return [k * W, 268 - k * 62 + wiggle * 13];
  }

  function stemPoint(day) {
    return pointAt(progress(day));
  }

  // where the leaves sit at the end of the stalk
  function stalkEnd(day, side, len) {
    const [x, y] = stemPoint(day);
    return [x, y - side * len];
  }

  // "at" = how far along the timeline (0 to 1), animation.js uses it for the timing
  function stalk(from, to, at) {
    return `<path class="stalk" data-at="${at}" pathLength="1" d="M${from[0]},${from[1]}L${to[0]},${to[1]}" stroke="#4e782e" stroke-width="3" stroke-linecap="round"/>`;
  }

  let svg = '';

  // coloured month bars (the first one starts with the rollout, the last one ends with it)
  plan.forEach((phase, i) => {
    const a = i === 0 ? 0 : Math.max(0, progress(phase.start));
    const b = i < plan.length - 1 ? Math.min(1, progress(plan[i + 1].start)) : 1;
    if (b <= a) return;
    const pos = a * W;
    const size = (b - a) * W - 5;
    if (size <= 0) return;
    svg += `<rect x="${pos}" y="${H - 42}" width="${size}" height="38" rx="19" fill="${phase.color}"/>`;
    if (size > 110) {
      svg += `<text x="${pos + size / 2}" y="${H - 18}" text-anchor="middle" style="fill:${phase.textColor}">${phase.month}: ${phase.name}</text>`;
    }
  });

  const visiblePosts = plan.flatMap(phase => phase.posts).filter(p => inside(p.day));

  // stalks (drawn before the stem so the stem covers the ends)
  const showEvent = inside(ev.middle);
  const eventAt = progress(ev.middle);
  const eventPoint = stemPoint(ev.middle);
  const eventR = 44;
  const eventCenter = [Math.min(Math.max(eventPoint[0], eventR * 1.5), W - eventR * 1.5), 72];
  if (showEvent) svg += stalk(eventPoint, eventCenter, eventAt);

  for (const post of visiblePosts) {
    const day = post.day;
    svg += stalk(stemPoint(day), stalkEnd(day, post.side, post.len), progress(day));
  }

  // the stem (stops a bit before the edges so the round ends don't get cut off)
  let stemPath = '';
  for (let k = 0.01; k <= 0.975; k += 0.002) {
    const [x, y] = pointAt(k);
    stemPath += (stemPath === '' ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
  }
  svg += `<path class="stem" pathLength="1" d="${stemPath}" fill="none" stroke="#4e782e" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;

  // leaves, clickable -> jump to the post in the list
  for (const post of visiblePosts) {
    const day = post.day;
    const [x, y] = stalkEnd(day, post.side, post.len);
    svg += `<a class="leaf" data-at="${progress(day)}" href="#${post.id}">`;
    svg += drawMark(post.type, x, y, post.color, post.side === -1 ? 180 : 0);
    svg += '</a>';
  }

  // the big flower for the event
  if (showEvent) {
    const [cx, cy] = eventCenter;
    svg += `<a class="event-flower" data-at="${eventAt}" href="#post-event">`;
    svg += drawBloom(cx, cy, eventR, 8, '#c2342a', '#f2efe0', 0.76);
    svg += `<text x="${cx}" y="${cy - 1}" text-anchor="middle">${ev.days}</text>`;
    // long month names (like "Apr/May" or "September") get smaller so they fit in the flower
    const monthSize = ev.month.length > 6 ? 'style="font-size:12px"' : '';
    svg += `<text x="${cx}" y="${cy + 16}" text-anchor="middle" ${monthSize}>${ev.month}</text>`;
    svg += '</a>';
  }

  plant.innerHTML = svg;
}

// the vine (desktop only): the plant grows down next to the phases,
// every leaf sits at the height of its post in the list
const vine = document.getElementById('vine');

function drawVine() {
  if (getComputedStyle(vine).display === 'none') return;
  const box = vine.getBoundingClientRect();
  const items = [...document.querySelectorAll('#phases .posts li')];
  if (!items.length) return;

  const middle = box.width / 2;
  // where the stem is at height y (sin makes it wiggle a bit)
  const stemX = y => middle + Math.sin(y / 170) * 12;
  // y of the middle of an element, measured from the top of the vine
  const centerY = el => el.getBoundingClientRect().top - box.top + el.offsetHeight / 2;

  const startY = document.querySelector('#phases .panel').getBoundingClientRect().top - box.top + 24;
  // the stem keeps growing past the posts until it touches the red event band at the bottom
  const band = document.querySelector('.event');
  const endY = band ? band.getBoundingClientRect().top - box.top - 4 : centerY(items[items.length - 1]) + 40;
  vine.dataset.end = endY;

  let stem = '';
  for (let y = startY; y <= endY; y += 6) {
    stem += (stem === '' ? 'M' : 'L') + stemX(y).toFixed(1) + ',' + y.toFixed(1);
  }

  // "data-y" = height, animation.js lets things grow once the stem gets there.
  // things the stem already passed start out grown, so a redraw (resize) doesn't make them pop again
  // (vineReach lives in animation.js, which isn't loaded yet on the very first draw)
  const reach = typeof vineReach === 'number' ? vineReach : 0;
  const grown = y => (y <= reach ? ' grown' : '');
  let stalks = '';
  let leaves = '';
  let flower = '';
  for (const li of items) {
    const y = Math.round(centerY(li));
    const x = stemX(y);
    if (li.dataset.type === 'Event') {
      flower = `<a class="vine-flower${grown(y)}" data-y="${y}" href="#post-event">${drawBloom(x, y, 30, 8, '#c2342a', '#f2efe0', 0.6)}</a>`;
      continue;
    }
    // side 1 (above on the plant) = right, -1 (below) = left
    const side = Number(li.dataset.side) || 1;
    const end = x + side * (Number(li.dataset.len) * 0.7 + 4);
    stalks += `<path class="vine-stalk${grown(y)}" data-y="${y}" pathLength="1" d="M${x},${y}L${end},${y}" stroke="#4e782e" stroke-width="3" stroke-linecap="round"/>`;
    leaves += `<a class="vine-leaf${grown(y)}" data-y="${y}" href="#${li.id}">${drawMark(li.dataset.type, end, y, li.dataset.color, side * 90)}</a>`;
  }

  vine.innerHTML = `
    <clipPath id="vine-clip"><rect id="vine-clip-rect" x="-100" y="0" width="${box.width + 200}" height="${Math.max(0, reach)}"/></clipPath>
    ${stalks}
    <path class="vine-stem" clip-path="url(#vine-clip)" d="${stem}" fill="none" stroke="#4e782e" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    ${leaves}
    ${flower}`;

  if (typeof growVine === 'function') growVine();
}

// calendar view: a week-by-week planner, one row per week (Monday to Sunday),
// the phase name sits in the week its phase starts, posting days get a chip with the post's icon and title
const weekdayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

let calendarPosts = {};

// the card below the calendar with everything about one post
let shownPostId = null;
function showPostInfo(id) {
  const post = calendarPosts[id];
  if (!post) return;
  shownPostId = id;
  const phase = post.phase;
  const channels = (post.channels || []).map(c => `<i>${c}</i>`).join('');
  const icon = post.type === 'Event'
    ? `<svg viewBox="-15 -15 30 30">${drawBloom(0, 0, 10.5, 8, '#f2efe0', '#c2342a')}</svg>`
    : smallIcon(post.type, phase.textColor);
  const iconBg = post.type === 'Event' ? 'var(--red)' : phase.color;
  // template button on the right, same icon as in the list (only when the post has a Canva template)
  const template = post.canva
    ? `<a class="cal-template" href="${post.canva}" target="_blank" rel="noopener" title="Open the template in Canva"><img src="icons/template.svg" alt="">Canva template</a>`
    : '';
  const isEvent = post.type === 'Event';
  const titleHtml = isEvent ? post.title : `<span data-post-id="${id}" data-field="title">${escapeHtml(post.title)}</span>`;
  const textHtml = isEvent ? post.text : `${post.type}: <span data-post-id="${id}" data-field="text">${escapeHtml(post.text)}</span>`;

  document.getElementById('cal-info').innerHTML = `
    <article class="cal-card">
      <span class="cal-card-icon" style="background:${iconBg}">${icon}</span>
      <div>
        <p class="cal-card-meta"><span class="post-date"><time>${post.date}</time>${isEvent ? '' : dateEditor(id, post.day, escapeHtml(post.title))}</span> · ${phase.name} phase</p>
        <h3>${titleHtml}</h3>
        <p>${textHtml}</p>
        <span class="channels">${channels}</span>
        <p class="cal-card-links"><a href="#${post.id}" class="show-in-list">Show in list</a></p>
      </div>
      ${template}
    </article>`;

  applyEditMode();
  for (const chip of document.querySelectorAll('#calendar .selected')) chip.classList.remove('selected');
  const chip = document.querySelector(`#calendar [data-post="${id}"]`);
  if (chip) chip.classList.add('selected');
  document.getElementById('cal-info').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function drawCalendar() {
  const plan = currentPlan();
  const ev = eventInfo();
  const first = dayNumber(settings.rolloutStart);
  const last = dayNumber(settings.rolloutEnd);
  const eventStart = dayNumber(settings.eventStart);
  const eventEnd = dayNumber(settings.eventEnd);

  // which phase a day is in (the last one that started before it)
  function phaseOf(day) {
    let home = plan[0];
    for (const phase of plan) if (phase.start <= day) home = phase;
    return home;
  }

  // everything the info card below the calendar needs, by id
  shownPostId = null;
  calendarPosts = {
    'post-event': { ...EVENT_POST, id: 'post-event', title: 'Batizado', date: `${ev.days} ${ev.month}`, phase: phaseOf(ev.middle) }
  };

  // posts by their day (with their phase, for the colours)
  const postsByDay = {};
  for (const phase of plan) {
    for (const post of phase.posts) {
      if (!postsByDay[post.day]) postsByDay[post.day] = [];
      postsByDay[post.day].push({ ...post, phase });
      calendarPosts[post.id] = { ...post, phase, date: prettyDay(post.day) };
    }
  }

  // key on the left: phase colours + the event
  let html = '<div class="cal-layout"><ul class="calendar-key">';
  for (const phase of plan) html += `<li><i style="background:${phase.color}"></i>${phase.name}</li>`;
  html += `<li><svg viewBox="-15 -15 30 30">${drawBloom(0, 0, 10.5, 8, '#c2342a', '#f2efe0')}</svg>Batizado</li></ul>`;

  // weekdays without any post (or the event) get a narrow column, the ones with posts share the rest equally
  // (so every post chip stays the same width), this follows the dates in the settings
  const weekdayOf = day => (new Date(day * DAY).getUTCDay() + 6) % 7; // monday = 0
  const usedWeekdays = new Set(Object.keys(postsByDay).map(day => weekdayOf(Number(day))));
  usedWeekdays.add(weekdayOf(eventStart));
  const columns = weekdayNames.map((w, i) => usedWeekdays.has(i) ? 'minmax(0, 1fr)' : 'minmax(0, 0.35fr)').join(' ');

  // header row: empty corner over the phase + week columns, then the weekdays
  html += `<div class="cal-main"><div class="weeks" style="--days:${columns}"><span></span><span></span>`;
  html += weekdayNames.map(w => `<span class="weekday">${w}</span>`).join('');

  // from the Monday of the week the rollout starts in, until the week it ends in
  for (let monday = first - (new Date(first * DAY).getUTCDay() + 6) % 7; monday <= last; monday += 7) {
    const starting = plan.filter(phase => phase.start >= monday && phase.start < monday + 7);
    html += `<span class="week-phase">${starting.map(p => `<b style="background:${p.color};color:${p.textColor}">${p.name}</b>`).join('')}</span>`;
    html += `<span class="week-date">${prettyDay(monday)}</span>`;

    for (let day = monday; day < monday + 7; day++) {
      const date = new Date(day * DAY);
      const num = date.getUTCDate();
      // month name (small, under the number) on the 1st and on the first day of the rollout, so you always know where you are
      const numText = num === 1 || day === first ? `${num}<small>${shortMonths[date.getUTCMonth()]}</small>` : num;
      const isEvent = day >= eventStart && day <= eventEnd;

      let chips = '';
      if (day === eventStart) {
        chips += `<button type="button" class="cal-chip event-chip" data-post="post-event" title="Batizado"><svg viewBox="-15 -15 30 30">${drawBloom(0, 0, 10.5, 8, '#c2342a', '#f2efe0')}</svg><span>Batizado</span></button>`;
      }
      for (const post of postsByDay[day] || []) {
        chips += `<button type="button" class="cal-chip" data-post="${post.id}" style="--chip:${post.phase.color};color:${post.phase.textColor}" title="${post.type}: ${escapeHtml(post.title)}">${smallIcon(post.type, post.phase.textColor)}<span>${escapeHtml(post.title)}</span></button>`;
      }

      const classes = 'day' + (day < first || day > last ? ' outside' : '') + (isEvent ? ' event-day' : '');
      html += `<div class="${classes}"><span class="num">${numText}</span>${chips}</div>`;
    }
  }
  // the info card sits under the planner, lined up with the day columns
  html += '</div><div class="cal-info" id="cal-info" aria-live="polite"><p class="cal-hint">Click a post to see the details</p></div></div></div>';
  document.getElementById('calendar').innerHTML = html;
}

const viewButtons = document.querySelectorAll('.view-switch button');
const inCalendar = () => document.body.classList.contains('calendar-view');

function drawAll() {
  drawPhases();
  drawCalendar();
  // plant and vine can't measure themselves while the calendar is showing, setView draws them when switching back
  if (inCalendar()) return;
  drawPlant();
  drawVine();
}

drawAll();
// the "|" before the posting rhythm only makes sense when it's on the same line as the counts,
// so it goes away when the rhythm wraps onto its own line (phones)
function checkRhythmLine() {
  const rhythm = document.querySelector('.key .rhythm');
  const firstItem = document.querySelector('.key li');
  rhythm.classList.remove('own-line');
  if (rhythm.offsetTop > firstItem.offsetTop + firstItem.offsetHeight / 2) rhythm.classList.add('own-line');
}

window.addEventListener('resize', () => {
  checkRhythmLine();
  if (inCalendar()) return;
  drawPlant();
  drawVine();
});
// the list gets taller once the real fonts are there, so measure again
if (document.fonts) document.fonts.ready.then(() => {
  checkRhythmLine();
  if (!inCalendar()) drawVine();
});

// then check the worker, and only redraw if someone changed the dates since this browser last looked
if (online) {
  fetchShared()
    .then(answer => {
      const editsChanged = setEdits(answer && answer.edits);
      const shared = cleanSettings(answer);
      const datesChanged = shared && JSON.stringify(shared) !== JSON.stringify(settings);
      if (datesChanged) {
        settings = shared;
        rememberSettings();
      }
      if (!datesChanged && !editsChanged) return;
      drawAll();
      if (datesChanged && typeof animatePlant === 'function') animatePlant();
    })
    .catch(err => console.warn(err.message + ', showing the last known dates'));
}







// settings (gear button top right)

const settingsDialog = document.getElementById('settings');
const settingsForm = document.getElementById('settings-form');
const settingsError = document.getElementById('settings-error');

function fillSettingsForm(values) {
  for (const key in DEFAULT_SETTINGS) settingsForm.elements[key].value = values[key];
  settingsError.textContent = '';
  rememberEventLength();
}

document.getElementById('settings-btn').addEventListener('click', () => {
  fillSettingsForm(settings);
  settingsDialog.showModal();
});

document.getElementById('settings-cancel').addEventListener('click', () => settingsDialog.close());

document.getElementById('settings-reset').addEventListener('click', () => fillSettingsForm(DEFAULT_SETTINGS));

// '2027-04-25' + 10 days -> '2027-05-05'
function addDays(date, days) {
  return new Date((dayNumber(date) + days) * DAY).toISOString().slice(0, 10);
}

// how many extra days the event has after its first day (when the settings were opened or the last day was picked)
let eventLength = 0;
// true once the last day was picked by hand, from then on it stays where it was put
let eventEndPicked = false;
function rememberEventLength() {
  const form = settingsForm.elements;
  eventEndPicked = false;
  if (form.eventStart.value && form.eventEnd.value && form.eventEnd.value >= form.eventStart.value) {
    eventLength = dayNumber(form.eventEnd.value) - dayNumber(form.eventStart.value);
  }
}

// the campaign always ends END_BUFFER days after the event (time for aftermovie + new cordas)
function moveRolloutEnd() {
  const form = settingsForm.elements;
  if (form.eventEnd.value) form.rolloutEnd.value = addDays(form.eventEnd.value, END_BUFFER);
}

// changing only the first day moves the whole event (it keeps its length).
// if the last day was picked by hand it stays put: while typing, the first day goes through
// half-finished dates (like 10 Apr before the month is typed), those must not move it.
// only if the first day ends up after the picked last day, the last day gets pushed along
settingsForm.elements.eventStart.addEventListener('change', e => {
  const form = settingsForm.elements;
  if (!e.target.value) return;
  if (eventEndPicked && form.eventEnd.value && form.eventEnd.value >= e.target.value) return;
  form.eventEnd.value = addDays(e.target.value, eventLength);
  moveRolloutEnd();
});
settingsForm.elements.eventEnd.addEventListener('change', () => {
  // the length the user just picked is the one to keep if the first day gets pushed past it
  rememberEventLength();
  eventEndPicked = true;
  moveRolloutEnd();
});

const saveButton = settingsForm.querySelector('button[type="submit"]');
const passwordInput = settingsForm.elements.password;

// remember the password until the tab is closed, so you don't have to type it every time
try { passwordInput.value = sessionStorage.getItem('batizadoPassword') || ''; } catch {}
if (!online) passwordInput.closest('fieldset').hidden = true;

settingsForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const values = {};
  for (const key in DEFAULT_SETTINGS) values[key] = settingsForm.elements[key].value;

  if (values.rolloutEnd <= values.rolloutStart) {
    settingsError.textContent = 'The rollout has to end after it starts.';
    return;
  }
  if (values.eventEnd < values.eventStart) {
    settingsError.textContent = 'The event can not end before it starts.';
    return;
  }
  if (values.eventStart <= values.rolloutStart) {
    settingsError.textContent = 'The event has to start after the rollout starts.';
    return;
  }
  if (values.rolloutEnd < addDays(values.eventEnd, END_BUFFER)) {
    settingsError.textContent = `The rollout has to end at least ${END_BUFFER} days after the event.`;
    return;
  }

  if (online) {
    const password = passwordInput.value;
    if (!password) {
      settingsError.textContent = 'Enter the team password to save for everyone.';
      return;
    }
    saveButton.disabled = true;
    settingsError.textContent = 'Saving...';
    try {
      settings = (await saveSharedSettings(password, values)) || values;
      try { sessionStorage.setItem('batizadoPassword', password); } catch {}
    } catch (err) {
      settingsError.textContent = err.message;
      return;
    } finally {
      saveButton.disabled = false;
    }
  } else {
    settings = values;
  }

  rememberSettings();
  settingsDialog.close();
  drawAll();
  if (typeof animatePlant === 'function') animatePlant();
});

// view switch at the top: list (plant + phases) or calendar
function setView(view) {
  document.body.classList.toggle('calendar-view', view === 'calendar');
  for (const button of viewButtons) {
    const on = button.dataset.view === view;
    button.classList.toggle('active', on);
    button.setAttribute('aria-pressed', on);
  }
  // the plant and the vine measure the page, which doesn't work while they're hidden, so draw them again
  if (view === 'list') {
    drawPlant();
    drawVine();
  }
}
for (const button of viewButtons) {
  button.addEventListener('click', () => setView(button.dataset.view));
}

// calendar: clicking a day shows its post in the card below, "Show in list" jumps to it in the list
const calendarBox = document.getElementById('calendar');
calendarBox.addEventListener('click', e => {
  const day = e.target.closest('[data-post]');
  if (day) showPostInfo(day.dataset.post);
  if (e.target.closest('.show-in-list')) setView('list');
});

// edit mode (pencil button next to the view switch): post titles and texts can be typed over.
// every change goes to the worker (team password needed, like the dates), an empty field goes back to the original text
const editButton = document.getElementById('edit-btn');
const editStatus = document.getElementById('edit-status');
const passwordDialog = document.getElementById('password-dialog');
const passwordForm = document.getElementById('password-form');
const passwordError = document.getElementById('password-error');
const isEditing = () => document.body.classList.contains('editing');

function applyEditMode() {
  // (runs on the first draw too, before the consts above exist, so it checks the body class itself)
  const on = document.body.classList.contains('editing');
  // plaintext-only = no bold/links etc. when pasting
  for (const field of document.querySelectorAll('[data-field]')) {
    if (on) {
      field.setAttribute('contenteditable', 'plaintext-only');
      field.setAttribute('spellcheck', 'true');
    } else {
      field.removeAttribute('contenteditable');
    }
  }
}

// little message under the buttons: "Saving...", "Saved", or what went wrong
let statusTimer;
function showStatus(text, isError = false) {
  clearTimeout(statusTimer);
  editStatus.textContent = text;
  editStatus.classList.toggle('error', isError);
  editStatus.hidden = !text;
  if (text && !isError) statusTimer = setTimeout(() => { editStatus.hidden = true; }, 2000);
}

function setEditing(on) {
  document.body.classList.toggle('editing', on);
  editButton.setAttribute('aria-pressed', on);
  editButton.title = on ? 'Stop editing' : 'Edit posts';
  if (!on && document.activeElement.closest('[data-field]')) document.activeElement.blur();
  applyEditMode();
}

// asks the worker if the password is right (an old worker without text saving answers with an error about dates)
async function checkPassword(password) {
  let answer;
  try {
    answer = await postShared({ password });
  } catch (err) {
    if (err.message === 'Wrong team password.') throw err;
    answer = null;
  }
  if (!answer || !answer.ok) throw new Error('The worker does not save texts yet, update it with worker.js.');
}

const savedPassword = () => {
  try { return sessionStorage.getItem('batizadoPassword') || ''; } catch { return ''; }
};

// turning editing on needs the team password (asked once per tab, the settings use the same one)
editButton.addEventListener('click', async () => {
  if (isEditing()) return setEditing(false);
  if (!online) return setEditing(true);
  const password = savedPassword();
  if (password) {
    try {
      await checkPassword(password);
      return setEditing(true);
    } catch (err) {
      if (err.message !== 'Wrong team password.') return showStatus(err.message, true);
    }
  }
  passwordForm.reset();
  passwordError.textContent = '';
  passwordDialog.showModal();
});

document.getElementById('password-cancel').addEventListener('click', () => passwordDialog.close());

passwordForm.addEventListener('submit', async e => {
  e.preventDefault();
  const password = passwordForm.elements.password.value;
  if (!password) return;
  passwordError.textContent = 'Checking...';
  try {
    await checkPassword(password);
  } catch (err) {
    passwordError.textContent = err.message;
    return;
  }
  try { sessionStorage.setItem('batizadoPassword', password); } catch {}
  passwordInput.value = password;
  passwordDialog.close();
  setEditing(true);
});

// the original title/text of a post, from the content plan at the top
function originalPost(id) {
  const [, p, i] = id.split('-');
  return phases[p].posts[i];
}

// puts a post's title or text everywhere it shows up (list, calendar chip, calendar card)
function showField(id, key, value) {
  for (const field of document.querySelectorAll(`[data-post-id="${id}"][data-field="${key}"]`)) {
    if (field.textContent !== value) field.textContent = value;
  }
  if (calendarPosts[id]) calendarPosts[id][key] = value;
  if (key === 'title') {
    const chip = document.querySelector(`#calendar [data-post="${id}"]`);
    if (chip) {
      chip.querySelector('span').textContent = value;
      chip.title = `${calendarPosts[id].type}: ${value}`;
    }
  }
  // longer or shorter text moves the posts in the list, so the vine's leaves have to follow
  if (!inCalendar()) drawVine();
}

// enter = done (titles and texts are one line)
document.addEventListener('keydown', e => {
  const field = e.target.closest && e.target.closest('[data-field]');
  if (field && e.key === 'Enter') {
    e.preventDefault();
    field.blur();
  }
});

// save when leaving a field
document.addEventListener('focusout', async e => {
  const field = e.target.closest && e.target.closest('[data-field]');
  if (!field) return;
  const id = field.dataset.postId;
  const key = field.dataset.field;
  const original = originalPost(id)[key];
  const before = (edits[id] && edits[id][key]) || original;
  let value = field.textContent.replace(/\s+/g, ' ').trim().slice(0, 500);
  if (!value) value = original;
  showField(id, key, value);
  if (value === before) return;

  saveEdit(id, key, value === original ? null : value, () => showField(id, key, before));
});

// saves one changed field: shown right away, sent to the worker, undone if that fails
// value null = back to the original from the content plan
let lastSave = 0;
async function saveEdit(id, key, value, undo) {
  const thisSave = ++lastSave;
  const previous = edits;
  const change = { ...edits[id] };
  if (value === null) delete change[key];
  else change[key] = value;
  const next = { ...edits };
  if (Object.keys(change).length) next[id] = change;
  else delete next[id];
  setEdits(next);

  if (!online) return;
  showStatus('Saving...');
  try {
    const answer = await postShared({ password: savedPassword(), edit: { id, key, value } });
    if (!answer || !answer.edits) throw new Error('The worker does not save texts yet, update it with worker.js.');
    // the answer has everyone's edits, so changes from teammates show up too
    // (not while someone is typing in another field, redrawing would throw them out of it)
    // only the answer to the newest save counts: an older one doesn't know about the changes made since
    if (thisSave === lastSave && setEdits(answer.edits) && !document.activeElement.closest('[data-field]')) redraw();
    if (thisSave === lastSave) showStatus('Saved');
  } catch (err) {
    setEdits(previous);
    undo();
    showStatus(err.message, true);
    if (err.message === 'Wrong team password.') setEditing(false);
  }
}

// draws everything again, and opens the same post card in the calendar again if one was open
function redraw() {
  const openCard = shownPostId;
  drawAll();
  if (openCard && calendarPosts[openCard]) showPostInfo(openCard);
}

// the date a post has without any edit (same rules as currentPlan)
function plannedDay(id) {
  const post = originalPost(id);
  return post.fixed ? dayNumber(post.date) : remapDay(dayNumber(post.date));
}

// dates: clicking the date opens the browser's date picker
document.addEventListener('click', e => {
  const input = e.target.closest && e.target.closest('.date-edit');
  if (input && input.showPicker) {
    try { input.showPicker(); } catch {}
  }
});

// a new date moves the post (list, plant, calendar), the picked day is saved like the texts
document.addEventListener('change', e => {
  const input = e.target.closest && e.target.closest('.date-edit');
  if (!input) return;
  const id = input.dataset.datePost;
  const value = input.value;
  // empty or outside the rollout = back to the planned date
  const inside = value && value >= settings.rolloutStart && value <= settings.rolloutEnd;
  const before = edits[id] && edits[id].date;
  const next = !inside || dayNumber(value) === plannedDay(id) ? null : value;
  if ((before || null) === next) return redraw();
  saveEdit(id, 'date', next, redraw);
  redraw();
});
