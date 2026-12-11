(() => {
  const $ = (q) => document.querySelector(q);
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
  const applyM = $("#applyModal"), thanks = $("#thanks"), form = $("#applyForm"), note = $("#applyNote");
  document.querySelectorAll(".job").forEach((card) => {
    const open = () => { $("#applyTitle").textContent = card.dataset.title; $("#position").value = card.dataset.title; note.textContent = ""; openM(applyM); };
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  const MAX = 5 * 1024 * 1024;
  form.addEventListener("input", (e) => { e.target.setAttribute("aria-invalid", "false"); note.textContent = ""; });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let bad = null;
    form.querySelectorAll("[required]").forEach((f) => {
      let ok = f.checkValidity();
      if (f.name === "mobile") ok = ok && /^\+?[0-9 ()-]{8,18}$/.test(f.value.trim());
      if (f.type === "file") { const file = f.files[0]; ok = !!file && file.size <= MAX && /\.(pdf|doc|docx)$/i.test(file.name); }
      f.setAttribute("aria-invalid", String(!ok)); if (!ok && !bad) bad = f;
    });
    if (bad) {
      note.textContent = bad.type === "checkbox" ? "Please accept the Terms & Conditions to submit your application." : bad.type === "file" ? "Please attach your resume (PDF, DOC or DOCX, up to 5 MB)." : bad.name === "mobile" ? "Please enter a valid mobile number." : "Please fill in all fields correctly.";
      bad.focus(); return;
    }
    const s = form.querySelector("button[type=submit]"), label = s.textContent, endpoint = (form.dataset.endpoint || form.action).trim();
    const first = form.elements.first_name.value.trim(), role = form.elements.position.value;
    const loader = document.getElementById("applyLoader");
    s.disabled = true; s.textContent = "Submitting…"; note.textContent = ""; loader.hidden = false;
    try {
      const v = (n) => form.elements[n].value.trim(), fd = new FormData();
      [["Form", "Job application"], ["Position applied for", role], ["First name", v("first_name")], ["Last name", v("last_name")], ["Mobile number", v("mobile")], ["Email", v("email")], ["Degree", v("degree")], ["Specialization", v("specialization")], ["College / University", v("college")], ["District", v("district")], ["State", v("state")], ["Country", v("country")]].forEach(([k, val]) => fd.append(k, val));
      fd.append("Resume", form.elements.resume.files[0]);
      fd.append("Terms accepted", "Yes (Terms & Conditions and Privacy Policy)");
      fd.append("Submitted on", new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }));
      fd.append("_subject", `New job application: ${role} - ${first} ${v("last_name")}`); fd.append("_template", "table"); fd.append("_captcha", "false"); fd.append("_ajax", "true"); fd.append("_replyto", v("email"));
      const r = await fetch(endpoint, { method: "POST", headers: { Accept: "application/json" }, body: fd });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error("send failed");
      
      $("#thanksP").textContent = `Thank you, ${first}! We've received your application for ${role}. Our team will review it and contact you shortly.`;
      form.reset(); loader.hidden = true; closeM(applyM); setTimeout(() => openM(thanks), 300);
    } catch {  note.textContent = "We couldn't submit your application right now. Please try again in a moment or email info@lycho.in."; loader.hidden = true; }
    s.disabled = false; s.textContent = label;
  });
})();
