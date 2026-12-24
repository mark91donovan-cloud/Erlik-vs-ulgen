// Android kabuğu için: oyun sayfasından önce çalışır (build.py --apk bunu <head> başına ekler)
(() => {
  window.EVU_MOBIL = true;
  const A = window.EVUAndroid;
  if (A) window.close = () => A.kapat();
  // Telefonun geri tuşu: oyundaki Esc ile aynı. Oyun bir şey yaptıysa '1' döner, ana menüdeyse '0' (çıkış sorulur)
  window.__evuGeri = () => {
    const e = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true });
    (document.activeElement || document.body || document).dispatchEvent(e);
    return e.defaultPrevented ? '1' : '0';
  };
  // Uygulama arka plana geçince müzik/ses/video dursun, dönünce devam etsin
  const CAL = new Set(), oyna = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (CAL.size > 40) for (const m of CAL) if (m.paused && !m.isConnected) CAL.delete(m);
    CAL.add(this); return oyna.apply(this, arguments);
  };
  let duran = [];
  window.__evuDur = p => {
    try {
      const ac = typeof AC !== 'undefined' ? AC : null;
      if (p) {
        if (typeof notifSync === 'function') notifSync();
        duran = [...CAL].filter(m => !m.paused && !m.ended); duran.forEach(m => m.pause());
        if (ac && ac.state === 'running') ac.suspend();
      } else {
        duran.forEach(m => m.play().catch(() => {})); duran = [];
        if (ac && ac.state === 'suspended') ac.resume();
      }
    } catch (e) {}
  };
})();
