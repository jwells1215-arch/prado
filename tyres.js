/* Tyre pressures: air-down guide and 4 psi check (21 Dec 2026), in both phone apps. Opens from Settings.
   A guide, not a control: starting points from tyre makers and Australian 4WD guides, worked out from the driver's own
   cold road pressures (door placard, or what the tyre shop sets for the load). Read 21 Dec 2026:
     Cooper Tires AU   https://coopertires.com.au/general-advice/tyre-pressure-guide/
       bitumen 32-38, fast gravel 28-34, rough gravel 26-32, mud 22-28, rocks 22-28, sand 18-26 psi, all for LT
       tyres only; below about 20 psi the tyre can come off the rim, 22 psi a practical minimum on rocks; 4 psi rule:
       about 4 psi rise after 20 to 30 min on sealed roads, about 6 for most 4WD and LT tyres; unreliable on
       corrugations; reinflate before sealed roads or higher speeds.
     4X4 Australia     https://www.4x4australia.com.au/gear/how-to-manage-tyre-pressures
       smooth gravel 35 to 30, 20 per cent rule for dirt (and 20 per cent slower), mud 26-30 (deep 22), rocks 22,
       soft sand as low as 16; minimum 15 psi except in emergencies; figures are for LT tyres; reinflate on bitumen.
     Unsealed 4X4      https://unsealed4x4.com.au/4x4-tyre-pressure-guide/
       dirt 20 %, rocks 40 %, soft sand 50 % off placard; debeading; clearance can drop by as much as 50 mm.
     Tyrepower         https://www.tyrepower.com.au/news/off-roading-tyre-pressures
       loaded at highway speed 2-5 psi above the maker's figure; soft terrain 10-15 psi off, rocky 4-10 psi off;
       limit speed; reinflate for the road.
   No source gives a top speed in numbers, so this doesn't either.
   Kept on this phone under '<app id>.tyres' (Car Level 'level.tyres', Prado 'prado.tyres'). Stored in psi. */
