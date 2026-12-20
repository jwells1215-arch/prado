/* 3D car on the level screen, Prado app only (20 Dec 2026, docs/PHONE_LEVEL_3D_CAR_DESIGN.md).

   A picture of the plan the tiles already show: the car tilts to the reading (exaggerated 4 times by default, Settings > Car picture tilt; capped at 15
   degrees), an amber block stands beside each wheel to raise (taller for more lift) and a ring marks the wheel to
   leave. It never works anything out itself: index.html hands it the corrected pitch and roll and the four lifts
   from level-core.js, and it draws those.

   Draws only when something it shows changes (no animation loop), so it costs nothing while the reading is still.
   Read-only: a picture on a screen, it controls nothing. */
import * as THREE from './three.module.js';
import { buildPradoCar } from './prado-car.js';

const WHEELS = [[-1.34, .9], [-1.34, -.9], [1.38, .9], [1.38, -.9]];   /* FL FR RL RR as x, z: front is -x, left +z */
const NAMES = ['Front left', 'Front right', 'Rear left', 'Rear right'];
let exag = 4; const CAP = 15, OUT = .62, MM = 6 / 1000, D2R = Math.PI / 180;
const VIEWS = {   /* big view snaps: camera angle round the car (0 = behind), height and distance */
  back: [0, .74, 21], front: [Math.PI, .74, 21], left: [Math.PI / 2, .32, 15.5], right: [-Math.PI / 2, .32, 15.5]
};
const SMALL = { angle: 0, elev: .74, dist: 10.6, ty: .7 };

const CSS = `
.c3d{position:relative;margin-top:10px;border:1.5px solid var(--border);border-radius:12px;overflow:hidden;cursor:zoom-in;
  background:radial-gradient(ellipse at 50% 45%,#1a221c 0%,var(--card) 70%);touch-action:manipulation;aspect-ratio:20/19;max-height:380px}
:root.night .c3d,:root.night .c3dbig{background:radial-gradient(ellipse at 50% 45%,#0f1510 0%,var(--card) 70%)}
.c3d canvas,.c3dbig canvas{display:block;width:100%;height:100%}
:root.night .c3d canvas,:root.night .c3dbig canvas{filter:brightness(.62) saturate(.8)}
.c3d.grey canvas,.c3dbig.grey canvas{filter:grayscale(1) brightness(.55)}
.c3dlab{position:absolute;pointer-events:none;white-space:nowrap;text-align:left}
.c3dlab .wn{font-size:10.5px;letter-spacing:1px;text-transform:uppercase;color:var(--title);font-weight:600;background:rgba(4,6,4,.72);padding:1px 5px;border-radius:5px}
.c3dlab .v{display:block;font:900 30px/1 'Doto',monospace;color:var(--warn);text-shadow:0 1px 6px #000,0 0 2px #000;margin-top:2px}
.c3dlab .v small{font:600 13px 'Space Grotesk',sans-serif;color:var(--muted);margin-left:3px}
.c3dlab .ad{display:block;font-size:11.5px;color:var(--muted);white-space:normal;max-width:130px;line-height:1.25;margin-top:2px;text-shadow:0 1px 4px #000}
.c3dlab.zero .v{color:var(--checked)}
.c3dlab.hl .v{color:var(--text)}
.c3d.grey .c3dlab .v,.c3d.rough .c3dlab .v,.c3dbig.grey .c3dlab .v,.c3dbig.rough .c3dlab .v{color:var(--muted)}
.c3dlab.ax .v{font-size:24px}
.c3dtop{position:absolute;left:50%;top:8px;transform:translateX(-50%);font-size:11px;letter-spacing:1px;color:var(--title);font-weight:600;pointer-events:none}
.c3dpill{position:absolute;left:50%;top:34px;transform:translateX(-50%);font:900 30px/1 'Doto',monospace;color:var(--checked);letter-spacing:2px;pointer-events:none}
.c3dfoot{position:absolute;left:10px;right:10px;bottom:8px;display:flex;justify-content:space-between;gap:8px;font-size:11.5px;color:var(--muted);pointer-events:none}
.c3dfoot .w{color:var(--warn)}
.c3dbig{position:relative;flex:1;min-height:0;border:1.5px solid var(--border);border-radius:12px;overflow:hidden;touch-action:none;cursor:grab}
#bigCarSheet.open{display:flex;flex-direction:column}
.vseg{display:flex;border:1.5px solid var(--border);border-radius:22px;overflow:hidden;flex:none}
.vseg button{min-height:40px;padding:0 12px;border:0;background:none;color:var(--muted);font:600 14px 'Space Grotesk',sans-serif}
.vseg button.on{background:var(--checked);color:var(--seltext)}
.bighint{font-size:13px;color:var(--muted);text-align:center;margin-top:8px}
`;

