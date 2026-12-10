// animation for the plant at the top
// the stem grows from left to right and every leaf pops out when the stem gets to it,
// the event flower opens at the end
// only runs once when the page loads

const GROW_TIME = 3000;

function animatePlant() {
  const plant = document.getElementById('plant');

  // no growing animation for people who turned animations off
  // (the css rule for that only covers transitions, not these js animations)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // when the stem reaches something at "at" (0 to 1 along the timeline)
  function reachTime(el) {
    return parseFloat(el.dataset.at) * GROW_TIME;
  }

  // scale things from their own middle instead of the corner of the svg
  function centerOrigin(el) {
    el.style.transformBox = 'fill-box';
    el.style.transformOrigin = 'center';
  }

  // the stem draws itself (pathLength="1" so the dash trick works for any length)
  plant.querySelector('.stem').animate(
    [
      { strokeDasharray: 1, strokeDashoffset: 1 },
      { strokeDasharray: 1, strokeDashoffset: 0 }
    ],
    { duration: GROW_TIME, easing: 'linear' }
  );

  // stalks grow out of the stem the same way, just faster
  for (const stalk of plant.querySelectorAll('.stalk')) {
    stalk.animate(
      [
        { strokeDasharray: 1, strokeDashoffset: 1 },
        { strokeDasharray: 1, strokeDashoffset: 0 }
      ],
      { duration: 300, delay: reachTime(stalk), easing: 'ease-out', fill: 'backwards' }
    );
  }

  // leaves pop out at the end of the stalk
  for (const leaf of plant.querySelectorAll('.leaf')) {
    centerOrigin(leaf);
    leaf.animate(
      [
        { transform: 'scale(0)' },
        { transform: 'scale(1.2)', offset: 0.7 },
        { transform: 'scale(1)' }
      ],
      { duration: 500, delay: reachTime(leaf) + 250, easing: 'ease-out', fill: 'backwards' }
    );
  }

  // deadline flags fade in
  for (const flag of plant.querySelectorAll('.flag')) {
    flag.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 400, delay: reachTime(flag), fill: 'backwards' }
    );
  }

  // the event flower opens with a little spin
  // (no flower when the event is outside the rollout dates)
  const flower = plant.querySelector('.event-flower');
  if (!flower) return;
  centerOrigin(flower);
  flower.animate(
    [
      { transform: 'scale(0) rotate(-90deg)' },
      { transform: 'scale(1.1) rotate(10deg)', offset: 0.7 },
      { transform: 'scale(1) rotate(0deg)' }
    ],
    { duration: 900, delay: reachTime(flower) + 300, easing: 'ease-out', fill: 'backwards' }
  );
}

animatePlant();


// the vine on desktop grows down while you scroll:
// the stem reaches a bit below the middle of the screen, leaves pop out once the stem passed them.
// it only grows, scrolling back up doesn't shrink it again
let vineReach = 0;

function growVine() {
  const vine = document.getElementById('vine');
  const clip = document.getElementById('vine-clip-rect');
  if (!vine || !clip) return;
  const box = vine.getBoundingClientRect();
  const end = Number(vine.dataset.end) || box.height;
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reach = atBottom || noMotion ? end : window.innerHeight * 0.65 - box.top;
  vineReach = Math.max(vineReach, Math.min(reach, end + 10));
  clip.setAttribute('height', Math.max(0, vineReach));
  for (const el of vine.querySelectorAll('[data-y]')) {
    if (Number(el.dataset.y) <= vineReach) el.classList.add('grown');
  }
}

window.addEventListener('scroll', growVine, { passive: true });
growVine();
