{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const stage = $("#stage");

// Names and letter come from words.js
$$("[data-word]").forEach(el => el.textContent = WORDS[el.dataset.word]);
document.title = `Merry Christmas, ${WORDS.her}`;
let n = 0;
const line = (text, cls = "") => {
  const p = document.createElement("p"); p.className = cls;
  for (const w of text.split(" ")) {
    const i = document.createElement("i"); i.textContent = w;
    i.style.setProperty("--d", (1.1 + n++ * .035).toFixed(2) + "s");
    p.append(i, " ");
  }
  $("#letter").append(p);
};
WORDS.letter.forEach(t => line(t));
line(`${WORDS.signoff}, ${WORDS.me}`, "sign");

// Photo tree (1, 2, 3) and film strip
const photo = (id, cls, style) => {
  const b = document.createElement("button");
  b.className = cls; b.style.cssText = style; b.dataset.photo = id; return b;
};
let k = 0;
[[3], [5, 1], [7, 2, 4]].forEach((ids, r) => {
  const row = document.createElement("div"); row.className = "row"; row.style.setProperty("--w", 220 + r * 200 + "px");
  ids.forEach(id => row.append(photo(id, "pol a pop", `--d:${(.5 + k * .18).toFixed(2)}s;--r:${[-3, 4, -4, 3, -2, 4][k++]}deg`)));
  $("#tree").append(row);
});
[6, 3, 5, 4, 1].forEach(id => $("#film").append(photo(id, "", "")));

// Tap a photo to see it large with its line
const big = $("#big");
$$("[data-photo]").forEach(b => {
  const id = b.dataset.photo, img = new Image();
  img.src = `photos/${id}${"full" in b.dataset ? "" : "-crop"}.jpg`; img.alt = "";
  b.append(img); b.setAttribute("aria-label", `Open photo: ${WORDS.photos[id]}`);
  b.onclick = () => {
    $("img", big).src = `photos/${id}.jpg`; $("img", big).alt = WORDS.photos[id];
    $("figcaption", big).textContent = WORDS.photos[id]; big.showModal();
  };
});
$("#shut").onclick = () => big.close();
big.onclick = e => { if (e.target === big) big.close(); };

// Scalloped paper edges
$$(".scallop").forEach(s => {
  const { w, h, r, fill } = s.dataset, a = Math.round(w / (2 * r)), b = Math.round(h / (2 * r)), x = w / a, y = h / b;
  const arc = (dx, dy, c) => `a${Math.abs(dx + dy) / 2} ${Math.abs(dx + dy) / 2} 0 0 1 ${dx} ${dy}`.repeat(c);
  s.setAttribute("viewBox", `0 0 ${w} ${h}`);
  s.innerHTML = `<path fill="${fill}" d="M0 0${arc(x, 0, a)}${arc(0, y, b)}${arc(-x, 0, a)}${arc(0, -y, b)}Z"/>`;
});

// Golden star garlands
$$(".garland").forEach(g => {
  const star = "m0-15 4.500 10 11 1-8 7 2.500 11-10-6-10 6 2.500-11-8-7 11-1z";
  const strand = (x1, y1, cx, cy, x2, y2, c) => {
    let o = `<path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="#c99a3c" stroke-width="2"/>`;
    for (let i = 0; i <= c; i++) {
      const t = i / c, u = 1 - t, X = u * u * x1 + 2 * u * t * cx + t * t * x2, Y = u * u * y1 + 2 * u * t * cy + t * t * y2;
      o += `<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${i * 25})"><path class="s" style="animation-delay:-${(i * .37 % 2.4).toFixed(2)}s" d="${star}" fill="${i % 2 ? "#f3cf78" : "#d9a441"}"/></g>`;
    }
    return o;
  };
  g.innerHTML = `<svg>${strand(-10, 210, 210, 230, 330, -10, 9)}${strand(-10, 90, 300, 190, 500, -10, 12)}</svg>`;
});

// Snow
for (let i = 0; i < 34; i++) {
  const f = document.createElement("i"), s = 3 + Math.random() * 6, t = 7 + Math.random() * 9;
  f.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s}px;opacity:${.35 + Math.random() * .5};--dx:${Math.random() * 120 - 60}px;animation-duration:${t}s;animation-delay:-${Math.random() * t}s`;
  $("#snow").append(f);
}

// Fit the stage to any screen
const fit = () => {
  const W = innerWidth, H = innerHeight, tall = W / H < 1;
  const s = tall ? Math.min(W / 900, H / 1500) : Math.min(W / 1600, H / 900);
  document.body.classList.toggle("tall", tall);
  stage.style.cssText = `width:${W / s}px;height:${H / s}px;transform:scale(${s})`;
  stage.dataset.s = s;
};
addEventListener("resize", fit); fit();

// Moving between screens: the next one opens as a circle from where she tapped
let now = $("#s1"), timer;
now.classList.add("on");
const go = (id, x, y) => {
  const next = $("#s" + id); if (next === now) return;
  clearTimeout(timer);
  $$(".scene").forEach(s => s.classList.remove("under", "wipe"));
  now.classList.replace("on", "under");
  next.style.setProperty("--x", x / stage.dataset.s + "px"); next.style.setProperty("--y", y / stage.dataset.s + "px");
  next.classList.add("on", "wipe"); now = next;
  timer = setTimeout(() => $$(".scene").forEach(s => s.classList.remove("under", "wipe")), 1000);
};
$$("[data-go]").forEach(b => b.onclick = () => {
  const r = b.getBoundingClientRect(); go(b.dataset.go, r.x + r.width / 2, r.y + r.height / 2);
});
}
