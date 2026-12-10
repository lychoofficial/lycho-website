// Throttle every scroll handler to one run per animation frame (smoother scrolling)
const _ael = window.addEventListener.bind(window);
window.addEventListener = (t, f, o) => {
  if (t !== "scroll") return _ael(t, f, o);
  let q = false;
  _ael("scroll", () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; f(); }); } }, o);
};
document.documentElement.classList.add("js");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const btn = document.querySelector(".menu-toggle"), nav = document.getElementById("nav");
const setNav = (o) => { nav.classList.toggle("open", o); btn.setAttribute("aria-expanded", String(o)); btn.setAttribute("aria-label", o ? "Close navigation" : "Open navigation"); };
btn.addEventListener("click", () => setNav(!nav.classList.contains("open")));
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setNav(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });
document.getElementById("year").textContent = new Date().getFullYear();

// Scroll reveal + progress bar
const targets = document.querySelectorAll(".section .label,.section h2,.section .sub,.about-grid,.card:not(.nr),.chips,.form,.end > *,.hero-in > *:not(h1)");
targets.forEach((el, i) => { el.classList.add("reveal"); el.style.transitionDelay = `${(i % 4) * 90}ms`; });
if ("IntersectionObserver" in window && !reduce) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.1 });
  targets.forEach((el) => io.observe(el));
} else targets.forEach((el) => el.classList.add("in"));
const bar = document.querySelector(".progress");
addEventListener("scroll", () => { bar.style.transform = `scaleX(${scrollY / Math.max(1, document.body.scrollHeight - innerHeight)})`; }, { passive: true });

// Typewriter headline
const rot = document.getElementById("rot");
if (rot && !reduce) {
  const words = rot.dataset.words.split("|"); let w = 0, c = 0, del = false;
  const type = () => {
    const word = words[w];
    rot.textContent = word.slice(0, c);
    if (!del && c === word.length) { del = true; return setTimeout(type, 1800); }
    if (del && c === 0) { del = false; w = (w + 1) % words.length; }
    c += del ? -1 : 1;
    setTimeout(type, del ? 35 : 70);
  };
  rot.textContent = ""; type();
}

