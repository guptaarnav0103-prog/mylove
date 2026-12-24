// The chocolate trail: from under her pillow to the last surprise.
{
// Change any of this text. "clue" is shown before she finds the place, "found" when she does.
const PLACES = [
  { id: "pillow", clue: "Good morning! Something is hiding under your pillow...", found: "The first chocolate! Where does it lead?" },
  { id: "slippers", clue: "Your toes know this place.", found: "A tiny us, tucked in your slipper!", pic: 1 },
  { id: "plant", clue: "I'm green, and always thirsty.", found: "Bruno was hiding in the leaves!", pic: 3 },
  { id: "books", clue: "A hundred stories sleep in here.", found: "Our story is my favourite one.", pic: 5 },
  { id: "gift", clue: "Last stop! Look under the twinkling tree.", found: "" }
];
const PER_TRAIL = 4;

const $ = s => document.querySelector(s), room = $("#s10"), clue = $("#clue"), bag = $("#bag"), end = $("#treasure");
const total = (PLACES.length - 1) * PER_TRAIL;
let ate = false, at = 0, eaten = 0, sweets = [], timers = [], open = false;
const later = (f, t) => timers.push(setTimeout(f, t));
const middle = el => { const r = el.getBoundingClientRect(), s = PLAY.scale(); return { x: (r.x + r.width / 2) / s, y: (r.y + r.height / 2) / s }; };
const tell = t => { clue.textContent = t; clue.classList.remove("new"); void clue.offsetWidth; clue.classList.add("new"); };
const count = () => bag.textContent = `${eaten} / ${total}`;

const lay = () => { // chocolates in a wavy line to the next place
  const a = middle($("#" + PLACES[at].id)), b = middle($("#" + PLACES[at + 1].id)), len = Math.hypot(b.x - a.x, b.y - a.y);
  for (let i = 0; i < PER_TRAIL; i++) {
    const t = .24 + i * .5 / (PER_TRAIL - 1), wave = Math.sin(i * 2.1 + at) * Math.min(46, len * .1);
    const el = document.createElement("div"); el.className = "sweet"; el.innerHTML = `<svg viewBox="0 0 120 80"><use href="#choc${(i + at) % 2}"/></svg>`;
    const x = a.x + (b.x - a.x) * t - (b.y - a.y) / len * wave, y = a.y + (b.y - a.y) * t + (b.x - a.x) / len * wave;
    el.style.cssText = `left:${x}px;top:${y}px;--d:${(.5 + i * .22).toFixed(2)}s;--r:${i * 47 % 70 - 35}deg`;
    room.append(el); sweets.push({ el, x, y });
  }
};
const eat = e => {
  if (!open) return;
  const s = PLAY.scale(), x = e.clientX / s, y = e.clientY / s;
  sweets = sweets.filter(c => {
    if (Math.hypot(c.x - x, c.y - y) > 62) return true;
    c.el.remove(); eaten++; ate = true; count(); PLAY.burst(e.clientX, e.clientY, "heart", 6); return false;
  });
  if (!sweets.length) { open = false; at++; tell(PLACES[at].clue); $("#" + PLACES[at].id).classList.add("glow"); }
};
const find = i => {
  const p = PLACES[i], el = $("#" + p.id), r = el.getBoundingClientRect();
  if (i !== at || open) {
    el.animate([{ rotate: "0deg" }, { rotate: "-4deg" }, { rotate: "4deg" }, { rotate: "0deg" }], 320);
    if (i > at || !open) PLAY.speak(el, i < at ? "Already looked here!" : open ? "Collect the chocolates first!" : "Hmm, not here...");
    return;
  }
  el.classList.remove("glow"); el.classList.add("found");
  PLAY.burst(r.x + r.width / 2, r.y + r.height / 2, "heart", 18);
  if (i === PLACES.length - 1) {
    tell("You found it!");
    later(() => { end.hidden = false; for (let k = 0; k < 6; k++) later(() => PLAY.burst(Math.random() * innerWidth, innerHeight * (.15 + Math.random() * .4), "heart", 24), k * 260); }, 900);
    return;
  }
  if (p.pic) {
    const m = middle(el), d = document.createElement("div"), img = new Image();
    d.className = "peek"; d.style.left = m.x + "px"; d.style.top = m.y + "px"; img.src = `photos/${p.pic}-crop.jpg`; img.alt = "";
    d.append(img); room.append(d); later(() => d.remove(), 3200);
  }
  tell(p.found); open = true; lay();
};
PLACES.forEach((p, i) => $("#" + p.id).onclick = () => { if (!ate) find(i); }); // the tap that ate a chocolate does not also search
room.addEventListener("pointerdown", e => { ate = false; eat(e); }); room.addEventListener("pointermove", eat);

const start = () => {
  timers.forEach(clearTimeout); timers = []; sweets = []; at = eaten = 0; open = false; end.hidden = true;
  room.querySelectorAll(".sweet,.peek").forEach(e => e.remove());
  PLACES.forEach((p, i) => { const c = $("#" + p.id).classList; c.remove("found", "glow"); if (!i) c.add("glow"); });
  count(); tell(PLACES[0].clue);
};
$("#retrail").onclick = start;
window.trail = scene => { if (scene === room) start(); else { timers.forEach(clearTimeout); open = false; } };
// chocolates are placed by position, so a rotated phone starts the trail afresh
let wide = innerWidth > innerHeight;
addEventListener("resize", () => { const w = innerWidth > innerHeight; if (w !== wide && room.classList.contains("on")) start(); wide = w; });
start();
}
