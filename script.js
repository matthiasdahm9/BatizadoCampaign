// the content plan
// side: 1 = leaves sit above the stem, -1 = below
// len: how long the little stalk is (made some longer so they don't overlap whit main stem)

const YEAR = 2027;
const EVENT_DATE = '24-04';
const EVENT_DAYS = '23–25';
const EVENT_MONTH = 'April';

// imoportant days
const flags = [
  { date: '26-01', label: 'Registration opens' }
];


// phase of campaign rollout
const phases = [
  {
    name: 'Seed',
    month: 'January',
    start: '06-01',
    color: '#e89bbf',
    textColor: '#2e333d',
    petals: 1,
    goal: 'Get noticed',
    audience: 'For capoeira groups all over Europe, in English',
    posts: [
      { date: '12-01', type: 'Reel', title: 'Save the date', text: 'A ginga leaves flowing lines that form the date', side: 1, len: 46 },
      { date: '19-01', type: 'Carousel', title: 'What happens when you come to Zagreb', text: 'The weekend in 5 photos from past years', side: -1, len: 34 },
      { date: '26-01', type: 'Post', title: 'Registration opens', text: "It's free, just sign up so we know how many are coming", side: 1, len: 46 }
    ]
  },
  {
    name: 'Grow',
    month: 'February',
    start: '01-02',
    color: '#9eb93e',
    textColor: '#2e333d',
    petals: 3,
    goal: 'Show it is worth the trip',
    audience: 'For teachers and groups all over Europe, in English',
    posts: [
      { date: '02-02', type: 'Reel', title: 'Guest teacher 1', text: 'Name, one signature move, "See you in Zagreb"', side: -1, len: 34 },
      { date: '09-02', type: 'Reel', title: 'Carnival Tuesday', text: 'The bateria playing, sound on', side: 1, len: 46 },
      { date: '16-02', type: 'Reel', title: 'Guest teacher 2', text: 'Same format, new move', side: -1, len: 34 },
      { date: '19-02', type: 'Carousel', title: 'How to convince your group', text: 'Free entry, travel times, where to sleep', side: 1, len: 46 }
    ]
  },
  {
    name: 'Flow',
    month: 'March',
    start: '01-03',
    color: '#4e782e',
    textColor: '#ffffff',
    petals: 5,
    goal: 'Get people to join in',
    audience: 'For capoeiristas all over Europe, in English',
    posts: [
      { date: '02-03', type: 'Reel', title: 'Guest teacher 3', text: 'Same format, new move', side: -1, len: 34 },
      { date: '08-03', type: 'Carousel', title: "Women's Day", text: 'Women of Amazonas, one quote each', side: 1, len: 46 },
      { date: '16-03', type: 'Carousel', title: "A capoeirista's guide to Zagreb", text: 'Food, trams, places for a street roda', side: -1, len: 34 },
      { date: '19-03', type: 'Reel', title: 'Flow challenge', text: 'Film one move, tag the next group', side: 1, len: 46 },
      { date: '23-03', type: 'Post', title: "Who's coming", text: 'Map of registered groups, all tagged', side: -1, len: 34 },
      { date: '30-03', type: 'Reel', title: 'Best of the challenge', text: 'The best clips cut together', side: 1, len: 46 }
    ]
  },
  {
    name: 'Bloom',
    month: 'April',
    start: '01-04',
    color: '#c2342a',
    textColor: '#ffffff',
    petals: 8,
    goal: 'Get everyone there',
    audience: 'For everyone who signed up, plus their families for the batizado itself, in English + Croatian',
    posts: [
      { date: '06-04', type: 'Carousel', title: 'Bring your family', text: 'The batizado ceremony is the one part guests can watch, in Croatian', side: -1, len: 34 },
      { date: '09-04', type: 'Reel', title: 'My first corda', text: 'Portrait of someone about to get theirs', side: 1, len: 46 },
      { date: '13-04', type: 'Carousel', title: 'Full programme', text: 'Workshops, rodas, venue and times', side: -1, len: 34 },
      { date: '16-04', type: 'Post', title: 'Last day to register', text: 'One clear call to action', side: -1, len: 72 },
      { date: '20-04', type: 'Carousel', title: 'Packing list', text: 'What to bring and how to get there', side: -1, len: 34 },
      { date: '24-04', type: 'Event', title: 'Batizado, 23 to 25 April', text: 'Live Stories: arrivals, workshops, roda, belt ceremony' },
      { date: '27-04', type: 'Reel', title: 'Aftermovie', text: 'The weekend in one minute, plus thank you', side: -1, len: 34 },
      { date: '30-04', type: 'Carousel', title: 'New cordas', text: 'Everyone who graduated, and "See you in 2028"', side: -1, len: 72 }
    ]
  }
];








// helpers

// turns '16-03' into a day number so we can do math with dates
function dayNumber(date) {
  const day = parseInt(date.slice(0, 2));
  const month = parseInt(date.slice(3));
  return Date.UTC(YEAR, month - 1, day) / (1000 * 60 * 60 * 24);
}

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr'];

