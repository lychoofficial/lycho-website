(() => {
  const btn = document.querySelector(".menu-toggle"), nav = document.getElementById("nav");
  const set = (o) => { nav.classList.toggle("open", o); btn.setAttribute("aria-expanded", String(o)); btn.setAttribute("aria-label", o ? "Close navigation" : "Open navigation"); };
  btn.addEventListener("click", () => set(!nav.classList.contains("open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => set(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
  const toc = document.querySelector("details.toc");
  if (toc) {
    if (innerWidth < 960) toc.removeAttribute("open");
    toc.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { if (innerWidth < 960) toc.removeAttribute("open"); }));
  }
})();
