// Everything playful: touchable snow, draggable photos, swinging baubles, pokeable friends.
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $("#stage"), scale = () => +stage.dataset.s || 1;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

// What each friend says when poked. Change these to anything you like.
const SAYS = {
  gnome: ["Ho ho ho!", "Hey, that's my hat!", `Are you ${WORDS.her}?`],
  kitty: ["Meow!", "Purrrr...", `${WORDS.me} says hi!`],
  teddy: ["Free hugs!", "Don't tell Bruno I'm here", "Squeeze me again!"],
  presents: ["No peeking!", "Hmm, what's inside?", "Keep going, almost there!"],
  santa: ["Ho ho ho!", `${WORDS.her} is on the nice list!`, "That tickles!"],
  deer: ["Boop!", "Hey, my nose!", "Just say yes!"],
  bunny: ["These are for you!", `${WORDS.me} picked them!`, "Smile, cutie!"],
  xt: ["Jingle jingle!", "So sparkly!"]
};

/* ---------- snow ---------- */
const cv = $("#snow"), c = cv.getContext("2d");
let W, H, pile = [], flakes = [], bits = [];
const STEP = 6, mouse = { x: -999, y: -999, vx: 0, vy: 0 };
const flake = top => ({ x: Math.random() * W, y: top ? -10 : Math.random() * H, r: 1.4 + Math.random() * 3, vx: 0, vy: 0, w: Math.random() * 6, o: .45 + Math.random() * .5 });
const size = () => {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  pile = Array(Math.ceil(W / STEP) + 2).fill(0);
  flakes = Array.from({ length: Math.min(110, Math.round(W * H / 5200)) }, () => flake(false));
};
const burst = (x, y, kind, n) => {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.3, v = 1.5 + Math.random() * 5;
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, r: kind === "snow" ? 1.5 + Math.random() * 4 : 6 + Math.random() * 8, life: 1, kind, a: Math.random() - .5, col: ["#ff5a4d", "#ff9db0", "#ffd166"][i % 3] });
  }
  if (bits.length > 260) bits.splice(0, bits.length - 260);
};
const heart = (x, y, r, a) => {
  c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, r * .9);
  c.bezierCurveTo(-r * 1.6, -r * .2, -r * .7, -r * 1.2, 0, -r * .4); c.bezierCurveTo(r * .7, -r * 1.2, r * 1.6, -r * .2, 0, r * .9); c.fill(); c.restore();
};
let last = 0;
const draw = t => {
  const k = Math.min((t - last) / 16.7, 3) || 1; last = t;
  c.clearRect(0, 0, W, H); c.fillStyle = "#fff";
  const max = Math.min(30, H * .032);
  for (const f of flakes) {
    const dx = f.x - mouse.x, dy = f.y - mouse.y, d = Math.hypot(dx, dy);
    if (d < 95 && d > 0) { // pushed aside and carried along by her finger
      const p = (1 - d / 95) * k;
      f.vx += dx / d * p * .7 + mouse.vx * p * .07; f.vy += dy / d * p * .7 + mouse.vy * p * .07;
    }
    f.vx *= .95 ** k; f.vy *= .95 ** k;
    f.x += (f.vx + Math.sin(t / 1400 + f.w) * .35) * k; f.y += (f.vy + .35 + f.r * .27) * k;
    if (f.x < -12) f.x = W + 10; if (f.x > W + 12) f.x = -10;
    const i = Math.max(0, Math.min(pile.length - 1, Math.round(f.x / STEP)));
    if (f.y > H - pile[i]) {
      for (let j = -3; j <= 3; j++) if (pile[i + j] !== undefined) pile[i + j] = Math.min(max, pile[i + j] + (4 - Math.abs(j)) * .28);
      Object.assign(f, flake(true));
    }
    c.globalAlpha = f.o; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill();
  }
  mouse.vx *= .8; mouse.vy *= .8;
  // the drift at the bottom, which can be brushed away
  c.globalAlpha = .96; c.beginPath(); c.moveTo(0, H);
  for (let i = 0; i < pile.length; i++) {
    if (i && i < pile.length - 1) pile[i] += ((pile[i - 1] + pile[i + 1]) / 2 - pile[i]) * .04 * k;
    c.lineTo(i * STEP, H - pile[i]);
  }
  c.lineTo(W, H); c.fill();
  bits = bits.filter(b => b.life > 0);
  for (const b of bits) {
    b.x += b.vx * k; b.y += b.vy * k; b.vy += .16 * k; b.life -= .017 * k;
    c.globalAlpha = Math.max(0, b.life);
    if (b.kind === "snow") { c.fillStyle = "#fff"; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); }
    else { c.fillStyle = b.col; heart(b.x, b.y, b.r, b.a); }
  }
  c.globalAlpha = 1; requestAnimationFrame(draw);
};
if (!calm) { size(); addEventListener("resize", size); requestAnimationFrame(draw); }

