// Shared cinematic 3D rocket launch + blast (used by the contact form and job applications)
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ROCKET = '<svg viewBox="0 0 80 160" aria-hidden="true"><defs><linearGradient id="rb" x1="0" x2="1"><stop offset="0" stop-color="#9aa6e6"/><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#8f9ae0"/></linearGradient><linearGradient id="rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7a8"/><stop offset=".5" stop-color="#fb923c"/><stop offset="1" stop-color="#ef4444" stop-opacity="0"/></linearGradient><linearGradient id="rn" x1="0" x2="1"><stop offset="0" stop-color="#b91c1c"/><stop offset=".5" stop-color="#f87171"/><stop offset="1" stop-color="#b91c1c"/></linearGradient></defs><g class="flame"><path d="M30 112Q40 168 50 112Z" fill="url(#rf)"/></g><path d="M22 84 4 120 23 108Z" fill="#6366f1"/><path d="M58 84 76 120 57 108Z" fill="#4f46e5"/><path d="M40 4C58 28 62 62 58 108H22C18 62 22 28 40 4Z" fill="url(#rb)"/><path d="M40 4C47 13 52 23 54 34H26C28 23 33 13 40 4Z" fill="url(#rn)"/><circle cx="40" cy="64" r="12" fill="#22d3ee" stroke="#6366f1" stroke-width="4"/><circle cx="36" cy="60" r="4" fill="#fff" opacity=".8"/><rect x="29" y="108" width="22" height="8" rx="3" fill="#3b4278"/></svg>';
const rand = (a, b) => a + Math.random() * (b - a);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let cine = document.getElementById("cine");
if (!cine) { cine = document.createElement("div"); cine.id = "cine"; cine.className = "cine"; cine.setAttribute("aria-hidden", "true"); cine.innerHTML = '<b class="bar t"></b><b class="bar b"></b>'; document.body.appendChild(cine); }
const blast = (x, y) => {
  const mk = (cls, css) => { const el = document.createElement("i"); el.className = cls; Object.assign(el.style, css); cine.appendChild(el); return el; };
  const end = (el, kf, o) => { el.animate(kf, o).onfinish = () => el.remove(); };
  end(mk("b-white", {}), [{ opacity: 0.9 }, { opacity: 0 }], { duration: 600, easing: "ease-out" });
  const pos = { left: `${x}px`, top: `${y}px` };
  end(mk("b-flash", pos), [{ transform: "translate(-50%,-50%) scale(.1)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(14)", opacity: 0 }], { duration: 900, easing: "ease-out" });
  end(mk("b-ring", pos), [{ transform: "translate(-50%,-50%) scale(.2)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(9)", opacity: 0 }], { duration: 800, easing: "cubic-bezier(.1,.7,.3,1)" });
  const cols = ["#fff7a8", "#fb923c", "#ef4444", "#22d3ee", "#8b5cf6", "#ffffff"], far = innerWidth < 600 ? 220 : 430;
  for (let i = 0; i < 48; i++) {
    const a = rand(0, Math.PI * 2), d = rand(110, far), z = rand(4, 9);
    end(mk("b-spark", { ...pos, background: cols[i % cols.length], width: `${z}px`, height: `${z}px` }),
      [{ transform: "translate(-50%,-50%)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 90}px)) scale(.2)`, opacity: 0 }],
      { duration: rand(900, 1500), easing: "cubic-bezier(.1,.8,.3,1)" });
  }
};
const launch = async (btn, shakeEl) => {
  if (reduce) return;
  cine.classList.add("on");
  const r = btn.getBoundingClientRect(), el = document.createElement("div");
  const sx = r.left + r.width / 2, sy = r.top + r.height / 2, tx = innerWidth / 2, ty = innerHeight * 0.3;
  el.className = "rocket"; el.innerHTML = ROCKET; el.style.left = `${sx - 40}px`; el.style.top = `${sy - 80}px`;
  document.body.appendChild(el);
  const dx = tx - sx, dy = ty - sy, ang = (Math.atan2(dx, -dy) * 180) / Math.PI;
  const puffs = setInterval(() => {
    const b = el.getBoundingClientRect(), p = document.createElement("i");
    p.className = "puff"; p.style.left = `${b.left + b.width / 2 - 9}px`; p.style.top = `${b.top + b.height / 2 - 9}px`;
    document.body.appendChild(p); setTimeout(() => p.remove(), 800);
  }, 60);
  const t = (f, rot, ry, sc) => `translate(${dx * f}px,${dy * f}px) rotate(${rot}deg) perspective(500px) rotateY(${ry}deg) scale(${sc})`;
  (shakeEl || document.createElement("i")).animate([{ translate: "0 0" }, { translate: "-4px 3px" }, { translate: "4px -3px" }, { translate: "0 0" }], { duration: 240, iterations: 5 });
  const run = el.animate([
    { transform: t(0, 0, 0, 1), offset: 0 }, { transform: t(0.01, 0, 20, 1.05), offset: 0.12 },
    { transform: t(0.3, ang * 0.5, -30, 1.15), offset: 0.4 }, { transform: t(0.65, ang, 30, 0.95), offset: 0.72 },
    { transform: t(1, ang, 0, 0.7), offset: 1 }
  ], { duration: 2300, easing: "cubic-bezier(.5,0,.6,1)", fill: "forwards" });
  await run.finished;
  clearInterval(puffs); el.remove(); blast(tx, ty);
  await wait(1300); cine.classList.remove("on"); await wait(450);
};
  window.LychoRocket = { launch, reset: () => cine.classList.remove("on") };
})();