(function () {
  'use strict';
  var KPA = 6.894757;
  var MIN_PSI = 15;   /* 4X4 Australia: minimum except in emergencies */

  /* drop: share taken off the cold road pressure; floor: lowest this guide goes there; range: Cooper's LT range. */
  var TERRAIN = [
    { id: 'road', name: 'Bitumen', drop: 0, floor: 0, range: [32, 38],
      note: 'Your road pressures. Loaded or towing at highway speed: 2 to 5 psi more (Tyrepower). Never above the most on the sidewall.' },
    { id: 'gravel', name: 'Smooth gravel', drop: 0.15, floor: MIN_PSI, range: [28, 34],
      note: 'Fast, smooth dirt roads. Ease off for corrugations.' },
    { id: 'rough', name: 'Rough gravel, corrugations', drop: 0.2, floor: MIN_PSI, range: [26, 32],
      note: 'The 20 per cent rule: 20 % less air and about 20 % slower (4X4 Australia).' },
    { id: 'mud', name: 'Mud', drop: 0.25, floor: 22, range: [22, 28],
      note: 'Keep speed low. Slippery mud on a firm base may not need any drop.' },
    { id: 'rock', name: 'Rocks', drop: 0.4, floor: 22, range: [22, 28],
      note: '22 psi is the practical minimum on rocks (Cooper). Low range, gentle on the throttle and steering.' },
    { id: 'sand', name: 'Sand', drop: 0.35, floor: 18, range: [18, 26],
      note: 'Firm or tracked sand. Smooth steering, no sharp turns.' },
    { id: 'soft', name: 'Soft sand', drop: 0.5, floor: MIN_PSI, range: null,
      note: 'About half your road pressure. 15 psi is the floor except in an emergency.' }
  ];

  function r1(v) { return Math.round(v * 10) / 10; }
  /* Target for one axle: road pressure less the drop, rounded to whole psi, never under the floor, never above road. */
  function target(road, t) {
    if (!(road > 0)) return null;
    if (!t.drop) return r1(road);
    var v = Math.round(road * (1 - t.drop));
    v = Math.max(v, t.floor);
    return Math.min(v, r1(road));
  }
  /* 4 psi check. rise = hot minus cold on the same tyre after 20 to 30 min on bitumen. LT: 4 to 6 psi is right,
     passenger or not sure: about 4 (3 to 5). */
  function check(cold, hot, lt) {
    if (!(cold > 0) || !(hot > 0)) return null;
    var rise = r1(hot - cold), lo = lt === true ? 4 : 3, hi = lt === true ? 6 : 5;
    if (rise < 0) return { rise: rise, verdict: 'odd', lo: lo, hi: hi };
    return { rise: rise, verdict: rise < lo ? 'firm' : rise > hi ? 'soft' : 'ok', lo: lo, hi: hi };
  }
  function toPsi(v, unit) { return unit === 'kpa' ? v / KPA : v; }
  function show(psi, unit) { return psi == null ? '--' : unit === 'kpa' ? String(Math.round(psi * KPA / 5) * 5) : String(Math.round(psi * 10) / 10); }
  function other(psi, unit) { return psi == null ? '' : ' \u00b7 ' + (unit === 'kpa' ? Math.round(psi) + ' psi' : Math.round(psi * KPA / 5) * 5 + ' kPa'); }

  var calc = { TERRAIN: TERRAIN, target: target, check: check, toPsi: toPsi, show: show, MIN_PSI: MIN_PSI };
  if (typeof document === 'undefined') { if (typeof module !== 'undefined') module.exports = calc; return; }

  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'level.tyres';
  var D = { v: 1, unit: 'psi', f: null, r: null, lt: null, sel: 'sand' };

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && typeof d === 'object') {
        D.unit = d.unit === 'kpa' ? 'kpa' : 'psi';
        D.f = d.f > 0 && d.f < 100 ? +d.f : null;
        D.r = d.r > 0 && d.r < 100 ? +d.r : null;
        D.lt = d.lt === true || d.lt === false ? d.lt : null;
        D.sel = TERRAIN.some(function (t) { return t.id === d.sel; }) ? d.sel : 'sand';
      }
    } catch (e) { /* keep defaults */ }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* private browsing */ } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function u() { return D.unit === 'kpa' ? 'kPa' : 'psi'; }
  /* Read a pressure box in the shown unit; returns psi or null. Sensible range only (5 to 80 psi). */
  function readBox(id) {
    var v = parseFloat(String($(id).value).replace(',', '.'));
    if (!isFinite(v)) return null;
    var p = toPsi(v, D.unit);
    return p >= 5 && p <= 80 ? r1(p) : null;
  }

  function drawSetup() {
    [].forEach.call(document.querySelectorAll('#tyUnit button'), function (b) { b.classList.toggle('on', b.getAttribute('data-u') === D.unit); });
    [].forEach.call(document.querySelectorAll('#tyLt button'), function (b) { b.classList.toggle('on', String(D.lt) === b.getAttribute('data-lt')); });
    $('tyF').value = D.f == null ? '' : show(D.f, D.unit);
    $('tyR').value = D.r == null ? '' : show(D.r, D.unit);
    [].forEach.call(document.querySelectorAll('.tyunit'), function (s) { s.textContent = u(); });
    $('tyLtHint').textContent = D.lt === false
      ? 'These guides are for light truck tyres. With passenger tyres only the road figure shows here: ask your tyre shop how low yours can go.'
      : D.lt === null ? 'Look at the sidewall: LT at the start of the size (LT265/75R16), or two load numbers like 121/118, means light truck.' : '';
  }

  function drawTargets() {
    var box = $('tyList'); box.textContent = '';
    var have = D.f != null || D.r != null;
    $('tyNone').classList.toggle('hide', have);
    $('tyTargets').classList.toggle('hide', !have);
    if (!have) return;
    var sel = null;
    TERRAIN.forEach(function (t) {
      var off = D.lt === false && t.drop > 0;
      var b = el('button', 'tyrow' + (t.id === D.sel ? ' on' : '') + (off ? ' tyoff' : ''));
      b.setAttribute('data-t', t.id);
      b.appendChild(el('span', 'tyname', t.name));
      b.appendChild(el('span', 'tyval', off ? 'ask' : show(target(D.f, t), D.unit) + ' / ' + show(target(D.r, t), D.unit)));
      b.onclick = function () { D.sel = t.id; save(); drawTargets(); };
      box.appendChild(b);
      if (t.id === D.sel) sel = t;
    });
    var t = sel || TERRAIN[0], off = D.lt === false && t.drop > 0;
    $('tySelName').textContent = t.name;
    var f = off ? null : target(D.f, t), r = off ? null : target(D.r, t);
    $('tySelF').textContent = show(f, D.unit); $('tySelR').textContent = show(r, D.unit);
    $('tySelFo').textContent = other(f, D.unit); $('tySelRo').textContent = other(r, D.unit);
    var lines = [];
    if (off) lines.push('Passenger tyres: ask your tyre shop how low yours can go.');
    else {
      lines.push(t.note);
      if (t.drop && t.range) lines.push('Tyre maker’s range for LT tyres: ' + t.range[0] + ' to ' + t.range[1] + ' psi (Cooper).');
      if ((f != null && f < 20) || (r != null && r < 20)) lines.push('Under 20 psi a tyre can roll off the rim: no sharp turns, ruts at an angle or sudden throttle.');
    }
    $('tySelNote').textContent = lines.join(' ');
    $('tySelNote').className = 'campline' + ((f != null && f < 20) || (r != null && r < 20) ? ' campwarn' : '');
  }

  function drawCheck() {
    [['F', 'Front'], ['R', 'Rear']].forEach(function (a) {
      var c = readBox('tyC' + a[0]), h = readBox('tyH' + a[0]), res = check(c, h, D.lt), out = $('tyOut' + a[0]);
      out.className = 'campline';
      if (!res) { out.textContent = ''; return; }
      var rise = (res.rise > 0 ? '+' : '') + res.rise + ' psi' + (D.unit === 'kpa' ? ' (' + Math.round(res.rise * KPA) + ' kPa)' : '');
      var band = res.lo + ' to ' + res.hi + ' psi';
      if (res.verdict === 'odd') { out.textContent = a[1] + ': hot is lower than cold. Check both readings on the same tyre.'; out.className = 'campline campwarn'; return; }
      if (res.verdict === 'ok') out.textContent = a[1] + ': rose ' + rise + '. Within ' + band + ', so the cold pressure suits the load.';
      else if (res.verdict === 'soft') { out.textContent = a[1] + ': rose ' + rise + ', more than ' + band + '. Add a little air cold (1 to 2 psi) and check again on the next run.'; out.className = 'campline campwarn'; }
      else out.textContent = a[1] + ': rose ' + rise + ', less than ' + band + '. A bit firm for this load: you could run 1 to 2 psi less cold and check again.';
    });
  }

  function draw() { drawSetup(); drawTargets(); drawCheck(); }
  function open() { load(); draw(); $('tySheet').classList.add('open'); $('tySheet').scrollTop = 0; }
  function close() { $('tySheet').classList.remove('open'); }

  function init(appId) {
    if (!$('tySheet')) return;
    KEY = (appId || 'level') + '.tyres';
    load();
    $('tyOpen').onclick = open;
    $('tyDone').onclick = close;
    [].forEach.call(document.querySelectorAll('#tyUnit button'), function (b) {
      b.onclick = function () { D.unit = b.getAttribute('data-u'); save(); ['tyCF', 'tyHF', 'tyCR', 'tyHR'].forEach(function (id) { $(id).value = ''; }); draw(); };
    });
    [].forEach.call(document.querySelectorAll('#tyLt button'), function (b) {
      b.onclick = function () { var v = b.getAttribute('data-lt'); D.lt = v === 'true' ? true : v === 'false' ? false : null; save(); draw(); };
    });
    $('tyF').onchange = function () { D.f = readBox('tyF'); if (D.r == null) D.r = D.f; save(); draw(); };
    $('tyR').onchange = function () { D.r = readBox('tyR'); save(); draw(); };
    ['tyCF', 'tyHF', 'tyCR', 'tyHR'].forEach(function (id) { $(id).oninput = drawCheck; });
  }
  window.Tyres = { init: init, calc: calc };   /* calc: the Prado drive log fills its tyre pressures from the guide */
})();
