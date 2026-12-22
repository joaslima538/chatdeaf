const canvas = document.querySelector('.waves canvas');
const ctx = canvas.getContext('2d');
const motion = document.querySelector('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const width = 1600;
const height = 740;
const step = width / 8;

// Each ribbon runs between two profiles sampled at equal horizontal intervals.
// The middle stays low so that the text and controls remain clear.
const ribbons = [
  { a: [106, 502, 624, 696, 722, 700, 602, 427, 112],
    b: [460, 548, 693, 687, 728, 671, 635, 524, 366],
    color: ['#424fff', '#57bfff', '#2cbaff'], lines: 45, opacity: .19 },
  { a: [282, 426, 617, 655, 706, 699, 610, 475, 331],
    b: [418, 618, 658, 705, 696, 669, 646, 559, 500],
    color: ['#2245ff', '#6571ff', '#1a92ff'], lines: 42, opacity: .25 },
  { a: [366, 543, 601, 688, 719, 669, 565, 491, 415],
    b: [542, 512, 671, 690, 711, 643, 632, 554, 624],
    color: ['#0732ff', '#40caff', '#0861ff'], lines: 42, opacity: .38 },
  { a: [402, 505, 622, 693, 720, 684, 627, 535, 432],
    b: [746, 685, 702, 745, 761, 765, 680, 625, 773],
    color: ['#0016c1', '#609dff', '#0065ff'], lines: 51, opacity: .84, solid: true },
  { a: [580, 611, 644, 695, 708, 692, 643, 580, 550],
    b: [778, 670, 737, 696, 749, 675, 709, 681, 744],
    color: ['#00126d', '#005eff', '#002cd1'], lines: 35, opacity: .95, solid: true },
  { a: [643, 609, 647, 681, 711, 678, 623, 612, 512],
    b: [786, 746, 711, 700, 730, 696, 700, 699, 734],
    color: ['#004dff', '#23cbff', '#008bff'], lines: 34, opacity: .68, solid: true },
  { a: [466, 546, 578, 662, 710, 678, 604, 579, 598],
    b: [506, 596, 645, 665, 697, 665, 641, 644, 484],
    color: ['#81caff', '#ffffff', '#84faff'], lines: 17, opacity: .14 },
  { a: [631, 636, 610, 662, 696, 685, 613, 596, 640],
    b: [685, 594, 648, 678, 703, 664, 600, 656, 566],
    color: ['#009cff', '#ccffff', '#35dcff'], lines: 14, opacity: .18 }
];

function gradient(colors) {
  const paint = ctx.createLinearGradient(0, 0, width, 0);
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
  return paint;
}

// Smooth cubic segments with a shared tangent on either side of each knot.
function controls(y) {
  const points = [y[0]];
  for (let i = 0; i < y.length - 1; i++) {
    const left = y[i - 1] ?? 2 * y[i] - y[i + 1];
    const right = y[i + 2] ?? 2 * y[i + 1] - y[i];
    points.push(y[i] + (y[i + 1] - left) / 6, y[i + 1] - (right - y[i]) / 6, y[i + 1]);
  }
  return points;
}

function trace(a, b = a, mix = 0, connect = false) {
  if (connect) ctx.lineTo(0, a[0]);
  else ctx.moveTo(0, a[0] + (b[0] - a[0]) * mix);
  for (let i = 1, x = 0; i < a.length; i += 3, x += step) {
    ctx.bezierCurveTo(x + step / 3, a[i] + (b[i] - a[i]) * mix,
      x + step * 2 / 3, a[i + 1] + (b[i + 1] - a[i + 1]) * mix,
      x + step, a[i + 2] + (b[i + 2] - a[i + 2]) * mix);
  }
}

function pointY(curve, x) {
  const section = Math.min(7, Math.floor(x / step));
  const u = x / step - section;
  const v = 1 - u;
  const i = section * 3;
  return v ** 3 * curve[i] + 3 * v * u * (v * curve[i + 1] + u * curve[i + 2]) + u ** 3 * curve[i + 3];
}

let detail = 1;
let time = 0;
let pointer = .5;
let target = .5;
let energy = 0;
function flow(profile, index, phase) {
  const speed = .95 + (index % 3) * .16;
  return controls(profile.map((y, i) => {
    const distance = Math.abs(i - 4) / 4;
    const angle = i * 1.19 - time * speed + index * 1.58 + phase;
    const swell = Math.sin(angle) + .48 * Math.sin(i * 1.7 + time * .83 + index);
    const lift = energy * Math.exp(-((i / 8 - pointer) ** 2) * 28);
    const amount = (17 + distance * (index < 3 ? 49 : 30)) * swell - lift * (20 + 24 * distance);
    return y + (y < 150 ? 90 * Math.tanh(amount / 90) : amount);
  }));
}

const glow = document.createElement('canvas');
glow.width = glow.height = 128;
const light = glow.getContext('2d');
const halo = light.createRadialGradient(64, 64, 0, 64, 64, 64);
halo.addColorStop(0, '#ffffff');
halo.addColorStop(.14, '#c5ffffdc');
halo.addColorStop(.42, '#63dcff56');
halo.addColorStop(1, '#63dcff00');
light.fillStyle = halo;
light.fillRect(0, 0, 128, 128);

function highlights(edge, index) {
  // Reflections travel along the actual curve, including during pointer interaction.
  const direction = index % 2 ? 1 : -1;
  const progress = (time * (.085 + index * .008) + index * .37) % 1;
  const x = width * (direction === 1 ? progress : 1 - progress);
  const y = pointY(edge, x);
  const streak = ctx.createLinearGradient(x - 210, 0, x + 210, 0);
  streak.addColorStop(0, '#7bffff00');
  streak.addColorStop(.5, '#fff');
  streak.addColorStop(1, '#7bffff00');
  ctx.strokeStyle = streak;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.drawImage(glow, x - 65, y - 34, 130, 68);
  for (let n = 0; n < 7; n++) {
    const seed = n * 17.73 + index * 11.15;
    const px = width * ((seed + time * .028) % 1);
    const rise = (seed * .3 + time * .19) % 1;
    const py = pointY(edge, px) - rise * 75;
    const size = (1.2 + .9 * Math.sin(seed)) * Math.sin(rise * Math.PI);
    ctx.globalAlpha = .5;
    ctx.drawImage(glow, px - size * 5, py - size * 5, size * 10, size * 10);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(px, py, size, 0, 2 * Math.PI);
    ctx.fill();
  }
}

function paint() {
  ctx.clearRect(0, 0, width, height);
  ribbons.forEach(({ a, b, color, lines, opacity, solid }, index) => {
    const top = flow(a, index, 0);
    const bottom = flow(b, index, 1.15);
    ctx.beginPath();
    trace(top, bottom, 0);
    if (solid) {
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
    } else {
      // Reflect the horizontal coordinate while tracing the return edge.
      ctx.save();
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
      const back = bottom.slice().reverse();
      trace(back, back, 0, true);
      ctx.restore();
    }
    const tint = gradient(color);
    ctx.fillStyle = tint;
    ctx.globalAlpha = opacity;
    ctx.fill();
    const count = Math.ceil(lines * detail * Math.min(.88, canvas.width / 1500));
    ctx.strokeStyle = solid ? '#5dcaff' : index < 3 ? tint : '#ffffff';
    ctx.lineWidth = Math.min(1.6, 1490 / canvas.width);
    ctx.globalAlpha = solid ? .4 : .54;
    ctx.beginPath();
    for (let i = 1; i <= count; i++) trace(top, bottom, i / count);
    ctx.stroke();
    ctx.beginPath();
    trace(top, bottom, 0);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = index < 3 ? '#ffffffbf' : '#d5ffff';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    if (index >= 2) highlights(top, index);
  });
}

let frame;
let last = 0;
let sampledFrames = 0;
let sampleTime = 0;
let paused = reduced.matches;

function animate(now) {
  if (last && now - last < 15) {
    frame = requestAnimationFrame(animate);
    return;
  }
  const dt = last ? Math.min(.1, (now - last) / 1000) : 0;
  last = now;
  // Reduce thread density on slower devices without changing wave speed.
  if (dt > 0 && sampledFrames < 45) {
    sampleTime += dt;
    if (++sampledFrames === 45 && sampleTime > 1.65) detail = .60;
  }
  time += dt;
  pointer += (target - pointer) * (1 - Math.exp(-dt * 5));
  energy *= Math.exp(-dt * 1.6);
  paint();
  frame = requestAnimationFrame(animate);
}

function syncMotion() {
  cancelAnimationFrame(frame);
  last = 0;
  motion.hidden = false;
  motion.classList.toggle('paused', paused);
  motion.title = paused ? 'Animar ondas' : 'Pausar animação';
  motion.setAttribute('aria-label', motion.title);
  if (!paused && !document.hidden) frame = requestAnimationFrame(animate);
}

function resize() {
  if (!canvas.clientWidth || !canvas.clientHeight) return;
  const scale = Math.min(2, devicePixelRatio, 1800 / canvas.clientWidth);
  canvas.width = Math.round(canvas.clientWidth * scale);
  canvas.height = Math.round(canvas.clientHeight * scale);
  ctx.scale(canvas.width / width, canvas.height / height);
  paint();
}

motion.addEventListener('click', () => {
  paused = !paused;
  syncMotion();
});
reduced.addEventListener('change', () => {
  paused = reduced.matches;
  syncMotion();
});
document.addEventListener('visibilitychange', syncMotion);
window.addEventListener('pointermove', event => {
  if (paused) return;
  target = event.clientX / innerWidth;
  energy = Math.min(1, energy + .09);
}, { passive: true });
new ResizeObserver(resize).observe(canvas);
syncMotion();
