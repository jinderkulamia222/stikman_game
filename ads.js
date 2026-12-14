/* ============================================================
   ads.js  -  Stick Archers ADS PAGE  (yahin se saare ads control hote hain)
   ------------------------------------------------------------
   1) Neeche CONFIG me apni AdMob IDs daalo (abhi Google ki TEST IDs hain).
   2) Release se pehle testMode:false karo.
   3) AdMob sirf native app me chalta hai (Android APK). Teen tareeke supported:
      A) Capacitor  : npm i @capacitor-community/admob  (window.Capacitor.Plugins.AdMob)
      B) Android WebView : addJavascriptInterface(obj,"Android") jisme
         showInterstitial(), showRewarded(), showBanner(), hideBanner() ho.
         Ad khatam hone par Java se:  webView.evaluateJavascript("ADS._done('rewarded',true)",null)
         (interstitial: ADS._done('interstitial',true))
      C) Browser (abhi): test ad screen 5 second ka dikhta hai, taaki game test ho sake.
   ============================================================ */
(function () {
  const CONFIG = {
    testMode: true,
    appId: 'ca-app-pub-3940256099942544~3347511713',
    bannerId: 'ca-app-pub-3940256099942544/6300978111',
    interstitialId: 'ca-app-pub-3940256099942544/1033173712',
    rewardedId: 'ca-app-pub-3940256099942544/5224354917',
    simSeconds: 5
  };
  const pend = {};
  const cap = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
  const and = () => window.Android && window.Android.showRewarded;

  function sim(kind, cb) {
    const rw = kind === 'rewarded';
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#05070f;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font:12px "Press Start 2P",monospace;text-align:center;touch-action:auto';
    let n = CONFIG.simSeconds;
    d.innerHTML = '<div style="color:#ffb21f;font-size:16px">' + (rw ? 'REWARDED AD' : 'FULL SCREEN AD') + '</div>' +
      '<div style="width:70%;max-width:420px;height:170px;border:3px dashed #3a4270;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#7d86b0;font-size:10px;line-height:1.8">YAHAN ADMOB AD AAYEGA<br>(test screen)</div>' +
      '<div id="adt" style="color:#9fe8ff"></div><button id="adb" style="font:10px inherit;padding:10px 16px;border-radius:6px;border:2px solid #ffd37a;background:#ffb21f;color:#201400;display:none"></button>';
    document.body.appendChild(d);
    const t = d.querySelector('#adt'), b = d.querySelector('#adb');
    const iv = setInterval(() => {
      n--;
      if (n > 0) { t.textContent = (rw ? 'Reward in ' : 'Skip in ') + n + 's'; return; }
      clearInterval(iv); t.textContent = '';
      b.style.display = 'block'; b.textContent = rw ? 'CLAIM REWARD' : 'CLOSE  X';
      b.onclick = () => { d.remove(); cb(true); };
    }, 1000);
    t.textContent = (rw ? 'Reward in ' : 'Skip in ') + n + 's';
  }

  function run(kind, cb) {
    cb = cb || function () {};
    try {
      if (cap()) {
        const A = cap();
        const p = kind === 'rewarded'
          ? A.prepareRewardVideoAd({ adId: CONFIG.rewardedId, isTesting: CONFIG.testMode }).then(() => A.showRewardVideoAd())
          : A.prepareInterstitial({ adId: CONFIG.interstitialId, isTesting: CONFIG.testMode }).then(() => A.showInterstitial());
        p.then(() => cb(true)).catch(() => cb(kind !== 'rewarded'));
        return;
      }
      if (and()) {
        pend[kind] = cb;
        kind === 'rewarded' ? window.Android.showRewarded() : window.Android.showInterstitial();
        return;
      }
    } catch (e) { /* fall through to test ad */ }
    sim(kind, cb);
  }

  window.ADS = {
    CONFIG,
    /* Full screen ad: cb() ad band hone par */
    interstitial: cb => run('interstitial', () => cb && cb()),
    /* Rewarded ad: cb(true) sirf tab jab user ne ad poora dekha */
    rewarded: cb => run('rewarded', ok => cb && cb(!!ok)),
    /* Banner: el me banner slot lagata hai (native me screen ke bottom par) */
    banner(el) {
      try {
        if (cap()) { cap().showBanner({ adId: CONFIG.bannerId, isTesting: CONFIG.testMode, position: 'BOTTOM_CENTER' }); return; }
        if (and() && window.Android.showBanner) { window.Android.showBanner(); return; }
      } catch (e) {}
      if (el) el.innerHTML = '<div style="border:2px dashed #3a4270;border-radius:6px;padding:6px;font-size:9px;color:#7d86b0">BANNER AD SLOT (AdMob)</div>';
    },
    hideBanner() { try { if (cap()) cap().removeBanner(); else if (and() && window.Android.hideBanner) window.Android.hideBanner(); } catch (e) {} },
    /* Android WebView callback */
    _done(kind, ok) { const f = pend[kind]; pend[kind] = null; if (f) f(ok); }
  };
  try { if (cap()) cap().initialize({ initializeForTesting: CONFIG.testMode }); } catch (e) {}
})();
