/* EPF 2 – Drohneneinsatz (Drohnentrupp, z. B. DJI Matrice 4TD)
   Eigene Einsatzart mit Freigabe-Check (Ampel), Luftraum, Flug, Flugbuch und Ende.
   Grundlagen: BBK EGRED 2 (2024), DFV/AGBF FE-88-2025, DFV/AGBF Info NFZ 09/2025, DGUV Information 208-058.
   Wird von index.html eingebunden: window.EPF2_DROHNE(api) liefert { view, open, tab, swipe, active }. */
window.EPF2_DROHNE = function (A) {
  'use strict';
  var h = A.h, nowT = A.nowT, pad = A.pad;
  function St() { return A.S(); }
  function D() { return St().dr; }
  function save() { A.save(); }

  /* ---------- Symbole ---------- */
  var IC = {
    chk: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    air: '<path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/><circle cx="12" cy="12" r="9"/>',
    drone: '<circle cx="5.5" cy="5.5" r="2.5"/><circle cx="18.5" cy="5.5" r="2.5"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/><path d="M7.5 7.5l3 3M16.5 7.5l-3 3M7.5 16.5l3-3M16.5 16.5l-3-3"/><rect x="10" y="10" width="4" height="4" rx="1"/>',
    book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/><path d="M9 8h6"/>',
    flag: '<path d="M5 21V4M5 4h13l-3 4 3 4H5"/>',
    heli: '<path d="M3 6h14M10 6v3M5 13a5 4 0 0 1 5-4h4a4 4 0 0 1 4 4v1H5z"/><path d="M18 13h3M7 18h10M9 14v4M15 14v4"/>',
    pin: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>',
    rain: '<path d="M7 15h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 8a3.5 3.5 0 0 0 1 7z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    temp: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z"/>',
    ice: '<path d="M12 2v20M4.9 7l14.2 10M4.9 17L19.1 7"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    sat: '<path d="M4 20l4-4M9 7l8 8M7 9l3-3 8 8-3 3z"/><path d="M14 4a6 6 0 0 1 6 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
    doc: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 9h6M9 13h6M9 17h4"/>',
    plane: '<path d="M2 16l20-6-20-6 3 6zM5 10h8"/>',
    people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.5 3-6 6-6s6 2.5 6 6M15 14c3 0 6 2 6 5"/>',
    phone: '<path d="M6 3h4l2 5-2.5 1.5a11 11 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    refresh: '<path d="M20 11A8 8 0 1 0 18 17"/><path d="M20 4v7h-7"/>'
  };
  function ic(id, size) {
    var sp = h('span', { class: 'ic', 'aria-hidden': 'true' });
    sp.innerHTML = '<svg viewBox="0 0 24 24" width="' + (size || 22) + '" height="' + (size || 22) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + (IC[id] || '') + '</svg>';
    return sp;
  }

  /* ---------- Aussehen (nutzt die Farben des gewählten Designs) ---------- */
  (function css() {
    if (document.getElementById('drcss')) return;
    var s = document.createElement('style'); s.id = 'drcss';
    s.textContent = [
      '.bigbtn.drone{background:var(--surface);color:inherit;border-color:var(--accent)}',
      '.bigbtn.drone .ic{color:var(--accent)}',
      '.dr{grid-column:1/-1;display:grid;gap:12px;min-width:0}',
      '.drbar{display:flex;gap:8px;align-items:stretch}',
      '.drbar .drpill{flex:1;min-width:0;display:flex;align-items:center;gap:10px;border-radius:12px;padding:8px 12px;border:1px solid var(--line);background:var(--surface);text-align:left;min-height:56px}',
      '.drbar .drpill b{font-family:var(--font-d);font-size:20px;text-transform:uppercase;letter-spacing:.03em;line-height:1.05}',
      '.drbar .drpill small{display:block;font-size:12px;color:var(--muted);font-weight:600}',
      '.drheli{flex:none;display:grid;justify-items:center;align-content:center;gap:0;min-width:96px;border:0;border-radius:12px;background:#d32f2f;color:#fff;font-weight:800;font-size:12px;letter-spacing:.04em;text-transform:uppercase;padding:4px 8px}',
      '.drheli .ic{color:#fff}',
      '.dramp{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;align-items:center;border-radius:14px;padding:14px 16px;border:2px solid var(--line);background:var(--surface)}',
      '.dramp .lamp{grid-row:1/3;width:54px;height:54px;border-radius:50%;background:#9aa0a8;box-shadow:inset 0 -4px 0 rgba(0,0,0,.18)}',
      '.dramp b{font-family:var(--font-d);font-size:28px;text-transform:uppercase;letter-spacing:.03em;line-height:1.05}',
      '.dramp span{font-size:14px;color:var(--muted)}',
      '.dramp.ok{border-color:#2e7d32}.dramp.ok .lamp{background:#2e9d4a}',
      '.dramp.warn{border-color:#e0a100}.dramp.warn .lamp{background:#f2b300}',
      '.dramp.bad{border-color:#d32f2f}.dramp.bad .lamp{background:#d32f2f}',
      '.drlist{display:grid;gap:6px}',
      '.drrow{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;text-align:left;background:var(--surface);border:1px solid var(--line);border-left-width:6px;border-radius:10px;padding:8px 10px;min-height:54px}',
      '.drrow .ic{color:var(--muted)}',
      '.drrow .nm{font-weight:700;line-height:1.2}',
      '.drrow .nm small{display:block;font-weight:500;color:var(--muted);font-size:13px;line-height:1.25;margin-top:2px;overflow-wrap:anywhere}',
      '.drrow .vl{font-family:var(--font-d);font-size:19px;font-weight:700;text-align:right;white-space:nowrap}',
      '.drrow.ok{border-left-color:#2e9d4a}.drrow.warn{border-left-color:#f2b300}.drrow.bad{border-left-color:#d32f2f}.drrow.na{border-left-color:#9aa0a8}',
      '.drrow.bad .vl{color:#d32f2f}',
      '.drdet{margin:-2px 0 6px;padding:8px 12px;border-radius:0 0 10px 10px;background:var(--chip);font-size:14px;line-height:1.4;display:grid;gap:6px}',
      '.drdet a{color:var(--accent);font-weight:600}',
      '.drsec{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:grid;gap:10px;min-width:0}',
      '.drsec h3{margin:0;font-family:var(--font-d);font-size:21px;text-transform:uppercase;letter-spacing:.03em;display:flex;align-items:center;gap:8px}',
      '.drsec h3 .ic{color:var(--accent)}',
      '.drsec .sub{margin:0}',
      '.drgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}',
      '.drgrid .fld input,.drsec .fld input,.drsec .fld select{min-height:48px}',
      '.drinf{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}',
      '.drinf:first-of-type{border-top:0}',
      '.drinf .nm{font-weight:600;line-height:1.25}.drinf .nm small{display:block;color:var(--muted);font-weight:500;font-size:13px}',
      '.drinf .btn{min-height:46px;padding:0 12px}',
      '.drinf .done{background:var(--ok-bg);color:var(--ok);border-color:var(--ok)}',
      '.drfly{display:grid;gap:8px;justify-items:center;text-align:center;border-radius:14px;padding:16px;background:var(--accent);color:var(--accent-fg)}',
      '.drfly .tm{font-family:var(--font-d);font-size:54px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1}',
      '.drfly .btn{background:var(--surface);color:var(--fg);border-color:var(--surface);min-height:60px;font-size:20px;padding:0 28px}',
      '.drstart{width:100%;min-height:76px;font-size:24px;font-family:var(--font-d);text-transform:uppercase;letter-spacing:.04em}',
      '.drtbl{width:100%;border-collapse:collapse;font-size:14px}',
      '.drtbl th,.drtbl td{border-bottom:1px solid var(--line);padding:6px 4px;text-align:left;vertical-align:top}',
      '.drtbl th{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}',
      '.drtbl tr.x td{text-decoration:line-through;color:var(--muted)}',
      '.drwrap{overflow-x:auto}',
      '.drzone{border-left:6px solid #9aa0a8;padding:6px 10px;border-radius:0 8px 8px 0;background:var(--chip)}',
      '.drzone.warn{border-left-color:#f2b300}.drzone.bad{border-left-color:#d32f2f}.drzone.ok{border-left-color:#2e9d4a}',
      '.drzone b{display:block}.drzone span{display:block;font-size:14px;color:var(--muted)}',
      '.drlog{display:grid;gap:4px;font-size:15px}.drlog div{display:grid;grid-template-columns:52px 1fr;gap:8px}.drlog b{font-variant-numeric:tabular-nums}',
      '.drhov{position:fixed;inset:0;z-index:60;background:#b71c1c;color:#fff;display:grid;align-content:center;justify-items:center;gap:18px;padding:24px;text-align:center}',
      '.drhov b{font-family:var(--font-d);font-size:44px;line-height:1.05;text-transform:uppercase}',
      '.drhov p{font-size:19px;max-width:520px;margin:0}',
      '.drhov .btn{min-height:64px;font-size:20px;background:#fff;color:#b71c1c;border-color:#fff;width:min(420px,90vw)}',
      '.drhov .btn.ghost{background:transparent;color:#fff;border-color:#fff}',
      '.drabw{display:grid;gap:8px;padding:10px;border:2px solid #d32f2f;border-radius:12px}',
      '.drnote{font-size:14px;color:var(--muted);margin:0}',
      '.drnfb{flex:none;display:grid;justify-items:center;align-content:center;min-width:84px;border:2px solid #d32f2f;border-radius:12px;background:var(--surface);color:#d32f2f;font-weight:800;font-size:12px;letter-spacing:.04em;text-transform:uppercase;padding:4px 8px}',
      '.drnfb .ic{color:#d32f2f}.drnfb.on{background:#d32f2f;color:#fff}.drnfb.on .ic{color:#fff}',
      '.drnov{position:fixed;inset:0;z-index:60;background:var(--bg);color:var(--fg);overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}',
      '.drnh{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:10px;padding:10px 12px;background:#b71c1c;color:#fff}',
      '.drnh b{flex:1;font-family:var(--font-d);font-size:24px;text-transform:uppercase;letter-spacing:.03em;line-height:1.1}',
      '.drnh .ic{color:#fff}.drnx{background:transparent;border:0;color:#fff;font-size:36px;line-height:1;min-width:52px;min-height:52px}',
      '.drnb{display:grid;gap:12px;padding:14px;max-width:860px;margin:0 auto}',
      '.drnch{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}',
      '.drnch button{display:grid;justify-items:center;align-content:center;gap:6px;min-height:104px;border-radius:12px;border:2px solid #d32f2f;background:var(--surface);color:var(--fg);font-weight:800;font-size:17px;padding:10px;text-align:center}',
      '.drnch button .ic{color:#d32f2f}',
      '.drmsg{width:100%;min-height:200px;font:14px/1.45 var(--font-b);white-space:pre-wrap}',
      '.drcnt{margin-left:auto;font-family:var(--font-b);font-size:15px;font-weight:700;padding:2px 10px;border-radius:999px;background:var(--chip);color:var(--muted);text-transform:none;letter-spacing:0}.drcnt.ok{background:var(--ok-bg);color:var(--ok)}',
      '.drtips{margin:0;padding:0 0 0 18px;text-align:left;font-size:14px;line-height:1.4;display:grid;gap:2px;justify-self:stretch}',
      '.drbar .drpill b{font-size:18px}',
      '.drpers{display:grid;gap:6px;padding-top:8px;border-top:1px solid var(--line)}.drpers:first-child{border-top:0;padding-top:0}',
      '.drsec select{min-height:44px;max-width:100%}',
      '.drsec summary{cursor:pointer;min-height:40px;display:flex;align-items:center}',
      '.drbookbtn{width:100%;min-height:52px;display:flex;align-items:center;justify-content:center;gap:8px}',
      '.drbookbtn.warn{border-color:#e0a100}.drbookbtn.bad{border-color:#d32f2f;color:#d32f2f}',
      /* Schmale Handys (320–400 px): Kopfleiste kompakt, nichts ragt über den Rand */
      '.dr{grid-template-columns:minmax(0,1fr)}',
      '@media (max-width:400px){.drbar{gap:6px}.drheli,.drnfb{min-width:0;padding:4px 6px;font-size:11px;letter-spacing:0}.drbar .drpill{padding:6px 8px;gap:6px}.drbar .drpill b{font-size:15px;overflow-wrap:anywhere}.drbar .drpill .ic{display:none}}',
      '.drrow .vl{white-space:normal;max-width:45vw;overflow-wrap:anywhere}',
      '.drnh{padding-top:calc(10px + env(safe-area-inset-top,0px))}',
      '@media (min-width:900px){.dr.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}.dr.two>.full{grid-column:1/-1}}'
    ].join('\n');
    document.head.append(s);
  })();

  /* ---------- Einstellungen und Grenzwerte ---------- */
  var KT0 = [
    ['Einsatzleitung', ''], ['Leitstelle (RD/FW)', ''], ['Polizei', '110'], ['Flugleitung Jena-Schöngleina', ''],
    ['Flugsicherung / Tower', ''], ['Untere Naturschutzbehörde', ''], ['Notfallmanager Bahn', ''],
    ['BFU – Unfallmeldung (24 h)', '0531 3548-0']
  ];
  function cfg() {
    var s = St(); if (!s.drSet || typeof s.drSet !== 'object') s.drSet = {};
    var c = s.drSet;
    if (!c.lim) c.lim = {};
    var L = c.lim, def = { wind: 12, warn: 9, tmin: -20, tmax: 50, kp: 5, kpw: 4, dusk: 60, vis: 1000, visw: 3000, abl: 45 };
    Object.keys(def).forEach(function (k) { if (typeof L[k] !== 'number' || !isFinite(L[k])) L[k] = def[k]; });
    if (!Array.isArray(c.akkus) || !c.akkus.length) c.akkus = ['A', 'B', 'C', 'D'];
    if (!c.geraet) c.geraet = 'DJI Matrice 4TD';
    if (!Array.isArray(c.kt)) c.kt = KT0.map(function (x) { return { n: x[0], t: x[1] }; });
    return c;
  }
  var GRUND = [['einsatz', 'Einsatz'], ['uebung', 'Übung'], ['amtshilfe', 'Amtshilfe'], ['vorf', 'Vorführung']];
  var TABS = [['check', 'Check', 'chk'], ['luft', 'Luftraum', 'air'], ['flug', 'Flug', 'drone'], ['buch', 'Flugbuch', 'book'], ['ende', 'Ende', 'flag']];
  function curTab() { var t = St().drTab; return TABS.some(function (x) { return x[0] === t; }) ? t : 'check'; }

  /* ---------- Hilfen ---------- */
  function r0(v) { return v == null || !isFinite(v) ? '–' : String(Math.round(v)); }
  function r1(v) { return v == null || !isFinite(v) ? '–' : (Math.round(v * 10) / 10).toFixed(1).replace('.', ','); }
  function dist(a, b) {
    if (!a || !b) return 1e9;
    var R = 6371000, rad = Math.PI / 180, dLa = (b.lat - a.lat) * rad, dLo = (b.lon - a.lon) * rad;
    var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  function dirTxt(deg) { return deg == null ? '' : ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8]; }
  function minNow() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function hm(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  /* Sonnenereignis für einen Zenitwinkel (90,833° = Auf-/Untergang, 96° = bürgerliche Dämmerung), Minuten Ortszeit */
  function sunEv(lat, lon, dt, zen) {
    var rad = Math.PI / 180, n = Math.floor((dt - new Date(dt.getFullYear(), 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dc = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var ch = (Math.cos(zen * rad) - Math.sin(lat * rad) * Math.sin(dc)) / (Math.cos(lat * rad) * Math.cos(dc));
    if (ch > 1) return { rise: 1440, set: 0 }; if (ch < -1) return { rise: 0, set: 1440 };
    var ha = Math.acos(ch) / rad, tz = -dt.getTimezoneOffset();
    return { rise: 720 - 4 * (lon + ha) - eq + tz, set: 720 - 4 * (lon - ha) - eq + tz };
  }
  function getJ(u, ms) {
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, ms || 15000);
    return fetch(u, ctl ? { signal: ctl.signal } : undefined).then(function (r) { clearTimeout(to); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }, function (e) { clearTimeout(to); throw e; });
  }
  function getT(u, ms) {
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, ms || 15000);
    return fetch(u, ctl ? { signal: ctl.signal } : undefined).then(function (r) { clearTimeout(to); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }, function (e) { clearTimeout(to); throw e; });
  }
  function vib(p) { if (St().vib === false) return; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* kein Vibrieren */ } }
  function log(x) { var d = D(); if (!d) return; d.log.push({ t: nowT(), x: x }); }
  function names(arr) { var s = St(); if (!Array.isArray(s.names)) s.names = []; arr.forEach(function (n) { n = String(n || '').trim(); if (n.length > 1 && s.names.map(function (x) { return x.toLowerCase(); }).indexOf(n.toLowerCase()) < 0) s.names.push(n); }); }
  function curFlight() { var d = D(); if (!d) return null; for (var i = d.fl.length - 1; i >= 0; i--) if (!d.fl[i].land && !d.fl[i].x) return d.fl[i]; return null; }
  function ktFind(re) { return cfg().kt.filter(function (k) { return re.test(String(k.n || '')); })[0] || null; }
  /* Neu zeichnen, aber nicht während jemand in ein Feld schreibt (sonst springt der Cursor weg) */
  var SOFT_PEND = false, ARMED = {};
  function soft() {
    if (St().view !== 'drohne') return;
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && document.getElementById('app').contains(a)) {
      if (!SOFT_PEND) { SOFT_PEND = true; a.addEventListener('blur', function () { SOFT_PEND = false; setTimeout(soft, 50); }, { once: true }); } /* nur ein Listener */
      return;
    }
    /* Kurz nach dem ersten Tippen eines „zweimal tippen“-Knopfs nicht neu zeichnen, sonst geht die Bestätigung verloren */
    if (Object.keys(ARMED).some(function (k) { return Date.now() - ARMED[k] < 4000; })) { setTimeout(soft, 1500); return; }
    A.render();
  }
  /* Zweimal tippen zum Bestätigen (für Beenden und Streichen). Der Zustand überlebt ein Neuzeichnen (Schlüssel = Beschriftung). */
  function twice(label, fn, id) {
    return function (ev) {
      var b = ev.currentTarget, k = label + '|' + (id || '') + '|' + (b._o || b.textContent);
      if (!ARMED[k] || Date.now() - ARMED[k] > 4000) {
        ARMED[k] = Date.now(); b._o = b.textContent; b.textContent = label; b.classList.add('armed');
        setTimeout(function () { if (ARMED[k] && Date.now() - ARMED[k] >= 3900) { delete ARMED[k]; if (b.isConnected) { b.textContent = b._o; b.classList.remove('armed'); } } }, 4000); return;
      }
      delete ARMED[k]; fn();
    };
  }

  /* ---------- Einsatz anlegen / öffnen ---------- */
  function fresh() {
    var c = cfg();
    return {
      id: Date.now(), at: new Date().toISOString(),
      f: { datum: A.todayS(), alarm: nowT(), ort: '', slp: '', funk: '', auftrag: '', anf: '', el: '', nr: '' },
      grund: '', team: { ef: '', pil: '', kam: '', lrb: '' },
      fp: { h: 120, r: 500, art: 'VLOS', akku: c.akkus[0] || '' },
      chk: null, ack: {}, info: {}, brief: '', fl: [], cl: {}, cl2: {}, clv: {}, nf: [], log: [{ t: nowT(), x: 'Drohneneinsatz angelegt' }], heli: [], ok: {}
    };
  }
  function open() {
    var s = St();
    if (!s.dr) s.dr = fresh();
    s.view = 'drohne'; s.drTab = s.drTab || 'check';
    save(); A.render();
    try { window.scrollTo(0, 0); } catch (e) { /* kein Scrollen */ }
    if (!s.dr.chk || Date.now() - (s.dr.chk.ms || 0) > 10 * 60000) runCheck(true);
  }
  function setTab(t) {
    St().drTab = t; save(); A.render();
    try { window.scrollTo(0, 0); } catch (e) { /* kein Scrollen */ }
  }
  function swipe(dir) {
    if (!D()) return;
    var i = TABS.map(function (t) { return t[0]; }).indexOf(curTab()) + dir;
    if (i < 0 || i >= TABS.length) return;
    setTab(TABS[i][0]);
  }

  /* ---------- Automatische Prüfung ---------- */
  var DIPUL = 'flughaefen,flugplaetze,kontrollzonen,flugbeschraenkungsgebiete,temporaere_betriebseinschraenkungen,inaktive_temporaere_betriebseinschraenkungen,krankenhaeuser,militaerische_anlagen,justizvollzugsanstalten,polizei,sicherheitsbehoerden,behoerden,diplomatische_vertretungen,internationale_organisationen,industrieanlagen,kraftwerke,umspannwerke,labore,stromleitungen,windkraftanlagen,bahnanlagen,bundesautobahnen,bundesstrassen,binnenwasserstrassen,seewasserstrassen,schifffahrtsanlagen,naturschutzgebiete,nationalparks,ffh-gebiete,vogelschutzgebiete,wohngrundstuecke,freibaeder,modellflugplaetze,haengegleiter';
  var ZN = {
    flughaefen: 'Flughafen', flugplaetze: 'Flugplatz', kontrollzonen: 'Kontrollzone (CTR)', flugbeschraenkungsgebiete: 'Flugbeschränkungsgebiet',
    temporaere_betriebseinschraenkungen: 'Temporäre Betriebseinschränkung', inaktive_temporaere_betriebseinschraenkungen: 'Temporäre Einschränkung (derzeit inaktiv)',
    krankenhaeuser: 'Krankenhaus', militaerische_anlagen: 'Militärische Anlage', justizvollzugsanstalten: 'Justizvollzugsanstalt', polizei: 'Polizei', sicherheitsbehoerden: 'Sicherheitsbehörde', behoerden: 'Behörde',
    diplomatische_vertretungen: 'Diplomatische Vertretung', internationale_organisationen: 'Internationale Organisation', industrieanlagen: 'Industrieanlage', kraftwerke: 'Kraftwerk', umspannwerke: 'Umspannwerk', labore: 'Labor',
    stromleitungen: 'Stromleitung', windkraftanlagen: 'Windkraftanlage', bahnanlagen: 'Bahnanlage', bundesautobahnen: 'Autobahn', bundesstrassen: 'Bundesstraße', binnenwasserstrassen: 'Bundeswasserstraße', seewasserstrassen: 'Seewasserstraße', schifffahrtsanlagen: 'Schifffahrtsanlage',
    naturschutzgebiete: 'Naturschutzgebiet', nationalparks: 'Nationalpark', 'ffh-gebiete': 'FFH-Gebiet', vogelschutzgebiete: 'Vogelschutzgebiet', wohngrundstuecke: 'Wohngrundstücke', freibaeder: 'Freibad', modellflugplaetze: 'Modellflugplatz', haengegleiter: 'Hängegleiter-Gelände'
  };
  var VERKEHR = /^(bahnanlagen|bundesautobahnen|bundesstrassen|binnenwasserstrassen|seewasserstrassen|schifffahrtsanlagen)$/;
  var NATUR = /^(naturschutzgebiete|nationalparks|ffh-gebiete|vogelschutzgebiete)$/;
  /* Bewertung einer Geozone je nach Einsatzgrund (EGRED 2 Kap. 3; FE-88 S. 4) */
  function zoneRule(L, g) {
    var ein = g === 'einsatz' || g === 'amtshilfe' || !g, ueb = g === 'uebung';
    if (L === 'kontrollzonen') return ['bad', 'Flugverkehrskontrollfreigabe der Flugsicherung einholen – gilt auch für BOS. Seit 06.08.2026 gilt das DFS-Zonenmodell für Kontrollzonen (NfL 2026-1-3960): Zone 1 immer Einzelfreigabe. Freigabe unten dokumentieren.'];
    if (L === 'flugbeschraenkungsgebiete') return ['bad', 'ED-R: Genehmigung (BAF bzw. Flugverkehrskontrollstelle) nötig, auch für BOS. ED-P: Flugverbot. Aktivierung über DFS-AIS bzw. AIS-C erfragen (Nummer vorher prüfen und unter Telefonnummern speichern).'];
    if (L === 'inaktive_temporaere_betriebseinschraenkungen') return ['ok', 'Zurzeit nicht aktiv – Zeitraum in dipul prüfen.'];
    if (g === 'vorf') return ['bad', 'Vorführung: keine BOS-Ausnahme – normale Regeln, Genehmigung oder Zustimmung nötig.'];
    if (L === 'temporaere_betriebseinschraenkungen') return [ein ? 'warn' : 'bad', 'Inhalt und Zeitraum in dipul prüfen (z. B. Großveranstaltung oder No-Fly-Zone einer Einsatzstelle).' + (ein ? ' Eigene BOS-NFZ? Dann kein Hindernis.' : '')];
    /* Im BOS-Einsatz gelten die Verbote des § 21h LuftVO nicht (§ 21k); bei Übung gelten sie voll (Zustimmung nötig, sonst Verbot). */
    if (L === 'flugplaetze') return [ein ? 'warn' : 'bad', ein ? 'Flugleitung des Flugplatzes vor, während und nach dem Flug informieren und Betrieb abstimmen (EGRED-Empfehlung; § 21h gilt im Einsatz nicht).' : 'Übung: innerhalb von 1,5 km nur mit ausdrücklicher Zustimmung der Flugleitung (§ 21h Abs. 3 Nr. 1 LuftVO). Zustimmung dokumentieren.'];
    if (L === 'flughaefen') return [ein ? 'warn' : 'bad', ein ? 'Flughafen: Betrieb mit der Flugsicherung / Flugleitung abstimmen (EGRED-Empfehlung). Liegt der Ort in einer Kontrollzone, ist eine Freigabe nötig.' : 'Übung: innerhalb von 1 km und in den An- und Abflugsektoren nur in der Kategorie „speziell“ mit Genehmigung (§ 21h Abs. 3 Nr. 2 LuftVO) – hier nicht üben.'];
    if (L === 'krankenhaeuser') return [ueb ? 'bad' : 'warn', 'Hubschrauberlandeplatz möglich: Leitstelle nach Rettungshubschrauber fragen, Luftraum beobachten. Hubschrauber nähert sich → sofort landen.' + (ueb ? ' Übung: nur mit ausdrücklicher Zustimmung des Betreibers (§ 21h Abs. 3 Nr. 10 LuftVO).' : '')];
    if (L === 'diplomatische_vertretungen') return [ein ? 'warn' : 'bad', ein ? 'Sensibler Bereich: Überflug nur, wenn für den Einsatz nötig. Ggf. Polizei informieren.' : 'Übung: im seitlichen Abstand von 100 m nur mit ausdrücklicher Zustimmung der Vertretung (§ 21h Abs. 3 Nr. 4 LuftVO).'];
    if (/^(militaerische_anlagen|justizvollzugsanstalten|polizei|sicherheitsbehoerden|behoerden|internationale_organisationen)$/.test(L)) return [ein ? 'warn' : 'bad', ein ? 'Sensibler Bereich: Überflug nur wenn nötig, ggf. Stelle informieren.' : 'Übung: nur mit ausdrücklicher Zustimmung der Stelle (§ 21h Abs. 3 LuftVO).'];
    if (/^(industrieanlagen|kraftwerke|umspannwerke|labore)$/.test(L)) return [ueb ? 'bad' : 'warn', 'Mögliche Kompass- und Funkstörungen, Hindernisse. Ggf. Betreiber informieren.' + (ueb ? ' Übung: Überflug nur mit ausdrücklicher Zustimmung des Betreibers (§ 21h Abs. 3 Nr. 3 LuftVO).' : '')];
    if (L === 'stromleitungen') return ['warn', 'Hindernis: Abstand halten, Magnetfeld kann den Kompass stören.'];
    if (L === 'windkraftanlagen') return ['warn', 'Hindernis bis über 200 m Höhe, Verwirbelungen. Abstand halten.'];
    if (/^(binnenwasserstrassen|seewasserstrassen|schifffahrtsanlagen)$/.test(L)) return ['warn', ueb ? 'Übung: Abstand 100 m oder Zustimmung der zuständigen Stelle; Wasserstraße nur auf kürzestem Weg queren, keine Schiffe überfliegen (§ 21h Abs. 3 Nr. 5 LuftVO).' : 'Schiffsverkehr nicht gefährden, keine Schiffe überfliegen.'];
    if (VERKEHR.test(L)) return ['warn', ueb ? 'Übung: Abstand 100 m oder Zustimmung der zuständigen Stelle – oder 1:1-Regel: Flughöhe nicht größer als der seitliche Abstand, mindestens 10 m (§ 21h Abs. 3 Nr. 5 LuftVO).' : 'Verkehr nicht gefährden, Abstand halten.'];
    if (NATUR.test(L)) return [ueb ? 'bad' : 'ok', ueb ? 'Übung: Betrieb nur mit Zustimmung der Naturschutzbehörde bzw. nach Landesrecht (§ 21h Abs. 3 Nr. 6 LuftVO) – für Übungen besser meiden.' : 'Im Einsatz erlaubt. Tiere nicht unnötig stören.'];
    if (L === 'wohngrundstuecke' || L === 'freibaeder') return [ueb ? 'bad' : 'ok', 'Datenschutz: Personen nur aufnehmen, wenn für den Einsatz nötig; Aufnahmen nach Zweck löschen.' + (ueb ? ' Übung: Überflug nur mit ausdrücklicher Zustimmung der Eigentümer bzw. Betreiber (§ 21h Abs. 3 LuftVO) – Gebiet meiden.' : '')];
    if (L === 'modellflugplaetze' || L === 'haengegleiter') return ['warn', 'Luftsportbetrieb möglich – Luftraum beobachten, ggf. Betreiber ansprechen.'];
    return ['warn', 'In dipul prüfen.'];
  }
  function parseDipul(txt) {
    var out = [];
    String(txt || '').split(/Results for FeatureType '/).slice(1).forEach(function (blk) {
      var m = /^de\.dfs\.dipul:([^']+)'/.exec(blk); if (!m) return;
      var L = m[1];
      blk.split(/-{10,}/).slice(1).forEach(function (f) {
        var o = {}; f.split('\n').forEach(function (ln) { var k = /^\s*([A-Za-z_]+)\s*=\s*(.*)$/.exec(ln); if (k) o[k[1]] = k[2]; });
        if (!o.name && !o.type_code) return;
        out.push({ L: L, name: o.name || o.generated_name_DE || '', lo: o.lower_limit_m_agl, up: o.upper_limit_m_agl, upft: o.upper_limit_ft_msl, loft: o.lower_limit_ft_msl, ref: o.legal_ref || '', from: o.valid_from || o.start || '', to: o.valid_to || o.end || '' });
      });
    });
    var seen = {};
    return out.filter(function (z) { var k = z.L + '|' + z.name; if (seen[k]) return false; seen[k] = 1; return true; });
  }
  function dipulQuery(p, rM) {
    var d = Math.max(200, rM) * 1.2 / 111320, dl = Math.max(200, rM) * 1.2 / (111320 * Math.cos(p.lat * Math.PI / 180));
    var L = DIPUL.split(',').map(function (x) { return 'dipul:' + x; }).join(',');
    var u = 'https://uas-betrieb.de/geoservices/dipul/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=' + L + '&QUERY_LAYERS=' + L + '&STYLES=&CRS=EPSG:4326&BBOX=' + (p.lat - d) + ',' + (p.lon - dl) + ',' + (p.lat + d) + ',' + (p.lon + dl) + '&WIDTH=101&HEIGHT=101&I=50&J=50&INFO_FORMAT=text/plain&FEATURE_COUNT=200&BUFFER=42';
    return getT(u, 20000).then(function (t) { if (/ServiceException|Exception/.test(t) && !/Results for|no features/.test(t)) throw new Error('dipul meldet einen Fehler'); return parseDipul(t); });
  }
  var BUSY = null, AGAIN = false;
  function runCheck(force) {
    /* Läuft schon eine Prüfung (z. B. Umkreis geändert): danach gleich noch einmal prüfen */
    if (BUSY) { if (force) AGAIN = true; return BUSY; }
    var d = D(); if (!d) return Promise.resolve();
    var c = cfg(), prev = d.chk || {};
    var ck = { ms: Date.now(), t: nowT(), err: {}, z: prev.z || null, zPos: prev.zPos || null, zMs: prev.zMs || 0, zR: prev.zR || 0, adr: prev.adr || '', elev: prev.elev, adrPos: prev.adrPos || null };
    d.chkBusy = true; A.upd();
    BUSY = A.locate().then(function (L) {
      d.pos = { lat: L.lat, lon: L.lon, acc: L.acc, t: L.t || nowT() };
    }, function (e) {
      ck.err.pos = (e && e.message) || 'Standort nicht ermittelt.';
      if (!d.pos && St().here) d.pos = St().here;
    }).then(function () {
      var p = d.pos;
      if (!p) { ck.err.all = 'Ohne Standort ist keine Prüfung möglich. Standort freigeben oder Ort eintragen.'; return; }
      var la = p.lat.toFixed(4), lo = p.lon.toFixed(4), jobs = [];
      var om = 'https://api.open-meteo.com/v1/forecast?latitude=' + la + '&longitude=' + lo +
        '&current=temperature_2m,relative_humidity_2m,dew_point_2m,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,visibility,cape,lightning_potential,freezing_level_height,cloud_cover,is_day' +
        '&hourly=wind_speed_80m,wind_speed_120m,wind_direction_120m,cloud_base&minutely_15=precipitation,wind_gusts_10m,wind_speed_10m,lightning_potential&forecast_minutely_15=8&forecast_hours=3&wind_speed_unit=ms&timezone=auto';
      jobs.push(getJ(om).then(function (j) {
        var cu = j.current || {}, H = j.hourly || {}, M = j.minutely_15 || {};
        var hi = Math.max(0, (H.time || []).indexOf(String(cu.time || '').slice(0, 13) + ':00'));
        var mx = function (a) { return (a || []).reduce(function (m, v) { return v != null && v > m ? v : m; }, 0); };
        ck.wx = {
          t: String(cu.time || '').slice(11, 16), temp: cu.temperature_2m, rh: cu.relative_humidity_2m, dew: cu.dew_point_2m, pr: cu.precipitation, code: cu.weather_code,
          ws: cu.wind_speed_10m, wg: cu.wind_gusts_10m, wd: cu.wind_direction_10m, vis: cu.visibility, cape: cu.cape, lpi: cu.lightning_potential, frz: cu.freezing_level_height, cc: cu.cloud_cover, day: cu.is_day,
          w80: (H.wind_speed_80m || [])[hi], w120: (H.wind_speed_120m || [])[hi], wd120: (H.wind_direction_120m || [])[hi], cb: (H.cloud_base || [])[hi],
          w120max: mx(H.wind_speed_120m), gMax: mx(M.wind_gusts_10m), prSum: (M.precipitation || []).reduce(function (s, v) { return s + (v || 0); }, 0), lpiMax: mx(M.lightning_potential)
        };
      }, function (e) { ck.err.wx = 'Wetter nicht abrufbar (' + e.message + ').'; }));
      jobs.push(getJ('https://api.brightsky.dev/alerts?lat=' + la + '&lon=' + lo).then(function (j) {
        ck.al = (j.alerts || []).map(function (a) { return { ev: a.event_de || '', hl: a.headline_de || '', sev: a.severity || '', on: a.onset || '', ex: a.expires || '', desc: a.description_de || '', ins: a.instruction_de || '' }; });
        ck.gem = j.location ? [j.location.name_short || j.location.name, j.location.district].filter(Boolean).join(', ') : '';
      }, function (e) { ck.err.al = 'DWD-Warnungen nicht abrufbar (' + e.message + ').'; }));
      jobs.push(getJ('https://api.brightsky.dev/radar?lat=' + la + '&lon=' + lo + '&distance=10000&format=plain').then(function (j) {
        var R = j.radar || [], mx = 0, last = R[R.length - 1];
        R.forEach(function (fr) { (fr.precipitation_5 || []).forEach(function (row) { row.forEach(function (v) { if (v > mx) mx = v; }); }); });
        var nowMx = 0; if (last) (last.precipitation_5 || []).forEach(function (row) { row.forEach(function (v) { if (v > nowMx) nowMx = v; }); });
        ck.rad = { mx: mx / 100, now: nowMx / 100, t: last ? String(last.timestamp || '') : '' };
      }, function (e) { ck.err.rad = 'Regenradar nicht abrufbar (' + e.message + ').'; }));
      jobs.push(Promise.all([
        getJ('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json'),
        getJ('https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json').catch(function () { return []; })
      ]).then(function (r) {
        var a = r[0] || [], last = a[a.length - 1] || {}, now = Date.now(), fmax = null;
        (r[1] || []).forEach(function (x) {
          if (!x || typeof x !== 'object' || x.observed === 'observed') return;
          var tt = Date.parse(String(x.time_tag) + 'Z'); if (!(tt > now - 3 * 3600000 && tt < now + 9 * 3600000)) return;
          if (fmax == null || x.kp > fmax) fmax = x.kp;
        });
        ck.kp = { now: +(last.Kp != null ? last.Kp : last.kp), t: last.time_tag || '', fc: fmax };
      }, function (e) { ck.err.kp = 'Kp-Index nicht abrufbar (' + e.message + ').'; }));
      var rM = (d.fp && d.fp.r) || 500;
      if (force || !ck.z || dist(ck.zPos, p) > 150 || Date.now() - ck.zMs > 30 * 60000 || ck.zR !== rM) {
        jobs.push(dipulQuery(p, rM).then(function (z) { ck.z = z; ck.zPos = { lat: p.lat, lon: p.lon }; ck.zMs = Date.now(); ck.zR = rM; ck.zT = nowT(); }, function (e) {
          ck.err.z = 'Luftraum (dipul) nicht abrufbar (' + e.message + ').';
          /* Alte Zonen gelten nicht für einen neuen Standort oder Umkreis – dann verwerfen statt „frei“ zu zeigen */
          if (!ck.zPos || dist(ck.zPos, p) > 150 || ck.zR !== rM) { ck.z = null; ck.zPos = null; ck.zMs = 0; }
        }));
      }
      if (!ck.adr || dist(ck.adrPos, p) > 100) {
        jobs.push(getJ('https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=de&lat=' + la + '&lon=' + lo).then(function (j) {
          var a = j.address || {}, str = [a.road || a.pedestrian || a.path || a.footway || '', a.house_number || ''].join(' ').trim();
          var ort = a.village || a.town || a.city || a.municipality || a.hamlet || '';
          ck.adr = [str, ort].filter(Boolean).join(', ') || j.display_name || ''; ck.adrPos = { lat: p.lat, lon: p.lon };
        }, function () { /* Adresse ist nur Zusatz */ }));
        jobs.push(getJ('https://api.open-meteo.com/v1/elevation?latitude=' + la + '&longitude=' + lo).then(function (j) { ck.elev = (j.elevation || [])[0]; }, function () { /* Höhe ist nur Zusatz */ }));
      }
      return Promise.all(jobs);
    }).then(function () {
      var d2 = D(); if (!d2 || d2.id !== d.id) return;
      if (ck.adr && !String(d2.f.ort || '').trim()) d2.f.ort = ck.adr;
      var before = d2.chk ? evaluate(d2).lvl : null;
      d2.chk = ck; d2.chkBusy = false; delete d2.chkErr;
      var ev = evaluate(d2);
      if (before && rank(ev.lvl) > rank(before)) {
        var why = ev.items.filter(function (i) { return i.st === ev.lvl; }).map(function (i) { return i.name; }).join(', ');
        log('Prüfung ' + ck.t + ': verschlechtert auf ' + LVL[ev.lvl][0] + ' (' + why + ')');
        A.toast('Achtung: Freigabe jetzt ' + LVL[ev.lvl][0] + ' – ' + why, null, 9000);
        vib([400, 150, 400, 150, 400]);
      } else if (!before) log('Prüfung ' + ck.t + ': ' + LVL[ev.lvl][0]);
      save();
    }).catch(function (e) { var d2 = D(); if (d2) { d2.chkBusy = false; d2.chkErr = (e && e.message) || 'Prüfung fehlgeschlagen'; } })
      .then(function () { BUSY = null; soft(); if (AGAIN) { AGAIN = false; runCheck(true); } });
    if (force) soft();
    return BUSY;
  }
  var LVL = { ok: ['Grün', 'Flug freigegeben'], warn: ['Gelb', 'Flug mit Auflagen'], bad: ['Rot', 'Kein Flug'], na: ['Grau', 'Prüfung läuft'] };
  function rank(l) { return { na: 0, ok: 1, warn: 2, bad: 3 }[l] || 0; }

  /* Bewertung aller Punkte: [id, Name, Wert, Status, Erklärung, Symbol, Aktion] */
  function evaluate(d) {
    var c = cfg(), L = c.lim, ck = d.chk, it = [], w = ck && ck.wx, add = function (o) { it.push(o); };
    var g = d.grund;
    add({ id: 'grund', icon: 'doc', name: 'Einsatzgrund', val: g ? (grundTxt(g) || g) : 'wählen', st: !g ? 'warn' : g === 'vorf' ? 'warn' : 'ok',
      det: !g ? 'Zuerst wählen: Im Einsatz gelten die BOS-Ausnahmen (Art. 2 Abs. 3 lit. a VO (EU) 2018/1139 und § 21k LuftVO). Bei Übung volle Risikobewertung, bei Vorführung keine Ausnahme.' :
        g === 'uebung' ? 'Übung: Risiko- und Sicherheitsbewertung vor dem Flug, 1:1-Regel an Verkehrswegen, betroffene Stellen informieren (FE-88, EGRED 3.2).' :
        g === 'vorf' ? 'Vorführung / Tag der offenen Tür: keine BOS-Ausnahmen – es gelten die normalen EU- und nationalen Regeln (FE-88 S. 4).' :
        g === 'amtshilfe' ? 'Amtshilfe: rechtliche Zulässigkeit prüfen. Bei Strafverfolgung (z. B. Suche nach flüchtigen Tätern) raten DFV/AGBF vom Einsatz ab. Verschwiegenheit beachten.' :
        'Einsatz (Brandbekämpfung, Rettung, Katastrophenschutz): EU-Drohnenregeln gelten nicht (Art. 2 Abs. 3 lit. a VO (EU) 2018/1139). § 21k LuftVO (unter 25 kg): keine Betriebsgenehmigung, keine Fernidentifizierungspflicht, die Verbote des § 21h gelten nicht. Kontrollzonen und Flugbeschränkungsgebiete bleiben freigabepflichtig.' });
    var p = d.pos;
    add({ id: 'pos', icon: 'pin', name: 'Standort', val: p ? '±' + r0(p.acc) + ' m' : 'fehlt', st: !p ? 'bad' : p.acc > 100 ? 'warn' : 'ok',
      det: p ? [(ck && ck.adr) || d.f.ort || '', p.lat.toFixed(5) + ', ' + p.lon.toFixed(5) + ' (GPS ' + (p.t || '') + ' Uhr)', ck && ck.elev != null ? 'Geländehöhe ' + r0(ck.elev) + ' m ü. NN' : ''].filter(Boolean).join('\n') : ((ck && ck.err.pos) || 'Standort noch nicht ermittelt.') });
    if (!ck && d.chkErr && !d.chkBusy) add({ id: 'err', icon: 'warn', name: 'Prüfung', val: 'fehlgeschlagen', st: 'bad', det: d.chkErr + ' – „Neu prüfen“ tippen.' });
    if (!ck) return { items: it, lvl: it.some(function (x) { return x.st === 'bad'; }) ? 'bad' : 'na' };
    if (ck.err.all) { add({ id: 'err', icon: 'warn', name: 'Prüfung', val: 'nicht möglich', st: 'bad', det: ck.err.all }); }
    if (w) {
      var wmax = Math.max(w.ws || 0, w.w120 || 0, w.w80 || 0), wNo = w.ws == null || w.w120 == null || isNaN(w.ws) || isNaN(w.w120);
      add({ id: 'wind', icon: 'wind', name: 'Wind 10 m / 120 m', val: r1(w.ws) + ' / ' + r1(w.w120) + ' m/s', st: wmax > L.wind ? 'bad' : (wmax >= L.warn || wNo) ? 'warn' : 'ok',
        det: 'Boden (10 m): ' + r1(w.ws) + ' m/s aus ' + dirTxt(w.wd) + ' · 80 m: ' + r1(w.w80) + ' m/s · 120 m: ' + r1(w.w120) + ' m/s aus ' + dirTxt(w.wd120) + '\nGrenze ' + c.geraet + ': ' + L.wind + ' m/s (gelb ab ' + L.warn + ').\nNotlandeplatz auf der windabgewandten Seite (Richtung ' + dirTxt(w.wd == null ? null : (w.wd + 180) % 360) + ') festlegen.' });
      add({ id: 'gust', icon: 'wind', name: 'Böen', val: r1(w.wg) + ' m/s', st: w.wg > L.wind ? 'bad' : w.wg >= L.warn ? 'warn' : 'ok', det: 'Böen am Boden jetzt ' + r1(w.wg) + ' m/s (' + r0(w.wg * 3.6) + ' km/h).' });
      var trW = w.gMax > L.wind || (w.w120max || 0) > L.wind, trR = w.prSum > 0.2, trL = w.lpiMax > 0;
      add({ id: 'trend', icon: 'refresh', name: 'Nächste 2 Stunden', val: trL ? 'Gewitter möglich' : trW ? 'Böen ' + r1(w.gMax) : trR ? 'Niederschlag' : 'stabil', st: trL ? 'bad' : (trW || trR) ? 'warn' : 'ok',
        det: 'Höchste Böe ' + r1(w.gMax) + ' m/s, Wind 120 m bis ' + r1(w.w120max) + ' m/s, Niederschlag ' + r1(w.prSum) + ' mm' + (trL ? ', Blitzgefahr' : '') + '. Wird während des Einsatzes regelmäßig neu geprüft.' });
      var heavy = [65, 67, 75, 82, 86].indexOf(w.code) >= 0, rr = ck.rad;
      add({ id: 'rain', icon: 'rain', name: 'Niederschlag / Radar', val: w.pr > 0 ? r1(w.pr) + ' mm' : rr && rr.mx > 0 ? 'trocken, Schauer in 10 km' : 'trocken', st: heavy ? 'bad' : (w.pr > 0 || (rr && rr.now > 0)) ? 'warn' : 'ok',
        det: 'Am Standort: ' + r1(w.pr) + ' mm. Regenradar 10 km: ' + (rr ? (rr.mx > 0 ? 'Niederschlag in der letzten Stunde (max. ' + r1(rr.mx) + ' mm / 5 min)' : 'kein Niederschlag') : (ck.err.rad || 'nicht geladen')) + '.\nMatrice 4TD: IP55 – leichter Regen möglich, bei Starkregen, Schnee und Eis nicht fliegen.' });
      var thunder = w.code >= 95 || w.lpi > 0, dwdTh = (ck.al || []).some(function (a) { return /GEWITTER/i.test(a.ev); });
      add({ id: 'storm', icon: 'bolt', name: 'Gewitter', val: thunder || dwdTh ? 'Gefahr' : w.cape > 800 ? 'möglich' : 'keine', st: thunder || dwdTh ? 'bad' : w.cape > 800 ? 'warn' : 'ok',
        det: 'Blitzpotenzial ' + r0(w.lpi) + ' J/kg, CAPE ' + r0(w.cape) + ' J/kg' + (dwdTh ? ', DWD warnt vor Gewitter' : '') + '. Bei Gewitter nicht fliegen.' });
      add({ id: 'temp', icon: 'temp', name: 'Temperatur', val: r0(w.temp) + ' °C', st: (w.temp < L.tmin || w.temp > L.tmax) ? 'bad' : (w.temp < L.tmin + 5 || w.temp > L.tmax - 5) ? 'warn' : 'ok',
        det: 'Betrieb ' + c.geraet + ': ' + L.tmin + ' bis ' + L.tmax + ' °C.' + (w.temp < 5 ? ' Kälte: Akkus warm halten (vorwärmen), kürzere Flugzeit, Akkuwarnung früher setzen.' : '') });
      var frz = [56, 57, 66, 67].indexOf(w.code) >= 0, spread = w.temp != null && w.dew != null ? w.temp - w.dew : 9, icy = w.temp != null && w.temp <= 3 && w.temp >= -12 && (spread <= 2.5 || w.pr > 0 || w.code === 45 || w.code === 48);
      add({ id: 'ice', icon: 'ice', name: 'Vereisung', val: frz ? 'Eisregen' : icy ? 'möglich' : 'gering', st: frz ? 'bad' : icy ? 'warn' : 'ok',
        det: 'Temperatur ' + r1(w.temp) + ' °C, Taupunkt ' + r1(w.dew) + ' °C (Abstand ' + r1(spread) + ' K), Luftfeuchte ' + r0(w.rh) + ' %, Nullgradgrenze ' + r0(w.frz) + ' m. Bei Vereisung an Propellern sofort landen.' });
      var fog = w.code === 45 || w.code === 48, lowCb = w.cb != null && w.cb < ((d.fp && d.fp.h) || 120) + 30;
      add({ id: 'vis', icon: 'eye', name: 'Sicht / Wolken', val: w.vis != null ? (w.vis >= 10000 ? '> 10 km' : r1(w.vis / 1000) + ' km') : '–', st: w.vis != null && w.vis < L.vis ? 'bad' : (fog || (w.vis != null && w.vis < L.visw) || lowCb) ? 'warn' : 'ok',
        det: 'Sichtweite ' + (w.vis != null ? r0(w.vis) + ' m' : 'unbekannt') + (fog ? ', Nebel' : '') + (w.cb != null ? ', Wolkenuntergrenze ca. ' + r0(w.cb) + ' m' : '') + '. Sichtflug (VLOS): Drohne und andere Luftfahrzeuge müssen sicher erkennbar sein.' });
    } else add({ id: 'wx', icon: 'wind', name: 'Wetter', val: 'fehlt', st: 'warn', det: ck.err.wx || 'Noch nicht geladen.', links: [['DWD', 'https://www.dwd.de'], ['UAV Forecast', 'https://www.uavforecast.com']] });
    var al = ck.al || [], sev = al.some(function (a) { return /severe|extreme/i.test(a.sev) || /STURM|ORKAN|GEWITTER|UNWETTER/i.test(a.ev); }) ? 'bad' : al.length ? 'warn' : 'ok';
    add({ id: 'dwd', icon: 'warn', name: 'DWD-Warnungen', val: ck.al ? (al.length ? al.map(function (a) { return a.ev.charAt(0) + a.ev.slice(1).toLowerCase(); }).join(', ') : 'keine') : '–', st: ck.al ? sev : 'warn',
      det: ck.al ? (al.length ? al.map(function (a) { return a.hl + ' (' + String(a.on).slice(11, 16) + '–' + String(a.ex).slice(8, 10) + '.' + String(a.ex).slice(5, 7) + '. ' + String(a.ex).slice(11, 16) + ' UTC)' + (a.desc ? ': ' + a.desc : ''); }).join('\n') : 'Keine amtlichen Warnungen für ' + (ck.gem || 'den Standort') + '.') : (ck.err.al || 'Nicht geladen.') });
    /* fehlende Kp-Werte nicht als 0 (grün) werten, sondern gelb */
    var kp = ck.kp, kpOk = kp && kp.now != null && !isNaN(kp.now), kv = kpOk ? Math.max(kp.now, (kp.fc == null || isNaN(kp.fc)) ? 0 : kp.fc) : null;
    add({ id: 'kp', icon: 'sat', name: 'Kp-Index (GPS)', val: kp ? r1(kp.now) + (kp.fc != null ? ' / ' + r1(kp.fc) : '') : '–', st: kv == null ? 'warn' : kv >= L.kp ? 'bad' : kv >= L.kpw ? 'warn' : 'ok',
      det: kp ? 'Aktuell ' + r1(kp.now) + ', Vorhersage nächste Stunden bis ' + r1(kp.fc) + '. Ab Kp ' + L.kp + ' gestörtes GPS/GNSS möglich – Positionshaltung und Heimkehr unsicher (gelb ab ' + L.kpw + ').' : (ck.err.kp || 'Nicht geladen.') });
    if (p) {
      var now = new Date(), nm = minNow(), su = sunEv(p.lat, p.lon, now, 90.833), cv = sunEv(p.lat, p.lon, now, 96);
      var night = nm >= cv.set || nm < cv.rise, toDusk = cv.set - nm;
      add({ id: 'sun', icon: 'sun', name: 'Tageslicht', val: night ? 'Nacht' : 'Dämmerung ' + hm(cv.set), st: night ? 'warn' : toDusk < L.dusk ? 'warn' : 'ok',
        det: 'Sonnenaufgang ' + hm(su.rise) + ', Sonnenuntergang ' + hm(su.set) + ', bürgerliche Dämmerung ' + hm(cv.rise) + ' – ' + hm(cv.set) + ' Uhr.' + (night ? '\nNachtflug: Lage der Drohne muss sicher erkennbar sein, Positionslichter / grünes Blinklicht für die bemannte Luftfahrt, Start- und Landeplatz blendfrei ausleuchten. Bei Lichtausfall sofort Notverfahren (EGRED 3.1.2.5).' : toDusk < L.dusk ? '\nNoch ' + Math.round(toDusk) + ' min bis zur Dunkelheit.' : '') });
    }
    var z = ck.z, zr = zoneEval(d), zOld = !!(z && ck.err.z);
    add({ id: 'zone', icon: 'air', name: 'Luftraum / Geozonen', val: z ? (zOld ? 'alter Stand ' + (ck.zT || '') : z.length ? zr.n + ' Treffer' : 'frei') : '–', st: z ? (zOld && rank(zr.st) < rank('warn') ? 'warn' : zr.st) : 'warn', tab: 'luft',
      det: (zOld ? ck.err.z + ' Angezeigt ist die letzte erfolgreiche Abfrage von ' + (ck.zT || ck.t) + ' Uhr – neu prüfen.\n' : '') + (z ? (z.length ? zr.list.map(function (x) { return ZN[x.L] + (x.name ? ' ' + x.name : ''); }).join(', ') + '\nDetails und Maßnahmen im Bereich Luftraum.' : 'Keine Geozonen im Umkreis von ' + ck.zR + ' m (dipul, Stand ' + (ck.zT || ck.t) + ').') : (ck.err.z || 'Noch nicht geladen.')) });
    var ak = d.ack || {};
    add({ id: 'notam', icon: 'doc', name: 'NOTAM (DFS)', val: ak.notam ? 'geprüft ' + ak.notam : 'prüfen', st: ak.notam ? 'ok' : 'warn', ack: 'notam',
      det: 'Automatisch nicht abrufbar (Anmeldung nötig). Im DFS-AIS die NOTAM für den Bereich prüfen, dann „geprüft“ tippen.', links: [['DFS AIS Pilotservice', 'https://ais.dfs.de/pilotservice/home.jsp'], ['dipul Karte', 'https://maptool-dipul.dfs.de/?language=de']] });
    add({ id: 'traffic', icon: 'plane', name: 'Luftverkehr', val: ak.traffic ? 'geprüft ' + ak.traffic : 'prüfen', st: ak.traffic ? 'ok' : 'warn', ack: 'traffic',
      det: 'Rettungs- und Polizeihubschrauber? Karte öffnen (zeigt den Standort), Leitstelle fragen. Hubschrauber nähert sich → Drohne sofort landen (EGRED 5.3.3).',
      links: p ? [['ADS-B Karte', 'https://globe.adsbexchange.com/?lat=' + p.lat.toFixed(4) + '&lon=' + p.lon.toFixed(4) + '&zoom=11'], ['Flightradar24', 'https://www.flightradar24.com/' + p.lat.toFixed(2) + ',' + p.lon.toFixed(2) + '/11']] : [] });
    var t = d.team || {}, nTeam = ['ef', 'pil', 'kam', 'lrb'].filter(function (k) { return String(t[k] || '').trim(); }).length;
    add({ id: 'team', icon: 'people', name: 'Team', val: nTeam + ' von 4', st: !String(t.pil || '').trim() || !String(t.lrb || '').trim() ? 'warn' : 'ok', tab: 'flug',
      det: 'Mindestens: Einheitsführer, Pilot, Kameraführer/Luftbildauswerter, Luftraumbeobachter (FE-88). Pilot und Luftraumbeobachter sind Pflicht für den sicheren Flug.' });
    var inf = infoList(d), open = inf.filter(function (x) { return x.must && !d.info[x.k]; });
    add({ id: 'info', icon: 'phone', name: 'Informiert', val: open.length ? open.length + ' offen' : 'alle', st: open.some(function (x) { return x.must === 2; }) ? 'bad' : open.length ? 'warn' : 'ok', tab: 'luft',
      det: open.length ? 'Noch offen: ' + open.map(function (x) { return x.n; }).join(', ') : 'Alle nötigen Stellen sind informiert.' });
    var pil = String(t.pil || '').trim().toLowerCase(), pers = stam().pers, strict = !!d.grund && d.grund !== 'einsatz';
    var mine = fristen().filter(function (x) { return x.st !== 'ok' && (x.kind === 'vers' || x.kind === 'lock' || x.kind === 'pruef' || (x.kind === 'akku' && x.a === (d.fp || {}).akku) || (pil && String(x.who).toLowerCase() === pil)); });
    var known = !pil || pers.some(function (q) { return String(q.n || '').trim().toLowerCase() === pil; });
    add({ id: 'frist', icon: 'book', name: 'Nachweise und Fristen', val: mine.length ? mine.length + ' offen' : !known ? 'Pilot fehlt' : 'in Ordnung',
      st: mine.some(function (x) { return x.st === 'bad' && (x.kind === 'vers' || x.kind === 'lock' || (strict && (x.kind === 'lic' || x.kind === 'unt'))); }) ? 'bad' : (mine.length || !known) ? 'warn' : 'ok', tab: 'buch',
      det: (mine.length ? mine.map(function (x) { return x.who + ': ' + x.what + ' – ' + x.txt; }).join('\n') : 'Versicherung, Prüfung, Akku und Nachweise des Piloten sind in Ordnung.') +
        (!known ? '\nPilot „' + t.pil + '“ steht noch nicht in den Stammdaten (Bereich Flugbuch).' : '') +
        (strict ? '\nBei Übung und Vorführung gelten die EU-Regeln: gültiger Kompetenznachweis nötig.' : '\nIm Einsatz gilt die BOS-Ausnahme von den EU-Regeln; Nachweise trotzdem aktuell halten. Ohne gültige Haftpflichtversicherung nicht fliegen.') });
    /* Pilot fit? (FE-88) */
    add({ id: 'fit', icon: 'people', name: 'Pilot fit', val: ak.fit ? 'bestätigt ' + ak.fit : 'bestätigen', st: ak.fit ? 'ok' : 'warn', ack: 'fit',
      det: 'Kein Alkohol, keine Medikamente oder Drogen, die die Fähigkeit beeinträchtigen; ausgeruht, nicht krank; bei langen Einsätzen Ablösung des Piloten geplant (FE-88). Dann „Geprüft“ tippen.' });
    /* Übung / Vorführung: EU-Regeln (offene Kategorie) */
    if (strict && d.grund !== 'amtshilfe') add({ id: 'eu', icon: 'doc', name: 'EU-Regeln (Übung)', val: ak.eu ? 'geprüft ' + ak.eu : 'prüfen', st: ak.eu ? 'ok' : 'warn', ack: 'eu',
      det: 'Bei Übung und Vorführung gelten VO (EU) 2019/947 und § 21h LuftVO:\n• Betreiber-Registrierungsnummer (e-ID) am Gerät angebracht und im Gerät hinterlegt\n• Fernidentifizierung (Remote ID) eingeschaltet\n• Unterkategorie A1/A2/A3 passt zur Klassenkennzeichnung (C-Klasse) des Geräts\n• höchstens 120 m über Grund\n• Abstand zu unbeteiligten Personen (A2: 30 m, im Langsamflug 5 m; A3: 150 m zu Wohn-, Gewerbe-, Erholungsgebieten)\n• Risikobewertung schriftlich (FE-88)' });
    /* Wichtige Telefonnummern hinterlegt? (für Notfall und Fly-away sofort nötig) */
    var ktMiss = [['Leitstelle', /Leitstelle/i], ['Flugsicherung / Tower', /Flugsicherung|Tower/i]].filter(function (x) { var k = ktFind(x[1]); return !k || !String(k.t || '').trim(); }).map(function (x) { return x[0]; });
    if (ktMiss.length) add({ id: 'kt', icon: 'phone', name: 'Telefonnummern', val: ktMiss.length + ' fehlen', st: 'warn',
      det: 'Nicht hinterlegt: ' + ktMiss.join(', ') + '. Im Notfall (Fly-away) werden sie sofort gebraucht. Eintragen unter „Grenzwerte, Akkus und Telefonnummern“.' });
    var lvl = it.some(function (i) { return i.st === 'bad'; }) ? 'bad' : it.some(function (i) { return i.st === 'warn'; }) ? 'warn' : 'ok';
    return { items: it, lvl: lvl };
  }
  function zoneEval(d) {
    var z = (d.chk && d.chk.z) || [], st = 'ok', list = [];
    z.forEach(function (x) { var r = zoneRule(x.L, d.grund); x.st = r[0]; x.why = r[1]; if (rank(r[0]) > rank(st)) st = r[0]; list.push(x); });
    list.sort(function (a, b) { return rank(b.st) - rank(a.st); });
    return { st: st, list: list, n: list.length };
  }
  /* Wer muss informiert werden? must: 1 = vor dem Start, 2 = Freigabe zwingend */
  function infoList(d) {
    var z = (d.chk && d.chk.z) || [], has = function (re) { return z.filter(function (x) { return re.test(x.L); }); }, out = [];
    out.push({ k: 'el', n: 'Einsatzleitung', s: 'Vor dem Start: voraussichtliche Flugdauer und Flugbereich (EGRED 5.3.1)', must: 1, kt: /Einsatzleitung/i, txt: 'start' });
    out.push({ k: 'lst', n: 'Leitstelle (RD/FW)', s: 'Drohnenflug melden – wegen Rettungshubschrauber', must: 1, kt: /Leitstelle/i });
    has(/^kontrollzonen$/).forEach(function (x) { out.push({ k: 'ctr:' + x.name, n: 'Flugsicherung: ' + x.name, s: 'Flugverkehrskontrollfreigabe einholen und dokumentieren', must: 2, kt: /Flugsicherung|Tower/i }); });
    has(/^flugbeschraenkungsgebiete$/).forEach(function (x) { out.push({ k: 'edr:' + x.name, n: 'Genehmigung: ' + x.name, s: 'BAF bzw. Flugverkehrskontrollstelle; Freigabe dokumentieren', must: 2, kt: /Flugsicherung|Tower/i }); });
    has(/^(flughaefen|flugplaetze)$/).forEach(function (x) { out.push({ k: 'fp:' + x.name, n: 'Flugleitung ' + x.name, s: d.grund === 'uebung' ? 'Zustimmung einholen (§ 21h Abs. 3 Nr. 1 LuftVO)' : 'Betrieb abstimmen (EGRED-Empfehlung)', must: d.grund === 'einsatz' || d.grund === 'amtshilfe' ? 1 : 2, kt: new RegExp('Flugleitung|' + (String(x.name).split(/[-\s/]/)[0].replace(/[^\wÄÖÜäöüß]/g, '') || 'Flugleitung'), 'i') }); });
    if (has(/^militaerische_anlagen$/).length) out.push({ k: 'mil', n: 'Militärische Einrichtung', s: 'Bei Flugbetrieb dort informieren', must: 1, kt: /Militär/i });
    if (d.grund === 'amtshilfe' || has(/^(polizei|justizvollzugsanstalten)$/).length) out.push({ k: 'pol', n: 'Polizei', s: 'Absprache zum Drohnenflug', must: 1, kt: /Polizei/i });
    if (d.grund === 'uebung') {
      if (has(/^bahnanlagen$/).length) out.push({ k: 'bahn', n: 'Bahn (Notfallmanager)', s: 'Übung an Bahnanlage', must: 1, kt: /Bahn/i });
      if (has(NATUR).length) out.push({ k: 'nsg', n: 'Naturschutzbehörde', s: 'Übung im Schutzgebiet', must: 1, kt: /Natur/i });
      if (has(/^(bundesautobahnen|bundesstrassen)$/).length) out.push({ k: 'str', n: 'Straßenbaulastträger', s: 'Übung an Bundesstraße/Autobahn', must: 1, kt: /Straße|Autobahn/i });
    }
    return out;
  }

  /* ---------- Gemeinsame Leiste oben: Ampel · Flug · Hubschrauber ---------- */
  function topBar(d, ev) {
    var f = curFlight(), bar = h('div', { class: 'drbar' });
    var l = d.chkBusy && !d.chk ? 'na' : ev.lvl;
    bar.append(h('button', { type: 'button', class: 'drpill', onclick: function () { setTab('check'); } },
      h('span', { class: 'dramp ' + l, style: 'padding:0;border:0;background:transparent;display:block' }, h('span', { class: 'lamp', style: 'display:block;width:30px;height:30px' })),
      h('span', null, h('small', { text: f ? 'Flug ' + f.n + ' läuft seit ' + f.start : 'Freigabe' + (d.chk ? ' · ' + d.chk.t : '') }), h('b', { text: f ? 'Flug läuft' : LVL[l][1] }))));
    bar.append(h('button', { type: 'button', class: 'drheli', onclick: heli, 'aria-label': 'Hubschrauber nähert sich – sofort landen' }, ic('heli', 30), h('span', { text: 'Hubschrauber' })));
    var oi = nfOpenIdx();
    bar.append(h('button', { type: 'button', class: 'drnfb' + (oi >= 0 ? ' on' : ''), onclick: function () { nfShow(oi >= 0 ? oi : null); }, 'aria-label': 'Notfall-Assistent' }, ic('warn', 28), h('span', { text: oi >= 0 ? 'Notfall läuft' : 'Notfall' })));
    return bar;
  }
  function heli() {
    var d = D(); if (!d) return;
    var f = curFlight();
    d.heli.push({ t: nowT(), fl: f ? f.n : null });
    log('Hubschrauber gemeldet' + (f ? ' während Flug ' + f.n + ' – Drohne landen' : ''));
    save(); vib([600, 200, 600, 200, 600]);
    var ov = h('div', { class: 'drhov', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': 'Hubschrauber – sofort landen' },
      ic('heli', 72), h('b', { text: f ? 'Sofort landen!' : 'Nicht starten!' }),
      h('p', { text: 'Rettungs- oder Polizeihubschrauber nähert sich. Drohne sofort landen und am Boden lassen, bis eine Absprache mit dem Hubschrauber bzw. der Leitstelle erfolgt ist (EGRED 5.3.3).' }),
      f ? h('button', { type: 'button', class: 'btn', onclick: function () { land(f, 'Landung wegen Hubschrauber'); close(); } }, 'Drohne ist gelandet') : null,
      h('button', { type: 'button', class: 'btn ghost', onclick: function () { log('Absprache mit Hubschrauber / Leitstelle erfolgt – Flugbetrieb fortgesetzt'); save(); close(); } }, 'Absprache erfolgt – weiter'),
      h('button', { type: 'button', class: 'btn ghost', onclick: close }, 'Schließen'));
    function close() { ov.remove(); document.body.classList.remove('setopen'); A.render(); }
    document.body.append(ov); document.body.classList.add('setopen');
  }

  /* ---------- Bereich Check ---------- */
  function nextStep(d, ev) {
    var f = curFlight();
    if (f) return { t: 'Flug ' + f.n + ' läuft', s: 'Landung erfassen, Erkenntnisse ins Tagebuch', go: function () { setTab('flug'); } };
    if (!d.grund) return { t: 'Einsatzgrund wählen', s: 'Einsatz, Übung, Amtshilfe oder Vorführung – davon hängen die Regeln ab', go: function () { var e = document.getElementById('drgrund'); if (e) e.scrollIntoView({ block: 'center' }); } };
    if (!d.chk) return { t: 'Prüfung läuft', s: 'Standort, Wetter, Kp und Luftraum werden geladen', go: function () { runCheck(true); } };
    if (ev.lvl === 'bad') { var b = ev.items.filter(function (i) { return i.st === 'bad'; })[0]; return { warn: true, t: 'Nicht fliegen: ' + b.name, s: b.val + ' – Details antippen, Lage abwarten oder Freigabe einholen', go: function () { OPEN[b.id] = true; A.render(); } }; }
    if (!d.ack.notam) return { t: 'NOTAM prüfen', s: 'DFS-AIS öffnen, danach „geprüft“ tippen', go: function () { OPEN.notam = true; A.render(); } };
    if (!d.ack.traffic) return { t: 'Luftverkehr prüfen', s: 'Hubschrauber in der Nähe? Karte und Leitstelle', go: function () { OPEN.traffic = true; A.render(); } };
    if (!String(d.team.pil || '').trim() || !String(d.team.lrb || '').trim()) return { t: 'Team eintragen', s: 'Pilot und Luftraumbeobachter', go: function () { setTab('flug'); } };
    if (clDone(d.cl, CL.lage) < CL.lage.length) return { t: 'Auftrag und Lage klären', s: 'Checkliste: Auftrag, Gefahren, Schaulustige, Datenschutz', go: function () { var e = document.getElementById('drlage'); if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); } };
    var inf = infoList(d).filter(function (x) { return x.must && !d.info[x.k]; });
    if (inf.length) return { t: 'Informieren: ' + inf[0].n, s: inf[0].s, go: function () { setTab('luft'); } };
    if (!d.brief) return { t: 'Sicherheitseinweisung', s: 'Alle Kräfte an der Einsatzstelle informieren (Text zum Vorlesen)', go: briefing };
    if (!String(d.f.ende || '').trim()) return { t: d.fl.length ? 'Nächster Flug' : 'Flug starten', s: 'Vorflugkontrolle, dann Start erfassen', go: function () { setTab('flug'); } };
    return { t: 'Einsatz abschließen', s: 'Nachflugkontrolle, Bericht, Daten löschen', go: function () { setTab('ende'); } };
  }
  var OPEN = {};
  function rowList(d, ev) {
    var box = h('div', { class: 'drlist' });
    ev.items.forEach(function (i) {
      var row = h('button', { type: 'button', class: 'drrow ' + i.st, 'aria-expanded': OPEN[i.id] ? 'true' : 'false', onclick: function () { OPEN[i.id] = !OPEN[i.id]; A.render(); } },
        ic(i.icon, 24), h('span', { class: 'nm', text: i.name }), h('span', { class: 'vl', text: i.val }));
      box.append(row);
      if (OPEN[i.id]) {
        var det = h('div', { class: 'drdet' });
        String(i.det || '').split('\n').forEach(function (ln) { if (ln) det.append(h('div', { text: ln })); });
        if (i.id === 'grund') det.append(grundSeg(d));
        if (i.links && i.links.length) det.append(h('div', { class: 'tools' }, i.links.map(function (l) { return h('a', { href: l[1], target: '_blank', rel: 'noopener', class: 'btn ghost' }, l[0] + ' ↗'); })));
        if (i.ack) det.append(h('div', { class: 'tools' }, h('button', { type: 'button', class: 'btn', onclick: function () { d.ack[i.ack] = nowT(); log(i.name + ' geprüft'); save(); OPEN[i.id] = false; A.render(); } }, d.ack[i.ack] ? 'Erneut geprüft (' + d.ack[i.ack] + ')' : 'Geprüft')));
        if (i.tab) det.append(h('div', { class: 'tools' }, h('button', { type: 'button', class: 'btn ghost', onclick: function () { setTab(i.tab); } }, 'Öffnen: ' + TABS.filter(function (t) { return t[0] === i.tab; })[0][1])));
        if (i.id === 'pos') det.append(h('div', { class: 'tools' }, h('button', { type: 'button', class: 'btn ghost', onclick: function () { runCheck(true); } }, 'Standort neu bestimmen')));
        box.append(det);
      }
    });
    return box;
  }
  function grundSeg(d) {
    var seg = h('div', { class: 'chips', id: 'drgrund', role: 'group', 'aria-label': 'Einsatzgrund' });
    GRUND.forEach(function (g) {
      seg.append(h('button', { type: 'button', class: 'chip', 'aria-pressed': d.grund === g[0] ? 'true' : 'false', onclick: function () {
        d.grund = g[0]; log('Einsatzgrund: ' + g[1]); save(); A.render();
      } }, g[1]));
    });
    return seg;
  }
  function secCheck(d, ev) {
    var wrap = h('div', { class: 'dr' });
    var l = d.chkBusy && !d.chk ? 'na' : ev.lvl, nbad = ev.items.filter(function (i) { return i.st === 'bad'; }), nw = ev.items.filter(function (i) { return i.st === 'warn'; });
    wrap.append(topBar(d, ev));
    if (!d.grund) wrap.append(h('div', { class: 'drsec' }, h('h3', null, ic('doc'), 'Einsatzgrund'), h('p', { class: 'sub', text: 'Bestimmt, welche Regeln gelten (BOS-Ausnahme nur im Einsatz).' }), grundSeg(d)));
    wrap.append(h('div', { class: 'dramp ' + l, role: 'status' }, h('span', { class: 'lamp' }),
      h('b', { text: LVL[l][1] }),
      h('span', { text: d.chkBusy ? 'Prüfung läuft …' : d.chk ? 'Stand ' + d.chk.t + ' Uhr · ' + (nbad.length ? nbad.length + ' rot' : '') + (nbad.length && nw.length ? ', ' : '') + (nw.length ? nw.length + ' gelb' : '') + (!nbad.length && !nw.length ? 'alles grün' : '') : 'Noch nicht geprüft' })));
    var n = nextStep(d, ev);
    wrap.append(h('button', { type: 'button', class: 'cpnext' + (n.warn ? ' warn' : ''), onclick: n.go }, h('small', { text: 'Nächster Schritt' }), h('b', { text: n.t }), h('span', { text: n.s })));
    wrap.append(rowList(d, ev));
    var lg = clBox('lage', 'Auftrag und Lage', CL.lage, d.cl, 'Wetter, Kp, Tageslicht und Luftraum prüft die App oben automatisch.', function () { log('Checkliste Auftrag und Lage vollständig'); });
    lg.id = 'drlage'; wrap.append(lg);
    wrap.append(h('div', { class: 'tools' },
      h('button', { type: 'button', class: 'btn', onclick: function () { runCheck(true); } }, ic('refresh'), d.chkBusy ? ' Prüft …' : ' Neu prüfen'),
      h('button', { type: 'button', class: 'btn ghost', onclick: function () { St().view = null; save(); A.render(); try { window.scrollTo(0, 0); } catch (e) { /* kein Scrollen */ } } }, St().idle ? 'Zum Startbildschirm' : 'Zum Einsatz')));
    wrap.append(h('p', { class: 'drnote', text: 'Quellen: Open-Meteo (Wind bis 120 m, Sicht, Gewitter), DWD-Warnungen und Regenradar über Bright Sky, NOAA SWPC (Kp), DFS dipul (Geozonen), OpenStreetMap (Adresse). Wird während des Einsatzes alle 15 min, im Flug alle 10 min neu geprüft. Die Ampel ersetzt nicht die Entscheidung des Piloten.' }));
    wrap.append(settingsBox());
    return wrap;
  }

  /* ---------- Bereich Luftraum ---------- */
  function secLuft(d, ev) {
    var wrap = h('div', { class: 'dr two' }), ck = d.chk, zr = zoneEval(d);
    wrap.append(h('div', { class: 'full' }, topBar(d, ev)));
    var zs = h('div', { class: 'drsec' }, h('h3', null, ic('air'), 'Geozonen (dipul)'));
    zs.append(h('div', { class: 'tools' }, h('span', { class: 'sub', text: 'Umkreis:' }), [250, 500, 1000].map(function (r) {
      return h('button', { type: 'button', class: 'chip', 'aria-pressed': d.fp.r === r ? 'true' : 'false', onclick: function () { d.fp.r = r; save(); runCheck(true); A.render(); } }, r + ' m');
    })));
    if (ck && ck.z && ck.err.z) zs.append(h('div', { class: 'drzone warn' }, h('b', { text: 'Nicht aktuell' }), h('span', { text: ck.err.z + ' Angezeigt ist die Abfrage von ' + (ck.zT || ck.t) + ' Uhr.' })));
    if (!ck || !ck.z) zs.append(h('p', { class: 'sub', text: (ck && ck.err.z) || (d.chkBusy ? 'Wird geladen …' : 'Noch nicht geprüft.') }));
    else if (!zr.list.length) zs.append(h('div', { class: 'drzone ok' }, h('b', { text: 'Keine Geozonen im Umkreis von ' + ck.zR + ' m' }), h('span', { text: 'Stand ' + (ck.zT || ck.t) + ' Uhr. Trotzdem Luftraum beobachten.' })));
    else zr.list.forEach(function (z) {
      var lim = [z.lo != null && z.lo !== '' ? 'ab ' + r0(+z.lo) + ' m über Grund' : '', z.upft ? 'bis ' + r0(+z.upft * 0.3048) + ' m ü. NN' : z.up ? 'bis ' + r0(+z.up) + ' m über Grund' : '', z.ref].filter(Boolean).join(' · ');
      zs.append(h('div', { class: 'drzone ' + z.st }, h('b', { text: ZN[z.L] + (z.name ? ': ' + z.name : '') }), h('span', { text: z.why }), lim ? h('span', { text: lim }) : null));
    });
    zs.append(h('div', { class: 'tools' },
      h('a', { class: 'btn ghost', href: 'https://maptool-dipul.dfs.de/?language=de', target: '_blank', rel: 'noopener' }, 'dipul Karte ↗'),
      h('a', { class: 'btn ghost', href: 'https://www.dipul.de/homepage/de/temporaere-betriebseinschraenkungen/', target: '_blank', rel: 'noopener' }, 'Temporäre Einschränkungen ↗')));
    zs.append(h('p', { class: 'drnote', text: 'Im Einsatz gelten für BOS die Ausnahmen nach Art. 2 Abs. 3 lit. a VO (EU) 2018/1139 und § 21k LuftVO (keine Verbote nach § 21h). Nicht ausgenommen: Kontrollzonen (Freigabe), Flugbeschränkungsgebiete ED-R (Genehmigung), Sperrgebiete ED-P (Verbot); RMZ an- und abmelden, TMZ nur mit Transponder. No-Fly-Zone gegen fremde Drohnen: über die Leitstelle anfordern (dipul-NFZ, 24 h).' }));
    wrap.append(zs);
    /* Wer informieren */
    var inf = h('div', { class: 'drsec' }, h('h3', null, ic('phone'), 'Informieren'));
    infoList(d).forEach(function (x) {
      var k = x.kt ? ktFind(x.kt) : null, done = d.info[x.k];
      inf.append(h('div', { class: 'drinf' },
        h('div', { class: 'nm' }, x.n + (x.must === 2 ? ' (Pflicht)' : ''), h('small', { text: done ? 'Erledigt ' + done + ' Uhr' : x.s })),
        k && k.t ? h('a', { class: 'btn ghost', href: 'tel:' + String(k.t).replace(/[^\d+]/g, ''), 'aria-label': 'Anrufen: ' + k.n }, ic('phone', 20)) : h('span'),
        h('button', { type: 'button', class: 'btn' + (done ? ' done' : ''), onclick: function () {
          if (x.txt === 'start' && !done) { startMsg(d); return; }
          if (done) delete d.info[x.k]; else { d.info[x.k] = nowT(); log(x.n + ' informiert'); }
          save(); A.render();
        } }, done ? '✓ ' + done : x.txt === 'start' ? 'Meldung' : 'Erledigt')));
      /* Freigaben (Kontrollzone, ED-R) dokumentieren: wer, Bezugsnummer, Auflagen */
      if (x.must === 2) {
        d.frg = d.frg || {}; var fr = d.frg[x.k] || (d.frg[x.k] = {});
        inf.append(h('div', { class: 'drgrid' }, fld('Freigabe erteilt von', fr, 'wer', 'Name / Stelle'), fld('Freigabe-/Bezugsnummer', fr, 'nr', ''), fld('Auflagen (Höhe, Zeit, Meldepunkte)', fr, 'aufl', '')));
      }
    });
    inf.append(h('p', { class: 'drnote', text: 'Telefonnummern einmal unten im Bereich Check eintragen (Grenzwerte und Telefonnummern).' }));
    wrap.append(inf);
    /* Sicherheitseinweisung */
    wrap.append(h('div', { class: 'drsec' }, h('h3', null, ic('people'), 'Sicherheitseinweisung'),
      h('p', { class: 'sub', text: d.brief ? 'Durchgegeben um ' + d.brief + ' Uhr.' : 'Alle Einsatzkräfte über den Drohnenflug informieren – eingewiesene Kräfte gelten nicht als „Unbeteiligte“ (EGRED 4.2.2).' }),
      h('div', { class: 'drgrid' },
        fld('Start- und Landeplatz', d.f, 'slp', 'z. B. Wiese hinter dem Gerätehaus'),
        fld('Funk (Gruppe/Kanal)', d.f, 'funk', 'z. B. DMO 31')),
      h('div', { class: 'tools' }, h('button', { type: 'button', class: 'btn', onclick: briefing }, d.brief ? 'Erneut vorlesen' : 'Vorlesen (große Schrift)'))));
    return wrap;
  }
  function fld(label, obj, key, ph, type) {
    var i = h('input', { type: type || 'text', value: obj[key] == null ? '' : obj[key], placeholder: ph || '', 'aria-label': label, autocomplete: 'off' });
    i.addEventListener('input', function () { obj[key] = i.value; save(); });
    return h('label', { class: 'fld' }, h('span', { text: label }), i);
  }
  function areaTxt(d) { return 'Radius ' + d.fp.r + ' m um ' + (d.f.ort || (d.pos ? d.pos.lat.toFixed(4) + ', ' + d.pos.lon.toFixed(4) : 'die Einsatzstelle')) + ', bis ' + d.fp.h + ' m Höhe'; }
  function briefing() {
    var d = D(); if (!d) return;
    var txt = ['Sicherheitseinweisung Drohne',
      'Achtung: Drohnenflug über der Einsatzstelle',
      'Bereich: ' + areaTxt(d),
      'Anzahl: 1 Drohne (' + cfg().geraet + ')',
      'Start- und Landeplatz: ' + (d.f.slp || 'wird angezeigt'),
      'Funk: ' + (d.f.funk || 'Einsatzstellenfunk'),
      'Pilot: ' + (d.team.pil || '–'),
      'Im Notfall: Drohne beobachten, bei Absturz oder Kontrollverlust Bereich freimachen – Durchsage folgt',
      'Bitte: Start- und Landeplatz nicht betreten, Drohne nicht ablenken oder blenden'].join('\n');
    A.readMode(txt, function () { var d2 = D(); if (!d2) return; d2.brief = nowT(); log('Sicherheitseinweisung durchgegeben'); save(); A.render(); });
  }
  function startMsg(d) {
    var ev = evaluate(d);
    var txt = ['Meldung an die Einsatzleitung',
      'Drohne: Start in Kürze (' + nowT() + ' Uhr)',
      'Flugdauer: ca. 20 Minuten je Akku',
      'Flugbereich: ' + areaTxt(d),
      'Auftrag: ' + (d.f.auftrag || '–'),
      'Freigabe: ' + LVL[ev.lvl][0] + (ev.lvl !== 'ok' ? ' – ' + ev.items.filter(function (i) { return i.st !== 'ok'; }).map(function (i) { return i.name; }).join(', ') : ''),
      'Pilot: ' + (d.team.pil || '–')].join('\n');
    A.readMode(txt, function () { var d2 = D(); if (!d2) return; d2.info.el = nowT(); log('Einsatzleitung über Flug informiert (Dauer, Bereich)'); save(); A.render(); });
  }

  /* ---------- Bereich Flug ---------- */
  var TIMER = null, ABW = false;
  function secFlug(d, ev) {
    var wrap = h('div', { class: 'dr two' }), c = cfg(), f = curFlight();
    wrap.append(h('div', { class: 'full' }, topBar(d, ev)));
    if (f) {
      var tm = h('div', { class: 'tm', text: '00:00' });
      var paint = function () { var s = Math.max(0, Math.floor((Date.now() - f.ms) / 1000)); tm.textContent = pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
      paint(); clearInterval(TIMER); TIMER = setInterval(function () { if (!document.body.contains(tm)) { clearInterval(TIMER); return; } paint(); }, 1000);
      var note = h('input', { type: 'text', placeholder: 'Erkenntnis, z. B. Glutnest Dach Nord', 'aria-label': 'Erkenntnis ins Tagebuch' });
      var addN = function () { var v = String(note.value || '').trim(); if (!v) return; log('Flug ' + f.n + ': ' + v); note.value = ''; save(); A.render(); };
      note.addEventListener('keydown', function (e) { if (e.key === 'Enter') addN(); });
      wrap.append(h('div', { class: 'drfly full' }, h('small', { text: 'Flug ' + f.n + ' · Akku ' + (f.akku || '–') + ' · Start ' + f.start + ' · ' + (f.pil || 'Pilot?') }), tm,
        h('button', { type: 'button', class: 'btn', onclick: function () { land(f); } }, 'Landung erfassen'),
        h('ul', { class: 'drtips' }, FLUG_TIPS.map(function (x) { return h('li', { text: x }); }))));
      wrap.append(h('div', { class: 'drsec full' }, h('h3', null, ic('doc'), 'Erkenntnis ins Tagebuch'),
        h('div', { class: 'tools' }, note, h('button', { type: 'button', class: 'btn', onclick: addN }, 'Eintragen'),
          h('button', { type: 'button', class: 'btn ghost', 'aria-label': 'Sprechen', onclick: function () { A.listen(function (t) { log('Flug ' + f.n + ': ' + t); save(); A.render(); }, function (t) { note.value = t; }); } }, ic('mic')))));
    }
    var pilMin = d.fl.filter(function (x) { return !x.x && x.pil && x.pil === d.team.pil; }).reduce(function (s, x) { return s + (x.dur || (x.land ? 0 : (Date.now() - x.ms) / 60000)); }, 0);
    var tf = h('div', { class: 'drsec' }, h('h3', null, ic('people'), 'Team'),
      h('div', { class: 'drgrid' },
        nfld('Einheitsführer', d.team, 'ef'), nfld('Pilot', d.team, 'pil'), nfld('Kameraführer / Luftbildauswerter', d.team, 'kam'), nfld('Luftraumbeobachter', d.team, 'lrb')),
      pilMin >= cfg().lim.abl ? h('p', { class: 'drnote', style: 'color:var(--warn);font-weight:700', text: 'Pilot ' + d.team.pil + ' fliegt seit ' + Math.round(pilMin) + ' min – Ablösung einplanen (FE-88).' }) : null,
      h('p', { class: 'drnote', text: 'Der Pilot hat das letzte Wort über das Fluggerät (EGRED 3.1.2.2). Kein Alkohol, ausgeruht, geeignet.' }));
    wrap.append(tf);
    if (!f) {
      wrap.append(clBox('platz', 'Startplatz und Team', CL.platz, d.cl2, 'Notlandeplatz auf der windabgewandten Seite wählen.', function () { log('Checkliste Startplatz und Team vollständig'); }));
      wrap.append(clBox('vor', 'Vorflugkontrolle Flug ' + (d.fl.reduce(function (m, x) { return Math.max(m, +x.n || 0); }, 0) + 1), CL.vor, d.clv, 'Vor jedem Start, auch nach Akkutausch. Akkuwarnung 30 %, RTH bei 20 %.', null));
    }
    var lk = stam().dev.lock;
    if (lk) wrap.append(h('div', { class: 'drabw full' }, h('b', { text: 'Gerät gesperrt seit ' + lk.t + ' (' + lk.why + ')' }),
      h('p', { class: 'drnote', text: 'Nach Absturz oder Unfall erst nach Prüfung durch eine befähigte Person wieder einsetzen (DGUV 208-058). Freigabe im Bereich Flugbuch.' }),
      h('div', { class: 'tools' }, h('button', { type: 'button', class: 'btn ghost', onclick: function () { setTab('buch'); } }, 'Zur Freigabe'))));
    var fp = h('div', { class: 'drsec' }, h('h3', null, ic('drone'), f ? 'Nächster Flug' : 'Flug vorbereiten'),
      fld('Auftrag', d.f, 'auftrag', 'z. B. Lageerkundung, Wärmebild Dach, Personensuche'),
      h('div', { class: 'fld' }, h('span', { text: 'Max. Flughöhe (m über Grund)' }), h('div', { class: 'chips' }, [30, 50, 80, 100, 120].map(function (v) { return h('button', { type: 'button', class: 'chip', 'aria-pressed': d.fp.h === v ? 'true' : 'false', onclick: function () { d.fp.h = v; save(); A.render(); } }, String(v)); }))),
      h('div', { class: 'fld' }, h('span', { text: 'Flugart' }), h('div', { class: 'chips' }, [['VLOS', 'Sichtflug'], ['EVLOS', 'mit Beobachter'], ['BVLOS', 'außer Sicht']].map(function (v) { return h('button', { type: 'button', class: 'chip', 'aria-pressed': d.fp.art === v[0] ? 'true' : 'false', onclick: function () { d.fp.art = v[0]; save(); A.render(); } }, v[0] + ' · ' + v[1]); }))),
      d.fp.art === 'BVLOS' ? h('p', { class: 'drnote', style: 'color:var(--warn);font-weight:700', text: 'BVLOS nur nach sorgfältiger Risikobewertung, mit Luftraumbeobachtern oder Technik zur Erkennung anderer Luftfahrzeuge (EGRED 3.1.2.6).' }) : null,
      h('div', { class: 'fld' }, h('span', { text: 'Akku' }), h('div', { class: 'chips' }, c.akkus.map(function (a) {
        var used = d.fl.filter(function (x) { return x.akku === a && !x.x; }).length;
        return h('button', { type: 'button', class: 'chip', 'aria-pressed': d.fp.akku === a ? 'true' : 'false', onclick: function () { d.fp.akku = a; save(); A.render(); } }, a + (used ? ' (' + used + '×)' : ''));
      }))));
    if (!f) {
      if ((ev.lvl === 'bad' || ev.lvl === 'na') && ABW) {
        var why = h('input', { type: 'text', placeholder: 'Begründung, z. B. Menschenrettung, Freigabe Tower erteilt', 'aria-label': 'Begründung der Abweichung' });
        var badN = ev.items.filter(function (i) { return i.st === 'bad'; }).map(function (i) { return i.name; }).join(', ');
        fp.append(h('div', { class: 'drabw' }, h('b', { text: ev.lvl === 'na' ? 'Prüfung nicht abgeschlossen (Ampel grau)' + (badN ? ': ' + badN : '') : 'Ampel rot: ' + badN }),
          h('p', { class: 'drnote', text: 'Abweichen nur nach Risikobewertung und Güterabwägung (EGRED 4.2.3). Begründung wird im Flugbuch dokumentiert.' }), why,
          h('div', { class: 'tools' }, h('button', { type: 'button', class: 'btn', onclick: function () { var v = String(why.value || '').trim(); if (v.length < 4) { A.toast('Bitte eine Begründung eintragen.'); return; } ABW = false; start(d, v); } }, 'Trotzdem starten'),
            h('button', { type: 'button', class: 'btn ghost', onclick: function () { ABW = false; A.render(); } }, 'Abbrechen'))));
      } else {
        var vOpen = CL.vor.length - clDone(d.clv, CL.vor), sure = false;
        fp.append(h('button', { type: 'button', class: 'btn drstart', onclick: function (e) {
          if (stam().dev.lock) { A.toast('Gerät gesperrt bis zur Prüfung – kein Start.'); return; }
          if (!d.grund) { A.toast('Erst den Einsatzgrund wählen (Bereich Check).'); setTab('check'); return; }
          if (!String(d.team.pil || '').trim()) { A.toast('Bitte den Piloten eintragen.'); return; }
          if (vOpen && !sure) { sure = true; e.currentTarget.textContent = 'Vorflugkontrolle: ' + vOpen + ' offen – nochmal tippen'; return; }
          /* Ampel im Moment des Tippens neu bewerten (die Anzeige kann veraltet sein); rot oder grau nur mit Begründung */
          var evNow = evaluate(d);
          if (evNow.lvl === 'bad' || evNow.lvl === 'na') { ABW = true; A.render(); return; }
          start(d, '');
        } }, ic('drone', 30), ' Flug ' + (d.fl.reduce(function (m, x) { return Math.max(m, +x.n || 0); }, 0) + 1) + ' starten'));
      }
    }
    wrap.append(fp);
    if (d.fl.length) wrap.append(h('div', { class: 'drsec full' }, h('h3', null, ic('book'), 'Flüge dieses Einsatzes'), flTable(d, false)));
    return wrap;
  }
  function nfld(label, obj, key) {
    var i = h('input', { type: 'text', value: obj[key] || '', 'aria-label': label, list: 'nameList', autocomplete: 'off' });
    i.addEventListener('input', function () { obj[key] = i.value; save(); });
    i.addEventListener('change', function () { names([i.value]); save(); });
    return h('label', { class: 'fld' }, h('span', { text: label }), i);
  }
  function start(d, abw) {
    if (stam().dev.lock) { A.toast('Gerät gesperrt bis zur Prüfung – kein Start.'); return; }
    /* Flugnummer fortlaufend, auch über gestrichene Flüge hinweg – sonst doppelte Nummer und der Flugbuch-Eintrag des gestrichenen Flugs würde überschrieben */
    var ev = evaluate(d), n = d.fl.reduce(function (m, x) { return Math.max(m, +x.n || 0); }, 0) + 1, w = d.chk && d.chk.wx;
    var vd = clDone(d.clv, CL.vor), vT = (function () { /* letzte Uhrzeit = die mit dem kleinsten Abstand zu jetzt (stimmt auch über Mitternacht) */
      var nm = new Date().getHours() * 60 + new Date().getMinutes(), best = null, bd = 1e9;
      Object.keys(d.clv || {}).forEach(function (k) { var v = String(d.clv[k] || ''), p = v.split(':'); if (p.length < 2) return; var df = (nm - (+p[0] * 60 + +p[1]) + 1440) % 1440; if (df < bd) { bd = df; best = v; } });
      return best; })();
    var vor = (d.team.pil || '') + (vd === CL.vor.length ? ' (' + vT + ')' : ' – unvollständig ' + vd + '/' + CL.vor.length);
    var f = { n: n, start: nowT(), ms: Date.now(), datum: A.todayS(), akku: d.fp.akku, geraet: cfg().geraet, payload: stam().payload, vor: vor, h: d.fp.h, r: d.fp.r, art: d.fp.art, auftrag: d.f.auftrag || '', pil: d.team.pil || '', lrb: d.team.lrb || '', kam: d.team.kam || '',
      ampel: ev.lvl, abw: abw || '', ort: d.f.ort || '', lat: d.pos ? d.pos.lat : null, lon: d.pos ? d.pos.lon : null, acc: d.pos ? d.pos.acc : null,
      wx: w ? 'Wind ' + r1(w.ws) + ' m/s (120 m ' + r1(w.w120) + '), Böen ' + r1(w.wg) + ', ' + r0(w.temp) + ' °C, Kp ' + (d.chk.kp ? r1(d.chk.kp.now) : '–') : '' };
    d.fl.push(f); names([f.pil, f.lrb, f.kam]);
    log('Flug ' + n + ' Start (Akku ' + (f.akku || '–') + ', Pilot ' + (f.pil || '–') + ', ' + f.art + ', max. ' + f.h + ' m) – Ampel ' + LVL[ev.lvl][0] + ', Vorflugkontrolle ' + (vd === CL.vor.length ? 'vollständig' : vd + '/' + CL.vor.length) + (abw ? ' – Abweichung: ' + abw : ''));
    save(); vib(60); A.render();
    /* Startposition frisch per GPS */
    A.locate().then(function (L) { var d2 = D(); if (!d2) return; f.lat = L.lat; f.lon = L.lon; f.acc = L.acc; d2.pos = { lat: L.lat, lon: L.lon, acc: L.acc, t: L.t || nowT() }; save(); }, function () { /* alte Position bleibt */ });
  }
  function land(f, why) {
    if (!f || f.land) return;
    f.land = nowT(); f.dur = Math.max(1, Math.round((Date.now() - f.ms) / 60000));
    if (why) f.note = (f.note ? f.note + '; ' : '') + why;
    log('Flug ' + f.n + ' Landung (' + f.dur + ' min)' + (why ? ' – ' + why : ''));
    var dd = D(); if (dd) dd.clv = {};
    fbSync(dd); clearInterval(TIMER); save(); vib(60); A.render();
  }
  /* Start-/Landezeit nachträglich korrigieren (z. B. Landung vergessen, Fly-away) – wird im Verlauf vermerkt */
  function korrZeit(d, f) {
    var ok = function (v) { return /^([01]?\d|2[0-3]):[0-5]\d$/.test(v); };
    var s = window.prompt('Startzeit Flug ' + f.n + ' (HH:MM)', f.start); if (s == null) return; s = s.trim();
    var l = window.prompt('Landezeit Flug ' + f.n + ' (HH:MM)', f.land); if (l == null) return; l = l.trim();
    if (!ok(s) || !ok(l)) { A.toast('Bitte Uhrzeit als HH:MM eingeben.'); return; }
    if (s === f.start && l === f.land) return;
    var m = function (v) { var p = v.split(':'); return +p[0] * 60 + +p[1]; }, dur = m(l) - m(s); if (dur < 0) dur += 1440;
    log('Flug ' + f.n + ' Zeit korrigiert: ' + f.start + '–' + f.land + ' → ' + s + '–' + l);
    f.start = s; f.land = l; f.dur = Math.max(1, dur); f.korr = nowT();
    /* Zeitstempel mitziehen: neue Startzeit am Tag, der der alten Startzeit am nächsten liegt (über Mitternacht) */
    if (f.ms) {
      var o = new Date(f.ms), best = null;
      [-1, 0, 1].forEach(function (k) { var c = new Date(o.getFullYear(), o.getMonth(), o.getDate() + k, +s.split(':')[0], +s.split(':')[1]); if (!best || Math.abs(c - o) < Math.abs(best - o)) best = c; });
      var p2 = function (x) { return (x < 10 ? '0' : '') + x; };
      f.ms = best.getTime(); f.datum = p2(best.getDate()) + '.' + p2(best.getMonth() + 1) + '.' + best.getFullYear();
    }
    fbSync(d); save(); A.render();
  }
  function flTable(d, all) {
    var rows = d.fl;
    var t = h('table', { class: 'drtbl' }, h('thead', null, h('tr', null, ['Nr.', 'Zeit', 'Pilot / LRB', 'Akku', 'Art / Höhe', 'Vorkommnisse', ''].map(function (x) { return h('th', { text: x }); }))));
    var tb = h('tbody');
    rows.forEach(function (f) {
      var vk = h('button', { type: 'button', class: 'chip', 'aria-pressed': f.vk ? 'true' : 'false', onclick: function () {
        if (f.x) return;
        if (!f.vk) { f.vk = { t: nowT(), x: '' }; } else if (!String(f.vk.x || '').trim()) delete f.vk;
        else { A.toast('Erst den Text des Vorkommnisses leeren, dann auf „Nein“ stellen.'); return; }
        fbSync(d); save(); A.render();
      } }, f.vk ? 'Ja' : 'Nein');
      var cell = h('td', null, vk);
      if (f.vk) {
        var vi = h('input', { type: 'text', value: f.vk.x || '', placeholder: 'Was ist passiert?', 'aria-label': 'Vorkommnis Flug ' + f.n }); vi.addEventListener('input', function () { f.vk.x = vi.value; fbSync(d); save(); }); cell.append(vi);
        /* Gemeldet an (EGRED Anl. VII: „gemeldet an“ / „Datum der Meldung“) */
        f.vk.m = f.vk.m || {};
        cell.append(h('div', { class: 'chips', style: 'margin-top:4px' }, [['bfu', 'BFU'], ['vers', 'Versicherung'], ['ukt', 'Unfallkasse'], ['el', 'Einsatzleiter']].map(function (m) {
          return h('button', { type: 'button', class: 'chip', 'aria-pressed': f.vk.m[m[0]] ? 'true' : 'false', onclick: function () { if (f.vk.m[m[0]]) delete f.vk.m[m[0]]; else { f.vk.m[m[0]] = A.todayS() + ' ' + nowT(); log('Vorkommnis Flug ' + f.n + ' gemeldet an ' + m[1]); } fbSync(d); save(); A.render(); } }, m[1] + (f.vk.m[m[0]] ? ' ✓' : ''));
        })));
      }
      tb.append(h('tr', { class: f.x ? 'x' : '' },
        h('td', { text: String(f.n) }), h('td', null, h('span', { text: f.start + '–' + (f.land || '…') + (f.dur ? ' (' + f.dur + ' min)' : '') + (f.korr ? ' (korr.)' : '') }),
          f.land && !f.x ? h('button', { type: 'button', class: 'btn ghost', style: 'min-height:44px;padding:0 8px;margin-top:4px;font-size:13px', onclick: function () { korrZeit(d, f); } }, 'Zeit korrigieren') : null),
        h('td', { text: (f.pil || '–') + ' / ' + (f.lrb || '–') }), h('td', { text: f.akku || '–' }), h('td', { text: f.art + ' · ' + f.h + ' m' + (f.abw ? ' · Abw.: ' + f.abw : '') + (f.note ? ' · ' + f.note : '') }), cell,
        h('td', null, f.x ? h('small', { text: 'gestrichen ' + f.x }) : h('button', { type: 'button', class: 'btn ghost', style: 'min-height:44px;padding:0 10px', onclick: twice('Sicher?', function () {
          f.x = nowT(); if (!f.land) { f.land = nowT(); f.dur = Math.max(1, Math.round((Date.now() - f.ms) / 60000)); } log('Flug ' + f.n + ' gestrichen (Fehleintrag)'); fbSync(d); save(); A.render();
        }, 'fl' + f.n) }, 'Streichen'))));
    });
    t.append(tb);
    return h('div', { class: 'drwrap' }, t);
  }

  /* ---------- Bereich Flugbuch ---------- */
  function secBuch(d, ev) {
    var wrap = h('div', { class: 'dr' });
    wrap.append(topBar(d, ev));
    var act = d.fl.filter(function (x) { return !x.x; }), mins = act.reduce(function (s, x) { return s + (x.dur || 0); }, 0);
    wrap.append(h('div', { class: 'drsec' }, h('h3', null, ic('book'), 'Flugbuch dieses Einsatzes'),
      h('p', { class: 'sub', text: act.length + ' Flüge, ' + mins + ' min Flugzeit. Fehleinträge werden gestrichen, nicht gelöscht (EGRED Anlage VII).' }),
      d.fl.length ? flTable(d, true) : h('p', { class: 'sub', text: 'Noch kein Flug.' })));
    var lg = h('div', { class: 'drlog' });
    d.log.slice().reverse().forEach(function (e) { lg.append(h('div', null, h('b', { text: e.t }), h('span', { text: e.x }))); });
    wrap.append(h('div', { class: 'drsec' }, h('h3', null, ic('doc'), 'Verlauf'),
      h('div', { class: 'tools' }, (function () {
        var i = h('input', { type: 'text', placeholder: 'Eintrag ins Tagebuch', 'aria-label': 'Tagebuch-Eintrag' });
        var go = function () { var v = String(i.value || '').trim(); if (!v) return; log(v); save(); A.render(); };
        i.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
        return [i, h('button', { type: 'button', class: 'btn', onclick: go }, 'Eintragen'), h('button', { type: 'button', class: 'btn ghost', 'aria-label': 'Sprechen', onclick: function () { A.listen(function (t) { log(t); save(); A.render(); }, function (t) { i.value = t; }); } }, ic('mic'))];
      })()), lg));
    bookParts().forEach(function (x) { wrap.append(x); });
    return wrap;
  }

  /* ---------- Bereich Ende ---------- */
  var OK_END = [['nach', 'Nachflugkontrolle: Drohne auf Schäden/Überwärmung, Rotoren, Motoren, Kamera geprüft'], ['lb', 'Lagebild und Daten an den Einsatzleiter übergeben'], ['akku', 'Akkus geprüft (beschädigt/verformt/Geruch → aussondern) und geladen – nicht in Fluchtwegen, auf nicht brennbarer Unterlage'],
    ['abm', 'Flug abgemeldet (Einsatzleitung, Leitstelle, ggf. Flugleitung/Flugsicherung)'], ['sd', 'Speicherkarte verarbeitet: Aufnahmen gesichert und übergeben'],
    ['log', 'Flug-Logs der App DJI Pilot 2 gesichert (für spätere BFU- oder Versicherungsanfragen), Speicherort notiert'], ['eb', 'Gerät gereinigt, Gimbal-Sicherung montiert, einsatzbereit verlastet']];
  function secEnde(d, ev) {
    var wrap = h('div', { class: 'dr two' });
    wrap.append(h('div', { class: 'full' }, topBar(d, ev)));
    var times = h('div', { class: 'drgrid' });
    [['alarm', 'Alarm'], ['aus', 'Ausgerückt'], ['an', 'Eingetroffen'], ['ende', 'Einsatzende'], ['zur', 'Zurück / einsatzbereit']].forEach(function (x) {
      var i = h('input', { type: 'time', value: d.f[x[0]] || '', 'aria-label': x[1] });
      i.addEventListener('input', function () { d.f[x[0]] = i.value; save(); });
      i.style.minWidth = '0'; i.style.flex = '1 1 auto';
      times.append(h('label', { class: 'fld' }, h('span', { text: x[1] }), h('div', { class: 'tools', style: 'flex-wrap:nowrap;min-width:0' }, i,
        h('button', { type: 'button', class: 'btn ghost', style: 'min-height:48px;padding:0 10px', onclick: function () { d.f[x[0]] = nowT(); log(x[1]); save(); A.render(); } }, 'Jetzt'))));
    });
    wrap.append(h('div', { class: 'drsec' }, h('h3', null, ic('flag'), 'Zeiten und Angaben'), times,
      h('div', { class: 'drgrid' }, fld('Einsatz-Nr.', d.f, 'nr', ''), fld('Einsatzleiter', d.f, 'el', ''), fld('Anfordernde Stelle', d.f, 'anf', 'z. B. Leitstelle, Einsatzleiter FF …'), fld('Einsatzort', d.f, 'ort', ''))));
    var ok = h('div', { class: 'drsec' }, h('h3', null, ic('chk'), 'Nach dem Einsatz'));
    OK_END.forEach(function (x) {
      ok.append(h('button', { type: 'button', class: 'drrow ' + (d.ok[x[0]] ? 'ok' : 'na'), onclick: function () { if (d.ok[x[0]]) delete d.ok[x[0]]; else d.ok[x[0]] = nowT(); save(); A.render(); } },
        h('span', { class: 'ic', text: d.ok[x[0]] ? '✓' : '○' }), h('span', { class: 'nm', text: x[1] }), h('span', { class: 'vl', text: d.ok[x[0]] || '' })));
      if (x[0] === 'nach') ok.append(nfld('Nachflugkontrolle durch', d.ok, 'nachWer'));
      if (x[0] === 'log') ok.append(fld('Speicherort der Flug-Logs', d.ok, 'logWo', 'z. B. Laptop Gerätehaus, Ordner Drohne/2026'));
    });
    ok.append(h('p', { class: 'drnote', text: 'Meldepflicht an die BFU (unverzüglich, rund um die Uhr): Tod oder schwere Verletzung, schwerer Schaden am Fluggerät, Zusammenstoß oder Beinahe-Zusammenstoß mit bemanntem Luftfahrzeug, Fluggerät vermisst. Telefon 0531 3548-0 – nicht mit unterdrückter Rufnummer anrufen; Fax 0531 3548-246 oder online unter www.bfu-web.de. Nach Absturz: Gerät erst nach Prüfung durch befähigte Person wieder einsetzen (DGUV 208-058).' }));
    wrap.append(ok);
    wrap.append(dsBox(d));
    var rep = report(d), ta = h('textarea', { rows: 12, 'aria-label': 'Bericht', readonly: true, style: 'width:100%;font-family:inherit;font-size:14px' }); ta.value = rep;
    var mail = String(St().mail || '').trim();
    wrap.append(h('div', { class: 'drsec full' }, h('h3', null, ic('doc'), 'Bericht'), ta,
      h('div', { class: 'tools' },
        h('button', { type: 'button', class: 'btn', onclick: function () { saveWord(d); } }, ic('doc'), ' Word-Datei'),
        navigator.share ? h('button', { type: 'button', class: 'btn ghost', onclick: function () { shareWord(d); } }, 'Teilen') : null,
        h('button', { type: 'button', class: 'btn ghost', onclick: function () { copy(rep); } }, 'Kopieren'),
        h('a', { class: 'btn ghost', href: 'mailto:' + encodeURIComponent(mail) + '?subject=' + encodeURIComponent(subj(d)) + '&body=' + encodeURIComponent(rep) }, 'Per E-Mail'))));
    var endB = h('button', { type: 'button', class: 'btn', style: 'background:#d32f2f;border-color:#d32f2f;color:#fff', onclick: twice('Nochmal tippen zum Beenden', function () { finish(); }) }, 'Drohneneinsatz beenden');
    wrap.append(h('div', { class: 'drsec full' }, h('h3', null, ic('flag'), 'Abschließen'),
      h('p', { class: 'sub', text: 'Kommt ins Archiv der Drohneneinsätze (Flugbuch bleibt erhalten). Vorher Bericht kopieren oder verschicken.' }),
      curFlight() ? h('p', { class: 'drnote', style: 'color:#d32f2f;font-weight:700', text: 'Achtung: Ein Flug läuft noch – erst die Landung erfassen.' }) : null,
      h('div', { class: 'tools' }, endB)));
    return wrap;
  }
  /* ---------- Word-Bericht und Datenschutz (Löschfristen für Aufnahmen) ---------- */
  var DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  function docName(d) { return 'Drohneneinsatz_' + String(d.f.nr || d.f.datum || 'Bericht').replace(/[^A-Za-z0-9ÄÖÜäöüß.-]+/g, '-') + '.docx'; }
  function wordBlob(d) { return A.makeDocx ? A.makeDocx(report(d).split('\n')) : null; }
  function saveWord(d) {
    var b = null; try { b = wordBlob(d); } catch (e) { b = null; }
    if (!b) { A.toast('Word-Datei konnte nicht erstellt werden.'); return; }
    var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = docName(d); document.body.append(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 3000);
    if (D() === d) { log('Bericht als Word-Datei gespeichert'); save(); }
    A.toast('Word-Datei gespeichert: ' + docName(d));
  }
  function shareWord(d) {
    var f = null; try { f = new File([wordBlob(d)], docName(d), { type: DOCX }); } catch (e) { f = null; }
    var data = f && navigator.canShare && navigator.canShare({ files: [f] }) ? { files: [f], title: subj(d), text: subj(d) } : { title: subj(d), text: report(d) };
    navigator.share(data).then(function () { if (D() === d) { log('Bericht geteilt (' + (data.files ? 'Word-Datei' : 'Text') + ')'); save(); } }, function () { /* abgebrochen */ });
  }
  function isoIn(n) { var t = new Date(); t.setDate(t.getDate() + n); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); }
  function delList() { var s = St(); if (!Array.isArray(s.drDel)) s.drDel = []; return s.drDel; }
  var DS_ZWECK = ['Einsatzdokumentation / Bericht', 'Übergabe an die Polizei', 'Ausbildung (Personen unkenntlich)', 'Nachbesprechung'];
  function dsBox(d) {
    if (!d.ds) d.ds = {};
    var ds = d.ds, box = h('div', { class: 'drsec' }, h('h3', null, ic('eye'), 'Aufnahmen und Datenschutz'),
      h('p', { class: 'sub', text: 'Personenbezogene Aufnahmen nur für den Einsatzzweck nutzen und nach Zweckerreichung unverzüglich löschen – auch Kopien (EGRED 3.4, TLfDI-Orientierungshilfe).' }));
    box.append(h('div', { class: 'chips' }, [['none', 'Keine Personen erkennbar'], ['del', 'Schon gelöscht'], ['keep', 'Aufbewahren bis …']].map(function (x) {
      return h('button', { type: 'button', class: 'chip', 'aria-pressed': ds.st === x[0] ? 'true' : 'false', onclick: function () {
        ds.st = x[0]; ds.t = nowT(); if (x[0] === 'keep' && !ds.bis) ds.bis = isoIn(30);
        log('Datenschutz: ' + x[1].replace(' …', '')); save(); A.render();
      } }, x[1]);
    })));
    if (ds.st === 'keep') {
      box.append(h('div', { class: 'drgrid' }, dfld('Löschen spätestens am', ds, 'bis'), fld('Speicherort', ds, 'wo', 'z. B. SD-Karte, Tablet, Laufwerk der Wehr'), fld('Verantwortlich', ds, 'wer', 'Name')),
        h('div', { class: 'fld' }, h('span', { text: 'Zweck' }), h('div', { class: 'chips' }, DS_ZWECK.map(function (z) { return h('button', { type: 'button', class: 'chip', 'aria-pressed': ds.zweck === z ? 'true' : 'false', onclick: function () { ds.zweck = z; save(); A.render(); } }, z); }))),
        h('p', { class: 'drnote', text: 'Nach dem Beenden erinnert die App auf dem Startbildschirm und unter „Flugbuch und Fristen“, bis die Löschung bestätigt ist.' }));
      if (ds.zweck === 'Übergabe an die Polizei') box.append(h('p', { class: 'drnote', style: 'color:var(--warn);font-weight:700', text: 'Weitergabe an die Polizei nur auf schriftliche Anforderung bzw. mit Rechtsgrundlage – Anforderung unten vermerken. Für Strafverfolgung raten DFV/AGBF vom Drohneneinsatz ab.' }));
      /* Weitergabe protokollieren */
      ds.wg = ds.wg || [];
      var wgL = h('div', { class: 'drlog' });
      ds.wg.forEach(function (w) { wgL.append(h('div', null, h('b', { text: w.t }), h('span', { text: w.x }))); });
      var wgI = h('input', { type: 'text', style: 'min-width:0;flex:1 1 auto', placeholder: 'An wen, welche Dateien, Grundlage (z. B. Anforderung Polizei Az. …)', 'aria-label': 'Weitergabe der Aufnahmen' });
      box.append(h('div', { class: 'fld' }, h('span', { text: 'Weitergabe der Aufnahmen' }), wgL, h('div', { class: 'tools', style: 'flex-wrap:nowrap' }, wgI,
        h('button', { type: 'button', class: 'btn ghost', onclick: function () { var v = String(wgI.value || '').trim(); if (!v) return; ds.wg.push({ t: A.todayS() + ' ' + nowT(), x: v }); log('Aufnahmen weitergegeben: ' + v); save(); A.render(); } }, 'Vermerken'))));
    }
    if (ds.st && ds.st !== 'none') box.append(h('button', { type: 'button', class: 'drrow ' + (ds.inf ? 'ok' : 'na'), onclick: function () { if (ds.inf) delete ds.inf; else ds.inf = nowT(); save(); A.render(); } },
      h('span', { class: 'ic', text: ds.inf ? '✓' : '○' }), h('span', { class: 'nm', text: 'Betroffene informiert (Durchsage, Hinweis vor Ort) – EGRED 3.4' }), h('span', { class: 'vl', text: ds.inf || '' })));
    box.append(h('p', { class: 'drnote', text: 'Einsatzaufnahmen sind nicht für Öffentlichkeitsarbeit freigegeben (dafür Einwilligung bzw. Personen unkenntlich machen).' }));
    if (!ds.st) box.append(h('p', { class: 'drnote', style: 'color:var(--warn);font-weight:700', text: 'Noch offen. Ohne Angabe erinnert die App nach 7 Tagen daran, die Aufnahmen zu prüfen und zu löschen.' }));
    return box;
  }
  function subj(d) { return 'Drohneneinsatz Feuerwehr ' + A.wehr() + ' – ' + [d.f.nr, d.f.ort, d.f.datum].filter(Boolean).join(', '); }
  function copy(t) {
    var done = function () { A.toast('Kopiert'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fb); else fb();
    function fb() { var ta = h('textarea'); ta.value = t; document.body.append(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { A.toast('Kopieren nicht möglich'); } ta.remove(); }
  }
  function report(d) {
    /* Abgeschlossene Einsätze: Stand vom Einsatzende verwenden, nicht den heutigen (Tageslicht, Fristen, Sperre) */
    var ev = d.evEnd || evaluate(d), c = cfg(), L = [], g = GRUND.filter(function (x) { return x[0] === d.grund; })[0];
    L.push('DROHNENEINSATZ – Feuerwehr ' + A.wehr());
    L.push('Datum: ' + (d.f.datum || '') + (d.f.nr ? '   Einsatz-Nr.: ' + d.f.nr : ''));
    L.push('Einsatzgrund: ' + (g ? g[1] : '–') + (d.f.anf ? '   Angefordert von: ' + d.f.anf : ''));
    L.push('Einsatzort: ' + (d.f.ort || '–') + (d.pos ? ' (' + d.pos.lat.toFixed(5) + ', ' + d.pos.lon.toFixed(5) + ')' : ''));
    L.push('Einsatzleiter: ' + (d.f.el || '–') + '   Fluggerät: ' + c.geraet);
    L.push('Zeiten: Alarm ' + (d.f.alarm || '–') + ', ausgerückt ' + (d.f.aus || '–') + ', eingetroffen ' + (d.f.an || '–') + ', Ende ' + (d.f.ende || '–') + ', zurück ' + (d.f.zur || '–'));
    L.push('Team: EF ' + (d.team.ef || '–') + ', Pilot ' + (d.team.pil || '–') + ', Kamera ' + (d.team.kam || '–') + ', LRB ' + (d.team.lrb || '–'));
    L.push('');
    L.push('FREIGABEPRÜFUNG (' + (d.chk ? d.chk.t + ' Uhr' : 'nicht durchgeführt') + '): ' + LVL[ev.lvl][0]);
    ev.items.forEach(function (i) { L.push('  [' + LVL[i.st][0] + '] ' + i.name + ': ' + i.val); });
    var zr = zoneEval(d);
    if (zr.list.length) { L.push('Geozonen (dipul):'); zr.list.forEach(function (z) { L.push('  - ' + ZN[z.L] + (z.name ? ' ' + z.name : '')); }); }
    var inf = infoList(d).filter(function (x) { return d.info[x.k]; });
    if (inf.length) L.push('Informiert: ' + inf.map(function (x) { return x.n + ' ' + d.info[x.k]; }).join(', '));
    Object.keys(d.frg || {}).forEach(function (k) { var fr = d.frg[k]; if (fr && (fr.wer || fr.nr || fr.aufl)) L.push('Freigabe ' + k.replace(/^(ctr|edr):/, '') + ': ' + [fr.wer ? 'von ' + fr.wer : '', fr.nr ? 'Nr. ' + fr.nr : '', fr.aufl ? 'Auflagen: ' + fr.aufl : ''].filter(Boolean).join(', ')); });
    if (d.brief) L.push('Sicherheitseinweisung: ' + d.brief + ' Uhr');
    L.push('');
    L.push('FLÜGE');
    if (!d.fl.length) L.push('  keine');
    d.fl.forEach(function (f) {
      L.push('  ' + f.n + '. ' + f.start + '–' + (f.land || '…') + (f.dur ? ' (' + f.dur + ' min)' : '') + ', Akku ' + (f.akku || '–') + ', Pilot ' + (f.pil || '–') + ', LRB ' + (f.lrb || '–') + ', ' + f.art + ', max. ' + f.h + ' m' +
        (f.lat != null ? ', Start ' + f.lat.toFixed(5) + ', ' + f.lon.toFixed(5) : '') + (f.auftrag ? ', Auftrag: ' + f.auftrag : '') + ', Ampel ' + LVL[f.ampel || 'na'][0] + (f.abw ? ', Abweichung: ' + f.abw : '') +
        (f.wx ? ', Wetter: ' + f.wx : '') + (f.vk ? ', VORKOMMNIS: ' + (f.vk.x || 'ja') : ', keine Vorkommnisse') + (f.note ? ', ' + f.note : '') + (f.x ? ' [GESTRICHEN ' + f.x + ']' : ''));
    });
    if (d.heli.length) L.push('Hubschrauber gemeldet: ' + d.heli.map(function (x) { return x.t; }).join(', '));
    if ((d.nf || []).length) {
      L.push(''); L.push('NOTFÄLLE');
      d.nf.forEach(function (n) {
        var def = NFD[n.typ] || { n: n.typ, steps: [] }, dt = n.data || {};
        L.push('  ' + n.t + ' ' + def.n + (n.fl ? ' (Flug ' + n.fl + ')' : '') + (n.end ? ', abgeschlossen ' + n.end : ', OFFEN'));
        def.steps.forEach(function (x, k) { L.push('    [' + (n.st[k] ? n.st[k] : '  –  ') + '] ' + x); });
        if (dt.pos) L.push('    Position: ' + dt.pos.lat.toFixed(5) + ', ' + dt.pos.lon.toFixed(5));
        if (dt.dir || dt.rest) L.push('    Fly-away: Richtung ' + (dt.dir || '–') + ', Restflugzeit ' + (dt.rest || '–') + ' min, max. ' + (dt.hmax || '–') + ' m');
        if (dt.herg) L.push('    Hergang: ' + dt.herg);
        if (dt.sch) L.push('    Schäden: ' + dt.sch);
        if (dt.pers) L.push('    Personen: ' + dt.pers);
        if (dt.sent) L.push('    Meldung abgesetzt: ' + dt.sent);
      });
    }
    var lk = d.evEnd ? d.lockEnd : stam().dev.lock; if (lk) L.push('GERÄT GESPERRT seit ' + lk.t + ' (' + lk.why + ') – Prüfung durch befähigte Person nötig');
    L.push('');
    L.push('CHECKLISTEN');
    [['Auftrag und Lage', CL.lage, d.cl || {}], ['Startplatz und Team', CL.platz, d.cl2 || {}]].forEach(function (x) { L.push('  ' + x[0] + ': ' + clDone(x[2], x[1]) + '/' + x[1].length); x[1].forEach(function (y, k) { if (!x[2][k]) L.push('    offen: ' + y); }); });
    var ds = d.ds || {};
    L.push(''); L.push('DATENSCHUTZ');
    L.push('  Aufnahmen: ' + (ds.st === 'none' ? 'keine Personen erkennbar' : ds.st === 'del' ? 'gelöscht (' + (ds.t || '') + ' Uhr)' : ds.st === 'keep' ? 'aufbewahrt bis ' + dTxt(pDate(ds.bis)) + (ds.zweck ? ', Zweck: ' + ds.zweck : '') + (ds.wo ? ', Speicherort: ' + ds.wo : '') + (ds.wer ? ', verantwortlich: ' + ds.wer : '') : 'noch nicht angegeben'));
    if (ds.inf) L.push('  Betroffene informiert: ' + ds.inf);
    (ds.wg || []).forEach(function (w) { L.push('  Weitergabe ' + w.t + ': ' + w.x); });
    var vf = d.fl.filter(function (f) { return f.vor; }); if (vf.length) L.push('  Vorflugkontrolle: ' + vf.map(function (f) { return 'Flug ' + f.n + ' ' + f.vor; }).join('; '));
    L.push('');
    L.push('NACH DEM EINSATZ');
    OK_END.forEach(function (x) { L.push('  [' + (d.ok[x[0]] ? 'x' : ' ') + '] ' + x[1] + (x[0] === 'nach' && d.ok.nachWer ? ' – durch ' + d.ok.nachWer : '') + (x[0] === 'log' && d.ok.logWo ? ' – ' + d.ok.logWo : '')); });
    L.push('');
    L.push('VERLAUF');
    d.log.forEach(function (e) { L.push('  ' + e.t + '  ' + e.x); });
    return L.join('\n');
  }
  function finish() {
    var s = St(), d = s.dr; if (!d) return;
    var f = curFlight(); if (f) land(f, 'beim Einsatzende');
    if (!String(d.f.ende || '').trim()) d.f.ende = nowT();
    d.log.push({ t: nowT(), x: 'Drohneneinsatz beendet' });
    /* Freigabeprüfung und Gerätesperre zum Einsatzende einfrieren (für spätere Berichte) */
    try { var e0 = evaluate(d); d.evEnd = { lvl: e0.lvl, items: e0.items.map(function (i) { return { st: i.st, name: i.name, val: i.val }; }) }; } catch (e) { /* ohne Stand */ }
    var lk0 = stam().dev.lock; d.lockEnd = lk0 ? { t: lk0.t, why: lk0.why } : null;
    fbSync(d);
    var ds = d.ds || {};
    if (ds.st !== 'none' && ds.st !== 'del') delList().push({ id: d.id, datum: d.f.datum || A.todayS(), ort: d.f.ort || '', bis: ds.st === 'keep' ? (ds.bis || isoIn(30)) : isoIn(7),
      zweck: ds.st === 'keep' ? (ds.zweck || '') : 'Aufnahmen prüfen – beim Einsatzende nichts angegeben', wo: ds.wo || '', wer: ds.wer || '' });
    if (!Array.isArray(s.drArch)) s.drArch = [];
    s.drArch.unshift(d); if (s.drArch.length > 50) s.drArch.length = 50;
    s.dr = null; s.view = null; s.drTab = 'check'; OPEN = {};
    save(); A.render(); A.toast('Drohneneinsatz beendet und archiviert');
    try { window.scrollTo(0, 0); } catch (e) { /* kein Scrollen */ }
  }

  /* ---------- Checklisten (aus der Drohnen-Checkliste FF Tautenhain; Wetter und Luftraum prüft die App selbst) ---------- */
  var CL = {
    lage: ['Auftrag vom Einsatzleiter: Was soll die Drohne leisten? (Lagebild, Personensuche, Wärmebild …)', 'Beim Einsatzleiter angemeldet, Funkrufname / Kanal abgesprochen',
      'Gefahren an der Einsatzstelle: Rauch, Thermik, Funkenflug, Stromleitungen, Kräne, Bäume', 'Menschenansammlungen und Schaulustige erkannt – nicht darüber fliegen',
      'Andere Drohnen im Umkreis? Einsatzleiter informieren (Zustimmung nötig)', 'Datenschutz: nur aufnehmen, was der Auftrag braucht'],
    platz: ['Startplatz eben, frei von Hindernissen, 5 m Freiraum, nicht im Rauch', 'Startplatz abgesperrt, Landematte ausgelegt', 'Luftraumbeobachter eingeteilt und eingewiesen',
      'Kommunikation Pilot – LRB – Einsatzleiter steht (Funk / Zuruf)', 'Notlandeplatz festgelegt', 'Abstand zu Stromleitungen, Funkmasten, Metallflächen (Kompass)'],
    vor: ['Rumpf, Arme, Gimbal und Kameras ohne Schäden, Linsen sauber', 'Propeller unbeschädigt und fest', 'Flugakku voll, eingerastet, Akkutemperatur ok; Akku Fernsteuerung ausreichend',
      'microSD-Karte eingelegt, Speicher frei', 'DJI Pilot 2: keine Warnungen, GNSS-Fix, Kompass ok', 'RTH-Höhe über dem höchsten Hindernis, Home-Punkt aktualisiert',
      'Max. Flughöhe und Distanz eingestellt, bei Signalverlust: RTH', 'Hinderniserkennung aktiv; bei Dämmerung/Nacht Positionslichter an'],
    ber: ['Flugakkus geladen bzw. auf Lagerspannung geprüft (im Winter warm lagern)', 'Akku der Fernsteuerung (RC Plus 2) geladen', 'Firmware Drohne, Akkus, RC und DJI Pilot 2 aktuell',
      'Ersatzpropeller, leere microSD-Karte, Tablet/Handy geladen', 'Offline-Karten für das Einsatzgebiet geladen', 'DJI-FlySafe-Freischaltungen gültig (bei Bedarf QEP für BOS)',
      'Versicherungsnachweis, Dienstanweisung und Checkliste im Koffer', 'Warnwesten Drohnentrupp, Absperrband, Landematte']
  };
  var FLUG_TIPS = ['Sichtkontakt halten (selbst oder durch den Luftraumbeobachter)', 'Hubschrauber in Sicht oder gemeldet: sofort landen', 'Akkustand und Windwarnungen im Blick, rechtzeitig zurück', 'Nicht über Menschenansammlungen; Abstand zur Wurfweite der Strahlrohre und zur Thermik'];
  function clDone(store, list) { return list.filter(function (x, i) { return store && store[i]; }).length; }
  function clBox(key, title, list, store, note, onAll) {
    var n = clDone(store, list), all = n === list.length, open = !all || OPEN['cl_' + key];
    var box = h('div', { class: 'drsec' }, h('h3', null, ic('chk'), title, h('span', { class: 'drcnt' + (all ? ' ok' : ''), text: n + '/' + list.length })));
    if (all) box.append(h('button', { type: 'button', class: 'drrow ok', onclick: function () { OPEN['cl_' + key] = !OPEN['cl_' + key]; A.render(); } },
      h('span', { class: 'ic', text: '✓' }), h('span', { class: 'nm', text: 'Vollständig' }), h('span', { class: 'vl', text: open ? 'ausblenden' : 'anzeigen' })));
    if (open) list.forEach(function (x, i) {
      box.append(h('button', { type: 'button', class: 'drrow ' + (store[i] ? 'ok' : 'na'), onclick: function () {
        if (store[i]) delete store[i]; else store[i] = nowT();
        if (onAll && clDone(store, list) === list.length) onAll();
        save(); A.render();
      } }, h('span', { class: 'ic', text: store[i] ? '✓' : '○' }), h('span', { class: 'nm', text: x }), h('span', { class: 'vl', text: store[i] || '' })));
    });
    if (note) box.append(h('p', { class: 'drnote', text: note }));
    return box;
  }

  /* ---------- Notfall-Assistent (EGRED Notfallverfahren, DGUV 208-058, BFU) ---------- */
  var NFL = [
    ['signal', 'Signalverlust', 'sat', ['Ruhe bewahren – die Drohne fliegt automatisch zurück (RTH)', 'Antennen der Fernsteuerung zur Drohne ausrichten, ggf. näher herangehen', 'Luftraumbeobachter verfolgt die Drohne mit den Augen', 'Einsatzleiter informieren'], { next: 'flyaway' }],
    ['akku', 'Akku kritisch', 'warn', ['Sofort landen – am nächsten sicheren Punkt, nicht auf RTH warten', 'Landeplatz freimachen, Personen fernhalten', 'Akku nach der Landung prüfen (Wärme, Verformung, Geruch) – ggf. aussondern'], {}],
    ['gnss', 'Kompass- / GPS-Fehler', 'sat', ['Ruhe bewahren: Drohne hält die Position nicht und treibt mit dem Wind (ATTI)', 'Höhe halten, Hindernissen ausweichen', 'Manuell auf Sicht zurückholen, Luftraumbeobachter gibt die Richtung an', 'Nach der Landung: Startplatz wechseln, Kompass kalibrieren'], {}],
    ['steuer', 'Drohne reagiert nicht', 'drone', ['Fernsteuerung neu verbinden, DJI Pilot 2 neu starten', 'Drohne hält Position oder fliegt RTH – Rückkehr abwarten', 'Bereich unter der Flugbahn und den Landeplatz freihalten'], { next: 'flyaway' }],
    ['flyaway', 'Drohne fliegt weg', 'plane', ['Letzte Position, Flugrichtung und Höhe merken (Screenshot der App DJI Pilot 2)', 'Fly-away-Meldung absetzen: Flugsicherung / Tower, Leitstelle und Polizei 110', 'Einsatzleiter informieren', 'Luftraumbeobachter verfolgt, solange sichtbar', 'Nach Ende der möglichen Flugzeit: Drohne bzw. Absturzstelle suchen'], { msg: 'fly', lock: 1 }],
    ['crash', 'Absturz / Schaden', 'warn', ['Absturzstelle absichern – Lithium-Akku: Brandgefahr, Abstand halten', 'Verletzte? Zuerst Erste Hilfe und Rettungsdienst', 'Heißen oder aufgeblähten Akku nicht anfassen; Akkubrand mit viel Wasser löschen', 'Einsatzleiter informieren', 'Position der Absturzstelle festhalten', 'Fotos von Lage und Schäden – nichts verändern, bis es dokumentiert ist', 'Flugdaten in DJI Pilot 2 nicht löschen (Flug-Log sichern)', 'Beteiligte schreiben ihre Erinnerungen getrennt auf'], { msg: 'bfu', lock: 1, pos: 1 }],
    ['person', 'Personenschaden', 'people', ['Erste Hilfe, Rettungsdienst über die Leitstelle', 'Einsatzleiter informieren', 'Unfallstelle sichern, Drohne nicht bewegen', 'Position festhalten', 'Schwere Verletzung = Unfall: unverzüglich der BFU melden', 'Schaden der Haftpflichtversicherung melden; verletzte Einsatzkräfte: Unfallanzeige an die Unfallkasse'], { msg: 'bfu', lock: 1, pos: 1 }],
    ['licht', 'Lichtausfall bei Nacht', 'sun', ['Notverfahren: Drohne auf direktem Weg zurückholen und landen', 'Höhe halten bzw. sicher verringern, Luftraumbeobachter beobachtet', 'Landeplatz ausleuchten', 'Ohne funktionierende Beleuchtung nicht wieder starten'], {}]
  ];
  var NFD = {}; NFL.forEach(function (x) { NFD[x[0]] = { id: x[0], n: x[1], ic: x[2], steps: x[3], o: x[4] }; });
  var NFOV = null;
  function nfOpenIdx() { var d = D(); if (!d || !d.nf) return -1; for (var i = d.nf.length - 1; i >= 0; i--) if (!d.nf[i].end) return i; return -1; }
  function lastFl() { var d = D(); if (!d) return null; var f = curFlight(); if (f) return f; var L = d.fl.filter(function (x) { return !x.x && x.land; }).pop(); return L && Date.now() - (L.ms + (L.dur || 0) * 60000) < 20 * 60000 ? L : null; }
  function lockDev(why) {
    var dv = stam().dev; if (dv.lock) return;
    dv.lock = { t: A.todayS() + ' ' + nowT(), why: why };
    log('Gerät ' + cfg().geraet + ' gesperrt bis zur Prüfung durch eine befähigte Person (' + why + ')');
  }
  function nfClose() { if (NFOV) { NFOV.remove(); NFOV = null; document.body.classList.remove('setopen'); } A.render(); }
  function nfStart(typ) {
    var d = D(), def = NFD[typ], f = lastFl(); if (!d || !def) return;
    if (!Array.isArray(d.nf)) d.nf = [];
    var n = { typ: typ, t: nowT(), ms: Date.now(), st: {}, fl: f ? f.n : null, data: {} };
    d.nf.push(n);
    log('NOTFALL: ' + def.n + (f ? ' (Flug ' + f.n + ')' : ''));
    if (f) { if (!f.vk) f.vk = { t: nowT(), x: '' }; f.vk.x = (String(f.vk.x || '').trim() ? f.vk.x + '; ' : '') + 'Notfall ' + nowT() + ': ' + def.n; fbSync(d); }
    if (def.o.lock) lockDev(def.n);
    save(); vib([400, 150, 400]);
    nfShow(d.nf.length - 1);
  }
  function nfShow(i) {
    var d = D(); if (!d) return;
    if (!NFOV) { NFOV = h('div', { class: 'drnov', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Notfall' }); document.body.append(NFOV); document.body.classList.add('setopen'); }
    NFOV.textContent = ''; NFOV.scrollTop = 0;
    var n = i == null || i < 0 ? null : d.nf[i], def = n ? NFD[n.typ] : null;
    NFOV.append(h('div', { class: 'drnh' }, ic(def ? def.ic : 'warn', 30), h('b', { text: def ? def.n : 'Notfall – was ist passiert?' }), h('span', { text: nowT() }),
      h('button', { type: 'button', class: 'drnx', 'aria-label': 'Schließen', onclick: nfClose }, '×')));
    var b = h('div', { class: 'drnb' }); NFOV.append(b);
    if (!n) {
      b.append(h('p', { class: 'drnote', text: 'Grundsatz: Im Zweifel nicht starten oder kontrolliert landen. Antippen öffnet die Schritte – alles wird mit Uhrzeit protokolliert.' }));
      var g = h('div', { class: 'drnch' });
      g.append(h('button', { type: 'button', onclick: function () { nfClose(); heli(); } }, ic('heli', 34), 'Hubschrauber nähert sich'));
      NFL.forEach(function (x) { g.append(h('button', { type: 'button', onclick: function () { nfStart(x[0]); } }, ic(x[2], 34), x[1])); });
      b.append(g);
      return;
    }
    var f = n.fl ? d.fl.filter(function (x) { return x.n === n.fl; })[0] : null;
    if (f && !f.land) b.append(h('button', { type: 'button', class: 'btn drstart', onclick: function () { land(f, 'Notfall: ' + def.n); nfShow(i); } }, 'Drohne ist unten – Flug ' + f.n + ' beenden'));
    var st = h('div', { class: 'drlist' });
    def.steps.forEach(function (x, k) {
      st.append(h('button', { type: 'button', class: 'drrow ' + (n.st[k] ? 'ok' : 'bad'), onclick: function () { if (n.st[k]) delete n.st[k]; else n.st[k] = nowT(); save(); nfShow(i); } },
        h('span', { class: 'ic', text: n.st[k] ? '✓' : String(k + 1) }), h('span', { class: 'nm', text: x }), h('span', { class: 'vl', text: n.st[k] || '' })));
    });
    b.append(st);
    if (def.o.pos) {
      var p = n.data.pos;
      b.append(h('div', { class: 'drsec' }, h('h3', null, ic('pin'), 'Position'),
        h('p', { class: 'sub', text: p ? p.lat.toFixed(5) + ', ' + p.lon.toFixed(5) + ' (±' + r0(p.acc) + ' m, ' + p.t + ' Uhr)' : 'Noch nicht festgehalten – an der Absturz- bzw. Unfallstelle antippen.' }),
        h('div', { class: 'tools' }, h('button', { type: 'button', class: 'btn', onclick: function () {
          A.locate().then(function (L) { n.data.pos = { lat: L.lat, lon: L.lon, acc: L.acc, t: nowT() }; log('Notfall ' + def.n + ': Position ' + L.lat.toFixed(5) + ', ' + L.lon.toFixed(5)); save(); nfShow(i); }, function (e) { A.toast((e && e.message) || 'Standort nicht ermittelt'); });
        } }, ic('pin'), ' Position hier festhalten'),
          p ? h('a', { class: 'btn ghost', href: 'https://www.openstreetmap.org/?mlat=' + p.lat.toFixed(5) + '&mlon=' + p.lon.toFixed(5) + '#map=18/' + p.lat.toFixed(5) + '/' + p.lon.toFixed(5), target: '_blank', rel: 'noopener' }, 'Karte ↗') : null)));
    }
    if (def.o.msg) b.append(nfMsg(d, n, def, f));
    if (stam().dev.lock) b.append(h('div', { class: 'drzone bad' }, h('b', { text: 'Gerät gesperrt bis zur Prüfung' }), h('span', { text: 'Erst nach Prüfung durch eine befähigte Person wieder einsetzen (DGUV 208-058). Freigabe im Bereich Flugbuch unter „Nachweise und Fristen“.' })));
    var tools = h('div', { class: 'tools' });
    if (def.o.next && !d.nf.some(function (x) { return x.typ === def.o.next && !x.end; })) tools.append(h('button', { type: 'button', class: 'btn', style: 'background:#d32f2f;border-color:#d32f2f;color:#fff', onclick: function () { nfStart(def.o.next); } }, 'Kommt nicht zurück: ' + NFD[def.o.next].n));
    tools.append(h('button', { type: 'button', class: 'btn ghost', onclick: function () { nfShow(null); } }, 'Anderer Notfall'));
    tools.append(h('button', { type: 'button', class: 'btn', onclick: function () { n.end = nowT(); log('Notfall abgeschlossen: ' + def.n + ' (' + Object.keys(n.st).length + ' von ' + def.steps.length + ' Schritten)'); save(); nfClose(); A.toast('Notfall abgeschlossen und protokolliert'); } }, 'Notfall abschließen'));
    b.append(tools);
  }
  /* Vorbereitete Meldungen: Fly-away (EGRED) und BFU-Unfallmeldung */
  function nfMsg(d, n, def, f) {
    var c = stam(), dt = n.data, box = h('div', { class: 'drsec' }), ta = h('textarea', { class: 'drmsg', readonly: true, 'aria-label': 'Meldung' });
    var tx = function () {
      var p = dt.pos || (f && f.lat != null ? { lat: f.lat, lon: f.lon } : d.pos), pos = p ? p.lat.toFixed(5) + ', ' + p.lon.toFixed(5) : 'unbekannt';
      if (def.o.msg === 'fly') return ['FLY-AWAY-MELDUNG – unbemanntes Luftfahrzeug außer Kontrolle', 'Wer: Feuerwehr ' + A.wehr() + ', Drohnentrupp, Pilot ' + (d.team.pil || '–') + (dt.tel ? ', Rückruf ' + dt.tel : ''),
        'Wo: ' + (d.f.ort || '–') + ' (' + pos + '), Kontrollverlust ' + n.t + ' Uhr', 'Was: Drohne ' + c.geraet + (c.dev.sn ? ' (SN ' + c.dev.sn + ')' : '') + ' reagiert nicht mehr auf Steuerbefehle',
        'Größe/Konfiguration: ' + (c.dev.size || 'ca. 1,9–2,1 kg, ca. 38 × 42 × 21 cm (Matrice 4TD), Positionslichter') , 'Letzte Flugrichtung: ' + (dt.dir || '–'), 'Max. Restflugzeit: ca. ' + (dt.rest || '–') + ' min', 'Max. erreichbare Höhe: ca. ' + (dt.hmax || '–') + ' m über Grund'].join('\n');
      return ['MELDUNG UNFALL / SCHWERE STÖRUNG – unbemanntes Luftfahrzeug (UAS)', 'Datum/Uhrzeit: ' + (d.f.datum || A.todayS()) + ', ' + n.t + ' Uhr', 'Ort: ' + (d.f.ort || '–') + ' (' + pos + ')',
        'Luftfahrzeug: ' + c.geraet + (c.dev.sn ? ', SN ' + c.dev.sn : ''), 'Betrieb: ' + (grundTxt(d.grund) || '–') + (d.grund === 'einsatz' ? ' (BOS, § 21k LuftVO)' : ''), 'Betreiber: Freiwillige Feuerwehr ' + A.wehr(),
        'Fernpilot: ' + (d.team.pil || '–') + ', Luftraumbeobachter: ' + (d.team.lrb || '–'), f ? 'Flug: Nr. ' + f.n + ', Start ' + f.start + ' Uhr, ' + f.art + ', max. ' + f.h + ' m' : 'Flug: –',
        'Art: ' + def.n, 'Hergang: ' + (dt.herg || '–'), 'Schäden am Gerät: ' + (dt.sch || '–'), 'Personen-/Drittschäden: ' + (dt.pers || '–'), 'Wetter: ' + ((f && f.wx) || '–'), 'Rückruf: ' + (dt.tel || '–')].join('\n');
    };
    var upd = function () { ta.value = tx(); save(); };
    var inp = function (label, key, type, ph) {
      var i = h(type === 'area' ? 'textarea' : 'input', type === 'area' ? { rows: 2, 'aria-label': label, placeholder: ph || '' } : { type: type || 'text', 'aria-label': label, placeholder: ph || '', inputmode: type === 'number' ? 'numeric' : null });
      i.value = dt[key] == null ? '' : dt[key];
      i.addEventListener('input', function () { dt[key] = i.value; upd(); });
      return h('label', { class: 'fld' }, h('span', { text: label }), i);
    };
    var kts = [];
    if (def.o.msg === 'fly') {
      if (dt.hmax == null) dt.hmax = f ? f.h : (d.fp.h || 120);
      if (dt.rest == null) dt.rest = Math.max(5, 45 - (f ? Math.round((Date.now() - f.ms) / 60000) : 0));
      box.append(h('h3', null, ic('phone'), 'Fly-away-Meldung'),
        h('div', { class: 'fld' }, h('span', { text: 'Letzte Flugrichtung' }), h('div', { class: 'chips' }, ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'].map(function (r) { return h('button', { type: 'button', class: 'chip', 'aria-pressed': dt.dir === r ? 'true' : 'false', onclick: function (e) { dt.dir = r; Array.prototype.forEach.call(e.currentTarget.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === e.currentTarget ? 'true' : 'false'); }); upd(); } }, r); }))),
        h('div', { class: 'drgrid' }, inp('Restflugzeit (min)', 'rest', 'number'), inp('Max. Höhe (m)', 'hmax', 'number'), inp('Rückruf-Nummer', 'tel', 'tel')));
      kts = [ktFind(/Flugsicherung|Tower/i), { n: 'Polizei', t: '110' }, ktFind(/Leitstelle/i)];
    } else {
      box.append(h('h3', null, ic('doc'), 'Meldung an die BFU'),
        h('p', { class: 'drnote', text: 'Pflicht bei Unfall oder schwerer Störung (z. B. schwere Verletzung, Beinahe-Zusammenstoß mit bemanntem Luftfahrzeug, Fluggerät vermisst). Im Zweifel anrufen – die BFU ist rund um die Uhr erreichbar (EGRED 5.4). Nicht mit unterdrückter Rufnummer anrufen; sonst Fax 0531 3548-246 oder Online-Meldung.' }),
        inp('Hergang', 'herg', 'area', 'Was ist passiert? Flugphase, Ursache soweit bekannt'), h('div', { class: 'drgrid' }, inp('Schäden am Gerät', 'sch'), inp('Personen-/Drittschäden', 'pers'), inp('Rückruf (Name, Telefon)', 'tel')));
      kts = [{ n: 'BFU (24 h)', t: '0531 3548-0' }, ktFind(/Einsatzleitung/i), ktFind(/Leitstelle/i)];
    }
    upd();
    box.append(ta, h('div', { class: 'tools' },
      h('button', { type: 'button', class: 'btn', onclick: function () { A.readMode(ta.value, function () { log('Meldung abgesetzt: ' + (def.o.msg === 'fly' ? 'Fly-away' : 'BFU') + ' – ' + nowT()); dt.sent = nowT(); save(); nfShow(d.nf.indexOf(n)); }); } }, 'Vorlesen (große Schrift)'),
      h('button', { type: 'button', class: 'btn ghost', onclick: function () { copy(ta.value); } }, 'Kopieren'),
      def.o.msg === 'bfu' ? h('a', { class: 'btn ghost', href: 'https://www.bfu-web.de', target: '_blank', rel: 'noopener' }, 'BFU online ↗') : null),
      h('div', { class: 'tools' }, kts.filter(function (k) { return k && String(k.t || '').trim(); }).map(function (k) { return h('a', { class: 'btn ghost', href: 'tel:' + String(k.t).replace(/[^\d+]/g, '') }, ic('phone'), ' ' + k.n); })),
      dt.sent ? h('p', { class: 'drnote', style: 'color:var(--ok);font-weight:700', text: 'Gemeldet um ' + dt.sent + ' Uhr' }) : null);
    return box;
  }

  /* ---------- Flugbuch gesamt (EGRED Anlage VII), Stammdaten, Fristen ---------- */
  function fb() { var s = St(); if (!Array.isArray(s.drFB)) s.drFB = []; return s.drFB; }
  function pDate(v) {
    var m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(String(v || '')); if (m) return new Date(+m[3], m[2] - 1, +m[1]);
    m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || '')); if (m) return new Date(+m[1], m[2] - 1, +m[3]);
    return null;
  }
  function dTxt(dt) { return dt ? pad(dt.getDate()) + '.' + pad(dt.getMonth() + 1) + '.' + dt.getFullYear() : '–'; }
  /* Monate addieren ohne Überlauf: 31.08. + 6 Monate = 28./29.02. (nicht 02./03.03.) */
  function addM(dt, m) { var x = new Date(dt.getTime()), day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + m); var last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); x.setDate(Math.min(day, last)); return x; }
  function days(dt) { var t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((dt - t) / 864e5); }
  function grundTxt(g) { var x = GRUND.filter(function (y) { return y[0] === g; })[0]; return x ? x[1] : ''; }
  /* Gelandete Flüge eines Einsatzes ins dauerhafte Flugbuch übernehmen (lfd. Nr. bleibt fest) */
  function fbSync(d) {
    if (!d || !Array.isArray(d.fl)) return;
    var c = stam(), B = fb();
    d.fl.forEach(function (f) {
      if (!f.land) return;
      var key = d.id + '-' + f.n, e = B.filter(function (x) { return x.key === key; })[0];
      if (!e) { e = { key: key, lfd: B.reduce(function (m, x) { return Math.max(m, x.lfd || 0); }, 0) + 1 }; B.push(e); }
      var t = d.team || {}, ff = d.f || {};
      e.datum = f.datum || ff.datum || ''; e.start = f.start; e.land = f.land; e.dur = f.dur || 0;
      e.pil = f.pil || ''; e.lrb = f.lrb || ''; e.kam = f.kam || ''; e.ef = t.ef || ''; e.el = ff.el || '';
      e.geraet = f.geraet || c.geraet; e.payload = f.payload || c.payload; e.ort = f.ort || ff.ort || ''; e.lat = f.lat; e.lon = f.lon;
      e.art = f.art || ''; e.h = f.h; e.akku = f.akku || ''; e.auftrag = f.auftrag || ''; e.grund = d.grund || ''; e.nr = ff.nr || '';
      e.vor = f.vor || f.pil || ''; e.nach = d.ok && d.ok.nach ? (String(d.ok.nachWer || '').trim() || f.pil || '') + ' (' + d.ok.nach + ')' : '';
      var vkm = f.vk && f.vk.m ? Object.keys(f.vk.m).map(function (k) { return ({ bfu: 'BFU', vers: 'Versicherung', ukt: 'Unfallkasse', el: 'Einsatzleiter' }[k] || k) + ' ' + f.vk.m[k]; }).join(', ') : '';
      e.vk = f.vk ? (String(f.vk.x || '').trim() || 'ja') + (vkm ? ' – gemeldet an ' + vkm : '') : ''; e.abw = f.abw || ''; e.note = f.note || ''; e.x = f.x || ''; e.ampel = f.ampel || '';
    });
  }
  function stam() {
    var c = cfg();
    if (!Array.isArray(c.pers)) c.pers = [];
    if (!c.dev || typeof c.dev !== 'object') c.dev = { sn: '', vers: '', pruef: '', pruefM: 12 };
    if (!c.akk || typeof c.akk !== 'object') c.akk = {};
    if (!c.payload) c.payload = 'Kamera (Weitwinkel, Tele, Wärmebild)';
    return c;
  }
  function akkuZyk(a) {
    var c = stam(), o = c.akk[a] || {}, d = D();
    /* nur Flüge mit dem eingestellten Gerät zählen (gleiche Akkunamen an einem anderen Gerät sind andere Akkus) */
    return (+o.zyk || 0) + fb().filter(function (x) { return x.akku === a && !x.x && (!x.geraet || x.geraet === c.geraet); }).length + (d ? d.fl.filter(function (f) { return f.akku === a && !f.x && !f.land; }).length : 0);
  }
  function pFlights(n) { n = String(n || '').trim().toLowerCase(); return n ? fb().filter(function (e) { return !e.x && String(e.pil || '').trim().toLowerCase() === n; }) : []; }
  function pStats(n) {
    var L = pFlights(n); if (!L.length) return 'Noch keine Flüge als Pilot im Flugbuch';
    var mins = L.reduce(function (s, e) { return s + (e.dur || 0); }, 0), last = null, n90 = 0;
    L.forEach(function (e) { var dt = pDate(e.datum); if (dt && (!last || dt > last)) last = dt; if (dt && days(dt) >= -90) n90++; });
    return L.length + ' Flüge, ' + mins + ' min · letzter am ' + dTxt(last) + ' · ' + n90 + ' in den letzten 90 Tagen';
  }
  /* Alle Fristen: Nachweise, Unterweisung, Versicherung, Prüfung, Akkus, Flugpraxis */
  function fristen() {
    var c = stam(), out = [];
    function add(who, what, dt, wd, kind) {
      if (!dt) return; var n = days(dt);
      out.push({ who: who, what: what, st: n < 0 ? 'bad' : n <= wd ? 'warn' : 'ok', kind: kind, txt: n < 0 ? 'abgelaufen am ' + dTxt(dt) : 'gültig bis ' + dTxt(dt) + (n <= wd ? ' (noch ' + n + ' Tage)' : '') });
    }
    c.pers.forEach(function (p) {
      var n = String(p.n || '').trim(); if (!n) return;
      add(n, 'EU-Kompetenznachweis A1/A3', pDate(p.a13), 60, 'lic');
      add(n, 'EU-Fernpilotenzeugnis A2', pDate(p.a2), 60, 'lic');
      var u = pDate(p.unt);
      if (u) add(n, 'Jährliche Unterweisung (DGUV 208-058)', addM(u, 12), 30, 'unt');
      else out.push({ who: n, what: 'Jährliche Unterweisung (DGUV 208-058)', st: 'warn', kind: 'unt', txt: 'noch nicht eingetragen' });
      var L = pFlights(n), last = null;
      L.forEach(function (e) { var dt = pDate(e.datum); if (dt && (!last || dt > last)) last = dt; });
      if (last && days(last) < -90) out.push({ who: n, what: 'Flugpraxis (Empfehlung)', st: 'warn', kind: 'praxis', txt: 'letzter Flug vor ' + (-days(last)) + ' Tagen – Übungsflug empfohlen (keine Rechtsfrist)' });
    });
    var g = c.geraet, v = pDate(c.dev.vers), pr = pDate(c.dev.pruef);
    if (c.dev.lock) out.push({ who: g, what: 'Gesperrt bis zur Prüfung', st: 'bad', kind: 'lock', txt: 'seit ' + c.dev.lock.t + ' – ' + c.dev.lock.why });
    var bl = pDate(c.ber && c.ber.last);
    if (bl && days(bl) < -30) out.push({ who: g, what: 'Einsatzbereitschaft (Gerätehaus)', st: 'warn', kind: 'ber', txt: 'zuletzt geprüft am ' + dTxt(bl) + ' – monatlich prüfen' });
    if (v) add(g, 'Haftpflichtversicherung (§ 43 LuftVG)', v, 30, 'vers');
    else out.push({ who: g, what: 'Haftpflichtversicherung (§ 43 LuftVG)', st: 'warn', kind: 'vers', txt: 'Ablaufdatum noch nicht eingetragen' });
    if (pr) add(g, 'Wiederkehrende Prüfung (befähigte Person)', addM(pr, +c.dev.pruefM || 12), 30, 'pruef');
    else out.push({ who: g, what: 'Wiederkehrende Prüfung (befähigte Person)', st: 'warn', kind: 'pruef', txt: 'letzte Prüfung noch nicht eingetragen' });
    delList().forEach(function (x) {
      if (x.done) return; var b = pDate(x.bis); if (!b) return; var n = days(b);
      out.push({ who: 'Aufnahmen vom ' + (x.datum || '') + (x.ort ? ' (' + x.ort + ')' : ''), what: 'Löschen (Datenschutz)', st: n < 0 ? 'bad' : n <= 3 ? 'warn' : 'ok', kind: 'del', ref: x,
        txt: (n < 0 ? 'überfällig seit ' : 'spätestens am ') + dTxt(b) + (x.wo ? ' · ' + x.wo : '') + (x.zweck ? ' · ' + x.zweck : '') });
    });
    c.akkus.forEach(function (a) {
      var o = c.akk[a] || {}, z = akkuZyk(a), mx = +o.max || 200;
      if (z >= mx) out.push({ who: 'Akku ' + a, what: 'Ladezyklen', st: 'bad', kind: 'akku', a: a, txt: z + ' von ' + mx + ' – prüfen bzw. aussondern' });
      else if (z >= mx * 0.9) out.push({ who: 'Akku ' + a, what: 'Ladezyklen', st: 'warn', kind: 'akku', a: a, txt: z + ' von ' + mx });
    });
    out.sort(function (a, b) { return rank(b.st) - rank(a.st); });
    return out;
  }
  function frOpen() { return fristen().filter(function (x) { return x.st !== 'ok'; }); }

  /* Ansicht: Fristen, Flugbuch gesamt mit Filter und Export, Stammdaten */
  var FBF = { p: '', g: '', y: '' };
  function fbRows() {
    return fb().filter(function (e) {
      var dt = pDate(e.datum);
      return (!FBF.p || String(e.pil || '').trim() === FBF.p) && (!FBF.g || e.geraet === FBF.g) && (!FBF.y || (dt && String(dt.getFullYear()) === FBF.y));
    }).sort(function (a, b) { return a.lfd - b.lfd; });
  }
  function uniq(arr) { var o = []; arr.forEach(function (x) { x = String(x || '').trim(); if (x && o.indexOf(x) < 0) o.push(x); }); return o.sort(); }
  function sel(label, key, opts) {
    var s = h('select', { 'aria-label': label });
    s.append(h('option', { value: '', text: label + ': alle' }));
    opts.forEach(function (o) { var op = h('option', { value: o, text: o }); if (FBF[key] === o) op.selected = true; s.append(op); });
    s.addEventListener('change', function () { FBF[key] = s.value; A.render(); });
    return s;
  }
  function dfld(label, obj, key) {
    var i = h('input', { type: 'date', value: obj[key] || '', 'aria-label': label });
    i.addEventListener('change', function () { obj[key] = i.value; save(); soft(); });
    return h('label', { class: 'fld' }, h('span', { text: label }), i);
  }
  function bookParts() {
    var c = stam(), out = [], fr = fristen(), op = fr.filter(function (x) { return x.st !== 'ok'; });
    /* Fristen */
    var fs = h('div', { class: 'drsec' }, h('h3', null, ic('warn'), 'Nachweise und Fristen'));
    if (!op.length) fs.append(h('div', { class: 'drzone ok' }, h('b', { text: 'Alles in Ordnung' }), h('span', { text: fr.length ? fr.length + ' Fristen geprüft' : 'Noch keine Stammdaten eingetragen' })));
    op.forEach(function (x) { fs.append(h('div', { class: 'drzone ' + x.st }, h('b', { text: x.who + ': ' + x.what }), h('span', { text: x.txt }))); });
    if (c.dev.lock) {
      var by = h('input', { type: 'text', list: 'nameList', autocomplete: 'off', placeholder: 'Name der befähigten Person', 'aria-label': 'Geprüft durch' });
      fs.append(h('div', { class: 'drabw' }, h('b', { text: 'Gerät nach der Prüfung freigeben' }),
        h('p', { class: 'drnote', text: 'Sicht- und Funktionsprüfung nach Absturz bzw. Unfall durch eine befähigte Person (DGUV 208-058). Das Prüfdatum wird als „letzte Prüfung“ übernommen.' }), by,
        h('div', { class: 'tools' }, h('button', { type: 'button', class: 'btn', onclick: function () {
          var v = String(by.value || '').trim(); if (v.length < 3) { A.toast('Bitte eintragen, wer geprüft hat.'); return; }
          var dt = new Date(), iso = dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
          if (!Array.isArray(c.dev.locks)) c.dev.locks = [];
          c.dev.locks.push({ t: c.dev.lock.t, why: c.dev.lock.why, frei: A.todayS() + ' ' + nowT(), by: v });
          c.dev.lock = null; c.dev.pruef = iso; names([v]);
          if (D()) log('Gerät nach Prüfung freigegeben (geprüft durch ' + v + ')');
          save(); A.render(); A.toast('Gerät freigegeben');
        } }, 'Prüfung erfolgt – freigeben'))));
    }
    fs.append(h('p', { class: 'drnote', text: 'Erinnert rechtzeitig: Nachweise 60 Tage, Unterweisung, Versicherung und Prüfung 30 Tage vorher. Gelb auch, wenn ein Pilot über 90 Tage nicht geflogen ist.' }));
    out.push(fs);
    /* Aufnahmen löschen (Datenschutz) */
    var dl = delList().filter(function (x) { return !x.done; });
    if (dl.length) {
      var ds = h('div', { class: 'drsec' }, h('h3', null, ic('eye'), 'Aufnahmen löschen'));
      dl.forEach(function (x) {
        var b = pDate(x.bis), n = b ? days(b) : 0;
        ds.append(h('div', { class: 'drzone ' + (n < 0 ? 'bad' : n <= 3 ? 'warn' : 'ok') }, h('b', { text: 'Einsatz vom ' + x.datum + (x.ort ? ' · ' + x.ort : '') }),
          h('span', { text: (n < 0 ? 'Überfällig seit ' : 'Löschen spätestens am ') + dTxt(b) + [x.zweck, x.wo, x.wer].filter(Boolean).map(function (y) { return ' · ' + y; }).join('') }),
          h('div', { class: 'tools', style: 'margin-top:6px' },
            h('button', { type: 'button', class: 'btn', style: 'min-height:44px', onclick: twice('Wirklich alle Kopien gelöscht?', function () { x.done = A.todayS() + ' ' + nowT(); if (D()) log('Aufnahmen vom ' + x.datum + ' gelöscht'); save(); A.render(); A.toast('Löschung vermerkt'); }) }, 'Gelöscht'),
            h('button', { type: 'button', class: 'btn ghost', style: 'min-height:44px', onclick: function () { var base = b && days(b) > 0 ? b : new Date(); base = new Date(base.getTime()); base.setDate(base.getDate() + 30); x.bis = base.getFullYear() + '-' + pad(base.getMonth() + 1) + '-' + pad(base.getDate()); save(); A.render(); } }, '+30 Tage'))));
      });
      ds.append(h('p', { class: 'drnote', text: 'Löschen gilt für alle Kopien: SD-Karte, Tablet, Handys, Laufwerke, E-Mail-Anhänge. Längere Aufbewahrung nur mit Grund (z. B. Anforderung der Polizei).' }));
      out.push(ds);
    }
    /* Einsatzbereitschaft im Gerätehaus */
    if (!c.ber || typeof c.ber !== 'object') c.ber = { it: {}, last: '' };
    if (!c.ber.it) c.ber.it = {};
    var bb = clBox('ber', 'Einsatzbereitschaft (Gerätehaus)', CL.ber, c.ber.it, c.ber.last ? 'Zuletzt vollständig: ' + dTxt(pDate(c.ber.last)) + '. Monatlich und nach jedem Einsatz prüfen.' : 'Monatlich und nach jedem Einsatz prüfen.', function () {
      var dt = new Date(); c.ber.last = dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
    });
    if (clDone(c.ber.it, CL.ber)) bb.append(h('div', { class: 'tools' }, h('button', { type: 'button', class: 'btn ghost', onclick: twice('Alle Haken löschen?', function () { c.ber.it = {}; OPEN.cl_ber = true; save(); A.render(); }) }, 'Neue Kontrolle beginnen')));
    out.push(bb);
    /* Flugbuch gesamt */
    var rows = fbRows(), mins = rows.filter(function (e) { return !e.x; }).reduce(function (s, e) { return s + (e.dur || 0); }, 0);
    var B = fb(), sec = h('div', { class: 'drsec full' }, h('h3', null, ic('book'), 'Flugbuch gesamt'));
    sec.append(h('div', { class: 'tools' },
      sel('Pilot', 'p', uniq(B.map(function (e) { return e.pil; }))), sel('Gerät', 'g', uniq(B.map(function (e) { return e.geraet; }))),
      sel('Jahr', 'y', uniq(B.map(function (e) { var dt = pDate(e.datum); return dt ? String(dt.getFullYear()) : ''; })).reverse())));
    sec.append(h('p', { class: 'sub', text: rows.filter(function (e) { return !e.x; }).length + ' Flüge, ' + (mins >= 60 ? Math.floor(mins / 60) + ' h ' + (mins % 60) + ' min' : mins + ' min') + (FBF.p ? ' · persönliches Flugbuch ' + FBF.p : '') + (FBF.g ? ' · Gerät ' + FBF.g : '') }));
    if (rows.length) {
      var t = h('table', { class: 'drtbl' }, h('thead', null, h('tr', null, ['Nr.', 'Datum', 'Zeit', 'Pilot / LRB', 'Gerät · Akku', 'Ort', 'Grund', 'Vork.'].map(function (x) { return h('th', { text: x }); }))));
      var tb = h('tbody');
      rows.slice().reverse().slice(0, 100).forEach(function (e) {
        tb.append(h('tr', { class: e.x ? 'x' : '' }, h('td', { text: String(e.lfd) }), h('td', { text: e.datum }), h('td', { text: e.start + '–' + e.land + ' (' + e.dur + ' min)' }),
          h('td', { text: (e.pil || '–') + ' / ' + (e.lrb || '–') }), h('td', { text: e.geraet + (e.akku ? ' · ' + e.akku : '') }), h('td', { text: e.ort || '–' }), h('td', { text: grundTxt(e.grund) || '–' }), h('td', { text: e.vk ? 'Ja' : 'Nein' })));
      });
      t.append(tb); sec.append(h('div', { class: 'drwrap' }, t));
      if (rows.length > 100) sec.append(h('p', { class: 'drnote', text: 'Angezeigt: die letzten 100. Drucken und CSV enthalten alle ' + rows.length + '.' }));
    } else sec.append(h('p', { class: 'sub', text: B.length ? 'Keine Flüge für diese Auswahl.' : 'Noch keine abgeschlossenen Flüge. Jeder gelandete Flug kommt automatisch hierher.' }));
    sec.append(h('div', { class: 'tools' },
      h('button', { type: 'button', class: 'btn', onclick: function () { if (!rows.length) { A.toast('Keine Flüge für diese Auswahl.'); return; } printFB(rows); } }, ic('doc'), ' Drucken / PDF'),
      h('button', { type: 'button', class: 'btn ghost', onclick: function () { if (!rows.length) { A.toast('Keine Flüge für diese Auswahl.'); return; } csvFB(rows); } }, 'CSV für Excel')));
    sec.append(h('p', { class: 'drnote', text: 'Nach EGRED 2, Anlage VII: jeder Flug, Fehleinträge werden gestrichen statt entfernt, mindestens 2 Jahre aufbewahren. Die Daten liegen nur auf diesem Gerät – regelmäßig als PDF sichern und unterschreiben.' }));
    out.push(sec);
    /* Frühere Drohneneinsätze mit Bericht */
    var ar = St().drArch || [];
    if (ar.length) {
      var as = h('div', { class: 'drsec full' }, h('h3', null, ic('flag'), 'Frühere Drohneneinsätze'));
      ar.slice(0, 20).forEach(function (a) {
        var nf = (a.fl || []).filter(function (f) { return !f.x; }).length;
        as.append(h('div', { class: 'drinf' }, h('span', { class: 'nm', text: (a.f.datum || '') + ' · ' + (grundTxt(a.grund) || 'Einsatzgrund offen') }, h('small', { text: [a.f.nr ? 'Nr. ' + a.f.nr : '', a.f.ort, nf + ' Flüge', (a.nf || []).length ? (a.nf.length + ' Notfall') : ''].filter(Boolean).join(' · ') })),
          h('button', { type: 'button', class: 'btn ghost', onclick: function () { saveWord(a); } }, 'Word'),
          navigator.share ? h('button', { type: 'button', class: 'btn ghost', onclick: function () { shareWord(a); } }, 'Teilen') : h('span')));
      });
      if (ar.length > 20) as.append(h('p', { class: 'drnote', text: 'Angezeigt: die letzten 20 von ' + ar.length + '.' }));
      out.push(as);
    }
    /* Stammdaten */
    var sd = h('details', { class: 'drsec full', open: !!OPEN.stam }, h('summary', null, h('b', { text: 'Stammdaten: Personen, Gerät, Akkus' })));
    sd.addEventListener('toggle', function () { OPEN.stam = sd.open; });
    var pl = h('div', { class: 'drlist' });
    c.pers.forEach(function (p, i) {
      var nm = h('input', { type: 'text', value: p.n || '', list: 'nameList', autocomplete: 'off', 'aria-label': 'Name', placeholder: 'Name' });
      nm.addEventListener('input', function () { p.n = nm.value; save(); });
      nm.addEventListener('change', function () { names([nm.value]); save(); soft(); });
      pl.append(h('div', { class: 'drpers' },
        h('div', { class: 'drgrid' }, h('label', { class: 'fld' }, h('span', { text: 'Name' }), nm), dfld('A1/A3 gültig bis', p, 'a13'), dfld('A2 gültig bis', p, 'a2'), dfld('Letzte Unterweisung am', p, 'unt')),
        h('div', { class: 'tools' }, h('span', { class: 'sub', style: 'flex:1', text: pStats(p.n) }),
          h('button', { type: 'button', class: 'btn ghost', style: 'min-height:44px;padding:0 10px', onclick: twice('Sicher?', function () { c.pers.splice(i, 1); save(); A.render(); }, 'p' + i) }, 'Entfernen'))));
    });
    var d = D(), miss = d ? uniq([d.team.pil, d.team.lrb, d.team.kam, d.team.ef]).filter(function (n) { return !c.pers.some(function (p) { return String(p.n || '').trim().toLowerCase() === n.toLowerCase(); }); }) : [];
    sd.append(h('b', { text: 'Personen (Piloten, Luftraumbeobachter)' }), pl, h('div', { class: 'tools' },
      h('button', { type: 'button', class: 'btn ghost', onclick: function () { c.pers.push({ n: '', a13: '', a2: '', unt: '' }); save(); A.render(); } }, '+ Person'),
      miss.length ? h('button', { type: 'button', class: 'btn ghost', onclick: function () { miss.forEach(function (n) { c.pers.push({ n: n, a13: '', a2: '', unt: '' }); }); save(); A.render(); } }, 'Team übernehmen (' + miss.length + ')') : null));
    var dv = c.dev;
    sd.append(h('b', { text: 'Fluggerät: ' + c.geraet }), h('div', { class: 'drgrid' },
      fld('Seriennummer', dv, 'sn', ''), fld('Nutzlast (Payload)', c, 'payload', ''), fld('Größe / Gewicht (für Fly-away-Meldung)', dv, 'size', 'ca. 1,9–2,1 kg, ca. 38 × 42 × 21 cm'), dfld('Versicherung gültig bis', dv, 'vers'), dfld('Letzte Prüfung am', dv, 'pruef'),
      (function () { var i = h('input', { type: 'number', min: '1', step: '1', value: String(dv.pruefM || 12), 'aria-label': 'Prüfintervall in Monaten', inputmode: 'numeric' }); i.addEventListener('change', function () { var v = parseInt(i.value, 10); if (v > 0) { dv.pruefM = v; save(); soft(); } }); return h('label', { class: 'fld' }, h('span', { text: 'Prüfintervall (Monate)' }), i); })()));
    var ag = h('div', { class: 'drgrid' });
    c.akkus.forEach(function (a) {
      if (!c.akk[a]) c.akk[a] = { zyk: 0, max: 200 };
      var o = c.akk[a];
      var z0 = h('input', { type: 'number', min: '0', step: '1', value: String(o.zyk || 0), inputmode: 'numeric', 'aria-label': 'Akku ' + a + ' Zyklen vorher' });
      var mx = h('input', { type: 'number', min: '1', step: '1', value: String(o.max || 200), inputmode: 'numeric', 'aria-label': 'Akku ' + a + ' maximale Zyklen' });
      z0.addEventListener('change', function () { o.zyk = Math.max(0, parseInt(z0.value, 10) || 0); save(); soft(); });
      mx.addEventListener('change', function () { o.max = Math.max(1, parseInt(mx.value, 10) || 200); save(); soft(); });
      ag.append(h('div', { class: 'fld' }, h('span', { text: 'Akku ' + a + ': ' + akkuZyk(a) + ' Zyklen' }), h('div', { class: 'tools', style: 'flex-wrap:nowrap' }, z0, mx), h('small', { class: 'sub', text: 'vorher · max.' })));
    });
    sd.append(h('b', { text: 'Akkus (Zyklen zählen automatisch je Flug)' }), ag,
      h('p', { class: 'drnote', text: 'Akkus und Gerät werden unten im Bereich Check unter „Grenzwerte, Akkus und Telefonnummern“ benannt. Max. Zyklen nach Herstellerangabe (DJI-App zeigt die echten Ladezyklen).' }));
    out.push(sd);
    return out;
  }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function printFB(rows) {
    var c = stam(), cells = function (arr) { return arr.filter(function (x) { return x != null && String(x).trim() !== ''; }).map(esc).join('<br>'); };
    var head = ['Lfd. Nr.', 'Datum', 'Team / Pilot', 'Fluggerät', 'Örtlichkeit / Einsatzort', 'Start', 'Landung', 'Dauer', 'Flugart', 'Payload', 'Einsatzgrund', 'Einsatzleiter', 'Vor-/Nachflug&shy;kontrolle durch', 'Vorkomm&shy;nisse', 'Bemerkung', 'Unterschrift'];
    var tr = rows.map(function (e) {
      return '<tr' + (e.x ? ' class="x"' : '') + '>' + [
        esc(e.lfd), esc(e.datum), cells(['Pilot: ' + (e.pil || '–'), 'LRB: ' + (e.lrb || '–'), e.kam ? 'Kamera: ' + e.kam : '']), cells([e.geraet, e.akku ? 'Akku ' + e.akku : '']),
        cells([e.ort, e.lat != null ? (+e.lat).toFixed(5) + ', ' + (+e.lon).toFixed(5) : '']), esc(e.start), esc(e.land), esc((e.dur || 0) + ' min'), cells([e.art, e.h ? 'max. ' + e.h + ' m' : '']),
        esc(e.payload), cells([grundTxt(e.grund), e.nr ? 'Nr. ' + e.nr : '']), esc(e.el), cells(['Vor: ' + (e.vor || '–'), 'Nach: ' + (e.nach || '–')]), esc(e.vk ? 'Ja: ' + e.vk : 'Nein'),
        cells([e.auftrag, e.abw ? 'Abweichung: ' + e.abw : '', e.note, e.x ? 'GESTRICHEN ' + e.x + ' (Fehleintrag)' : '']), ''
      ].map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>';
    }).join('');
    var d0 = rows[0].datum, d1 = rows[rows.length - 1].datum;
    var doc = '<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Flugbuch Drohne</title><style>' +
      '@page{size:A4 landscape;margin:12mm 10mm 14mm;@bottom-right{content:"Seite " counter(page) " von " counter(pages);font:8pt Arial,sans-serif}@bottom-left{content:"Flugbuch Drohne – Feuerwehr ' + esc(A.wehr()) + '";font:8pt Arial,sans-serif}}' +
      'body{font:8.5pt/1.3 Arial,sans-serif;color:#000;margin:0}h1{font-size:14pt;margin:0 0 2px}.meta{margin:0 0 6px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #000;padding:2px 3px;vertical-align:top;text-align:left}' +
      'th{background:#e8e8e8;font-size:7.5pt}thead{display:table-header-group}tr{page-break-inside:avoid}tr.x td{text-decoration:line-through;color:#555}td:last-child{width:24mm}.sig{margin-top:10mm;display:flex;gap:20mm}.sig div{border-top:1px solid #000;padding-top:2px;min-width:70mm}' +
      '</style></head><body><h1>Flugbuch Drohne – Feuerwehr ' + esc(A.wehr()) + '</h1>' +
      '<p class="meta">' + esc([FBF.g ? 'Fluggerät: ' + FBF.g : 'Fluggerät: ' + c.geraet + (c.dev.sn ? ' (SN ' + c.dev.sn + ')' : ''), FBF.p ? 'Persönliches Flugbuch: ' + FBF.p : '', 'Zeitraum: ' + d0 + ' – ' + d1, rows.length + ' Einträge', 'Stand: ' + A.todayS() + ' ' + nowT() + ' Uhr'].filter(Boolean).join(' · ')) +
      '<br>Nach BBK EGRED 2, Anlage VII. Fehleinträge sind gestrichen, nicht entfernt. Aufbewahrung mindestens 2 Jahre.</p>' +
      '<table><thead><tr>' + head.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + tr + '</tbody></table>' +
      '<div class="sig"><div>Ort, Datum</div><div>Unterschrift Verantwortlicher</div></div></body></html>';
    var fr = document.createElement('iframe');
    fr.setAttribute('aria-hidden', 'true'); fr.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
    document.body.append(fr);
    var wd = fr.contentWindow.document; wd.open(); wd.write(doc); wd.close();
    setTimeout(function () { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { A.toast('Drucken geht hier nicht.'); } setTimeout(function () { fr.remove(); }, 60000); }, 400);
  }
  function csvFB(rows) {
    /* Text, der mit = + - @ beginnt, würde Excel als Formel ausführen: mit ' entschärfen (Zahlen wie -3 bleiben) */
    var q = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v) && !/^-?\d+([.,]\d+)?$/.test(v)) v = "'" + v; return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var L = [['Lfd. Nr.', 'Datum', 'Pilot', 'Luftraumbeobachter', 'Kameraführer', 'Einheitsführer', 'Fluggerät', 'Akku', 'Örtlichkeit', 'Breite', 'Länge', 'Start', 'Landung', 'Dauer (min)', 'Flugart', 'Max. Höhe (m)', 'Payload', 'Einsatzgrund', 'Einsatz-Nr.', 'Einsatzleiter', 'Auftrag', 'Vorflugkontrolle durch', 'Nachflugkontrolle durch', 'Vorkommnisse', 'Abweichung', 'Bemerkung', 'Gestrichen'].join(';')];
    rows.forEach(function (e) {
      L.push([e.lfd, e.datum, e.pil, e.lrb, e.kam, e.ef, e.geraet, e.akku, e.ort, e.lat != null ? String((+e.lat).toFixed(5)).replace('.', ',') : '', e.lon != null ? String((+e.lon).toFixed(5)).replace('.', ',') : '',
        e.start, e.land, e.dur, e.art, e.h, e.payload, grundTxt(e.grund), e.nr, e.el, e.auftrag, e.vor, e.nach, e.vk ? 'Ja: ' + e.vk : 'Nein', e.abw, e.note, e.x ? 'gestrichen ' + e.x : ''].map(q).join(';'));
    });
    var dt = new Date(), name = 'Flugbuch-Drohne-' + dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()) + '.csv';
    var url = URL.createObjectURL(new Blob(['﻿' + L.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    var a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 3000);
    A.toast('CSV gespeichert: ' + name);
  }
  /* Eigene Seite ohne laufenden Einsatz (vom Startbildschirm) */
  function openBook() {
    var s = St(); s.view = 'drohne'; s.drBook = 1; save(); A.render();
    try { window.scrollTo(0, 0); } catch (e) { /* kein Scrollen */ }
  }
  function bookPage(app) {
    document.body.classList.add('idle');
    var nav = document.getElementById('bnav'); if (nav) nav.textContent = '';
    var wrap = h('div', { class: 'dr' });
    wrap.append(h('div', { class: 'tools' },
      h('button', { type: 'button', class: 'btn ghost', onclick: function () { var s = St(); s.view = null; s.drBook = 0; save(); A.render(); } }, '← Zurück'),
      h('button', { type: 'button', class: 'btn', onclick: open }, ic('drone'), ' Drohneneinsatz anlegen')));
    bookParts().forEach(function (x) { wrap.append(x); });
    app.append(wrap);
  }
  function startBtns() {
    var d = D(), n = frOpen(), bad = n.some(function (x) { return x.st === 'bad'; });
    return h('div', { style: 'display:contents' },
      h('button', { type: 'button', class: 'bigbtn drone', onclick: open }, h('b', null, ic('drone', 28), h('span', { text: d ? 'Drohneneinsatz fortsetzen' : 'Drohneneinsatz' })),
        h('span', { class: 'bs', text: d ? (curFlight() ? 'Flug läuft – öffnen' : 'Angelegt um ' + (d.f.alarm || '') + ' Uhr – öffnen') : 'Standort, Wetter, Wind in Flughöhe, Kp und Luftraum (dipul) werden automatisch geprüft' })),
      h('button', { type: 'button', class: 'btn ghost drbookbtn' + (bad ? ' bad' : n.length ? ' warn' : ''), onclick: openBook }, ic('book'), h('span', { text: 'Flugbuch und Fristen' + (n.length ? ' · ' + n.length + ' prüfen' : '') })));
  }

  /* ---------- Grenzwerte, Akkus, Telefonnummern ---------- */
  function settingsBox() {
    var c = cfg(), L = c.lim;
    var det = h('details', { class: 'drsec' }, h('summary', null, h('b', { text: 'Grenzwerte, Akkus und Telefonnummern' })));
    var num = function (label, key, step) {
      var i = h('input', { type: 'number', step: step || '1', value: String(L[key]), 'aria-label': label, inputmode: 'decimal' });
      i.addEventListener('change', function () { var v = parseFloat(String(i.value).replace(',', '.')); if (isFinite(v)) { L[key] = v; save(); } });
      return h('label', { class: 'fld' }, h('span', { text: label }), i);
    };
    det.append(h('div', { class: 'drgrid' },
      num('Wind/Böen max. (m/s)', 'wind', '0.5'), num('Wind gelb ab (m/s)', 'warn', '0.5'), num('Temperatur min. (°C)', 'tmin'), num('Temperatur max. (°C)', 'tmax'),
      num('Kp rot ab', 'kp', '0.5'), num('Kp gelb ab', 'kpw', '0.5'), num('Dämmerung gelb (min vorher)', 'dusk'), num('Sicht rot unter (m)', 'vis', '100'), num('Ablösung Pilot nach (min)', 'abl')));
    var ger = h('input', { type: 'text', value: c.geraet, 'aria-label': 'Fluggerät' }); ger.addEventListener('input', function () { c.geraet = ger.value || 'Drohne'; save(); });
    var ak = h('input', { type: 'text', value: c.akkus.join(', '), 'aria-label': 'Akkus' }); ak.addEventListener('change', function () { var a = ak.value.split(/[,;]+/).map(function (x) { return x.trim(); }).filter(Boolean); if (a.length) { c.akkus = a; save(); } });
    det.append(h('div', { class: 'drgrid' }, h('label', { class: 'fld' }, h('span', { text: 'Fluggerät' }), ger), h('label', { class: 'fld' }, h('span', { text: 'Akkus (mit Komma getrennt)' }), ak)));
    var kl = h('div', { class: 'drlist' });
    var drawK = function () {
      kl.textContent = '';
      c.kt.forEach(function (k, i) {
        var n = h('input', { type: 'text', value: k.n, 'aria-label': 'Stelle' }), t = h('input', { type: 'tel', value: k.t, 'aria-label': 'Telefon ' + k.n, placeholder: 'Telefon' });
        n.addEventListener('input', function () { k.n = n.value; save(); }); t.addEventListener('input', function () { k.t = t.value; save(); });
        kl.append(h('div', { class: 'drgrid', style: 'grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) auto' }, n, t, h('button', { type: 'button', class: 'btn ghost', style: 'min-height:44px;padding:0 10px', 'aria-label': 'Entfernen', onclick: function () { c.kt.splice(i, 1); save(); drawK(); } }, '×')));
      });
    };
    drawK();
    det.append(h('b', { text: 'Telefonnummern' }), kl, h('div', { class: 'tools' }, h('button', { type: 'button', class: 'btn ghost', onclick: function () { c.kt.push({ n: '', t: '' }); save(); drawK(); } }, '+ Stelle')));
    det.append(h('p', { class: 'drnote', text: 'Grenzwerte nach Herstellerangabe des eigenen Geräts einstellen. Standard: DJI Matrice 4TD (Wind 12 m/s, −20 bis 50 °C, IP55).' }));
    return det;
  }

  /* ---------- Ansicht ---------- */
  function view(app) {
    var d = D();
    if (!d) { if (St().drBook) bookPage(app); return; }
    clearInterval(TIMER);
    if (!BUSY) d.chkBusy = false;
    if (!d.cl) d.cl = {}; if (!d.cl2) d.cl2 = {}; if (!d.clv) d.clv = {}; if (!Array.isArray(d.nf)) d.nf = [];
    if (!d.ack) d.ack = {}; if (!d.info) d.info = {}; if (!d.ok) d.ok = {}; if (!d.heli) d.heli = []; if (!d.fl) d.fl = []; if (!d.log) d.log = []; if (!d.fp) d.fp = { h: 120, r: 500, art: 'VLOS', akku: '' }; if (!d.team) d.team = {};
    var ev = evaluate(d), t = curTab();
    document.body.setAttribute('data-tab', 'drohne');
    app.append(({ check: secCheck, luft: secLuft, flug: secFlug, buch: secBuch, ende: secEnde }[t])(d, ev));
    var nav = document.getElementById('bnav');
    if (nav) {
      nav.textContent = ''; nav.style.setProperty('--bn', TABS.length);
      TABS.forEach(function (x) {
        var badge = x[0] === 'check' ? (ev.lvl === 'bad' ? '!' : '') : x[0] === 'flug' ? (curFlight() ? '●' : d.fl.length ? String(d.fl.filter(function (f) { return !f.x; }).length) : '') : x[0] === 'luft' ? (infoList(d).filter(function (i) { return i.must && !d.info[i.k]; }).length || '') : '';
        nav.append(h('button', { type: 'button', 'data-tab': x[0], 'aria-current': x[0] === t ? 'page' : null, onclick: function () { setTab(x[0]); } }, ic(x[2], 26), h('span', { text: x[1] }), h('span', { class: 'bb' + (badge === '!' || badge === '●' ? ' al' : ''), 'aria-hidden': 'true', text: String(badge) })));
      });
    }
  }
  /* Regelmäßige Überwachung: im Flug alle 10 min, sonst alle 15 min; Warnung vor der Dunkelheit im Flug */
  var DUSK_SAID = {};
  setInterval(function () {
    var s = St(), d = s && s.dr; if (!d || !d.chk) return;
    var f = curFlight(), age = Date.now() - (d.chk.ms || 0);
    if (navigator.onLine !== false && !BUSY && age > (f ? 10 : 15) * 60000) runCheck(false);
    if (f && d.pos) {
      var cv = sunEv(d.pos.lat, d.pos.lon, new Date(), 96), left = cv.set - minNow();
      if (left > 0 && left <= 15 && !DUSK_SAID[d.id]) { DUSK_SAID[d.id] = 1; A.toast('Noch ' + Math.round(left) + ' min bis zur Dunkelheit – Nachtflug-Bedingungen prüfen oder landen.', null, 9000); vib([300, 100, 300]); log('Hinweis: ' + Math.round(left) + ' min bis zur bürgerlichen Dämmerung'); save(); }
    }
  }, 60000);

  /* Einmalig: Flüge aus früheren Drohneneinsätzen ins Flugbuch übernehmen */
  (function () { var s = St(); if (!s.drFbMig) { (s.drArch || []).slice().reverse().forEach(fbSync); s.drFbMig = 1; save(); } })();
  return { view: view, open: open, book: openBook, startBtns: startBtns, tab: setTab, swipe: swipe, icon: ic, active: function () { return !!D(); }, running: function () { return !!(D() && curFlight()); } };
};