// '16-03' -> '16 Mar'
function prettyDate(date) {
  return parseInt(date.slice(0, 2)) + ' ' + shortMonths[parseInt(date.slice(3)) - 1];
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
function drawMark(type, x, y, color, upsideDown = false) {
  if (type === 'Event') {
    return drawBloom(x, y, 10, 8, color, '#f2efe0');
  }
  // below the stem everything gets flipped so the leaves grow out of the stalk
  const turn = upsideDown ? 180 : 0;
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

// every post with the colour of its phase (the event gets drawn separately)
const posts = [];
for (const phase of phases) {
  for (const post of phase.posts) {
    if (post.type !== 'Event') posts.push({ ...post, color: phase.color });
  }
}

function countType(type) {
  return posts.filter(p => p.type === type).length;
}

const legend = [['Reel', 'Reels'], ['Carousel', 'carousels'], ['Post', 'single posts']];
let keyHtml = '';
for (const [type, label] of legend) {
  keyHtml += `<li>${smallIcon(type, '#2e333d')}${countType(type)} ${label}</li>`;
}
document.getElementById('key').innerHTML = keyHtml;

let phasesHtml = '';
for (const phase of phases) {
  let listHtml = '';
  for (const post of phase.posts) {
    const isEvent = post.type === 'Event';
    const dateText = isEvent ? EVENT_DAYS : prettyDate(post.date);
    const typeText = isEvent ? '' : post.type + ': ';
    listHtml += `<li id="post-${post.date}">
      ${smallIcon(post.type, phase.color)}
      <time>${dateText}</time>
      <span><b>${post.title}</b>${typeText}${post.text}</span>
    </li>`;
  }

  phasesHtml += `
    <section class="phase">
      <div class="panel" style="--bg:${phase.color}; --fg:${phase.textColor}">
        <div>
          <h2>${phase.name}</h2>
          <p><b>${phase.month}: ${phase.goal}</b></p>
          <p>${phase.audience}</p>
        </div>
        <svg viewBox="-50 -50 100 100">${drawBloom(0, 0, 34, phase.petals, phase.textColor, phase.color)}</svg>
      </div>
      <ul class="posts">${listHtml}</ul>
    </section>`;
}
document.getElementById('phases').innerHTML = phasesHtml;







// the plant (top main thingy)

const plant = document.getElementById('plant');
const startDay = dayNumber('06-01');
const endDay = dayNumber('05-05');

function drawPlant() {
  const W = plant.clientWidth;
  const H = plant.clientHeight;

  // 0 = start of the timeline, 1 = end
  function progress(day) {
    return (day - startDay) / (endDay - startDay);
  }

  // point on the stem for a day (sin makes it wiggle a bit)
  function stemPoint(day) {
    const k = progress(day);
    const wiggle = Math.sin(k * 15);
    return [k * W, 268 - k * 62 + wiggle * 13];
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

  // coloured month bars
  phases.forEach((phase, i) => {
    const a = progress(dayNumber(phase.start));
    const b = i < phases.length - 1 ? progress(dayNumber(phases[i + 1].start)) : 1;
    const pos = a * W;
    const size = (b - a) * W - 5;
    svg += `<rect x="${pos}" y="${H - 42}" width="${size}" height="38" rx="19" fill="${phase.color}"/>`;
    svg += `<text x="${pos + size / 2}" y="${H - 18}" text-anchor="middle" style="fill:${phase.textColor}">${phase.month}: ${phase.name}</text>`;
  });

  // deadline flags
  for (const flag of flags) {
    const day = dayNumber(flag.date);
    const [x, y] = stemPoint(day);
    // if a post is on the same day the line has to stop before it
    const post = posts.find(p => p.date === flag.date);
    const gap = post ? post.len + 18 : 5;
    svg += `<g class="flag" data-at="${progress(day)}">`;
    svg += `<path d="M${x} 58V${y - gap}" stroke="#2e333d" stroke-width="1.5"/>`;
    svg += `<text x="${x}" y="28" text-anchor="middle">${prettyDate(flag.date)}</text>`;
    svg += `<text x="${x}" y="48" text-anchor="middle">${flag.label}</text>`;
    svg += '</g>';
  }

  // stalks (drawn before the stem so the stem covers the ends)
  const eventAt = progress(dayNumber(EVENT_DATE));
  const eventPoint = stemPoint(dayNumber(EVENT_DATE));
  const eventR = 44;
  const eventCenter = [eventPoint[0], 72];
  svg += stalk(eventPoint, eventCenter, eventAt);

  for (const post of posts) {
    const day = dayNumber(post.date);
    svg += stalk(stemPoint(day), stalkEnd(day, post.side, post.len), progress(day));
  }

  // the stem
  let stemPath = '';
  for (let t = startDay + 1; t <= dayNumber('02-05'); t += 0.5) {
    const [x, y] = stemPoint(t);
    stemPath += (stemPath === '' ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
  }
  svg += `<path class="stem" pathLength="1" d="${stemPath}" fill="none" stroke="#4e782e" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;

  // leaves, clickable -> jump to the post in the list
  for (const post of posts) {
    const day = dayNumber(post.date);
    const [x, y] = stalkEnd(day, post.side, post.len);
    svg += `<a class="leaf" data-at="${progress(day)}" href="#post-${post.date}">`;
    svg += drawMark(post.type, x, y, post.color, post.side === -1);
    svg += '</a>';
  }

  // the big flower for the event
  const [cx, cy] = eventCenter;
  svg += `<a class="event-flower" data-at="${eventAt}" href="#post-${EVENT_DATE}">`;
  svg += drawBloom(cx, cy, eventR, 8, '#c2342a', '#f2efe0', 0.76);
  svg += `<text x="${cx}" y="${cy - 1}" text-anchor="middle">${EVENT_DAYS}</text>`;
  svg += `<text x="${cx}" y="${cy + 16}" text-anchor="middle">${EVENT_MONTH}</text>`;
  svg += '</a>';

  plant.innerHTML = svg;
}

drawPlant();
window.addEventListener('resize', drawPlant);