// Cursor glow, card spotlight + 3D tilt (pointer devices only)
if (fine && !reduce) {
  const glow = document.querySelector(".glow");
  addEventListener("pointermove", (e) => { glow.style.opacity = 1; glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty("--mx", `${x}px`); card.style.setProperty("--my", `${y}px`);
      card.style.transform = `perspective(800px) rotateX(${(0.5 - y / r.height) * 8}deg) rotateY(${(x / r.width - 0.5) * 8}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

// Neural particle field (background, pauses when tab hidden)
const cv = document.getElementById("bg"), ctx = cv.getContext("2d");
let W, H, pts = [], mouse = { x: -999, y: -999 };
const init = () => {
  const d = Math.min(devicePixelRatio || 1, 1.25);
  W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  const n = Math.min(55, Math.floor((W * H) / 26000));
  pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 }));
};
const D = W => (W < 700 ? 110 : 150);
const draw = () => {
  ctx.clearRect(0, 0, W, H);
  const L = D(W);
  for (const p of pts) {
    if (!reduce) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
    ctx.fillStyle = "rgba(139,150,255,.7)"; ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, 6.3); ctx.fill();
  }
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.hypot(dx, dy);
      if (d < L) { ctx.strokeStyle = `rgba(99,102,241,${0.28 * (1 - d / L)})`; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); }
    }
    const mx = pts[i].x - mouse.x, my = pts[i].y - mouse.y, md = Math.hypot(mx, my);
    if (md < 160) { ctx.strokeStyle = `rgba(34,211,238,${0.5 * (1 - md / 160)})`; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
  }
  if (!reduce && !document.hidden) requestAnimationFrame(draw);
};
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
addEventListener("resize", () => { init(); if (reduce) draw(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && !reduce) draw(); });
init(); draw();

// Modals (success + solution details), three-question form
const form = document.getElementById("contactForm"), note = document.getElementById("formNote");
let lastFocus = null;
const openM = (m) => {
  lastFocus = document.activeElement; m.hidden = false; document.documentElement.classList.add("nos");
  requestAnimationFrame(() => m.classList.add("show"));
  const f = m.querySelector("[data-focus]"); if (f) f.focus({ preventScroll: true });
};
const closeM = (m) => {
  m.classList.remove("show"); document.documentElement.classList.remove("nos");
  setTimeout(() => { m.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }, 250);
};
document.querySelectorAll(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m || e.target.closest("[data-close]")) closeM(m); }));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".modal:not([hidden])").forEach(closeM); });
// Solution cards: click anywhere on a card to see its problem and value
const detail = document.getElementById("detail");
const showDetail = (c) => {
  document.getElementById("dT").textContent = c.querySelector("h3").textContent;
  document.getElementById("dP").textContent = c.dataset.problem;
  document.getElementById("dV").textContent = c.dataset.value;
  openM(detail);
};
document.querySelectorAll(".card[data-problem]").forEach((c) => {
  c.addEventListener("click", () => showDetail(c));
  c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showDetail(c); } });
});
// Solution cards: click anywhere on a card to see its problem and value
const thanks = document.getElementById("thanks");
if (form) {
const steps = [...form.querySelectorAll(".step")], fill = document.getElementById("barFill"), lbl = document.getElementById("stpLabel");
const back = document.getElementById("stepBack"), emailEl = document.getElementById("em"), recap = document.getElementById("recap");
let cur = 1;
const goTo = (n) => {
  steps.forEach((s, i) => { s.classList.toggle("active", i + 1 === n); s.classList.toggle("prev", i + 1 < n); });
  cur = n; lbl.textContent = `Step ${n} of 3`; fill.style.width = `${(n / 3) * 100}%`; back.hidden = n === 1; note.textContent = "";
  if (n === 3) { recap.textContent = `${form.elements.need.value} · ${form.elements.size.value}`; setTimeout(() => emailEl.focus({ preventScroll: true }), 380); }
};
goTo(1);
steps[0].querySelectorAll("input").forEach((i) => i.addEventListener("click", () => setTimeout(() => goTo(2), 260)));
steps[1].querySelectorAll("input").forEach((i) => i.addEventListener("click", () => setTimeout(() => goTo(3), 260)));
back.addEventListener("click", () => goTo(Math.max(1, cur - 1)));
emailEl.addEventListener("input", () => { emailEl.setAttribute("aria-invalid", "false"); note.textContent = ""; });
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const need = form.elements.need.value, size = form.elements.size.value;
  if (!need) { goTo(1); note.textContent = "Please choose what you need."; return; }
  if (!size) { goTo(2); note.textContent = "Please choose the project size."; return; }
  if (!emailEl.checkValidity()) { emailEl.setAttribute("aria-invalid", "true"); note.textContent = "Please enter a valid email address."; emailEl.focus(); return; }
  const s = form.querySelector("button[type=submit]"), label = s.textContent, endpoint = (form.dataset.endpoint || form.action).trim(), email = emailEl.value.trim();
  const loader = document.getElementById("formLoader");
  s.disabled = true; s.textContent = "Sending…"; note.textContent = ""; loader.hidden = false;
  try {
    const fd = new FormData();
    fd.append("Form", "Project enquiry");
    fd.append("Service needed", need);
    fd.append("Project size", size);
    fd.append("Email", email);
    fd.append("Submitted on", new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }));
    fd.append("_subject", `New project enquiry: ${need} (${size})`);
    fd.append("_template", "table");
    fd.append("_captcha", "false");
    fd.append("_ajax", "true");
    fd.append("_replyto", email);
    const r = await fetch(endpoint, { method: "POST", headers: { Accept: "application/json" }, body: fd });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error("send failed");
    document.getElementById("thanksP").textContent = `We've received your request. Our team will reach you shortly at ${email}.`;
    form.reset(); goTo(1); loader.hidden = true; openM(thanks);
  } catch {  note.textContent = "We couldn't send your request right now. Please try again, or email us at info@lycho.in."; loader.hidden = true; }
  s.disabled = false; s.textContent = label;
});
}