addEventListener("pointermove", e => {
  if (mouse.x > -900) { mouse.vx = Math.max(-40, Math.min(40, e.clientX - mouse.x)); mouse.vy = Math.max(-40, Math.min(40, e.clientY - mouse.y)); }
  mouse.x = e.clientX; mouse.y = e.clientY;
  const i = Math.round(e.clientX / STEP);
  if (H - e.clientY < 45 && pile[i] > 3) {
    for (let j = -4; j <= 4; j++) if (pile[i + j]) pile[i + j] *= .35;
    burst(e.clientX, H - 12, "snow", 5);
  }
});
const gone = () => { mouse.x = mouse.y = -999; };
addEventListener("pointerup", e => { if (e.pointerType !== "mouse") gone(); });
addEventListener("pointercancel", gone); document.addEventListener("pointerleave", gone);

// Tapping an empty spot lands a snowball
stage.addEventListener("pointerdown", e => { if (!e.target.closest("button,.toy,.swing")) burst(e.clientX, e.clientY, "snow", 18); });

/* ---------- dragging ---------- */
let top = 10;
const drag = (el, { start, move, end, tap }) => {
  let p = null, moved = false;
  el.addEventListener("pointerdown", e => {
    if (p || e.button) return;
    p = { id: e.pointerId, x: e.clientX, y: e.clientY }; moved = false;
    try { el.setPointerCapture(e.pointerId); } catch {}
    start?.(e);
  });
  el.addEventListener("pointermove", e => {
    if (!p || e.pointerId !== p.id) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!moved && Math.hypot(dx, dy) < 8) return;
    moved = true; el.classList.add("held"); move(dx / scale(), dy / scale(), e);
  });
  const up = e => {
    if (!p || e.pointerId !== p.id) return;
    p = null; el.classList.remove("held");
    if (moved) end?.(e); else if (e.type === "pointerup") tap?.(e);
  };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  // letting go after a drag must not count as a tap
  el.addEventListener("click", e => { if (moved && e.detail) { e.stopImmediatePropagation(); e.preventDefault(); } moved = false; }, true);
};
addEventListener("dragstart", e => e.preventDefault());
$$("img").forEach(i => i.draggable = false);
// stop the browser starting its own drag or text selection on a laptop
stage.addEventListener("mousedown", e => { if (e.target.closest(".pol,.swing,.toy")) e.preventDefault(); });

// Photos stay wherever she drops them
$$(".pol").forEach(el => {
  let x = 0, y = 0, x0, y0, box;
  el.reset = () => { x = y = 0; el.style.translate = el.style.zIndex = ""; };
  drag(el, {
    start() { x0 = x; y0 = y; const r = el.getBoundingClientRect(); box = { x: r.x + r.width / 2, y: r.y + r.height / 2 }; },
    move(dx, dy) {
      const s = scale(); // keep the middle of the photo on the screen
      dx = Math.max(20 - box.x, Math.min(innerWidth - 20 - box.x, dx * s)) / s; dy = Math.max(20 - box.y, Math.min(innerHeight - 20 - box.y, dy * s)) / s;
      x = x0 + dx; y = y0 + dy; el.style.zIndex = ++top; el.style.translate = `${x}px ${y}px`;
    },
    end(e) { burst(e.clientX, e.clientY, "heart", 6); }
  });
});

// Baubles swing from their strings
$$(".baubles svg, .hang").forEach(el => {
  el.classList.add("swing");
  let a = 0, v = 0, raf, pivot;
  const loop = () => {
    v += -a * .018; v *= .975; a += v; el.style.rotate = a.toFixed(2) + "deg";
    if (Math.abs(a) + Math.abs(v) > .05) raf = requestAnimationFrame(loop); else { a = v = 0; el.style.rotate = ""; }
  };
  const swing = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
  el.reset = () => { cancelAnimationFrame(raf); a = v = 0; el.style.rotate = ""; };
  drag(el, {
    start() { cancelAnimationFrame(raf); el.style.rotate = "0deg"; const r = el.getBoundingClientRect(); pivot = { x: r.x + r.width / 2, y: r.y }; el.style.rotate = a + "deg"; },
    move(dx, dy, e) {
      const n = Math.max(-65, Math.min(65, Math.atan2(pivot.x - e.clientX, Math.max(30, e.clientY - pivot.y)) * 57.3));
      v = Math.max(-5, Math.min(5, n - a)); a = n; el.style.rotate = a + "deg";
    },
    end: swing,
    tap() { v += 3.2; swing(); }
  });
});

