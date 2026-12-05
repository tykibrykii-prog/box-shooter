const T = THREE;
const $ = id => document.getElementById(id);
const R = Math.random;
const touch = 'ontouchstart' in window;
if (touch) document.body.classList.add('touch');

$('hint').textContent = touch
  ? 'Левая половина экрана — движение, правая — прицел. Внизу — выбор оружия.'
  : 'WASD — движение, Shift — бег, мышь — прицел, ЛКМ — огонь, R — перезарядка, G — граната, 1–6 или колесо — оружие, Esc — пауза.';

const MAPS = [
  { n: 'Склад', s: 30, c: 0x7d8a99, f: '#4b515c', b: [[-10, -8, 4, 4, 2.5, 0x8b5a2b], [8, -10, 6, 3, 2, 0x7a5230], [0, 0, 3, 3, 1.2, 0x9a6b3c], [-15, 10, 5, 5, 3, 0x5d6b7a], [14, 12, 4, 4, 2.5, 0x8b5a2b], [-4, 14, 8, 2, 2.5, 0x6a4a2a], [20, -2, 2, 8, 3, 0x4f5d6b], [-20, -14, 3, 6, 2.5, 0x8b5a2b], [5, -21, 2, 2, 4, 0x556677], [-6, -20, 6, 2, 1.2, 0x9a6b3c], [10, 2, 2, 2, 1.2, 0x9a6b3c], [-22, 0, 2, 6, 2, 0x7a5230], [22, 20, 6, 2, 2.5, 0x6a4a2a]] },
  { n: 'Арена', s: 36, c: 0x2a3350, f: '#2f3442', b: [[0, 0, 6, 6, 6, 0x4a5fa0], [20, 20, 5, 5, 4, 0xa04a4a], [-20, 20, 5, 5, 4, 0xa04a4a], [20, -20, 5, 5, 4, 0xa04a4a], [-20, -20, 5, 5, 4, 0xa04a4a], [0, 13, 12, 1.5, 1.3, 0x888899], [0, -13, 12, 1.5, 1.3, 0x888899], [13, 0, 1.5, 12, 1.3, 0x888899], [-13, 0, 1.5, 12, 1.3, 0x888899], [28, 0, 2, 2, 3, 0x666677], [-28, 0, 2, 2, 3, 0x666677], [0, 28, 2, 2, 3, 0x666677], [0, -28, 2, 2, 3, 0x666677]] },
  { n: 'Лабиринт', s: 24, c: 0x56607a, f: '#3c424f', b: [[-10, -14, 28, 1.5, 4, 0x8a93a8], [10, -6, 28, 1.5, 4, 0x8a93a8], [-10, 2, 28, 1.5, 4, 0x8a93a8], [10, 10, 28, 1.5, 4, 0x8a93a8], [-10, 18, 28, 1.5, 4, 0x8a93a8], [12, -10, 2, 2, 2.5, 0x6a7388], [-12, -2, 2, 2, 2.5, 0x6a7388], [12, 6, 2, 2, 2.5, 0x6a7388], [-12, 14, 2, 2, 2.5, 0x6a7388], [16, -18, 2, 2, 2.5, 0x6a7388]] },
  { n: 'Город', s: 40, c: 0x9cc4e8, f: '#3b3f47', sk: ['#4f8fd8', '#d7e8f7'], b: [[-22, -22, 14, 12, 8, 0xb5654a], [22, -22, 12, 14, 7, 0xc9b38a], [-22, 22, 12, 12, 9, 0x8a97a8], [22, 22, 14, 12, 6, 0xa8725a], [0, -30, 10, 8, 5, 0x9c8f7a], [0, 30, 10, 7, 5, 0x7f8c9c], [-34, 0, 6, 14, 6, 0xb59a6a], [34, 0, 6, 14, 7, 0x9a6a5a], [-8, 0, 4, 2, 1.4, 0xaa3333], [8, 4, 4, 2, 1.4, 0x3355aa], [0, -9, 2, 4, 1.4, 0xdcc54a], [5, 12, 2, 4, 1.4, 0x44aa55], [-6, -14, 2, 4, 1.4, 0x888888], [12, -8, 3, 1, 1.2, 0x777777], [-12, 9, 3, 1, 1.2, 0x777777], [0, 3, 3, 3, 2.6, 0x5a8f7a]] },
  { n: 'Пустыня', s: 38, c: 0xf0c890, f: '#c9a46a', sk: ['#5fa8ea', '#f7e2b8'], su: 1, sc: 0xfff0cc, hc: 0xffe8c0, b: [[-12, -10, 6, 5, 3.5, 0xa77b4c], [10, -14, 5, 6, 4.5, 0xb8895a], [0, 0, 4, 4, 2, 0xa77b4c], [-22, 12, 8, 5, 5, 0xb8895a], [18, 10, 6, 6, 3, 0xa77b4c], [22, -4, 3, 3, 2, 0xb8895a], [-8, 18, 5, 4, 2.5, 0xa77b4c], [-26, -18, 6, 5, 3.5, 0xb8895a], [6, 26, 7, 3, 2, 0xa77b4c], [-28, 0, 3, 3, 1.5, 0xb8895a], [28, 24, 5, 5, 4, 0xa77b4c], [0, -24, 12, 1.5, 3.5, 0xcdb48a], [-4, 8, 1.5, 8, 3.5, 0xcdb48a]] },
  { n: 'Ночная база', s: 34, c: 0x0a1022, f: '#20262e', night: 1, sk: ['#03050d', '#16213d'], fg: [10, 60], li: .45, su: .18, sc: 0x7799ff, hc: 0x5577aa, lp: [[-6, -6], [6, 6], [-6, 6], [6, -6], [-20, 0], [20, 0]], b: [[-12, -12, 8, 3, 3, 0x2e6f8f], [12, -12, 8, 3, 3, 0xa04a2f], [-12, 12, 8, 3, 3, 0x3f8f4a], [12, 12, 8, 3, 3, 0xb59b2c], [0, 0, 10, 10, 4.5, 0x4a525e], [-26, 0, 3, 16, 4, 0x4a525e], [26, 0, 3, 16, 4, 0x4a525e], [0, -26, 16, 3, 4, 0x4a525e], [0, 26, 16, 3, 4, 0x4a525e], [-20, -4, 3, 3, 1.4, 0x556070], [20, 4, 3, 3, 1.4, 0x556070]] }
];

const DIFFS = [
  { n: 'Новичок', re: .7, sp: .10, rt: .7, v: 3.6, dm: 5 },
  { n: 'Опытный', re: .4, sp: .05, rt: .4, v: 4.6, dm: 8 },
  { n: 'Профи', re: .2, sp: .022, rt: .22, v: 5.6, dm: 11 }
];

const CNTS = [3, 5, 8], TARGET = 15, TT = 25, sel = { m: 0, d: 1, c: 1, t: 1 };
let ts = [0, 0], mode = 1, gren = [], gn = 3, packs = [];