// Apple-style: pinned word-by-word statement + hero parallax
const stmt = document.querySelector(".stmt"), sp = stmt && stmt.querySelector("p");
if (sp) {
  sp.innerHTML = sp.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
  const ws = sp.querySelectorAll(".w");
  const upd = () => {
    const r = stmt.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))), n = Math.ceil(p * 1.1 * ws.length);
    stmt.style.setProperty("--sp", p);
    ws.forEach((w, i) => w.classList.toggle("on", reduce || i < n));
  };
  addEventListener("scroll", upd, { passive: true }); upd();
}
const hero = document.querySelector(".hero");
if (!reduce) addEventListener("scroll", () => { const hp = Math.min(1, scrollY / (innerHeight * 0.8)); hero.style.setProperty("--hp", hp); hero.classList.toggle("off", hp >= 1); }, { passive: true });

// Cinematic: title sequence, split headline, hero camera parallax, pinned horizontal scenes
const root = document.documentElement, intro = document.getElementById("intro"), bars = document.querySelector(".bars");
const h1 = document.querySelector(".hero h1");
h1.innerHTML = h1.textContent.trim().split(/\s+/).map((w, i) => `<span class="hw" style="--i:${i}">${w}</span>`).join(" ");
let seen = false; try { seen = sessionStorage.getItem("ly"); } catch {}
const go = () => document.body.classList.add("go");
if (reduce || seen) { intro && intro.remove(); bars && bars.remove(); go(); }
else {
  root.classList.add("lock");
  setTimeout(() => {
    intro.classList.add("out"); document.body.classList.add("bars-out");
    setTimeout(() => { go(); root.classList.remove("lock"); intro.remove(); }, 700);
    setTimeout(() => bars.remove(), 1700);
    try { sessionStorage.setItem("ly", "1"); } catch {}
  }, 2200);
}
setTimeout(go, 5000);
if (fine && !reduce) {
  const streak = document.querySelector(".streak");
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    streak.style.top = `${e.clientY - r.top}px`;
    hero.style.setProperty("--mx2", (e.clientX / innerWidth - 0.5) * 2);
    hero.style.setProperty("--my2", (e.clientY / innerHeight - 0.5) * 2);
  });
}
document.querySelectorAll(".hs").forEach((hs) => {
  if (reduce) return;
  const tr = hs.querySelector(".hs-track");
  const dist = () => Math.max(0, tr.scrollWidth - innerWidth);
  const size = () => { hs.style.height = `${dist() + innerHeight}px`; };
  const mv = () => { const p = Math.min(1, Math.max(0, -hs.getBoundingClientRect().top / Math.max(1, dist()))); tr.style.transform = `translateX(${-p * dist()}px)`; };
  size(); mv();
  addEventListener("resize", () => { size(); mv(); });
  addEventListener("load", () => { size(); mv(); });
  addEventListener("scroll", mv, { passive: true });
});

// More cinematic: word-mask headings, light bokeh, HUD timecode, colour grade, fly-through, cursor ring
(() => {
  const $ = (q) => document.querySelector(q);
  document.querySelectorAll(".sec-head h2,.contact2 h2").forEach((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w, i) => `<span class="mw"><i style="transition-delay:${i * 70}ms">${w}</i></span>`).join(" ");
  });
  const hero = $(".hero");
  if (!reduce) for (let i = 0; i < 7; i++) {
    const b = document.createElement("span"), z = 60 + Math.random() * 140;
    b.className = "bokeh";
    b.style.cssText = `width:${z}px;height:${z}px;left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${-Math.random() * 10}s;animation-duration:${10 + Math.random() * 10}s`;
    hero.appendChild(b);
  }
  const fly = $(".fly"), cap = fly && fly.querySelector(".fly-cap");
  let queued = false;
  const update = () => {
    queued = false;
    const p = Math.min(1, scrollY / Math.max(1, document.body.scrollHeight - innerHeight));
    if (fly && !reduce) {
      const q = Math.min(1, Math.max(0, -fly.getBoundingClientRect().top / Math.max(1, fly.offsetHeight - innerHeight)));
      fly.style.setProperty("--fs", 0.7 + q * 1.9);
      fly.style.setProperty("--q", q);
      fly.style.setProperty("--fo", q > 0.78 ? Math.max(0, 1 - (q - 0.78) / 0.2) : 1);
      cap.style.opacity = q < 0.15 ? q / 0.15 : q < 0.6 ? 1 : Math.max(0, 1 - (q - 0.6) / 0.2);
    }
  };
  addEventListener("scroll", update, { passive: true });
  update();
  if (fine && !reduce) {
    document.querySelectorAll(".btn").forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.28}px)`; });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }
})();