// Friends can be poked, or pulled and let go
const bubble = document.createElement("div"); bubble.id = "say"; stage.append(bubble);
let hush;
const speak = (el, text) => {
    const s = scale(), r = el.getBoundingClientRect();
    bubble.textContent = text;
    const half = bubble.offsetWidth / 2 + 16;
    bubble.style.left = Math.max(half, Math.min(innerWidth / s - half, (r.x + r.width / 2) / s)) + "px";
    bubble.style.top = Math.max(100, r.y / s - 6) + "px";
    bubble.classList.remove("show"); void bubble.offsetWidth; bubble.classList.add("show");
    clearTimeout(hush); hush = setTimeout(() => bubble.classList.remove("show"), 2200);
};
window.PLAY = { burst, scale, speak };
Object.keys(SAYS).forEach(name => {
  const el = $("." + name); let n = 0, x = 0, y = 0, vx = 0, vy = 0, raf;
  el.classList.add("toy");
  const say = () => speak(el, SAYS[name][n++ % SAYS[name].length]);
  const back = () => {
    vx = (vx - x * .09) * .86; vy = (vy - y * .09) * .86; x += vx; y += vy; el.style.translate = `${x}px ${y}px`;
    if (Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) > .4) raf = requestAnimationFrame(back); else { x = y = vx = vy = 0; el.style.translate = ""; }
  };
  el.reset = () => { cancelAnimationFrame(raf); x = y = vx = vy = 0; el.style.translate = ""; };
  let x0, y0;
  drag(el, {
    start() { cancelAnimationFrame(raf); x0 = x; y0 = y; vx = vy = 0; },
    move(dx, dy) { x = x0 + dx * .75; y = y0 + dy * .75; el.style.translate = `${x}px ${y}px`; },
    end(e) { back(); burst(e.clientX, e.clientY, "heart", 8); },
    tap(e) {
      burst(e.clientX, e.clientY, "heart", 14); say();
      if (!calm) el.animate([{ transform: "none" }, { transform: "scale(1.08,.88)" }, { transform: "translateY(-46px) scale(.95,1.07)" }, { transform: "scale(1.05,.93)" }, { transform: "none" }], { duration: 620, easing: "ease-out" });
    }
  });
});

/* ---------- the little hand that shows what to do ---------- */
const hand = document.createElement("div"); hand.id = "hand"; hand.setAttribute("aria-hidden", "true"); stage.append(hand);
hand.innerHTML = `<svg viewBox="0 0 100 120"><path d="M38 66V18a10 10 0 0 1 20 0v32c22 2 34 10 32 30-2 24-12 36-34 36-20 0-28-10-46-34-8-12 6-22 16-12Z" fill="#fff" stroke="#5c1512" stroke-width="6" stroke-linejoin="round"/></svg>`;
const SHOW = { s1: [".kitty", "tap"], s2: [".tree .row:last-child .pol:last-child", "drag"], s4: [".yes", "swing"], s8: [".bunny", "tap"] };
const seen = new Set(); let handTimer, demo = [];
const hideHand = () => { clearTimeout(handTimer); demo.forEach(d => d.cancel()); demo = []; };
const showHand = id => {
  hideHand(); if (calm || !SHOW[id] || seen.has(id)) return;
  handTimer = setTimeout(() => {
    const [sel, kind] = SHOW[id], el = $("#" + id + " " + sel), r = el.getBoundingClientRect(), s = scale();
    hand.style.left = (r.x + r.width * .5) / s + "px"; hand.style.top = (r.y + r.height * (kind === "swing" ? .9 : .6)) / s + "px";
    const o = { duration: 2000, iterations: 4, easing: "ease-in-out" };
    if (kind === "tap") {
      demo.push(hand.animate([{ opacity: 0, translate: "40px 50px" }, { opacity: 1, translate: "0 0", offset: .3 }, { opacity: 1, scale: .78, offset: .42 }, { opacity: 1, scale: 1, offset: .55 }, { opacity: 1, offset: .8 }, { opacity: 0, translate: "20px 30px" }], o));
      demo.push(el.animate([{ scale: 1 }, { scale: 1, offset: .4 }, { scale: 1.07, offset: .5 }, { scale: 1, offset: .65 }, { scale: 1 }], o));
    } else {
      const to = kind === "drag" ? "-70px -50px" : "-80px -8px";
      demo.push(hand.animate([{ opacity: 0, translate: "0 0" }, { opacity: 1, scale: .85, translate: "0 0", offset: .2 }, { opacity: 1, scale: .85, translate: to, offset: .55 }, { opacity: 1, translate: "0 0", offset: .85 }, { opacity: 0, translate: "0 0" }], o));
      demo.push(el.animate(kind === "drag"
        ? [{ translate: "0 0" }, { translate: "0 0", offset: .2 }, { translate: to, offset: .55 }, { translate: "0 0", offset: .85 }, { translate: "0 0" }]
        : [{ rotate: "0deg" }, { rotate: "0deg", offset: .2 }, { rotate: "7deg", offset: .55 }, { rotate: "0deg", offset: .85 }, { rotate: "0deg" }], o));
    }
  }, 3400);
};
stage.addEventListener("pointerdown", e => { if (demo.length) { seen.add($(".scene.on").id); hideHand(); } }, true);