function opts(id, arr, k) {
  const c = $(id);
  arr.forEach((a, i) => {
    const b = document.createElement('button');
    b.textContent = a;
    b.onclick = () => {
      sel[k] = i;
      [...c.children].forEach((x, j) => x.classList.toggle('on', j === i));
    };
    if (i === sel[k]) b.classList.add('on');
    c.appendChild(b);
  });
}

opts('modes', ['Каждый за себя', 'Команда на команду'], 't');
opts('maps', MAPS.map(m => m.n), 'm');
opts('diffs', DIFFS.map(d => d.n), 'd');
opts('cnts', CNTS.map(n => n + ' врагов'), 'c');

const cv = document.createElement('canvas');
document.body.prepend(cv);
const rd = new T.WebGLRenderer({ canvas: cv, antialias: !touch });
rd.setPixelRatio(Math.min(devicePixelRatio, 2));

const scene = new T.Scene();
const cam = new T.PerspectiveCamera(75, 1, .1, 150);
scene.add(cam);

const hemi = new T.HemisphereLight(0xffffff, 0x445566, .9);
scene.add(hemi);
const sun = new T.DirectionalLight(0xffffff, .6);
sun.position.set(20, 40, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
sun.shadow.bias = -.0008;
scene.add(sun);

rd.shadowMap.enabled = true;
rd.shadowMap.type = T.PCFSoftShadowMap;

let rot = false;
const GW = () => rot ? innerHeight : innerWidth;
const GH = () => rot ? innerWidth : innerHeight;

function rs() {
  rot = touch && innerHeight > innerWidth;
  const s = document.body.style;
  if (rot) {
    s.cssText = 'position:fixed;left:0;top:0;width:' + innerHeight + 'px;height:' + innerWidth + 'px;transform-origin:0 0;transform:translateX(' + innerWidth + 'px) rotate(90deg)';
  } else {
    s.cssText = '';
  }
  document.body.classList.toggle('sm', GH() < 520);
  rd.setSize(GW(), GH(), false);
  cam.aspect = GW() / GH();
  cam.updateProjectionMatrix();
}

addEventListener('resize', rs);
rs();

const gun = new T.Group();
gun.position.set(.25, -.22, -.5);
cam.add(gun);

const mf = new T.Mesh(new T.SphereGeometry(.07), new T.MeshBasicMaterial({ color: 0xffdd55 }));
mf.position.set(.25, -.2, -.85);
mf.visible = false;
cam.add(mf);

let world, boxes = [], wps = [], bots = [], D, M, playing = false, paused = false, yaw = 0, pitch = 0, keys = {}, firing = false, ammo = 30, rl = 0, kills = 0, deaths = 0, flash = 0, rec = 0, msgT, last = 0;
const pl = { x: 0, z: 0, hp: 100, dead: 0, fc: 0, t: 0, mv: false };
const fx = [], dv = new T.Vector3();
const hit = (x, z, r) => boxes.some(b => Math.hypot(Math.max(b.a - x, 0, x - b.b), Math.max(b.e - z, 0, z - b.f)) < r);

function rb(ox, oy, oz, dx, dy, dz, b) {
  let n = 0, f = 1e9;
  const s = (o, d, l, h) => {
    if (Math.abs(d) < 1e-9) return o >= l && o <= h;
    let a = (l - o) / d, c = (h - o) / d;
    if (a > c) { const q = a; a = c; c = q; }
    if (a > n) n = a;
    if (c < f) f = c;
    return n <= f;
  };
  return s(ox, dx, b.a, b.b) && s(oy, dy, 0, b.h) && s(oz, dz, b.e, b.f) ? n : 1e9;
}

function clear(ax, ay, az, bx, by, bz) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz);
  for (const b of boxes) {
    if (rb(ax, ay, az, dx / l, dy / l, dz / l, b) < l) return false;
  }
  return true;
}

function rsph(o, d, x, y, z, r) {
  const ox = o.x - x, oy = o.y - y, oz = o.z - z;
  const b = ox * d.x + oy * d.y + oz * d.z;
  const c = ox * ox + oy * oy + oz * oz - r * r;
  const q = b * b - c;
  return q < 0 ? -1 : -b - Math.sqrt(q);
}

function push(p, r) {
  for (let k = 0; k < 2; k++) {
    for (const b of boxes) {
      const cx = Math.max(b.a, Math.min(p.x, b.b));
      const cz = Math.max(b.e, Math.min(p.z, b.f));
      const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d < r) {
        if (d > 1e-6) {
          p.x += dx / d * (r - d);
          p.z += dz / d * (r - d);
        } else {
          const o = [[p.x - b.a, -1, 0], [b.b - p.x, 1, 0], [p.z - b.e, 0, -1], [b.f - p.z, 0, 1]].sort((u, v) => u[0] - v[0])[0];
          p.x += o[1] * (o[0] + r);
          p.z += o[2] * (o[0] + r);
        }
      }
    }
  }
}

let ac;
function beep(f, d, v) {
  try {
    ac = ac || new AudioContext();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square';
    o.frequency.value = f;
    g.gain.setValueAtTime(v, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d);
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + d);
  } catch (e) {}
}

function tracer(a, b, c) {
  const l = new T.Line(new T.BufferGeometry().setFromPoints([a, b]), new T.LineBasicMaterial({ color: c }));
  scene.add(l);
  fx.push({ l, t: .07 });
}

function msg(t) {
  $('msg').textContent = t;
  clearTimeout(msgT);
  msgT = setTimeout(() => { $('msg').textContent = ''; }, 1600);
}

function farWp() {
  let best = null, bd = -1;
  for (let i = 0; i < 8; i++) {
    const w = wps[R() * wps.length | 0];
    let m = pl.dead > 0 ? 99 : Math.hypot(w.x - pl.x, w.z - pl.z);
    bots.forEach(b => {
      if (!b.dead) m = Math.min(m, Math.hypot(w.x - b.p.x, w.z - b.p.z));
    });
    if (m > bd) { bd = m; best = w; }
  }
  return best;
}

function nearWp() {
  const c = wps.filter(w => Math.hypot(w.x - pl.x, w.z - pl.z) < 14);
  return c.length ? c[R() * c.length | 0] : farWp();
}

