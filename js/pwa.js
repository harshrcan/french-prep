/* Installable web app: service worker, install button (Android/desktop), Add-to-Home-Screen help (iPhone). */
(function () {
  'use strict';
  const FR = window.FR;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferred = null;
  FR.pwa = { standalone, ios, canPrompt: () => !!deferred };

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing; if (!nw) return;
          nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) FR.toast('Update ready. <a href="#" onclick="location.reload();return false">Tap to refresh</a>'); });
        });
      }).catch(() => {});
    });
  }
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; render(); });
  addEventListener('appinstalled', () => { deferred = null; try { localStorage.setItem('fr-installed', '1'); } catch (e) { /* */ } render(); FR.toast('Installed. Open it from your home screen.', 'ok'); });

  FR.install = async () => {
    if (deferred) { deferred.prompt(); const r = await deferred.userChoice; deferred = null; render(); return r.outcome; }
    FR.modal(ios
      ? `<h3>Add to your Home Screen</h3><ol style="padding-left:1.2em;line-height:1.9"><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (square with an arrow).</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol><p class="dim">It opens full screen like an app, works offline, and keeps your progress.</p><button class="btn" onclick="FR.closeModal()">Got it</button>`
      : `<h3>Install the app</h3><ol style="padding-left:1.2em;line-height:1.9"><li>Open this page in <b>Chrome</b>.</li><li>Tap the <b>⋮</b> menu.</li><li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li></ol><button class="btn" onclick="FR.closeModal()">Got it</button>`);
    return 'help';
  };
  // small install bar on Today and a card on Me, hidden once installed or dismissed
  function render() {
    const old = document.getElementById('installbar'); if (old) old.remove();
    let dismissed = false; try { dismissed = localStorage.getItem('fr-install-dismissed') === '1'; } catch (e) { /* */ }
    if (standalone() || dismissed || !(deferred || ios) || !FR.S().welcomed) return;
    if ((location.hash || '#/') !== '#/' && location.hash !== '') return;
    const main = document.getElementById('main'); if (!main || !main.firstElementChild) return;
    const bar = document.createElement('div'); bar.id = 'installbar'; bar.className = 'card tight';
    bar.innerHTML = `<div class="row between" style="flex-wrap:nowrap;gap:10px"><img src="icons/icon-192.png" alt="" style="width:40px;height:40px;border-radius:10px"><div class="grow" style="font-size:14px"><b>Install the app</b><div class="dim" style="font-size:12.5px">Full screen, offline, on your home screen.</div></div><button class="btn sm pri" id="ib-go">Install</button><button class="icon-btn" id="ib-x" aria-label="Dismiss">✕</button></div>`;
    main.insertBefore(bar, main.firstElementChild.nextSibling);
    bar.querySelector('#ib-go').onclick = () => FR.install();
    bar.querySelector('#ib-x').onclick = () => { try { localStorage.setItem('fr-install-dismissed', '1'); } catch (e) { /* */ } bar.remove(); };
  }
  FR.renderInstall = render;
  addEventListener('hashchange', () => setTimeout(render, 50));
  setTimeout(render, 600);
  if (standalone()) document.documentElement.classList.add('standalone');
})();