/* ---------- Bruno's game ---------- */
const GOAL = 25, game = $("#s9"), me = $("#player"), coupon = $("#coupon");
let things = [], score = 0, playing = false, px = 0, aim = 0, next = 0, before = 0, gameRaf;
const paint = () => { $("#score").textContent = `${Math.min(score, GOAL)} / ${GOAL}`; $("#fill").style.width = Math.min(100, score / GOAL * 100) + "%"; };
const clear = () => { cancelAnimationFrame(gameRaf); things.forEach(t => t.el.remove()); things = []; playing = false; };
const step = t => {
  if (!playing) return;
  const s = scale(), w = innerWidth / s, h = innerHeight / s, k = Math.min((t - before) / 16.7, 3) || 1; before = t;
  const was = px; px += (aim - px) * Math.min(1, .25 * k); px = Math.max(100, Math.min(w - 100, px));
  me.style.translate = `${px - 115}px 0`; me.style.rotate = Math.max(-14, Math.min(14, (px - was) * .5)) + "deg";
  if (t > next) {
    next = t + 420 + Math.random() * 380;
    const pic = Math.random() < .22, el = document.createElement("div");
    el.className = pic ? "fall pic" : "fall";
    if (pic) { const i = new Image(); i.src = `photos/${1 + Math.floor(Math.random() * 7)}-crop.jpg`; i.alt = ""; el.append(i); }
    else el.innerHTML = '<svg viewBox="0 0 100 90"><use href="#heart"/></svg>';
    game.insertBefore(el, me);
    things.push({ el, pic, x: 80 + Math.random() * (w - 160), y: -100, v: 5 + Math.random() * 3 + score * .1, p: Math.random() * 6 });
  }
  things = things.filter(o => {
    o.y += o.v * k; const x = o.x + Math.sin(o.y / 90 + o.p) * 26;
    o.el.style.translate = `${x - 50}px ${o.y - 50}px`;
    if (o.y > h - 270 && o.y < h - 60 && Math.abs(x - px) < 135) {
      score += o.pic ? 3 : 1; paint(); burst(x * s, o.y * s, "heart", o.pic ? 16 : 7); o.el.remove();
      if (!calm) me.animate([{ scale: 1 }, { scale: "1.1 .9" }, { scale: 1 }], 220);
      return false;
    }
    if (o.y > h + 80) { o.el.remove(); return false; }
    return true;
  });
  if (score >= 4) $("#ghelp").style.visibility = "hidden";
  if (score >= GOAL) {
    clear(); coupon.hidden = false;
    for (let i = 0; i < 7; i++) setTimeout(() => burst(Math.random() * innerWidth, innerHeight * (.15 + Math.random() * .4), "heart", 24), i * 260);
    return;
  }
  gameRaf = requestAnimationFrame(step);
};
const play = () => {
  clear(); score = 0; paint(); coupon.hidden = true; $("#ghelp").style.visibility = "";
  px = aim = innerWidth / scale() / 2; me.style.translate = `${px - 115}px 0`; me.style.rotate = "";
  playing = true; before = performance.now(); next = before + 1300; gameRaf = requestAnimationFrame(step);
};
const steer = e => { aim = e.clientX / scale(); };
game.addEventListener("pointerdown", steer); game.addEventListener("pointermove", steer);
addEventListener("keydown", e => { if (playing) aim = Math.max(100, Math.min(innerWidth / scale() - 100, aim + ({ ArrowLeft: -130, ArrowRight: 130 }[e.key] || 0))); });
$("#again").onclick = play;

// Runs each time a screen opens: everything back in its place
window.tidy = scene => {
  bubble.classList.remove("show");
  scene.querySelectorAll(".pol,.swing,.toy").forEach(el => el.reset?.());
  showHand(scene.id); scene === game ? play() : clear(); window.trail?.(scene);
};
showHand("s1");
}