function mkBot(i) {
  const g = new T.Group();
  const m = new T.MeshLambertMaterial({ color: [0xcc3b2f, 0xd07a20, 0x8a3fc0, 0x2f8fcc][i % 4] });
  const bd = new T.Mesh(new T.CylinderGeometry(.38, .42, 1.5, 10), m);
  bd.position.y = .75;
  const hd = new T.Mesh(new T.SphereGeometry(.27, 10, 8), new T.MeshLambertMaterial({ color: 0xe0b894 }));
  hd.position.y = 1.72;
  const gn = new T.Mesh(new T.BoxGeometry(.1, .1, .6), new T.MeshLambertMaterial({ color: 0x111111 }));
  gn.position.set(.3, 1.1, .4);
  g.add(bd, hd, gn);
  bd.scale.y = .55;
  bd.position.y = 1.17;
  const lg = [0, 1].map(k => {
    const l = new T.Mesh(new T.BoxGeometry(.2, .75, .2).translate(0, -.375, 0), new T.MeshLambertMaterial({ color: 0x2a2f3a }));
    l.position.set(k ? .15 : -.15, .75, 0);
    g.add(l);
    return l;
  });
  const ar = new T.Mesh(new T.BoxGeometry(.14, .14, .55), m);
  ar.position.set(.28, 1.3, .3);
  g.add(ar);
  g.userData.lg = lg;
  g.traverse(o => { o.castShadow = true; });
  scene.add(g);
  const w = farWp();
  g.position.set(w.x, 0, w.z);
  return { g, p: g.position, hp: 100, dead: 0, k: 0, wp: null, wt: 0, seen: 0, alert: 0, lk: { x: 0, z: 0 }, cd: 1, sd: 1, st: 0, face: 0 };
}

function pick(b) {
  const p = b.p;
  const vis = wps.filter(w => Math.hypot(w.x - p.x, w.z - p.z) > 2 && clear(p.x, .6, p.z, w.x, .6, w.z));
  if (!vis.length) return wps[R() * wps.length | 0];
  const t = b.alert > 0 ? b.lk : (R() < .5 ? pl : null);
  if (t && R() < .75) {
    vis.sort((a, c) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(c.x - t.x, c.z - t.z));
    return vis[R() * Math.min(2, vis.length) | 0];
  }
  return vis[R() * vis.length | 0];
}

function hurt(d, b) {
  pl.hp -= d;
  pl.t = 0;
  $('dmg').style.opacity = 1;
  setTimeout(() => { $('dmg').style.opacity = 0; }, 120);
  if (pl.hp <= 0 && pl.dead <= 0) {
    pl.dead = 3;
    deaths++;
    if (b) b.k++;
    ts[1]++;
    firing = false;
    msg('Вас убил бот');
    if (mode ? ts[1] >= TT : (b && b.k >= TARGET)) endGame(false);
  }
}

function throwG() {
  if (!playing || paused || pl.dead > 0 || gn <= 0) return;
  gn--;
  cam.getWorldDirection(dv);
  const m = new T.Mesh(new T.SphereGeometry(.15), new T.MeshBasicMaterial({ color: 0x33ff66 }));
  m.position.copy(cam.position);
  scene.add(m);
  gren.push({ m, v: new T.Vector3(dv.x * 14, dv.y * 14 + 4, dv.z * 14), t: 2 });
}

function mkPacks() {
  packs.forEach(p => scene.remove(p.m));
  packs = [];
  for (let i = 0; i < 5; i++) {
    const w = wps[R() * wps.length | 0];
    const m = new T.Mesh(new T.BoxGeometry(.6, .6, .6), new T.MeshBasicMaterial({ color: 0x33dd77 }));
    m.position.set(w.x, .6, w.z);
    scene.add(m);
    packs.push({ m, t: 0 });
  }
}

function packUpd(dt) {
  for (const k of packs) {
    if (k.t > 0) {
      k.t -= dt;
      if (k.t <= 0) k.m.visible = true;
      continue;
    }
    k.m.rotation.y += dt * 2;
    if (pl.dead <= 0 && Math.hypot(k.m.position.x - pl.x, k.m.position.z - pl.z) < 1.1 && (pl.hp < 100 || gn < 5)) {
      pl.hp = Math.min(100, pl.hp + 50);
      gn = Math.min(5, gn + 1);
      k.m.visible = false;
      k.t = 15;
      beep(700, .1, .08);
      msg('+50 HP, +1 граната');
    }
  }
}

const intel = [null, null], snd = { x: 0, z: 0, at: -9e9 };

function coverWp(b, t) {
  const p = b.p;
  let best = null, bd = 99;
  for (const w of wps) {
    const d = Math.hypot(w.x - p.x, w.z - p.z);
    if (d < 2 || d > 16 || d >= bd) continue;
    if (!clear(w.x, 1.5, w.z, t.x, 1.55, t.z) && clear(p.x, .6, p.z, w.x, .6, w.z)) {
      bd = d;
      best = w;
    }
  }
  return best;
}

function nav(b, x, z) {
  const p = b.p;
  if (clear(p.x, .6, p.z, x, .6, z)) return [x - p.x, z - p.z];
  if (!b.wp || b.wt <= 0 || Math.hypot(b.wp.x - p.x, b.wp.z - p.z) < 1.2) {
    let best = null, bd = 1e9;
    for (const w of wps) {
      const d = Math.hypot(w.x - x, w.z - z);
      if (d < bd && Math.hypot(w.x - p.x, w.z - p.z) > 1.5 && clear(p.x, .6, p.z, w.x, .6, w.z)) {
        bd = d;
        best = w;
      }
    }
    b.wp = best || pick(b);
    b.wt = 1.5;
  }
  return [b.wp.x - p.x, b.wp.z - p.z];
}

let NT = false;
const css = c => '#' + ('000000' + c.toString(16)).slice(-6);

function tex(b, k, rx, ry) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = b;
  x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 450; i++) {
    x.fillStyle = 'rgba(' + (R() < .5 ? '0,0,0' : '255,255,255') + ',' + R() * .08 + ')';
    x.fillRect(R() * 128, R() * 128, 2 + R() * 9, 2 + R() * 3);
  }
  x.strokeStyle = 'rgba(0,0,0,.35)';
  x.lineWidth = 3;
  x.beginPath();
  if (k === 0) {
    x.strokeRect(3, 3, 122, 122);
    for (let i = 1; i < 4; i++) { x.moveTo(0, i * 32); x.lineTo(128, i * 32); }
    x.moveTo(3, 3); x.lineTo(125, 125);
    x.moveTo(125, 3); x.lineTo(3, 125);
  } else if (k === 3) {
    x.strokeStyle = 'rgba(255,255,255,.1)';
    x.lineWidth = 2;
    x.strokeRect(0, 0, 128, 128);
  } else {
    for (let r = 0; r < 8; r++) {
      const y = r * 16;
      x.moveTo(0, y); x.lineTo(128, y);
      for (let q = (r % 2) * 16; q < 128; q += 32) {
        x.moveTo(q, y); x.lineTo(q, y + 16);
      }
    }
  }
  x.stroke();
  if (k === 2) {
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        x.fillStyle = NT ? (R() < .6 ? '#ffd36a' : '#1a2030') : 'rgba(25,40,65,.85)';
        x.fillRect(14 + i * 60, 12 + j * 60, 36, 34);
        x.strokeStyle = 'rgba(0,0,0,.6)';
        x.lineWidth = 3;
        x.strokeRect(14 + i * 60, 12 + j * 60, 36, 34);
      }
    }
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

function skyTex(a, b) {
  const c = document.createElement('canvas');
  c.width = 2;
  c.height = 256;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  x.fillStyle = g;
  x.fillRect(0, 0, 2, 256);
  return new T.CanvasTexture(c);
}