export function createCar3d(card) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
  const { car } = buildPradoCar(renderer, scene);

  /* The ground under the car tilts with it, so the car sits on its slope. */
  const terrain = new THREE.Group(); scene.add(terrain);
  const grid = new THREE.GridHelper(16, 40, 0x4a5a4e, 0x2c3a30);
  grid.material.transparent = true; grid.material.opacity = .5; grid.position.y = .003; terrain.add(grid);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .3 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; terrain.add(ground);

  const blockMat = new THREE.MeshStandardMaterial({ color: 0xd39a43, roughness: .5, emissive: 0x3a2400 });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xe2d6bb, side: THREE.DoubleSide });
  const blocks = WHEELS.map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(.34, 1, .34), blockMat); m.castShadow = true; scene.add(m); return m; });
  const rings = WHEELS.map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.48, .64, 48), ringMat); scene.add(m); return m; });

  /* Small card (in the plan card) and the big view (its own sheet). One renderer; its canvas sits in whichever shows. */
  card.innerHTML = '<div class="c3dtop">▲ FRONT</div><div class="c3dpill hide">LEVEL</div><div class="c3dfoot"><span class="fl"></span><span>Tap to enlarge</span></div>';
  const sheet = document.createElement('div');
  sheet.className = 'sheet'; sheet.id = 'bigCarSheet';
  sheet.innerHTML = '<div class="top"><h2 style="flex:1;margin:0">Car</h2><span class="vseg" id="bigViews">' +
    '<button data-v="back">Back</button><button data-v="front">Front</button><button data-v="left">Left</button><button data-v="right">Right</button>' +
    '</span><button class="iconbtn" id="bigDone">Done</button></div><div class="c3dbig"><div class="c3dtop"></div><div class="c3dpill hide">LEVEL</div></div>' +
    '<div class="bighint">Drag to turn · pinch to zoom · <span class="tw">tilt shown ×4</span> · left = passenger side</div>';
  document.body.appendChild(sheet);
  const bigHost = sheet.querySelector('.c3dbig');

  const big = { open: false, angle: 0, elev: .74, dist: 21, ty: .7, view: 'back' };
  let info = null, lastKey = '', frame = 0;

  function pose(pitch, roll) {
    const ex = v => Math.max(-CAP, Math.min(CAP, v * exag)) * D2R;
    car.position.set(0, 0, 0);
    car.rotation.set(ex(roll), 0, ex(pitch));   /* nose down = +pitch about z (front is -x); left down = +roll about x */
    car.updateMatrixWorld(true);
    /* Pivot on the highest corner (the wheel that needs no lift), so the rest of the car drops from where it would
       sit level, the same way the plan counts the lifts. */
    const at = WHEELS.map(w => new THREE.Vector3(w[0], 0, w[1]).applyMatrix4(car.matrixWorld));
    let hi = 0; at.forEach((v, i) => { if (v.y > at[hi].y) hi = i; });
    car.position.set(WHEELS[hi][0], 0, WHEELS[hi][1]).sub(at[hi]);
    car.updateMatrixWorld(true);
    terrain.position.copy(car.position); terrain.rotation.copy(car.rotation);
  }

  function place(i, show, lift, ring) {
    const w = WHEELS[i], out = w[1] > 0 ? OUT : -OUT;
    const base = new THREE.Vector3(w[0], 0, w[1] + out).applyMatrix4(car.matrixWorld);
    const h = Math.max(.02, lift * MM);
    blocks[i].visible = show && lift > 0;
    blocks[i].scale.y = h; blocks[i].position.set(base.x, base.y + h / 2, base.z);
    rings[i].visible = ring;
    rings[i].position.copy(new THREE.Vector3(w[0], .012, w[1]).applyMatrix4(car.matrixWorld));
    rings[i].rotation.copy(car.rotation); rings[i].rotateX(-Math.PI / 2);
    base.y += (blocks[i].visible ? h : 0) + .15;
    return base;
  }

  function tiltWords() { return exag === 1 ? 'True tilt' : 'Tilt shown ×' + exag; }
  function project(v, W, H) { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H }; }

  function label(host, cls, name, lines, x, y, side, W) {
    const d = document.createElement('div');
    d.className = 'c3dlab ' + cls;
    const n = document.createElement('span'); n.className = 'wn'; n.textContent = name; d.appendChild(n);
    lines.forEach(l => {
      const v = document.createElement('span'); v.className = 'v'; v.textContent = l[0];
      if (l[1]) { const s = document.createElement('small'); s.textContent = l[1]; v.appendChild(s); }
      d.appendChild(v);
      if (l[2]) { const a = document.createElement('span'); a.className = 'ad'; a.textContent = l[2]; d.appendChild(a); }
    });
    host.appendChild(d);
    const bw = d.offsetWidth, bh = d.offsetHeight;
    const gap = big.open ? 44 : 24;
    let left = side < 0 ? x - gap - bw : side > 0 ? x + gap : x - bw / 2;
    left = Math.max(6, Math.min(W - bw - 6, left));
    d.style.left = left + 'px';
    d.style.top = (y === null ? 30 : Math.max(26, y - bh * .75)) + 'px';
    if (side < 0) d.style.textAlign = 'right'; else if (!side) d.style.textAlign = 'center';
  }

  function draw() {
    frame = 0;
    if (!info) return;
    const host = big.open ? bigHost : card;
    const W = host.clientWidth, H = host.clientHeight;
    if (!W || !H) return;
    const view = big.open ? big : SMALL;
    const key = JSON.stringify([info, exag, big.open, view.angle, view.elev, view.dist, W, H]);
    if (key === lastKey) return;
    lastKey = key;
    if (renderer.domElement.parentNode !== host) host.insertBefore(renderer.domElement, host.firstChild);
    renderer.setSize(W, H, false);
    renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
    camera.aspect = W / H; camera.updateProjectionMatrix();
    camera.position.set(Math.cos(view.angle) * Math.cos(view.elev) * view.dist, view.ty + Math.sin(view.elev) * view.dist,
      Math.sin(view.angle) * Math.cos(view.elev) * view.dist);
    camera.lookAt(0, view.ty, 0);

    const plan = info.kind === 'plan', level = plan && info.level;
    pose(plan && !level ? info.pitch : 0, plan && !level ? info.roll : 0);
    const tops = WHEELS.map((w, i) => place(i, plan && !level && !info.steep, plan ? info.lifts[i] : 0,
      plan && (level || (!info.steep && info.lifts[i] === 0))));
    renderer.render(scene, camera);

    host.classList.toggle('grey', !plan || info.settling);
    host.classList.toggle('rough', plan && !info.cal);
    host.querySelector('.c3dpill').classList.toggle('hide', !level);
    host.querySelectorAll('.c3dlab').forEach(n => n.remove());
    const front = project(new THREE.Vector3(-2.6, 1, 0), W, H), rear = project(new THREE.Vector3(2.6, 1, 0), W, H);
    const top = host.querySelector('.c3dtop');
    const dx = front.x - rear.x, dy = front.y - rear.y;
    top.textContent = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? '◀ FRONT' : 'FRONT ▶') : dy < 0 ? '▲ FRONT' : '▼ FRONT';
    if (!big.open) {
      const fl = card.querySelector('.fl');
      fl.textContent = plan && !info.cal ? 'Not calibrated · rough figures' : tiltWords();
      fl.className = 'fl' + (plan && !info.cal ? ' w' : '');
    }
    if (level || (plan && info.steep)) return;
    const mm = i => !plan ? ['--', ''] : [String(info.lifts[i]), 'mm'];
    const pts = tops.map(v => project(v, W, H));
    const cls = i => (plan && info.lifts[i] === 0 ? 'zero ' : '') + (info.held ? 'hl' : '');
    const sideways = Math.abs(Math.sin(view.angle)) > .7;
    if (sideways) {
      /* From the side the near and far wheel line up: one label per axle, above it. */
      [[0, 1, 'Front'], [2, 3, 'Rear']].forEach(([a, b, name]) => {
        const x = (pts[a].x + pts[b].x) / 2, y = null;   /* along the top, clear of the car */
        label(host, 'ax ' + cls(a), name, [['L ' + mm(a)[0], mm(a)[1]], ['R ' + mm(b)[0], mm(b)[1]]], x, y, 0, W);
      });
    } else {
      const cx = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4;
      pts.forEach((p, i) => {
        const ad = plan ? (info.lifts[i] === 0 ? 'leave it' : info.adv[i]) : '';
        label(host, cls(i), NAMES[i], [[mm(i)[0], mm(i)[1], ad]], p.x, p.y, p.x < cx ? -1 : 1, W);
      });
    }
  }
  const redraw = () => { if (!frame) frame = requestAnimationFrame(draw); };

  /* Big view: tap the card to open; drag to turn, pinch to zoom, or snap to a side. */
  function snap(v) {
    big.view = v; [big.angle, big.elev, big.dist] = VIEWS[v];
    sheet.querySelectorAll('#bigViews button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    redraw();
  }
  card.addEventListener('click', () => { big.open = true; sheet.classList.add('open'); snap('back'); });
  sheet.querySelector('#bigDone').onclick = () => { big.open = false; sheet.classList.remove('open'); redraw(); };
  sheet.querySelectorAll('#bigViews button').forEach(b => { b.onclick = () => snap(b.dataset.v); });
  const ptrs = new Map(); let pinch0 = 0, dist0 = 0;
  bigHost.addEventListener('pointerdown', e => { bigHost.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); dist0 = big.dist; } });
  bigHost.addEventListener('pointermove', e => {
    const was = ptrs.get(e.pointerId); if (!was) return;
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch0) big.dist = Math.max(8, Math.min(26, dist0 * pinch0 / d));
    } else {
      big.angle -= (e.clientX - was[0]) * .008;
      big.elev = Math.max(.06, Math.min(1.3, big.elev + (e.clientY - was[1]) * .006));
    }
    sheet.querySelectorAll('#bigViews button').forEach(b => b.classList.remove('on'));
    redraw();
  });
  const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; };
  bigHost.addEventListener('pointerup', up); bigHost.addEventListener('pointercancel', up);
  bigHost.addEventListener('wheel', e => { e.preventDefault(); big.dist = Math.max(8, Math.min(26, big.dist + e.deltaY * .01)); redraw(); }, { passive: false });

  const ro = new ResizeObserver(redraw); ro.observe(card); ro.observe(bigHost);
  new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  return {
    /* info: { kind: 'plan' | 'none', pitch, roll (corrected, degrees), lifts [FL, FR, RL, RR] mm, adv [4] text,
       level, steep, settling, held, cal } */
    update(next) { info = next; redraw(); },
    /* Settings > Car picture tilt: 1 is the true angle. */
    setExag(n) { exag = n; sheet.querySelector('.tw').textContent = tiltWords().toLowerCase(); lastKey = ''; redraw(); }
  };
}
