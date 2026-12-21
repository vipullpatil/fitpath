/* FitPath as an installable app on iPhone, iPad, Android, Mac and Windows (free, no app store needed). */
(function () {
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(ua);
  const isMacSafari = !isIOS && /Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg\/|Firefox/.test(ua);
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let deferred = null;

  if ('serviceWorker' in navigator && window.isSecureContext) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  // Top-bar install button, next to the theme toggle
  const tb = document.getElementById('themeBtn');
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'themebtn installbtn'; btn.dataset.act = 'install';
  btn.setAttribute('aria-label', 'Get the FitPath app'); btn.title = 'Get the app';
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  if (tb) tb.parentNode.insertBefore(btn, tb);
  const sync = () => { btn.hidden = standalone() || !(deferred || isIOS || isAndroid || isMacSafari); };
  sync();

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; sync(); });
  addEventListener('appinstalled', () => { deferred = null; sync(); if (window.toast) toast('FitPath is installed. Open it from your home screen.'); });

  const share = '<svg viewBox="0 0 24 24" width="16" height="16" style="vertical-align:-3px" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4 4 4M6 11H5v10h14V11h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const html = () => {
    const head = '<div class="getapp"><img src="icons/icon-192.png" alt=""><div><h3 style="margin:0">FitPath app</h3><p class="mute" style="margin:2px 0 0">Free. No App Store, Play Store or subscription. Opens full-screen, works offline and keeps your data in sync.</p></div></div>';
    let body;
    if (standalone()) body = '<p><b>✓ You are using the FitPath app.</b></p>';
    else if (deferred) body = '<p>Add FitPath to this device with one tap.</p><button class="btn pri" data-act="installNow">Install FitPath</button>';
    else if (isIOS) body = `<p><b>On iPhone or iPad</b></p><ol class="howto"><li>Open this page in <b>Safari</b> (Chrome works too on iOS 16.4 and later).</li><li>Tap the <b>Share</b> button ${share} (bottom of the screen on iPhone, top right on iPad).</li><li>Scroll down, tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>`;
    else if (isAndroid) body = '<p><b>On Android</b></p><ol class="howto"><li>Open this page in <b>Chrome</b>.</li><li>Tap the <b>⋮</b> menu (top right).</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>, then <b>Install</b>.</li></ol>';
    else if (isMacSafari) body = '<p><b>On Mac (Safari)</b></p><ol class="howto"><li>In the menu bar choose <b>File → Add to Dock</b> (macOS Sonoma or later).</li></ol>';
    else body = '<p><b>On a computer</b></p><ol class="howto"><li>Open this page in <b>Chrome</b> or <b>Edge</b>.</li><li>Click the <b>install</b> icon at the right of the address bar, or the ⋮ menu → <b>Cast, save and share → Install page as app</b>.</li></ol><p class="mute">On your phone, open the same link to install it there.</p>';
    return head + body;
  };
  async function installNow() {
    if (!deferred) return;
    deferred.prompt();
    try { await deferred.userChoice; } catch (e) {}
    deferred = null; sync();
    if (window.modal) document.getElementById('modal').classList.remove('on');
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-act="installNow"]')) { installNow(); return; }
    if (!e.target.closest('[data-act="install"]')) return;
    e.preventDefault();
    if (deferred) { installNow(); return; }
    if (window.modal) modal(html() + '<div class="row" style="margin-top:16px"><button class="btn" data-act="close">Close</button></div>');
  });
  window.FPInstall = { html, standalone, canPrompt: () => !!deferred };
})();