function build(m) {
  if (world) scene.remove(world);
  world = new T.Group();
  scene.add(world);
  boxes = [];
  const s = m.s;
  NT = !!m.night;
  const cs = new T.Color(m.c);
  const sk = m.sk || ['#' + cs.clone().multiplyScalar(.6).getHexString(), '#' + cs.getHexString()];
  scene.background = skyTex(sk[0], sk[1]);
  scene.fog = new T.Fog(new T.Color(sk[1]), m.fg ? m.fg[0] : 25, m.fg ? m.fg[1] : 95);
  hemi.intensity = m.li || .9;
  hemi.color.set(m.hc || 0xffffff);
  sun.intensity = m.su || .6;
  sun.color.set(m.sc || 0xffffff);
  sun.position.set(s * .5, s * 1.2, s * .3);
  const q = sun.shadow.camera;
  q.left = q.bottom = -s * 1.2;
  q.right = q.top = s * 1.2;
  q.near = 1;
  q.far = s * 4;
  q.updateProjectionMatrix();

  const fl = new T.Mesh(new T.PlaneGeometry(s * 2, s * 2), new T.MeshLambertMaterial({ map: tex(m.f, 3, s, s) }));
  fl.rotation.x = -Math.PI / 2;
  fl.receiveShadow = true;
  world.add(fl);

  const fc = new T.Color(m.f);
  for (let i = 0; i < 60; i++) {
    const w = 2 + R() * 5;
    const p = new T.Mesh(new T.PlaneGeometry(w, w * (.5 + R())), new T.MeshBasicMaterial({ color: fc.clone().offsetHSL(0, 0, (R() - .5) * .12), transparent: true, opacity: .3, depthWrite: false }));
    p.rotation.x = -Math.PI / 2;
    p.rotation.z = R() * 3;
    p.position.set((R() * 2 - 1) * s, .02, (R() * 2 - 1) * s);
    world.add(p);
  }

  const add = (x, z, w, d, h, c, k) => {
    boxes.push({ a: x - w / 2, b: x + w / 2, e: z - d / 2, f: z + d / 2, h });
    if (k === undefined) k = h < 3.2 ? 0 : h >= 4.5 ? 2 : 1;
    const mw = Math.max(w, d);
    const me = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ map: tex(css(c), k, k === 0 ? 1 : mw / (k === 2 ? 6 : 4), k === 0 ? 1 : h / (k === 2 ? 6 : 4)) }));
    me.position.set(x, h / 2, z);
    me.castShadow = me.receiveShadow = true;
    world.add(me);
  };

  m.b.forEach(b => add(...b));
  [[0, -s - 1, 2 * s + 4, 2], [0, s + 1, 2 * s + 4, 2], [-s - 1, 0, 2, 2 * s], [s + 1, 0, 2, 2 * s]].forEach(w => add(w[0], w[1], w[2], w[3], 6, 0x333a48, 1));
  (m.lp || []).forEach(([x, z]) => {
    const po = new T.Mesh(new T.CylinderGeometry(.12, .12, 4.2, 6), new T.MeshLambertMaterial({ color: 0x222222 }));
    po.position.set(x, 2.1, z);
    const gl = new T.Mesh(new T.SphereGeometry(.3), new T.MeshBasicMaterial({ color: 0xffe9a0 }));
    gl.position.set(x, 4.3, z);
    const pt = new T.PointLight(0xffd9a0, 1.1, 30);
    pt.position.set(x, 4.2, z);
    world.add(po, gl, pt);
  });

  wps = [];
  for (let i = -s + 3; i <= s - 3; i += 4) {
    for (let j = -s + 3; j <= s - 3; j += 4) {
      if (!hit(i, j, 1.3)) wps.push({ x: i, z: j });
    }
  }
}

function animB() {
  for (const b of bots) {
    const l = b.g.userData.lg;
    if (!l) continue;
    const m = b.ox === undefined ? 0 : Math.hypot(b.p.x - b.ox, b.p.z - b.oz);
    b.ox = b.p.x;
    b.oz = b.p.z;
    b.ph = (b.ph || 0) + m * 3.5;
    const a = m > .002 ? Math.sin(b.ph) * .8 : 0;
    l[0].rotation.x = a;
    l[1].rotation.x = -a;
  }
}

let cw = -1, wa = [], zf = 1;
const dv0 = new T.Vector3();
const NM = ['Артём', 'Макс', 'Дима', 'Ян', 'Кирилл', 'Лёва', 'Глеб', 'Тимур', 'Рома', 'Саша', 'Витя', 'Егор', 'Олег', 'Влад', 'Паша', 'Ильдар'];
const W = [
  { n: 'Пистолет', s: 'ПИСТ', dm: 26, rt: .26, mag: 12, rl: 1.1, sp: .006, pe: 1, rg: 40, f: 200, rc: .04, v: 1.05, pf: [6, 16] },
  { n: 'ПП', s: 'ПП', dm: 11, rt: .065, mag: 32, rl: 1.4, sp: .028, pe: 1, rg: 28, f: 240, rc: .03, v: 1.1, pf: [4, 12] },
  { n: 'Автомат', s: 'АК', dm: 21, rt: .1, mag: 30, rl: 1.8, sp: .012, pe: 1, rg: 60, f: 160, rc: .05, v: 1, pf: [10, 22] },
  { n: 'Дробовик', s: 'ДРОБ', dm: 13, rt: .85, mag: 6, rl: 2.3, sp: .06, pe: 8, rg: 14, f: 90, rc: .12, v: 1, pf: [2, 9] },
  { n: 'Снайперка', s: 'СНАЙП', dm: 115, rt: 1.25, mag: 5, rl: 2.5, sp: .0006, pe: 1, rg: 140, f: 110, rc: .14, v: .9, fov: 42, pf: [28, 55] },
  { n: 'Пулемёт', s: 'ПУЛЕМ', dm: 16, rt: .075, mag: 80, rl: 3.6, sp: .03, pe: 1, rg: 55, f: 140, rc: .04, v: .8, pf: [14, 28] }
];
const ML = [.25, .4, .85, .8, 1.1, .9];

function bx(g, w, h, d, x, y, z, c) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: c }));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

