/* 3D-изделие над жгутом проводов. three.js и GLTFLoader лежат в vendor/ (без CDN).
   Нет WebGL или модель не загрузилась — рисуем плоскую схему изделия (SVG). */
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/addons/loaders/GLTFLoader.js';

const wrap = document.getElementById('stage3d'), load = document.getElementById('load3d');
const en = () => document.documentElement.lang === 'en';
const busyOverlay = () => !!document.querySelector('.overlay:not([hidden])');

function flat() {
  load.hidden = true;
  if (wrap.querySelector('.flat')) return;
  const ru = !en();
  wrap.insertAdjacentHTML('beforeend', `<svg class="flat" viewBox="0 0 320 150" role="img" aria-label="${ru ? 'Схема изделия' : 'Device diagram'}" style="width:100%;height:100%;display:block">
    <g fill="none" stroke="#e9e2cc" stroke-width="2" stroke-linejoin="round">
      <rect x="70" y="40" width="180" height="26" rx="12" fill="#8c2a1c"/><rect x="70" y="66" width="180" height="26" rx="12" fill="#a0311f"/><rect x="70" y="92" width="180" height="26" rx="12" fill="#8c2a1c"/>
      <rect x="138" y="30" width="44" height="98" fill="#2c3122"/><rect x="146" y="46" width="28" height="14" fill="#14170f"/>
      <path d="M250 79 C 280 79 285 50 300 40" stroke-dasharray="4 4"/>
    </g>
    <text x="160" y="56" fill="#ff8a3a" font-family="LCD, monospace" font-size="10" text-anchor="middle">--:--</text>
    <text x="10" y="144" fill="#b9b39c" font-family="Oswald, sans-serif" font-size="11" letter-spacing="1.5">${ru ? 'СХЕМА · ВИД СБОКУ' : 'DIAGRAM · SIDE VIEW'}</text>
  </svg>`);
  window.B3D = { reset() {}, cut() {}, wrong() {}, urgency() {}, safe() {}, boom() {} };
}

function hasGL() { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }

let renderer = null;
if (hasGL()) { try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { renderer = null; } }
if (!renderer) flat();
else {
  const embed = document.documentElement.classList.contains('rts-embed-root');
  let dprCap = embed ? 1.25 : 1.5;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
  renderer.shadowMap.enabled = true; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  wrap.append(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); renderer.domElement.remove(); flat(); });

  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(32, 1, .1, 100); cam.position.set(0, 1.25, 3.6);
  scene.add(new THREE.HemisphereLight(0xe8e2c8, 0x1a1608, 1.1));
  const key = new THREE.DirectionalLight(0xfff4de, 2.2); key.position.set(2.5, 4, 3); key.castShadow = true; key.shadow.mapSize.set(512, 512); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8a3a, 1.1); rim.position.set(-3, 2, -2); scene.add(rim);
  const alarm = new THREE.PointLight(0xff3a1a, 0, 6); alarm.position.set(0, 1.4, 1.2); scene.add(alarm);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), new THREE.ShadowMaterial({ opacity: .45 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const holder = new THREE.Group(); scene.add(holder);

  const manager = new THREE.LoadingManager();
  manager.onProgress = (u, a, b) => { if (!load.hidden) load.textContent = (en() ? 'Unpacking the device… ' : 'Достаю изделие… ') + Math.round(a / b * 100) + '%'; };
  const loader = new GLTFLoader(manager); const cache = {};
  let model = null, mats = [], glow = [], state = 'idle', urg = 0, fx = 0, fxType = '', boomT = 0, safe = false, want = '';
  const tmpBox = new THREE.Box3(), tmpV = new THREE.Vector3(), tmpC = new THREE.Vector3();
  function fit(obj) {
    tmpBox.setFromObject(obj); tmpBox.getSize(tmpV); tmpBox.getCenter(tmpC);
    const k = 2.5 / Math.max(tmpV.x, tmpV.y, tmpV.z); obj.scale.setScalar(k); obj.position.set(-tmpC.x * k, -tmpBox.min.y * k, -tmpC.z * k);
    obj.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.material = m.material.clone(); if (!m.material.emissive) m.material.emissive = new THREE.Color(0); } });
  }
  function get(name) {
    if (cache[name]) return Promise.resolve(cache[name]);
    return new Promise((res, rej) => loader.load('models/' + name + '.glb', g => { cache[name] = g.scene; res(g.scene); }, e => { if (e.total && !load.hidden) load.textContent = (en() ? 'Unpacking the device… ' : 'Достаю изделие… ') + Math.round(e.loaded / e.total * 100) + '%'; }, rej));
  }
  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.z = 3.6 * Math.min(1.8, Math.max(1, 1.6 / cam.aspect)); cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(wrap); resize();

  window.B3D = {
    reset(name) {
      want = name; safe = false; state = 'idle'; urg = 0; boomT = 0; fx = 0; holder.visible = true; holder.scale.setScalar(1); alarm.color.set(0xff3a1a);
      get(name).then(sc => {
        if (want !== name) return;
        if (model) holder.remove(model); model = sc.clone(true); fit(model); holder.add(model); load.hidden = true;
        mats = []; glow = []; model.traverse(m => { if (m.isMesh) { m.material.emissive.set(0); mats.push(m.material); if (/screen|mat8|mat14|red/i.test(m.material.name || '')) glow.push(m.material); } });
      }).catch(() => { renderer.domElement.remove(); flat(); });
    },
    cut() { fx = 1; fxType = 'cut'; }, wrong() { fx = 1; fxType = 'wrong'; },
    urgency(u) { urg = Math.max(0, Math.min(1, u)); },
    safe() { safe = true; alarm.color.set(0x5fd16f); }, boom() { state = 'boom'; boomT = 0; },
  };

  // FPS-сторож: меньше 40 кадров 3 секунды подряд — снижаем качество
  let low = false, slowT = 0;
  function degrade() { low = true; dprCap = 1; renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; key.castShadow = false; floor.visible = false; resize(); window.__defuse3dLow = true; }

  let last = performance.now(), t0 = last;
  function frame(t) {
    requestAnimationFrame(frame);
    const raw = (t - last) / 1000; last = t;
    if (document.hidden || !model || (busyOverlay() && state !== 'boom')) return;
    const dt = Math.min(.05, raw), time = (t - t0) / 1000;
    if (!low) { if (raw > 1 / 40 && raw < .5) { slowT += raw; if (slowT > 3) degrade(); } else slowT = Math.max(0, slowT - raw * .5); }
    holder.rotation.y += dt * (.35 + urg * .9); holder.position.y = Math.sin(time * 1.6) * .03;
    const rate = 2 + urg * 10, on = safe ? 1 : (Math.sin(time * rate * Math.PI) > 0 ? 1 : 0);
    alarm.intensity = safe ? 3 : on * (4 + urg * 6);
    if (!safe) for (let i = 0; i < glow.length; i++) glow[i].emissive.setRGB(on * .6, 0, 0);
    cam.position.x = 0; cam.position.y = 1.25;
    if (fx > 0) {
      fx = Math.max(0, fx - dt * 3.2);
      if (fxType === 'wrong') { cam.position.x = (Math.random() - .5) * .18 * fx; cam.position.y = 1.25 + (Math.random() - .5) * .12 * fx; }
      else holder.scale.set(1 + Math.sin(fx * Math.PI) * .16, 1 - Math.sin(fx * Math.PI) * .1, 1 + Math.sin(fx * Math.PI) * .16);
    }
    if (state === 'boom') {
      boomT += dt; const k = Math.min(1, boomT / .35); holder.scale.setScalar(1 + k * 1.4);
      for (let i = 0; i < mats.length; i++) mats[i].emissive.setRGB(k * 3, k * 1.6, k * .4);
      alarm.intensity = 20 * (1 - k); if (boomT > .38) { holder.visible = false; state = 'gone'; }
    }
    cam.lookAt(0, .3, 0); renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
  window.B3D.reset(window.__bombWant || 'dynamite');
}
