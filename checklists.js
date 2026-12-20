/* Checklists and trip notes (20 Dec 2026), in both phone apps.
   Named lists of items with a tick (packing, before driving off), plus plain-text trip notes with a title and date.
   Everything stays on this phone, in localStorage under '<app id>.lists' (Car Level 'level.lists', Prado
   'prado.lists'), separate from the level settings and their share code.
   Sharing one list with another phone: a link, <app url>#list=<payload>, shown as a QR code for the other phone's
   camera, or sent with Web Share or copied. Payload: 'z' + base64url(deflate-raw(JSON)), or 'j' + base64url(JSON)
   where the browser can't compress. JSON {v:1, n:name, i:[item text]}: ticks don't travel. Opening the link asks
   first, then adds the list as a new one (never overwrites) and clears the link from the address bar.
   QR codes: qrcode.js (Kazuhiko Arase, MIT, LICENSE-qrcode.txt). All text goes on the page as textContent, so a
   shared list can't inject markup. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'level.lists';
  var MAX_LINK = 1500, MAX_LISTS = 30, MAX_ITEMS = 200, MAX_NOTES = 100;
  var D = null, sel = null, editing = false, tab = 'lists', pending = null, persisted = false, kept = null;

  var SEEDS = [
    ['Packing', ['Water', 'Food and snacks', 'Fridge on and cold', 'Swags or sleeping bags', 'Pillows', 'Chairs and table',
      'Stove and gas', 'Cooking gear and plates', 'Torches and head torches', 'Spare batteries and chargers', 'First aid kit',
      'Recovery gear', 'Tools and spares', 'Toilet paper and shovel', 'Rubbish bags', 'Fire extinguisher', 'Clothes and warm layers',
      'Sunscreen and insect repellent']],
    ['Before we drive off', ['Tyres look right and pressures set', 'Fluids checked: oil, coolant, washer', 'Lights and indicators work',
      'Sub-tank and fuel checked', 'Gas bottles off', 'Tent down and packed', 'Awning and chairs stowed', 'Fridge closed and secure',
      'Load tied down', 'Rubbish packed', 'Fire out cold', 'Look-back walk around the camp']]
  ];

  function uid(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
  function str(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B-\u001F]/g, '').trim().slice(0, n); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function nice(ymd) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : ''; }
  function mkList(name, texts) {
    return { id: uid('c'), name: str(name, 40) || 'List',
      items: (texts || []).slice(0, MAX_ITEMS).map(function (t) { return { id: uid('i'), t: str(t, 120), done: false }; })
        .filter(function (x) { return x.t; }) };
  }
  function fix(d) {
    if (!d || typeof d !== 'object' || !Array.isArray(d.lists)) return null;
    var out = { v: 1, lists: [], notes: [], sel: null };
    d.lists.slice(0, MAX_LISTS).forEach(function (l) {
      if (!l || typeof l !== 'object') return;
      var items = (Array.isArray(l.items) ? l.items : []).slice(0, MAX_ITEMS).map(function (x) {
        return { id: str(x && x.id, 30) || uid('i'), t: str(x && x.t, 120), done: !!(x && x.done) };
      }).filter(function (x) { return x.t; });
      out.lists.push({ id: str(l.id, 30) || uid('c'), name: str(l.name, 40) || 'List', items: items });
    });
    (Array.isArray(d.notes) ? d.notes : []).slice(0, MAX_NOTES).forEach(function (n) {
      if (!n || typeof n !== 'object') return;
      out.notes.push({ id: str(n.id, 30) || uid('n'), title: str(n.title, 60), date: /^\d{4}-\d{2}-\d{2}$/.test(n.date) ? n.date : today(),
        text: String(n.text == null ? '' : n.text).slice(0, 20000) });
    });
    out.sel = out.lists.some(function (l) { return l.id === d.sel; }) ? d.sel : out.lists.length ? out.lists[0].id : null;
    return out;
  }
  function load() {
    if (D) return D;
    try { D = fix(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { D = null; }
    if (!D) { D = { v: 1, lists: SEEDS.map(function (s) { return mkList(s[0], s[1]); }), notes: [], sel: null }; D.sel = D.lists[0].id; save(); }
    return D;
  }
  function save() {
    var txt = JSON.stringify(D);
    try { localStorage.setItem(KEY, txt); kept = localStorage.getItem(KEY) === txt; } catch (e) { kept = false; }
    if (!persisted && navigator.storage && navigator.storage.persist) { persisted = true; navigator.storage.persist().catch(function () {}); }
    var m = $('ckKeep');
    if (m) { m.textContent = kept ? '' : 'This phone is not keeping your lists. Is the browser in private mode?'; m.className = 'storeline' + (kept ? '' : ' bad'); }
  }
  function cur() { for (var i = 0; i < D.lists.length; i++) if (D.lists[i].id === D.sel) return D.lists[i]; return D.lists[0] || null; }
  function prog(l) { var n = 0; l.items.forEach(function (x) { if (x.done) n++; }); return { n: n, of: l.items.length }; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function msg(id, t, bad) { var e = $(id); e.textContent = t || ''; e.className = 'storeline' + (bad ? ' bad' : ''); }

  /* ---- drawing ---- */
  function draw() {
    load();
    $('ckTabs').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === tab); });
    $('ckLists').classList.toggle('hide', tab !== 'lists');
    $('ckNotes').classList.toggle('hide', tab !== 'notes');
    drawImport();
    if (tab === 'lists') drawLists(); else drawNotes();
  }
  function drawLists() {
    var pick = $('ckPick'); pick.textContent = '';
    D.lists.forEach(function (l) {
      var p = prog(l), b = el('button', l.id === D.sel ? 'on' : '');
      b.appendChild(el('span', 'ckpname', l.name)); b.appendChild(el('span', 'ckpn', p.n + ' of ' + p.of));
      b.onclick = function () { D.sel = l.id; editing = false; hideShare(); save(); drawLists(); };
      pick.appendChild(b);
    });
    var l = cur();
    $('ckCard').classList.toggle('hide', !l);
    $('ckNone').classList.toggle('hide', !!l);
    if (!l) return;
    var p = prog(l);
    $('ckName').textContent = l.name;
    $('ckProg').textContent = p.n + ' of ' + p.of + (p.of && p.n === p.of ? ' · all done' : '');
    $('ckBar').style.width = (p.of ? Math.round(100 * p.n / p.of) : 0) + '%';
    $('ckEdit').textContent = editing ? 'Finish editing' : 'Edit items';
    $('ckEdit').classList.toggle('on', editing);
    var box = $('ckItems'); box.textContent = '';
    if (!l.items.length) box.appendChild(el('p', 'small ckempty', 'No items yet. Add one below.'));
    l.items.forEach(function (x, i) {
      if (!editing) {
        var b = el('button', 'ckitem' + (x.done ? ' on' : ''));
        b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', x.done ? 'true' : 'false');
        b.appendChild(el('span', 'tick', x.done ? '✓' : '')); b.appendChild(el('span', 'ckt', x.t));
        b.onclick = function () { x.done = !x.done; save(); drawLists(); };
        box.appendChild(b); return;
      }
      var r = el('div', 'ckitem edit');
      var t = el('button', 'ckt', x.t); t.setAttribute('aria-label', 'Change ' + x.t);
      t.onclick = function () {
        var v = prompt('Change the item:', x.t); if (v == null) return;
        v = str(v, 120); if (!v) return; x.t = v; save(); drawLists();
      };
      var up = el('button', 'ckmini', '↑'), dn = el('button', 'ckmini', '↓'), rm = el('button', 'ckmini ckrm', '✕');
      up.setAttribute('aria-label', 'Move up'); dn.setAttribute('aria-label', 'Move down'); rm.setAttribute('aria-label', 'Delete ' + x.t);
      up.disabled = i === 0; dn.disabled = i === l.items.length - 1;
      up.onclick = function () { move(l, i, -1); }; dn.onclick = function () { move(l, i, 1); };
      rm.onclick = function () { l.items.splice(i, 1); save(); drawLists(); };
      r.appendChild(t); r.appendChild(up); r.appendChild(dn); r.appendChild(rm);
      box.appendChild(r);
    });
    $('ckDelAll').classList.toggle('hide', !editing);
  }
  function move(l, i, d) {
    var j = i + d; if (j < 0 || j >= l.items.length) return;
    var t = l.items[i]; l.items[i] = l.items[j]; l.items[j] = t; save(); drawLists();
  }
  function drawNotes() {
    var box = $('ckNoteList'); box.textContent = '';
    if (!D.notes.length) box.appendChild(el('p', 'small ckempty', 'No trip notes yet. Tap New note for where you stayed, what to bring next time, or anything else.'));
    D.notes.forEach(function (n) {
      var c = el('div', 'card cknote');
      var ti = el('input'); ti.type = 'text'; ti.maxLength = 60; ti.placeholder = 'Title'; ti.value = n.title; ti.setAttribute('aria-label', 'Note title');
      var da = el('input'); da.type = 'date'; da.value = n.date; da.setAttribute('aria-label', 'Note date');
      var tx = el('textarea'); tx.rows = 6; tx.placeholder = 'Write your note'; tx.value = n.text; tx.setAttribute('aria-label', 'Note');
      var rm = el('button', 'levrm', 'Delete note');
      ti.oninput = function () { n.title = str(ti.value, 60); later(); };
      da.onchange = function () { if (/^\d{4}-\d{2}-\d{2}$/.test(da.value)) { n.date = da.value; save(); } };
      tx.oninput = function () { n.text = tx.value.slice(0, 20000); later(); };
      ti.onblur = tx.onblur = function () { now(); };
      rm.onclick = function () {
        if (!confirm('Delete the note "' + (n.title || 'Untitled') + '"? This cannot be undone.')) return;
        D.notes = D.notes.filter(function (q) { return q.id !== n.id; }); save(); drawNotes();
      };
      c.appendChild(ti); c.appendChild(da); c.appendChild(tx); c.appendChild(rm);
      box.appendChild(c);
    });
  }
  var saveT = null;
  function later() { clearTimeout(saveT); saveT = setTimeout(now, 400); }
  function now() { if (saveT) { clearTimeout(saveT); saveT = null; save(); } }

  /* ---- sharing one list ---- */
  function b64u(bytes) {
    var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64u(t) {
    t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '=';
    var s = atob(t), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u;
  }
  function pipe(bytes, stream) { return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  function encode(l) {
    var bytes = new TextEncoder().encode(JSON.stringify({ v: 1, n: l.name, i: l.items.map(function (x) { return x.t; }) }));
    if (!window.CompressionStream) return Promise.resolve('j' + b64u(bytes));
    var z; try { z = new CompressionStream('deflate-raw'); } catch (e) { return Promise.resolve('j' + b64u(bytes)); }
    return pipe(bytes, z).then(function (c) { return 'z' + b64u(c); }, function () { return 'j' + b64u(bytes); });
  }
  function decode(p) {
    return Promise.resolve().then(function () {
      if (!/^[zj][A-Za-z0-9_-]+$/.test(p) || p.length > 4000) throw new Error('bad');
      var raw = unb64u(p.slice(1));
      if (p[0] === 'j') return raw;
      if (!window.DecompressionStream) throw new Error('old');
      return pipe(raw, new DecompressionStream('deflate-raw'));
    }).then(function (bytes) {
      var d = JSON.parse(new TextDecoder().decode(bytes));
      if (!d || d.v !== 1 || !Array.isArray(d.i)) throw new Error('bad');
      var l = mkList(d.n, d.i.map(function (t) { return typeof t === 'string' ? t : ''; }));
      return l;
    });
  }
  function baseUrl() { return location.origin + location.pathname; }
  function listText(l, ticks) {
    var p = prog(l);
    return l.name + (ticks ? ' (' + p.n + ' of ' + p.of + ')' : '') + '\n' +
      l.items.map(function (x) { return (ticks ? (x.done ? '[x] ' : '[ ] ') : '- ') + x.t; }).join('\n');
  }
  var shareLink = null;
  function hideShare() { $('ckSharePanel').classList.add('hide'); shareLink = null; }
  function showShare() {
    var l = cur(); if (!l) return;
    var panel = $('ckSharePanel');
    if (!panel.classList.contains('hide')) { hideShare(); return; }
    panel.classList.remove('hide'); msg('ckShareMsg', 'Making the link');
    $('ckQr').textContent = ''; $('ckQrWords').classList.add('hide');
    encode(l).then(function (p) {
      var url = baseUrl() + '#list=' + p;
      var tooBig = url.length > MAX_LINK;
      shareLink = tooBig ? null : url;
      $('ckQrWrap').classList.toggle('hide', tooBig);
      $('ckSend').textContent = tooBig ? 'Send as text' : 'Send link';
      $('ckCopy').textContent = tooBig ? 'Copy as text' : 'Copy link';
      if (tooBig) { msg('ckShareMsg', 'This list is too long for a link or QR code (' + l.items.length + ' items). Send it as text instead: the other phone can read it but not tick it.', true); return; }
      drawQr(url);
      $('ckQrWords').classList.remove('hide');
      msg('ckShareMsg', '');
      panel.scrollIntoView({ block: 'nearest' });
    }).catch(function () { msg('ckShareMsg', 'Could not make the link on this phone. Send it as text instead.', true); });
  }
  function drawQr(url) {
    var q = window.qrcode(0, 'L');
    q.addData(url, 'Byte'); q.make();
    var n = q.getModuleCount(), m = 4, size = n + 2 * m, d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z';
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + size + ' ' + size); svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'QR code for the shared list link');
    var bg = document.createElementNS(ns, 'rect'); bg.setAttribute('width', size); bg.setAttribute('height', size); bg.setAttribute('class', 'ckqrbg');
    var path = document.createElementNS(ns, 'path'); path.setAttribute('d', d); path.setAttribute('fill', '#000');
    svg.appendChild(bg); svg.appendChild(path);
    $('ckQr').textContent = ''; $('ckQr').appendChild(svg);
    $('ckQr').setAttribute('data-link', url);
  }
  function send(title, text, okWords, box) {
    if (navigator.share) {
      navigator.share({ title: title, text: text }).then(function () { msg(box, okWords); }, function () { /* cancelled */ });
    } else copy(text, box);
  }
  function copy(text, box) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { msg(box, 'Copied. Paste it into a message.'); },
        function () { showText(text, box); });
    } else showText(text, box);
  }
  function showText(text, box) { $('ckOut').value = text; $('ckOut').classList.remove('hide'); msg(box, 'Could not copy. The text is in the box: select it and copy.', true); }

  /* ---- bringing in a shared list ---- */
  function takeHash() {
    var m = /^#list=([A-Za-z0-9_-]+)$/.exec(location.hash || '');
    if (!m) return false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    offer(m[1]);
    return true;
  }
  function offer(payload) {
    load();
    decode(payload).then(function (l) {
      pending = l; tab = 'lists'; open();
    }, function (e) {
      pending = null; open();
      msg('ckImpMsg', e && e.message === 'old' ? 'This browser is too old to open the shared list. Ask for it as text instead.' : 'That shared list link is broken or cut short. Ask for it again.', true);
      $('ckImport').classList.remove('hide'); $('ckImpBody').classList.add('hide');
    });
  }
  function drawImport() {
    var c = $('ckImport');
    if (!pending) { if (!$('ckImpMsg').textContent) c.classList.add('hide'); return; }
    c.classList.remove('hide'); $('ckImpBody').classList.remove('hide');
    $('ckImpName').textContent = pending.name;
    $('ckImpCount').textContent = pending.items.length + ' item' + (pending.items.length === 1 ? '' : 's');
    var ul = $('ckImpItems'); ul.textContent = '';
    pending.items.slice(0, 8).forEach(function (x) { ul.appendChild(el('li', '', x.t)); });
    if (pending.items.length > 8) ul.appendChild(el('li', 'small', 'and ' + (pending.items.length - 8) + ' more'));
  }
  function addPending() {
    if (!pending) return;
    if (D.lists.length >= MAX_LISTS) { msg('ckImpMsg', 'You have ' + MAX_LISTS + ' lists already. Delete one first.', true); return; }
    var names = D.lists.map(function (l) { return l.name.toLowerCase(); }), name = pending.name, k = 2;
    while (names.indexOf(name.toLowerCase()) >= 0) name = (pending.name.slice(0, 36) + ' ' + k++);
    pending.name = name;
    D.lists.push(pending); D.sel = pending.id; pending = null; editing = false; save();
    msg('ckImpMsg', 'Added "' + name + '".'); $('ckImpBody').classList.add('hide');
    draw();
  }

  /* ---- export everything ---- */
  function exportText() {
    var out = ['Checklists and trip notes, exported ' + nice(today()), ''];
    D.lists.forEach(function (l) { out.push(listText(l, true), ''); });
    if (D.notes.length) {
      out.push('TRIP NOTES', '');
      D.notes.forEach(function (n) { out.push((n.title || 'Untitled') + ' · ' + nice(n.date), n.text, ''); });
    }
    return out.join('\n').trim() + '\n';
  }

  function open() { load(); draw(); $('ckSheet').classList.add('open'); $('ckSheet').scrollTop = 0; }
  function close() { now(); hideShare(); editing = false; $('ckSheet').classList.remove('open'); $('ckOut').classList.add('hide'); msg('ckImpMsg', ''); }

  function init(appId) {
    KEY = (appId || 'level') + '.lists';
    $('ckOpen').onclick = open;
    $('ckDone').onclick = close;
    $('ckTabs').querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { now(); tab = b.getAttribute('data-t'); hideShare(); editing = false; draw(); };
    });
    $('ckNew').onclick = function () {
      if (D.lists.length >= MAX_LISTS) { alert('That is ' + MAX_LISTS + ' lists. Delete one first.'); return; }
      var n = str(prompt('Name for the new list (e.g. Fishing trip, Beach day):', ''), 40); if (!n) return;
      var l = mkList(n, []); D.lists.push(l); D.sel = l.id; editing = false; hideShare(); save(); drawLists();
      $('ckText').focus();
    };
    function addItem() {
      var l = cur(), v = str($('ckText').value, 120); if (!l || !v) return;
      if (l.items.length >= MAX_ITEMS) { alert('That is ' + MAX_ITEMS + ' items. Start another list.'); return; }
      l.items.push({ id: uid('i'), t: v, done: false }); $('ckText').value = ''; save(); drawLists();
    }
    $('ckAdd').onclick = function () { addItem(); $('ckText').focus(); };
    $('ckText').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); addItem(); } };
    $('ckEdit').onclick = function () { editing = !editing; drawLists(); };
    $('ckReset').onclick = function () {
      var l = cur(); if (!l || !prog(l).n) return;
      if (!confirm('Untick everything in "' + l.name + '" for the next trip?')) return;
      l.items.forEach(function (x) { x.done = false; }); save(); drawLists();
    };
    $('ckRen').onclick = function () {
      var l = cur(); if (!l) return;
      var n = prompt('Rename "' + l.name + '" to:', l.name); if (n == null) return;
      n = str(n, 40); if (!n) return; l.name = n; save(); drawLists();
    };
    $('ckDel').onclick = function () {
      var l = cur(); if (!l) return;
      if (!confirm('Delete the list "' + l.name + '" and its ' + l.items.length + ' items? This cannot be undone.')) return;
      D.lists = D.lists.filter(function (q) { return q.id !== l.id; }); D.sel = D.lists.length ? D.lists[0].id : null;
      editing = false; hideShare(); save(); drawLists();
    };
    $('ckDelAll').onclick = function () {
      var l = cur(); if (!l || !l.items.length) return;
      if (!confirm('Remove every item from "' + l.name + '"?')) return;
      l.items = []; save(); drawLists();
    };
    $('ckShare').onclick = showShare;
    $('ckSend').onclick = function () {
      var l = cur(); if (!l) return;
      if (shareLink) send(l.name, 'Checklist "' + l.name + '": open this to add it to your app.\n' + shareLink, 'Sent.', 'ckShareMsg');
      else send(l.name, listText(l, false), 'Sent.', 'ckShareMsg');
    };
    $('ckCopy').onclick = function () { var l = cur(); if (l) copy(shareLink || listText(l, false), 'ckShareMsg'); };
    $('ckImpYes').onclick = addPending;
    $('ckImpNo').onclick = function () { pending = null; msg('ckImpMsg', 'Not added.'); $('ckImpBody').classList.add('hide'); };
    $('ckPasteGo').onclick = function () {
      var m = /#list=([A-Za-z0-9_-]+)/.exec($('ckPaste').value.replace(/\s+/g, ''));
      if (!m) { msg('ckPasteMsg', 'That is not a shared list link. Copy the whole link, with #list= in it.', true); return; }
      msg('ckPasteMsg', ''); $('ckPaste').value = ''; offer(m[1]);
    };
    $('ckNoteNew').onclick = function () {
      if (D.notes.length >= MAX_NOTES) { alert('That is ' + MAX_NOTES + ' notes. Export and delete some first.'); return; }
      D.notes.unshift({ id: uid('n'), title: '', date: today(), text: '' }); save(); drawNotes();
      var f = $('ckNoteList').querySelector('input'); if (f) f.focus();
    };
    $('ckExport').onclick = function () { now(); send('Checklists and trip notes', exportText(), 'Sent.', 'ckExpMsg'); };
    $('ckExportCopy').onclick = function () { now(); copy(exportText(), 'ckExpMsg'); };
    document.addEventListener('visibilitychange', function () { if (document.hidden) now(); });
    window.addEventListener('pagehide', now);
    window.addEventListener('hashchange', takeHash);
    takeHash();
  }
  window.Checklists = { init: init, _decode: decode, _encode: encode };
})();