function mkGun(i) {
  const g = new T.Group(), K = 0x2a2a2e, Wd = 0x7a4a22;
  if (i === 0) {
    bx(g, .07, .09, .3, 0, 0, -.1, 0x3a3a3e);
    bx(g, .06, .16, .08, 0, -.11, .02, 0x222222);
    bx(g, .03, .03, .1, 0, 0, -.3, 0x111111);
  } else if (i === 1) {
    bx(g, .08, .1, .4, 0, 0, -.1, K);
    bx(g, .05, .22, .06, 0, -.15, -.05, 0x1a1a1a);
    bx(g, .05, .06, .22, 0, 0, .22, 0x333333);
    bx(g, .03, .03, .18, 0, 0, -.38, 0x111111);
    bx(g, .06, .12, .06, 0, -.1, .08, 0x222222);
  } else if (i === 2) {
    bx(g, .08, .1, .55, 0, 0, -.1, K);
    bx(g, .07, .08, .3, 0, -.01, -.45, Wd);
    bx(g, .07, .13, .3, 0, -.03, .3, Wd);
    bx(g, .06, .22, .08, 0, -.16, -.12, 0x1c1c1c).rotation.x = -.3;
    bx(g, .03, .03, .3, 0, .02, -.7, 0x111111);
    bx(g, .06, .1, .07, 0, -.1, .08, 0x222222);
  } else if (i === 3) {
    bx(g, .05, .05, .75, 0, .03, -.4, 0x4a4a4e);
    bx(g, .05, .04, .75, 0, -.03, -.4, 0x333333);
    bx(g, .08, .07, .24, 0, -.03, -.35, Wd);
    bx(g, .08, .11, .35, 0, 0, 0, K);
    bx(g, .07, .13, .28, 0, -.04, .3, Wd);
  } else if (i === 4) {
    bx(g, .035, .035, .95, 0, .03, -.6, 0x1c1c20);
    bx(g, .07, .09, .6, 0, 0, -.05, 0x3a4a3a);
    bx(g, .06, .13, .32, 0, -.03, .32, 0x3a4a3a);
    bx(g, .055, .055, .24, 0, .1, -.1, 0x111111);
    bx(g, .05, .05, .02, 0, .1, -.23, 0x66ccff);
    bx(g, .05, .14, .06, 0, -.1, .02, 0x222222);
  } else {
    bx(g, .1, .12, .6, 0, 0, -.1, K);
    bx(g, .17, .17, .12, 0, -.15, -.1, 0x1a1a1a);
    bx(g, .045, .045, .45, 0, .02, -.65, 0x111111);
    bx(g, .07, .08, .2, 0, -.05, -.4, 0x555555);
    bx(g, .07, .12, .25, 0, -.02, .32, K);
    bx(g, .02, .02, .3, .05, -.08, -.7, 0x222222);
  }
  return g;
}

function setW(i) {
  if (cw >= 0) wa[cw] = ammo;
  cw = i;
  ammo = wa[i];
  rl = 0;
  while (gun.children.length) gun.remove(gun.children[0]);
  gun.add(mkGun(i));
  mf.position.set(.25, -.2, -.5 - ML[i]);
  cam.fov = W[i].fov || 75;
  zf = cam.fov / 75;
  cam.updateProjectionMatrix();
  [...$('wb').children].forEach((e, j) => e.classList.toggle('on', j === i));
}

W.forEach((w, i) => {
  const e = document.createElement('b');
  e.dataset.w = i;
  e.textContent = (i + 1) + ' ' + w.s;
  e.onclick = () => { if (playing && !paused && own[i]) setW(i); };
  $('wb').appendChild(e);
});

addEventListener('wheel', e => {
  if (!playing || paused) return;
  for (let step = 1; step <= 6; step++) {
    const next = (cw + (e.deltaY > 0 ? step : 6 - step)) % 6;
    if (own[next]) { setW(next); break; }
  }
});

function nm(b) {
  return b.name || (b.name = NM[bots.indexOf(b) % NM.length]);
}

function reload() {
  const w = W[cw];
  if (rl > 0 || ammo === w.mag || pl.dead > 0) return;
  rl = w.rl;
}

function shoot() {
  const w = W[cw];
  if (pl.dead > 0 || rl > 0 || pl.fc > 0) return;
  if (ammo <= 0) { reload(); return; }
  pl.fc = w.rt;
  ammo--;
  beep(w.f, .09, .09);
  snd.x = pl.x;
  snd.z = pl.z;
  snd.at = performance.now();
  flash = .05;
  rec = w.rc;
  cam.getWorldDirection(dv0);
  const o = cam.position, hs = new Map();
  let head = false;
  for (let k = 0; k < w.pe; k++) {
    dv.copy(dv0);
    const sp = w.sp * (pl.mv ? 2.5 : 1);
    dv.x += (R() - .5) * sp * 2;
    dv.y += (R() - .5) * sp * 2;
    dv.z += (R() - .5) * sp * 2;
    dv.normalize();
    let bt = 100;
    for (const b of boxes) bt = Math.min(bt, rb(o.x, o.y, o.z, dv.x, dv.y, dv.z, b));
    let bb = null, m = 0;
    for (const b of bots) {
      if (b.dead > 0 || (mode && b.team === 0)) continue;
      for (const [y, r, d] of [[1.72, .27, 2.5], [1.1, .42, 1], [.5, .4, .7]]) {
        const t = rsph(o, dv, b.p.x, y, b.p.z, r);
        if (t > 0 && t < bt) { bt = t; bb = b; m = d; }
      }
    }
    if (k < 3) tracer(new T.Vector3(o.x + dv.x + .1, o.y + dv.y - .25, o.z + dv.z), new T.Vector3(o.x + dv.x * bt, o.y + dv.y * bt, o.z + dv.z * bt), 0xffee88);
    if (bb) {
      if (m > 2) head = true;
      hs.set(bb, (hs.get(bb) || 0) + w.dm * m * Math.max(.25, Math.min(1, 1.3 - bt / w.rg)));
    }
  }
  for (const [bb, d] of hs) {
    bb.hp -= d;
    bb.alert = 5;
    bb.lk = { x: pl.x, z: pl.z };
    if (mode) intel[bb.team] = { x: pl.x, z: pl.z, at: performance.now() };
    const h = $('hm');
    h.style.opacity = 1;
    h.style.color = head ? '#f44' : '#fff';
    setTimeout(() => { h.style.opacity = 0; }, 120);
    beep(900, .05, .07);
    if (bb.hp <= 0) {
      bb.dead = 4;
      bb.g.visible = false;
      kills++;
      ts[0]++;
      earn(head ? 50 : 25);
      msg(head ? 'Хедшот!' : 'Убит ' + nm(bb));
      if (mode ? ts[0] >= TT : kills >= TARGET) endGame(true);
    }
  }
  if (ammo <= 0) reload();
}

function tgts(b) {
  const a = [];
  if (b.team === 1 && pl.dead <= 0) a.push({ x: pl.x, z: pl.z, pl: 1, mv: pl.mv });
  bots.forEach(o => {
    if (o !== b && o.dead <= 0 && (!mode || o.team !== b.team)) a.push({ x: o.p.x, z: o.p.z, b: o });
  });
  return a;
}

function dmgBot(t, d, a) {
  t.hp -= d;
  t.alert = 5;
  t.lk = { x: a.p.x, z: a.p.z };
  if (mode) intel[t.team] = { x: a.p.x, z: a.p.z, at: performance.now() };
  if (t.hp <= 0 && t.dead <= 0) {
    t.dead = 4;
    t.g.visible = false;
    a.k++;
    msg(nm(a) + ' убил ' + nm(t));
    if (mode) {
      ts[a.team]++;
      if (ts[a.team] >= TT) endGame(a.team === 0);
    } else if (a.k >= TARGET) {
      endGame(false);
    }
  }
}

