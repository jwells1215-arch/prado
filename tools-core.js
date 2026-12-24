/* Camp tools maths for the Prado app (25 Dec 2026): sun position and times, magnetic declination, the phone's
   facing from its orientation angles, solar panel aim, which side of the car the sun is on, ride roughness and
   the slope sight. Pure functions, no page: node test_tools_core.js checks them.

   Sun: the NOAA Solar Calculator equations (Meeus), ported from the dash's sun.c so the phone and the dash give
   the same first light, sunrise, sunset and last light. Position adds Bennett's refraction near the horizon.
   Declination: the World Magnetic Model 2025, degree 12, ported from the dash's wmm.c (coefficients copied from
   there unchanged; NOAA NCEI, public domain). Phone compasses read magnetic north; the sun and GPS work in true
   north, so every compass reading gets the declination added.
   Directions: degrees clockwise from true north. Earth frame: x east, y north, z up. */
(function (root) {
  'use strict';
  var D2R = Math.PI / 180;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap360(a) { return ((a % 360) + 360) % 360; }
  function wrap180(a) { a = wrap360(a); return a > 180 ? a - 360 : a; }

  /* ---- sun (sun.c) ---- */
  var Z_SUN = 90.833, Z_CIVIL = 96.0;
  function solar(t) {   /* t: UTC seconds. Declination (degrees) and equation of time (minutes). */
    var jd = t / 86400 + 2440587.5, T = (jd - 2451545.0) / 36525.0;
    var l0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
    var m = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    var e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    var c = Math.sin(m * D2R) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(2 * m * D2R) * (0.019993 - 0.000101 * T) +
      Math.sin(3 * m * D2R) * 0.000289;
    var omega = 125.04 - 1934.136 * T;
    var lambda = l0 + c - 0.00569 - 0.00478 * Math.sin(omega * D2R);
    var eps0 = 23.0 + (26.0 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60.0) / 60.0;
    var eps = eps0 + 0.00256 * Math.cos(omega * D2R);
    var decl = Math.asin(Math.sin(eps * D2R) * Math.sin(lambda * D2R)) / D2R;
    var y = Math.tan(eps * D2R / 2) * Math.tan(eps * D2R / 2);
    var eqt = 4.0 / D2R * (y * Math.sin(2 * l0 * D2R) - 2 * e * Math.sin(m * D2R) + 4 * e * y * Math.sin(m * D2R) * Math.cos(2 * l0 * D2R) -
      0.5 * y * y * Math.sin(4 * l0 * D2R) - 1.25 * e * e * Math.sin(2 * m * D2R));
    return { decl: decl, eqt: eqt };
  }
  function mod(a, n) { return a - n * Math.floor(a / n); }
  function noonNear(lon, near) {   /* solar noon (UTC seconds) nearest near */
    var day0 = near - mod(near, 86400), s = solar(near);
    var noon = day0 + Math.round((720.0 - 4.0 * lon - s.eqt) * 60.0);
    while (noon - near > 43200) noon -= 86400;
    while (near - noon > 43200) noon += 86400;
    s = solar(noon);
    noon = day0 + Math.round((720.0 - 4.0 * lon - s.eqt) * 60.0);
    while (noon - near > 43200) noon -= 86400;
    while (near - noon > 43200) noon += 86400;
    return noon;
  }
  function sunEvent(lat, lon, noon, z, rising) {
    var t = noon;
    for (var i = 0; i < 3; i++) {
      var s = solar(t);
      var c = Math.cos(z * D2R) / (Math.cos(lat * D2R) * Math.cos(s.decl * D2R)) - Math.tan(lat * D2R) * Math.tan(s.decl * D2R);
      if (c > 1 || c < -1) return null;
      var ha = Math.acos(c) / D2R, day0 = noon - mod(noon, 86400);
      var n = day0 + Math.round((720.0 - 4.0 * lon - s.eqt) * 60.0);
      while (n - noon > 43200) n -= 86400;
      while (noon - n > 43200) n += 86400;
      t = n + Math.round((rising ? -4.0 : 4.0) * ha * 60.0);
    }
    return t;
  }
  /* The day holding `when` (epoch ms) on this phone's clock: epoch ms, null when the sun doesn't reach that height. */
  function sunDay(lat, lon, when) {
    var d = new Date(when); d.setHours(12, 0, 0, 0);
    var noon = noonNear(lon, Math.round(d.getTime() / 1000));
    var ms = function (t) { return t === null ? null : t * 1000; };
    return { noon: noon * 1000, rise: ms(sunEvent(lat, lon, noon, Z_SUN, true)), set: ms(sunEvent(lat, lon, noon, Z_SUN, false)),
      dawn: ms(sunEvent(lat, lon, noon, Z_CIVIL, true)), dusk: ms(sunEvent(lat, lon, noon, Z_CIVIL, false)) };
  }
  /* Where the sun is at `when` (epoch ms): el degrees above the horizon (with refraction), az degrees from true north. */
  function sunPos(when, lat, lon) {
    var t = when / 1000, s = solar(t);
    var utcMin = mod(t / 60, 1440);
    var ha = (utcMin + s.eqt + 4 * lon) / 4 - 180;
    var la = lat * D2R, de = s.decl * D2R, h = ha * D2R;
    var sinEl = Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(h);
    var el = Math.asin(clamp(sinEl, -1, 1)) / D2R;
    var az = wrap360(Math.atan2(Math.sin(h), Math.cos(h) * Math.sin(la) - Math.tan(de) * Math.cos(la)) / D2R + 180);
    if (el > -1) el += 1.02 / Math.tan((el + 10.3 / (el + 5.11)) * D2R) / 60;   /* Bennett, arcminutes to degrees */
    return { el: el, az: az };
  }
  function sunVec(el, az) { var c = Math.cos(el * D2R); return [c * Math.sin(az * D2R), c * Math.cos(az * D2R), Math.sin(el * D2R)]; }

  /* ---- World Magnetic Model 2025 (wmm.c) ---- */
  var WMM_COEF = [
    [-29351.8, 0.0, 12.0, 0.0], [-1410.8, 4545.4, 9.7, -21.5], [-2556.6, 0.0, -11.6, 0.0], [2951.1, -3133.6, -5.2, -27.7], [1649.3, -815.1, -8.0, -12.1], [1361.0, 0.0, -1.3, 0.0],
    [-2404.1, -56.6, -4.2, 4.0], [1243.8, 237.5, 0.4, -0.3], [453.6, -549.5, -15.6, -4.1], [895.0, 0.0, -1.6, 0.0], [799.5, 278.6, -2.4, -1.1], [55.7, -133.9, -6.0, 4.1],
    [-281.1, 212.0, 5.6, 1.6], [12.1, -375.6, -7.0, -4.4], [-233.2, 0.0, 0.6, 0.0], [368.9, 45.4, 1.4, -0.5], [187.2, 220.2, 0.0, 2.2], [-138.7, -122.9, 0.6, 0.4],
    [-142.0, 43.0, 2.2, 1.7], [20.9, 106.1, 0.9, 1.9], [64.4, 0.0, -0.2, 0.0], [63.8, -18.4, -0.4, 0.3], [76.9, 16.8, 0.9, -1.6], [-115.7, 48.8, 1.2, -0.4],
    [-40.9, -59.8, -0.9, 0.9], [14.9, 10.9, 0.3, 0.7], [-60.7, 72.7, 0.9, 0.9], [79.5, 0.0, -0.0, 0.0], [-77.0, -48.9, -0.1, 0.6], [-8.8, -14.4, -0.1, 0.5],
    [59.3, -1.0, 0.5, -0.8], [15.8, 23.4, -0.1, 0.0], [2.5, -7.4, -0.8, -1.0], [-11.1, -25.1, -0.8, 0.6], [14.2, -2.3, 0.8, -0.2], [23.2, 0.0, -0.1, 0.0],
    [10.8, 7.1, 0.2, -0.2], [-17.5, -12.6, 0.0, 0.5], [2.0, 11.4, 0.5, -0.4], [-21.7, -9.7, -0.1, 0.4], [16.9, 12.7, 0.3, -0.5], [15.0, 0.7, 0.2, -0.6],
    [-16.8, -5.2, -0.0, 0.3], [0.9, 3.9, 0.2, 0.2], [4.6, 0.0, -0.0, 0.0], [7.8, -24.8, -0.1, -0.3], [3.0, 12.2, 0.1, 0.3], [-0.2, 8.3, 0.3, -0.3],
    [-2.5, -3.3, -0.3, 0.3], [-13.1, -5.2, 0.0, 0.2], [2.4, 7.2, 0.3, -0.1], [8.6, -0.6, -0.1, -0.2], [-8.7, 0.8, 0.1, 0.4], [-12.9, 10.0, -0.1, 0.1],
    [-1.3, 0.0, 0.1, 0.0], [-6.4, 3.3, 0.0, 0.0], [0.2, 0.0, 0.1, -0.0], [2.0, 2.4, 0.1, -0.2], [-1.0, 5.3, -0.0, 0.1], [-0.6, -9.1, -0.3, -0.1],
    [-0.9, 0.4, 0.0, 0.1], [1.5, -4.2, -0.1, 0.0], [0.9, -3.8, -0.1, -0.1], [-2.7, 0.9, -0.0, 0.2], [-3.9, -9.1, -0.0, -0.0], [2.9, 0.0, 0.0, 0.0],
    [-1.5, 0.0, -0.0, -0.0], [-2.5, 2.9, 0.0, 0.1], [2.4, -0.6, 0.0, -0.0], [-0.6, 0.2, 0.0, 0.1], [-0.1, 0.5, -0.1, -0.0], [-0.6, -0.3, 0.0, -0.0],
    [-0.1, -1.2, -0.0, 0.1], [1.1, -1.7, -0.1, -0.0], [-1.0, -2.9, -0.1, 0.0], [-0.2, -1.8, -0.1, 0.0], [2.6, -2.3, -0.1, 0.0], [-2.0, 0.0, 0.0, 0.0],
    [-0.2, -1.3, 0.0, -0.0], [0.3, 0.7, -0.0, 0.0], [1.2, 1.0, -0.0, -0.1], [-1.3, -1.4, -0.0, 0.1], [0.6, -0.0, -0.0, -0.0], [0.6, 0.6, 0.1, -0.0],
    [0.5, -0.1, -0.0, -0.0], [-0.1, 0.8, 0.0, 0.0], [-0.4, 0.1, 0.0, -0.0], [-0.2, -1.0, -0.1, -0.0], [-1.3, 0.1, -0.0, 0.0], [-0.7, 0.2, -0.1, -0.1]
  ];
  function decimalYear(when) {
    var y = new Date(when).getUTCFullYear(), a = Date.UTC(y, 0, 1), b = Date.UTC(y + 1, 0, 1);
    return y + (when - a) / (b - a);
  }
  /* Declination (degrees, east of true north positive) at a position. altKm: height, 0 is fine for a car. */
  function wmm(lat, lon, altKm, year) {
    var N = 12, A_REF = 6371.2, WA = 6378.137, WF = 1 / 298.257223563, dt = year - 2025.0;
    var e2 = WF * (2 - WF), sphi = Math.sin(lat * D2R), cphi = Math.cos(lat * D2R);
    var rc = WA / Math.sqrt(1 - e2 * sphi * sphi);
    var px = (rc + altKm) * cphi, pz = (rc * (1 - e2) + altKm) * sphi;
    var r = Math.sqrt(px * px + pz * pz), phic = Math.asin(pz / r), ct = Math.sin(phic), st = Math.cos(phic);
    var cml = [], sml = [], m, n;
    for (m = 0; m <= N; m++) { cml[m] = Math.cos(m * lon * D2R); sml[m] = Math.sin(m * lon * D2R); }
    function row0() { var a = []; for (var i = 0; i <= N; i++) a[i] = 0; return a; }
    var P0 = row0(), P1r = row0(), dP0 = row0(), dP1r = row0(), S0 = row0();
    P0[0] = 1; S0[0] = 1;
    var xs = 0, ys = 0, zs = 0, ar = A_REF / r, arn = ar * ar, row = 0;
    for (n = 1; n <= N; n++) {
      var Pn = row0(), dPn = row0(), Sn = row0();
      Sn[0] = S0[0] * (2 * n - 1) / n;
      for (m = 1; m <= n; m++) Sn[m] = Sn[m - 1] * Math.sqrt((n - m + 1) * (m === 1 ? 2 : 1) / (n + m));
      for (m = 0; m <= n; m++) {
        if (n === m) { Pn[m] = st * P0[m - 1]; dPn[m] = st * dP0[m - 1] + ct * P0[m - 1]; }
        else if (n === 1) { Pn[m] = ct * P0[m]; dPn[m] = ct * dP0[m] - st * P0[m]; }
        else {
          var k = ((n - 1) * (n - 1) - m * m) / ((2 * n - 1) * (2 * n - 3));
          var p2 = m <= n - 2 ? P1r[m] : 0, dp2 = m <= n - 2 ? dP1r[m] : 0;
          Pn[m] = ct * P0[m] - k * p2; dPn[m] = ct * dP0[m] - st * P0[m] - k * dp2;
        }
      }
      arn *= ar;
      for (m = 0; m <= n; m++, row++) {
        var C = WMM_COEF[row], g = (C[0] + dt * C[2]) * Sn[m], h = (C[1] + dt * C[3]) * Sn[m];
        var gc = g * cml[m] + h * sml[m];
        xs += arn * gc * dPn[m];
        ys += arn * m * (g * sml[m] - h * cml[m]) * Pn[m];
        zs -= arn * (n + 1) * gc * Pn[m];
      }
      P1r = P0; dP1r = dP0; P0 = Pn; dP0 = dPn; S0 = Sn;
    }
    ys = st > 1e-9 ? ys / st : 0;
    var psi = phic - lat * D2R, x = xs * Math.cos(psi) - zs * Math.sin(psi), z = xs * Math.sin(psi) + zs * Math.cos(psi);
    var hh = Math.sqrt(x * x + ys * ys);
    return { decl: Math.atan2(ys, x) / D2R, incl: Math.atan2(z, hh) / D2R, inRange: year >= 2025 && year <= 2030 };
  }

  /* ---- the phone's orientation ----
     W3C deviceorientation: earth = Rz(alpha) Rx(beta) Ry(gamma) phone. With an absolute alpha (0 = the phone's
     top edge to magnetic north, counting anticlockwise from above) the earth frame is east, north, up. */
  function rot(alpha, beta, gamma) {
    var a = alpha * D2R, b = beta * D2R, g = gamma * D2R;
    var cA = Math.cos(a), sA = Math.sin(a), cB = Math.cos(b), sB = Math.sin(b), cG = Math.cos(g), sG = Math.sin(g);
    return [[cA * cG - sA * sB * sG, -sA * cB, cA * sG + sA * sB * cG],
            [sA * cG + cA * sB * sG, cA * cB, sA * sG - cA * sB * cG],
            [-cB * sG, sB, cB * cG]];
  }
  function apply(R, v) { return [0, 1, 2].map(function (i) { return R[i][0] * v[0] + R[i][1] * v[1] + R[i][2] * v[2]; }); }
  function headingOf(v) { return wrap360(Math.atan2(v[0], v[1]) / D2R); }
  /* Which way the person holding the phone faces: the top edge when it is held flat-ish, the camera side when it
     is held up. Magnetic; add the declination for true. */
  function facing(R) {
    var y = apply(R, [0, 1, 0]);
    if (Math.abs(y[2]) < 0.75) return { h: headingOf(y), how: 'top' };
    return { h: headingOf(apply(R, [0, 0, -1])), how: 'back' };
  }
  /* The phone lying on a panel, screen out: the panel's tilt from flat and the way its face points (magnetic). */
  function panelNow(R) {
    var n = apply(R, [0, 0, 1]);
    var tilt = Math.acos(clamp(n[2], -1, 1)) / D2R;
    return { tilt: tilt, az: tilt > 2 ? headingOf(n) : null, n: n };
  }
  function panelNormal(tilt, az) { var s = Math.sin(tilt * D2R); return [s * Math.sin(az * D2R), s * Math.cos(az * D2R), Math.cos(tilt * D2R)]; }
  /* Best fixed aim for the sun between from and to (epoch ms): the direction that gets the most direct sun over
     that time (the average of the sun's direction while it is more than 3 degrees up). null: no sun in that time. */
  function panelBest(lat, lon, from, to) {
    var sx = 0, sy = 0, sz = 0, n = 0, step = 5 * 60000;
    for (var t = from; t <= to; t += step) {
      var p = sunPos(t, lat, lon); if (p.el < 3) continue;
      var v = sunVec(p.el, p.az); sx += v[0]; sy += v[1]; sz += v[2]; n++;
    }
    if (!n) return null;
    var L = Math.sqrt(sx * sx + sy * sy + sz * sz), nv = [sx / L, sy / L, sz / L];
    var tilt = Math.acos(clamp(nv[2], -1, 1)) / D2R;
    return { tilt: tilt, az: headingOf(nv), n: nv };
  }
  /* Share of the direct sun a panel facing n gets now, against facing the sun square on: cos of the angle. */
  function sunShare(n, el, az) { if (el <= 0) return 0; var v = sunVec(el, az); return Math.max(0, n[0] * v[0] + n[1] * v[1] + n[2] * v[2]); }
  function angleBetween(a, b) { return Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)) / D2R; }

  /* ---- sun and the car's sides ----
     Australia: the car's left is the passenger side, its right the driver side. */
  var SIDES = ['front', 'right', 'back', 'left'];
  function sideOf(sunAz, carHeading) {
    var rel = wrap360(sunAz - carHeading);
    return rel >= 315 || rel < 45 ? 'front' : rel < 135 ? 'right' : rel < 225 ? 'back' : 'left';
  }
  /* When the sun (up) is on each side between from and to: {front: [[a, b], ...], ...} in epoch ms, 5 minute steps. */
  function sunSides(lat, lon, heading, from, to) {
    var out = { front: [], right: [], back: [], left: [] }, step = 5 * 60000, cur = null, curSide = null;
    for (var t = from; t <= to + 1; t += step) {
      var p = sunPos(t, lat, lon), side = p.el > 0 ? sideOf(p.az, heading) : null;
      if (side !== curSide) {
        if (cur) { cur[1] = t; out[curSide].push(cur); }
        cur = side ? [t, t] : null; curSide = side;
      }
    }
    if (cur) { cur[1] = to; out[curSide].push(cur); }
    return out;
  }
  /* Which way to park to keep the sun off one side between from and to: tries every 15 degrees, least minutes of
     sun (more than 3 degrees up) on that side wins, then the least turn from `now` (the way the car faces now). */
  function shadeBest(lat, lon, side, from, to, now) {
    var sun = [], step = 5 * 60000;
    for (var t = from; t < to; t += step) { var p = sunPos(t, lat, lon); if (p.el > 3) sun.push(p.az); }
    if (!sun.length) return null;
    var best = null;
    for (var h = 0; h < 360; h += 15) {
      var mins = 0;
      sun.forEach(function (az) { if (sideOf(az, h) === side) mins += 5; });
      var turn = now === null || now === undefined ? 0 : Math.abs(wrap180(h - now));
      if (!best || mins < best.sunMin || (mins === best.sunMin && turn < best.turn)) best = { heading: h, sunMin: mins, turn: turn };
    }
    best.totalMin = sun.length * 5;
    if (now !== null && now !== undefined) {
      var nowMin = 0; sun.forEach(function (az) { if (sideOf(az, now) === side) nowMin += 5; });
      best.nowMin = nowMin;
    }
    return best;
  }
  var POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  var POINT_WORDS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  function point(h) { return POINTS[Math.round(wrap360(h) / 45) % 8]; }
  function pointWords(h) { return POINT_WORDS[Math.round(wrap360(h) / 45) % 8]; }

  /* ---- ride roughness ----
     Up-and-down acceleration at the phone, the slow part (gravity, hills) taken out, as an RMS over each
     kilometre (GPS distance) or each minute without GPS. Only while moving. The bands borrow the comfort
     scale of ISO 2631-1 (unweighted here, so it is a guide for comparing your own drives with the phone in
     the same spot, not the standard's measure). */
  var BANDS = ['Smooth', 'Some bumps', 'Rough', 'Very rough'];
  function band(rms) { return rms < 0.315 ? 0 : rms < 0.63 ? 1 : rms < 1.25 ? 2 : 3; }
  function roughNew() { return { m: null, last: 0, cur: null }; }
  /* in: {t (ms, steady clock), at (epoch ms), a (m/s2 up, gravity included), speed (m/s or null), lat, lon}.
     Returns a finished stretch {at, km, s, rms, band, kmh, lat, lon} or null. */
  function roughStep(st, i) {
    var dt = st.last ? (i.t - st.last) / 1000 : 0, out = null;
    if (dt > 5) { out = roughClose(st); st.m = null; dt = 0; }   /* a gap: end the stretch */
    st.last = i.t;
    dt = clamp(dt, 0, 0.2);
    st.m = st.m === null ? i.a : st.m + (i.a - st.m) * Math.min(1, dt / 2);   /* 2 s mean: hills and gravity */
    var moving = i.speed === null || i.speed === undefined || i.speed > 2;
    if (!moving || !dt) return out;
    var x = i.a - st.m;
    if (!st.cur) st.cur = { at: i.at, lat: i.lat, lon: i.lon, sum2: 0, s: 0, d: 0, gps: 0 };
    var c = st.cur;
    c.sum2 += x * x * dt; c.s += dt;
    if (i.speed !== null && i.speed !== undefined) { c.d += i.speed * dt; c.gps += dt; }
    if (c.lat === null || c.lat === undefined) { c.lat = i.lat; c.lon = i.lon; }
    if ((c.gps > c.s / 2 && c.d >= 1000) || (c.gps <= c.s / 2 && c.s >= 60)) return roughClose(st) || out;
    return out;
  }
  function roughClose(st) {
    var c = st.cur; st.cur = null;
    if (!c || c.s < 10) return null;
    var rms = Math.sqrt(c.sum2 / c.s), gps = c.gps > c.s / 2;
    return { at: c.at, km: gps ? Math.round(c.d) / 1000 : null, s: Math.round(c.s), rms: Math.round(rms * 1000) / 1000, band: band(rms),
      kmh: gps ? Math.round(c.d / c.gps * 3.6) : null, lat: c.lat === undefined ? null : c.lat, lon: c.lon === undefined ? null : c.lon };
  }
  /* Joins neighbouring stretches of the same band: [{band, fromKm, toKm, km, s, rms (highest), kmh}]. fromKm and
     toKm count from the start of the drive (null without GPS). */
  function stretches(segs) {
    var out = [], km = 0;
    segs.forEach(function (g) {
      var last = out[out.length - 1];
      var from = g.km === null ? null : km;
      if (g.km !== null) km += g.km;
      if (last && last.band === g.band) {
        last.s += g.s; last.rms = Math.max(last.rms, g.rms);
        if (g.km !== null) { last.km = (last.km || 0) + g.km; last.toKm = km; if (last.fromKm === null) last.fromKm = from; }
        if (g.kmh !== null) { last.kmhSum += g.kmh * g.s; last.kmhS += g.s; }
      } else {
        out.push({ band: g.band, fromKm: from, toKm: g.km === null ? null : km, km: g.km, s: g.s, rms: g.rms,
          kmhSum: g.kmh === null ? 0 : g.kmh * g.s, kmhS: g.kmh === null ? 0 : g.s });
      }
    });
    out.forEach(function (x) { x.kmh = x.kmhS ? Math.round(x.kmhSum / x.kmhS) : null; delete x.kmhSum; delete x.kmhS; if (x.km !== null) x.km = Math.round(x.km * 10) / 10; });
    return out;
  }
  /* km (or minutes without GPS) in each band. */
  function roughTotals(segs) {
    var km = [0, 0, 0, 0], min = [0, 0, 0, 0];
    segs.forEach(function (g) { if (g.km !== null) km[g.band] += g.km; else min[g.band] += g.s / 60; });
    return { km: km.map(function (v) { return Math.round(v * 10) / 10; }), min: min.map(Math.round) };
  }

  /* ---- slope sight: the camera's angle above (+) or below (-) level, from the phone's up vector ---- */
  function sightAngle(up) { return Math.asin(clamp(-up[2], -1, 1)) / D2R; }

  var api = { sunDay: sunDay, sunPos: sunPos, sunVec: sunVec, wmm: wmm, decimalYear: decimalYear, rot: rot, apply: apply, headingOf: headingOf,
    facing: facing, panelNow: panelNow, panelNormal: panelNormal, panelBest: panelBest, sunShare: sunShare, angleBetween: angleBetween,
    SIDES: SIDES, sideOf: sideOf, sunSides: sunSides, shadeBest: shadeBest, point: point, pointWords: pointWords, wrap360: wrap360, wrap180: wrap180,
    BANDS: BANDS, band: band, roughNew: roughNew, roughStep: roughStep, roughClose: roughClose, stretches: stretches, roughTotals: roughTotals,
    sightAngle: sightAngle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ToolsCore = api;
})(this);
