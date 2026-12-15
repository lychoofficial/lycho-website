/* Feedback and bug-report forms: validate, then email them through FormSubmit as a table. */
(function () {
  var form = document.querySelector('form[data-kind]'); if (!form) return;
  var kind = form.getAttribute('data-kind'), TO = 'lycho.official@gmail.com', MAX = 5 * 1024 * 1024;
  var st = document.getElementById('fStatus'), btn = form.querySelector('button[type=submit]'), thanks = document.getElementById('fThanks');
  var L = window.LychoLoader || { show: function () {}, hide: function () { return Promise.resolve(); } };
  function cooling() { try { return Date.now() - (+sessionStorage.getItem('lycho-f-' + kind) || 0) < 30000; } catch (e) { return false; } }
  function stamp() { try { sessionStorage.setItem('lycho-f-' + kind, Date.now()); } catch (e) {} }
  function err(el, msg) { var e = document.getElementById('e-' + el.id); if (e) e.textContent = msg || ''; if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); }
  function when() { return new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST'; }
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function radioVal(name) { var r = form.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ''; }
  
  // Multi-step form logic
  var pLabel = document.getElementById('fPLabel'), pFill = document.getElementById('fPFill'), bar = form.querySelector('.bar'), back = document.getElementById('fBack'), submitRow = document.getElementById('fSubmitRow');
  var fsets = form.querySelectorAll('fieldset[data-step]');
  var cur = 1;
  
  function progress() {
    var n = 0;
    if (kind === 'feedback') {
      var typeSelected = form.querySelector('input[name="Feedback Type"]:checked');
      var hasMessage = val('message').length >= 10;
      var consentChecked = document.getElementById('consent')?.checked;
      n = (typeSelected ? 1 : 0) + (hasMessage && consentChecked ? 1 : 0);
    } else if (kind === 'bug') {
      var typeSelected = form.querySelector('input[name="Bug Type"]:checked');
      var hasMessage = val('what').length >= 10;
      var consentChecked = document.getElementById('consent')?.checked;
      n = (typeSelected ? 1 : 0) + (hasMessage && consentChecked ? 1 : 0);
    }
    var totalSteps = 2;
    var p = Math.round(n / totalSteps * 100);
    if (pFill) pFill.style.width = p + '%';
    if (bar) bar.setAttribute('aria-valuenow', p);
    if (pLabel) pLabel.textContent = n === totalSteps && cur === totalSteps ? 'Ready to send' : 'Step ' + cur + ' of ' + totalSteps;
  }
  
  function go(n, animate) {
    cur = n;
    fsets.forEach(function (f, i) {
      var on = i + 1 === n;
      f.hidden = !on;
      if (on && animate) {
        f.classList.remove('step-in');
        void f.offsetWidth;
        f.classList.add('step-in');
      }
    });
    var totalSteps = 2;
    if (submitRow) submitRow.hidden = n !== totalSteps;
    if (back) back.hidden = n === 1;
    if (st) { st.textContent = ''; st.className = ''; }
    progress();
  }
  
  // Handle radio button clicks for multi-step
  if (fsets.length >= 2) {
    // Add click listeners to radio buttons
    form.querySelectorAll('input[type="radio"]').forEach(function (radio) {
      radio.addEventListener('click', function (e) {
        if (kind === 'feedback' && e.target.name === 'Feedback Type' && cur === 1) {
          setTimeout(function () { go(2); }, 200);
        }
        if (kind === 'bug' && e.target.name === 'Bug Type' && cur === 1) {
          setTimeout(function () { go(2); }, 200);
        }
      });
    });
    
    // Add change listeners for selects
    form.querySelectorAll('select').forEach(function (select) {
      select.addEventListener('change', function (e) {
        if (kind === 'bug' && e.target.name === 'Bug Type' && cur === 1) {
          setTimeout(function () { go(2); }, 200);
        }
        if (kind === 'bug' && e.target.name === 'Severity' && cur === 2) {
          setTimeout(function () { go(3); }, 200);
        }
        progress();
      });
    });
    
    form.addEventListener('input', progress);
    if (back) back.addEventListener('click', function () { go(cur - 1); });
    go(1, false);
  }
  
  function validate() {
    var ok = true, first = null;
    function bad(el, msg) { err(el, msg); ok = false; if (!first) first = el; }
    form.querySelectorAll('input[required],textarea[required],select[required]').forEach(function (el) {
      if (el.type === 'file') return;
      if (el.type === 'checkbox') { if (!el.checked) bad(el, 'Please accept to continue.'); else err(el, ''); return; }
      if (!el.value.trim()) bad(el, 'This field is required.'); else err(el, '');
    });
    var em = form.querySelector('input[type=email]');
    if (em && em.value.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value.trim())) bad(em, 'Enter a valid email address.');
    form.querySelectorAll('textarea[minlength]').forEach(function (el) {
      var n = +el.getAttribute('minlength'); if (el.value.trim() && el.value.trim().length < n) bad(el, 'Please write at least ' + n + ' characters.');
    });
    var f = form.querySelector('input[type=file]');
    if (f && f.files[0]) {
      var x = f.files[0];
      if (!/\.(png|jpe?g|webp|gif)$/i.test(x.name)) bad(f, 'Use a PNG, JPG, WEBP or GIF image.');
      else if (x.size > MAX) bad(f, 'The image is larger than 5 MB.');
    }
    if (first) first.focus();
    return ok;
  }
  function build() {
    var out = new FormData();
    new FormData(form).forEach(function (v, k) {
      if (k === '_honey') { out.append(k, v); return; }
      if (typeof v === 'string') { v = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F<>]/g, ' ').trim(); if (!v) return; }
      else if (!v || !v.size) return;
      out.append(k, v);
    });
    if (kind === 'bug') {
      out.append('Browser', navigator.userAgent.slice(0, 300));
      out.append('Screen Size', window.innerWidth + ' x ' + window.innerHeight);
      out.append('Language', navigator.language || '');
      out.set('_subject', 'Bug report: ' + radioVal('Bug Type'));
    } else {
      out.set('_subject', 'Website feedback: ' + radioVal('Feedback Type'));
    }
    out.append('Submitted At', when());
    out.append('Submitted From', 'https://lycho.in' + location.pathname);
    return out;
  }
  form.addEventListener('input', function (e) { if (e.target.id) err(e.target, ''); });
  form.addEventListener('change', function (e) { if (e.target.id) err(e.target, ''); });
  form.addEventListener('submit', async function (e) {
    e.preventDefault(); st.className = ''; st.textContent = '';
    if (form.elements['_honey'] && form.elements['_honey'].value) return;
    if (!validate()) return;
    if (cooling()) { st.className = 'err'; st.textContent = 'Please wait a few seconds before sending again.'; return; }
    btn.disabled = true; L.show();
    fetch('https://formsubmit.co/' + TO, { method: 'POST', body: build(), mode: 'no-cors' }).then(function () { stamp(); });
    setTimeout(async function () { await L.hide(); form.hidden = true; thanks.hidden = false; thanks.scrollIntoView({ block: 'center' }); }, 3000);
  });
})();