function setBG(b, i) {
  const u = b.g.userData;
  if (u.gm) b.g.remove(u.gm);
  const m = mkGun(i);
  m.scale.setScalar(.8);
  m.rotation.y = Math.PI;
  m.position.set(.3, 1.22, .45);
  m.traverse(o => { o.castShadow = true; });
  b.g.add(m);
  u.gm = m;
  if (b.g.children[2]) b.g.children[2].visible = false;
}

function flankWp(b, t) {
  const p = b.p, d0 = Math.hypot(t.x - p.x, t.z - p.z);
  let best = null, bs = -9;
  for (const w of wps) {
    const d = Math.hypot(w.x - t.x, w.z - t.z);
    if (d > d0 + 4 || d < 5 || Math.hypot(w.x - p.x, w.z - p.z) > 20) continue;
    let a = Math.atan2(w.x - t.x, w.z - t.z) - Math.atan2(p.x - t.x, p.z - t.z);
    a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    if (a > .9 && clear(p.x, .6, p.z, w.x, .6, w.z) && clear(w.x, 1.5, w.z, t.x, 1.55, t.z) && a - d * .02 > bs) {
      bs = a - d * .02;
      best = w;
    }
  }
  return best;
}

function botG(b, q) {
  const p = b.p, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1;
  const m = new T.Mesh(new T.SphereGeometry(.15), new T.MeshBasicMaterial({ color: 0xff6633 }));
  const s = Math.min(18, d / .85);
  m.position.set(p.x, 1.5, p.z);
  scene.add(m);
  gren.push({ m, v: new T.Vector3(dx / d * s, 5, dz / d * s), t: 1.7, o: b });
  beep(300, .05, .04);
}

function gUpd(dt) {
  for (let i = gren.length - 1; i >= 0; i--) {
    const g = gren[i], p = g.m.position;
    g.v.y -= 20 * dt;
    if (hit(p.x + g.v.x * dt, p.z, .2)) g.v.x *= -.5; else p.x += g.v.x * dt;
    if (hit(p.x, p.z + g.v.z * dt, .2)) g.v.z *= -.5; else p.z += g.v.z * dt;
    p.y += g.v.y * dt;
    if (p.y < .15) { p.y = .15; g.v.y *= -.4; g.v.x *= .7; g.v.z *= .7; }
    g.t -= dt;
    if (g.t <= 0) {
      boom(p.x, p.y, p.z, g.o);
      scene.remove(g.m);
      gren.splice(i, 1);
    }
  }
}

function boom(x, y, z, o) {
  const s = new T.Mesh(new T.SphereGeometry(1, 12, 8), new T.MeshBasicMaterial({ color: 0xffaa33, transparent: true, opacity: .7 }));
  s.position.set(x, y, z);
  s.scale.setScalar(7);
  scene.add(s);
  fx.push({ l: s, t: .2 });
  beep(70, .4, .2);
  const dm = (px, pz) => { const d = Math.hypot(px - x, pz - z); return d < 7 ? 95 * (1 - d / 7) : 0; };
  const d0 = dm(pl.x, pl.z);
  if (d0 > 0 && pl.dead <= 0 && !(o && mode && o.team === 0)) hurt(d0, o || { k: 0 });
  bots.forEach(b => {
    if (b.dead > 0) return;
    const d = dm(b.p.x, b.p.z);
    if (d <= 0) return;
    if (o) {
      if (mode && o.team === b.team && o !== b) return;
      dmgBot(b, d, o);
      return;
    }
    b.hp -= d;
    b.alert = 5;
    if (b.hp <= 0) {
      b.dead = 4;
      b.g.visible = false;
      if (b.team === 1) {
        kills++; ts[0]++; earn(30); msg('Граната!');
        if (mode ? ts[0] >= TT : kills >= TARGET) endGame(true);
      } else {
        ts[1]++;
        if (ts[1] >= TT) endGame(false);
      }
    }
  });
}

