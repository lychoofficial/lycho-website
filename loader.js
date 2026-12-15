/* Full-screen loading animation shown while a form is being submitted. */
(function () {
  var dlg = null, t0 = 0, MIN = 900;
  function build() {
    if (dlg) return;
    dlg = document.createElement('dialog');
    dlg.className = 'lo';
    dlg.setAttribute('aria-label', 'Submitting, please wait');
    var box = document.createElement('div'); box.className = 'lo-box';
    var ring = document.createElement('span'); ring.className = 'lo-ring';
    var logo = document.createElement('img'); logo.className = 'lo-logo'; logo.src = '/assets/lycho-mark.png'; logo.alt = ''; logo.width = 64; logo.height = 64;
    var sr = document.createElement('span'); sr.className = 'sr'; sr.setAttribute('role', 'status'); sr.textContent = 'Submitting, please wait';
    box.appendChild(ring); box.appendChild(logo); dlg.appendChild(box); dlg.appendChild(sr);
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); });
    document.body.appendChild(dlg);
  }
  window.LychoLoader = {
    show: function () {
      build(); t0 = Date.now();
      if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
    },
    hide: function () {
      var wait = Math.max(0, MIN - (Date.now() - t0));
      return new Promise(function (res) {
        setTimeout(function () { if (dlg && dlg.open) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); } res(); }, wait);
      });
    }
  };
})();