function botUpd(b, dt) {
  if (b.dead > 0) {
    b.dead -= dt;
    if (b.dead <= 0) {
      const w = b.team === 0 && mode ? nearWp() : farWp();
      b.p.set(w.x, 0, w.z);
      b.hp = 100;
      b.g.visible = true;
      b.seen = 0;
      b.alert = 0;
      b.wp = null;
      b.pr = null;
    }
    return;
  }
  let P = b.pr;
  if (!P) {
    const w = [0, 1, 1, 2, 2, 2, 3, 3, 4, 5, 5][R() * 11 | 0];
    P = b.pr = { br: .3 + R() * .7, ag: R(), w, ammo: W[w].mag, rl: 0, burst: 0, cv: null, cvT: 0, fw: null, fT: 0, fk: 3 + R() * 4, gt: 5 + R() * 8, hx: b.hp, hit: 0 };
    setBG(b, w);
  }
  const wp = W[P.w], p = b.p, now = performance.now(), df = [.5, .7, .95][sel.d];
  let t = null, dist = 99;
  for (const c of tgts(b)) {
    const d = Math.hypot(c.x - p.x, c.z - p.z);
    if (d < dist && d < (P.w === 4 ? 90 : 60) && clear(p.x, 1.5, p.z, c.x, 1.55, c.z)) { t = c; dist = d; }
  }
  if (b.hp < P.hx) P.hit = 1.5;
  P.hx = b.hp;
  P.hit -= dt;
  b.wt -= dt;
  b.cd -= dt;
  b.st -= dt;
  P.fk -= dt;
  P.gt -= dt;
  if (P.rl > 0) { P.rl -= dt; if (P.rl <= 0) P.ammo = wp.mag; }

  let mx = 0, mz = 0, sp = D.v * wp.v, fl = null;
  for (const g of gren) if (Math.hypot(g.m.position.x - p.x, g.m.position.z - p.z) < 8) fl = g.m.position;
  for (const k of packs) if (k.t <= 0 && b.hp < 100 && Math.hypot(k.m.position.x - p.x, k.m.position.z - p.z) < 1.1) { b.hp = Math.min(100, b.hp + 50); k.m.visible = false; k.t = 15; }
  if (!t && (!mode || b.team === 1) && now - snd.at < 1500 && Math.hypot(snd.x - p.x, snd.z - p.z) < 35) { b.alert = Math.max(b.alert, 3); b.lk = { x: snd.x, z: snd.z }; }
  if (t) { b.seen += dt; b.alert = 5; b.lk = { x: t.x, z: t.z }; if (mode) intel[b.team] = { x: t.x, z: t.z, at: now }; }
  else { b.seen = 0; b.alert -= dt; b.hp = Math.min(100, b.hp + 3 * dt); P.fw = null; }

  if (t && !P.cv && (P.rl > 0 || P.burst >= (P.w === 5 ? 18 : P.w >= 3 ? 2 : 4 + (P.br * 5 | 0)) || (b.hp < 55 && R() < dt * 3 * (1 - P.br)) || (P.hit > 0 && P.br < .5))) {
    const w = coverWp(b, t);
    if (w) { P.cv = w; P.cvT = 2.5 + R() * 2.5; P.burst = 0; P.fw = null; if (P.ammo < wp.mag * .4 && P.rl <= 0) P.rl = wp.rl; }
  }
  if (t && !P.cv && !P.fw && (P.ag > .5 || P.w === 3) && P.fk <= 0 && b.seen > .8 && dist > wp.pf[0] + 4) {
    P.fk = 7 + R() * 6;
    const w = flankWp(b, t);
    if (w) { P.fw = w; P.fT = 4; }
  }
  if (!t && b.alert > 2 && b.alert < 4.6 && P.gt <= 0 && P.ag > .35) {
    const dd = Math.hypot(b.lk.x - p.x, b.lk.z - p.z);
    if (dd > 7 && dd < 22) { botG(b, b.lk); P.gt = 10 + R() * 8; }
  }

  if (fl) { mx = p.x - fl.x; mz = p.z - fl.z; sp *= 1.3; }
  else if (P.cv) {
    P.cvT -= dt;
    const d = Math.hypot(P.cv.x - p.x, P.cv.z - p.z);
    if (P.cvT <= 0) P.cv = null;
    else if (d > 1) { mx = P.cv.x - p.x; mz = P.cv.z - p.z; sp *= 1.2; }
    else { b.hp = Math.min(100, b.hp + 6 * dt); if (P.ammo < wp.mag && P.rl <= 0) P.rl = wp.rl; }
  } else if (P.fw) {
    P.fT -= dt;
    const d = Math.hypot(P.fw.x - p.x, P.fw.z - p.z);
    if (P.fT <= 0 || d < 1.2) P.fw = null;
    else { mx = P.fw.x - p.x; mz = P.fw.z - p.z; sp *= 1.1; }
  } else if (t) {
    const dx = t.x - p.x, dz = t.z - p.z, nx = dx / dist, nz = dz / dist;
    if (b.st <= 0) { b.sd = R() < .5 ? 1 : -1; b.st = .6 + R() * 1.2; }
    mx = -nz * b.sd; mz = nx * b.sd;
    if (dist > wp.pf[1]) { mx += nx; mz += nz; } else if (dist < wp.pf[0]) { mx -= nx; mz -= nz; }
    sp *= P.w === 4 ? .3 : .75;
  } else {
    let go = null;
    if (b.hp < 60) {
      let bd = 40;
      for (const k of packs) if (k.t <= 0) { const d = Math.hypot(k.m.position.x - p.x, k.m.position.z - p.z); if (d < bd) { bd = d; go = k.m.position; } }
    }
    const I = mode ? intel[b.team] : null;
    if (!go && b.alert > 0) go = b.lk;
    if (!go && I && now - I.at < 10000 && Math.hypot(I.x - p.x, I.z - p.z) > 6 && P.ag > .25) go = I;
    if (!go && b.team === 0 && mode && Math.hypot(pl.x - p.x, pl.z - p.z) > 11) go = pl;
    if (go) {
      if (Math.hypot(go.x - p.x, go.z - p.z) > 1.2) { const v = nav(b, go.x, go.z); mx = v[0]; mz = v[1]; }
    } else {
      if (!b.wp || Math.hypot(b.wp.x - p.x, b.wp.z - p.z) < 1.2 || b.wt <= 0) { b.wp = pick(b); b.wt = 2.5; }
      mx = b.wp.x - p.x; mz = b.wp.z - p.z;
    }
  }

  if (t) {
    b.face = Math.atan2(t.x - p.x, t.z - p.z);
    if (P.rl <= 0 && b.seen > D.re && b.cd <= 0) {
      b.cd = wp.rt * (1.5 + (2 - sel.d) * .6) * (.9 + R() * .3);
      P.ammo--; P.burst++;
      if (P.ammo <= 0) P.rl = wp.rl;
      const spr = D.sp * (wp.sp / .012) * (b.seen < D.re + .6 ? 2.2 : 1) * (t.mv ? 1.4 : 1);
      const lat = (R() + R() - 1) * spr * dist * 2, ver = (R() + R() - 1) * spr * dist * 2;
      const ok = Math.hypot(lat, ver) < (wp.pe > 1 ? 1.1 : .5);
      const dmg = wp.dm * df * Math.max(.25, Math.min(1, 1.3 - dist / wp.rg)) * (wp.pe > 1 ? wp.pe * .55 : 1);
      tracer(new T.Vector3(p.x, 1.3, p.z), new T.Vector3(t.x + (ok ? 0 : lat), 1.4 + (ok ? 0 : ver), t.z), b.team ? 0xffaa33 : 0x66bbff);
      beep(wp.f, .06, Math.min(.07, 1.5 / dist));
      if (ok) { if (t.pl) hurt(dmg, b); else dmgBot(t.b, dmg, b); }
    }
  } else {
    if (mx || mz) b.face = Math.atan2(mx, mz);
    if (P.w === 5 && b.alert > 2.5 && P.rl <= 0 && b.cd <= 0) {
      b.cd = .25; P.ammo--;
      if (P.ammo <= 0) P.rl = wp.rl;
      tracer(new T.Vector3(p.x, 1.3, p.z), new T.Vector3(b.lk.x + (R() - .5) * 2, 1.2, b.lk.z + (R() - .5) * 2), 0xffaa33);
    }
  }

  const l = Math.hypot(mx, mz);
  if (l > .01 && !(t && !P.cv && !P.fw && b.seen < D.re * .5)) {
    p.x += mx / l * sp * dt;
    p.z += mz / l * sp * dt;
    push(p, .45);
  }
  b.g.rotation.y = b.face;
}

const PR = [0, 400, 700, 600, 1100, 1500], GP = 100;
let money = 1000, own = [true, false, false, false, false, false], inv = { g: 3 }, ern = 0;

try {
  const s = JSON.parse(localStorage.getItem('core1'));
  if (s) { money = s.m; own = s.o; inv.g = s.g; }
} catch (e) {}

const save = () => {
  try { localStorage.setItem('core1', JSON.stringify({ m: money, o: own, g: inv.g })); } catch (e) {}
};

function updMn() {
  $('mb').textContent = 'МАГАЗИН · $' + money;
  $('mn').textContent = '$ ' + money + (ern ? '  (+' + ern + ')' : '');
}

function earn(n) { money += n; ern += n; save(); updMn(); }
function stash() { inv.g = Math.min(9, gn); save(); }
function startW() { for (const i of [2, 5, 1, 3, 4, 0]) if (own[i]) return i; return 0; }
function slotsR() { [...$('wb').children].forEach((e, i) => { e.style.display = own[i] ? '' : 'none'; }); updMn(); }

function shopR() {
  $('bal').textContent = 'Баланс: $' + money + ' · Гранат: ' + inv.g;
  const c = $('goods');
  c.innerHTML = '';
  const bar = v => '<div class="bar"><i style="width:' + Math.min(100, v * 100) + '%"></i></div>';

  W.forEach((w, i) => {
    const d = document.createElement('div');
    d.className = 'cd';
    d.innerHTML = '<b>' + w.n + '</b>Урон' + bar(w.dm * w.pe / 120) + 'Скорострельность' + bar(1 / w.rt / 16) + 'Дальность' + bar(w.rg / 140) + 'Магазин: ' + w.mag;
    const b = document.createElement('button');
    if (own[i]) {
      b.textContent = 'Куплено';
      b.disabled = true;
    } else {
      b.textContent = 'Купить $' + PR[i];
      b.onclick = () => {
        if (money >= PR[i]) { money -= PR[i]; own[i] = true; save(); shopR(); }
      };
    }
    d.appendChild(b);
    c.appendChild(d);
  });

  const d = document.createElement('div');
  d.className = 'cd';
  d.innerHTML = '<b>Гранаты</b>Урон по площади до 95<br>В запасе: ' + inv.g + ' (макс. 9)';
  const b = document.createElement('button');
  if (inv.g >= 9) {
    b.textContent = 'Максимум';
    b.disabled = true;
  } else {
    b.textContent = 'Купить $' + GP;
    b.onclick = () => {
      if (money >= GP && inv.g < 9) { money -= GP; inv.g++; save(); shopR(); }
    };
  }
  d.appendChild(b);
  c.appendChild(d);
  updMn();
}

function endGame(win) {
  playing = false;
  paused = false;
  firing = false;
  if (document.pointerLockElement) document.exitPointerLock?.();
  stash();
  $('hud').classList.add('hide');
  $('ov').classList.remove('hide');
  $('ovt').textContent = win ? 'ПОБЕДА!' : 'ПОРАЖЕНИЕ';
  $('ovs').textContent = 'Убийств: ' + kills + ' · Смертей: ' + deaths + ' · Заработано: $' + ern;
  $('res').textContent = 'Играть снова';
}

function startMatch() {
  M = MAPS[sel.m];
  D = DIFFS[sel.d];
  mode = sel.t;
  ts = [0, 0];
  kills = 0;
  deaths = 0;
  ern = 0;
  gren = [];
  gn = Math.min(5, Math.max(1, inv.g));
  pl.x = 0; pl.z = 0; pl.hp = 100; pl.dead = 0; pl.fc = 0; pl.t = 0; pl.mv = false;
  yaw = 0; pitch = 0;
  build(M);
  mkPacks();
  bots.forEach(b => scene.remove(b.g));
  bots = [];
  const total = CNTS[sel.c];
  for (let i = 0; i < total; i++) {
    const bot = mkBot(i);
    bot.team = mode ? (i % 2) : 1;
    if (mode && bot.team === 0) {
      const m = bot.g.children[0]?.material;
      if (m) m.color.setHex(0x3b82f6);
    }
    bots.push(bot);
  }
  wa = W.map(w => w.mag);
  setW(startW());
  slotsR();
  $('menu').classList.add('hide');
  $('shop').classList.add('hide');
  $('ov').classList.add('hide');
  $('hud').classList.remove('hide');
  playing = true;
  paused = false;
  last = performance.now();
  if (!touch && cv.requestPointerLock) cv.requestPointerLock();
  msg('Раунд начался!');
}

$('play').onclick = startMatch;
$('res').onclick = startMatch;
$('shopb').onclick = () => { $('menu').classList.add('hide'); $('shop').classList.remove('hide'); shopR(); };
$('shback').onclick = () => { $('shop').classList.add('hide'); $('menu').classList.remove('hide'); updMn(); };
$('tomenu').onclick = () => { $('ov').classList.add('hide'); $('menu').classList.remove('hide'); updMn(); };

addEventListener('keydown', e => {
  keys[e.code] = true;
  if (!playing) return;
  if (e.code === 'KeyR') reload();
  if (e.code === 'KeyG') throwG();
  if (e.code === 'Escape') paused = !paused;
  if (e.code.startsWith('Digit')) {
    const idx = parseInt(e.code.slice(5), 10) - 1;
    if (idx >= 0 && idx < 6 && own[idx]) setW(idx);
  }
});
addEventListener('keyup', e => { keys[e.code] = false; });

addEventListener('mousedown', e => {
  if (!playing || paused || e.button !== 0) return;
  if (!touch && document.pointerLockElement !== cv && cv.requestPointerLock) cv.requestPointerLock();
  firing = true;
});
addEventListener('mouseup', e => { if (e.button === 0) firing = false; });
addEventListener('mousemove', e => {
  if (!playing || paused || touch) return;
  if (document.pointerLockElement === cv) {
    yaw -= e.movementX * 0.0022 * zf;
    pitch = Math.max(-1.4, Math.min(1.4, pitch - e.movementY * 0.0022 * zf));
  }
});

function updHud() {
  $('hp').querySelector('b').textContent = 'HP ' + Math.max(0, Math.ceil(pl.hp)) + ' · ГР ' + gn;
  $('hp').querySelector('i').style.width = Math.max(0, pl.hp) + '%';
  $('am').textContent = rl > 0 ? 'ПЕРЕЗАРЯДКА...' : ammo + ' / ' + (W[cw]?.mag ?? 30);
  $('sc').textContent = mode
    ? 'СИНИЕ ' + ts[0] + ' : ' + ts[1] + ' КРАСНЫЕ'
    : 'УБИЙСТВ: ' + kills + ' / ' + TARGET;
}

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  for (let i = fx.length - 1; i >= 0; i--) {
    fx[i].t -= dt;
    if (fx[i].t <= 0) { scene.remove(fx[i].l); fx.splice(i, 1); }
  }
  if (!playing || paused) {
    rd.render(scene, cam);
    return;
  }
  if (pl.dead > 0) {
    pl.dead -= dt;
    if (pl.dead <= 0) {
      const w = farWp();
      pl.x = w.x; pl.z = w.z; pl.hp = 100;
    }
  } else {
    const spd = (keys['ShiftLeft'] || keys['ShiftRight']) ? 9.5 : 6.2;
    let fw = (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0);
    let st = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
    const len = Math.hypot(fw, st);
    pl.mv = len > 0.05;
    if (len > 0) {
      fw /= len; st /= len;
      const sx = Math.sin(yaw), cx = Math.cos(yaw);
      pl.x += (-sx * fw + cx * st) * spd * dt;
      pl.z += (-cx * fw - sx * st) * spd * dt;
      push(pl, 0.45);
    }
    if (pl.fc > 0) pl.fc -= dt;
    if (rl > 0) { rl -= dt; if (rl <= 0) ammo = W[cw].mag; }
    if (firing) shoot();
  }
  if (flash > 0) { flash -= dt; mf.visible = true; } else mf.visible = false;
  if (rec > 0) rec -= dt;
  cam.position.set(pl.x, 1.65, pl.z);
  cam.rotation.order = 'YXZ';
  cam.rotation.y = yaw;
  cam.rotation.x = pitch + rec * 0.4;
  gUpd(dt);
  packUpd(dt);
  bots.forEach(b => botUpd(b, dt));
  animB();
  updHud();
  rd.render(scene, cam);
}

slotsR();
requestAnimationFrame(loop);
