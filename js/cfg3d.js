/* Akrasya Mutfak · tasarım aracı 3B görünümü
   Girilen ölçülerle (cm) mutfağı gerçek ölçekte kurar. Birim: metre. */
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { OrbitControls } from '../assets/vendor/three/OrbitControls.js';
import { RoomEnvironment } from '../assets/vendor/three/RoomEnvironment.js';
import { EffectComposer } from '../assets/vendor/three/EffectComposer.js';
import { RenderPass } from '../assets/vendor/three/RenderPass.js';
import { GTAOPass } from '../assets/vendor/three/GTAOPass.js';
import { OutputPass } from '../assets/vendor/three/OutputPass.js';

const BD = 0.60, BH = 0.72, PL = 0.10, WT = 0.03, CT = PL + BH + WT; // alt dolap derinlik/yükseklik, baza, tezgah
const UD = 0.36, UY = 1.42;                                            // üst dolap derinliği ve alt kotu
const G = 0.004;                                                       // kapak arası boşluk

/* ---------- dokular ---------- */
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function tex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (rep) t.repeat.set(rep[0], rep[1]);
  return t;
}
function woodTex(base, dark, seed) {
  return tex(256, 512, (g, w, h) => {
    const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const x = r() * w; g.strokeStyle = dark; g.globalAlpha = 0.05 + r() * 0.2; g.lineWidth = 0.5 + r() * 2.2;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - .5) * 14, h * .33, x + (r() - .5) * 14, h * .66, x + (r() - .5) * 8, h); g.stroke();
    }
  });
}
function stoneTex(kind) {
  return tex(1024, 512, (g, w, h) => {
    const r = rng(kind === 'siyah' ? 7 : kind === 'krem' ? 11 : 3);
    if (kind === 'krem') {
      g.fillStyle = '#DCCBAF'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { const y = r() * h; g.strokeStyle = r() > .5 ? '#C9B28E' : '#EADCC4'; g.globalAlpha = 0.12 + r() * 0.25; g.lineWidth = 1 + r() * 5;
        g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (r() - .5) * 26, w * .6, y + (r() - .5) * 26, w, y + (r() - .5) * 18); g.stroke(); }
      return;
    }
    const dark = kind === 'siyah';
    g.fillStyle = dark ? '#151516' : '#EFECE6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { g.fillStyle = dark ? '#222225' : '#E2DDD4'; g.globalAlpha = 0.25; g.beginPath(); g.ellipse(r() * w, r() * h, 60 + r() * 160, 30 + r() * 80, r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < (dark ? 16 : 22); i++) {
      let x = r() * w, y = r() * h; g.strokeStyle = dark ? '#E9E6DF' : (r() > .6 ? '#8E877C' : '#B4ADA1');
      g.globalAlpha = dark ? 0.35 + r() * 0.45 : 0.25 + r() * 0.45; g.lineWidth = 0.6 + r() * (dark ? 1.6 : 2.6);
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 7; k++) { x += (r() - .35) * 150; y += (r() - .5) * 110; g.lineTo(x, y); }
      g.stroke();
    }
  });
}
function floorTex(kind) {
  if (kind === 'beton') return tex(512, 512, (g, w, h) => {
    const r = rng(5); g.fillStyle = '#C9C7C1'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = r() > .5 ? '#BDBBB5' : '#D3D1CB'; g.globalAlpha = 0.18; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 40, 4 + r() * 24, r() * 3, 0, 7); g.fill(); }
  });
  const base = kind === 'koyu' ? '#5C3D26' : '#B98E5E', dk = kind === 'koyu' ? '#3A2414' : '#8D6535';
  return tex(1024, 1024, (g, w, h) => { // balıksırtı hissi veren kısa lamalar
    const r = rng(9), pw = w / 8, ph = h / 4;
    for (let i = 0; i < 8; i++) for (let j = -1; j < 5; j++) {
      const y = j * ph + (i % 2 ? ph / 2 : 0);
      g.globalAlpha = 1; g.fillStyle = base; g.fillRect(i * pw, y, pw, ph);
      g.fillStyle = r() > .5 ? '#000' : '#fff'; g.globalAlpha = r() * 0.09; g.fillRect(i * pw, y, pw, ph);
      for (let k = 0; k < 14; k++) { const x = i * pw + r() * pw; g.strokeStyle = dk; g.globalAlpha = 0.08 + r() * 0.18; g.lineWidth = 0.6 + r() * 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 5, y + ph); g.stroke(); }
      g.globalAlpha = 0.5; g.strokeStyle = dk; g.lineWidth = 1.2; g.strokeRect(i * pw, y, pw, ph);
    }
  });
}

export function create(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, matchMedia('(max-width: 900px)').matches ? 1.75 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#CFC9BE');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
  scene.add(new THREE.HemisphereLight('#FFFBF4', '#B5A996', 0.62));
  const fill = new THREE.DirectionalLight('#FFF2E2', 0.55); scene.add(fill); scene.add(fill.target);
  const sun = new THREE.DirectionalLight('#FFF1DC', 3.0);
  sun.castShadow = true; { const sm = matchMedia('(max-width: 900px)').matches ? 2048 : 4096; sun.shadow.mapSize.set(sm, sm); } sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 7;
  scene.add(sun, sun.target);

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 80);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false; controls.enableZoom = false;
  controls.minPolarAngle = Math.PI * 0.22; controls.maxPolarAngle = Math.PI * 0.495;
  controls.minAzimuthAngle = -Math.PI * 0.42; controls.maxAzimuthAngle = Math.PI * 0.42;
  controls.rotateSpeed = 0.7;
  canvas.style.touchAction = 'pan-y'; // dikey kaydırma sayfada kalsın, yatay sürükleme döndürsün

  /* ---------- malzemeler ---------- */
  const std = o => new THREE.MeshStandardMaterial(o), phy = o => new THREE.MeshPhysicalMaterial(o);
  const M = {
    front: phy({ color: '#1F4A3D', roughness: 0.5, clearcoat: 0.22, clearcoatRoughness: 0.55 }),
    wood: phy({ roughness: 0.5, clearcoat: 0.12, clearcoatRoughness: 0.6 }),
    stone: phy({ roughness: 0.16, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.12 }),
    floor: std({ roughness: 0.5 }),
    wall: std({ color: '#DDD6CB', roughness: 0.96 }),
    ceil: std({ color: '#F7F4EE', roughness: 1, emissive: '#F7F1E6', emissiveIntensity: 0.42 }),
    sky: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 3.7, 4.0) }),
    plinth: std({ color: '#121212', roughness: 0.7 }),
    carc: std({ color: '#0B0B0B', roughness: 0.95 }),
    carcW: std({ color: '#24160C', roughness: 0.95 }),
    chrome: std({ color: '#DADDE0', roughness: 0.1, metalness: 1 }),
    ring: new THREE.MeshBasicMaterial({ color: '#4A4A4E' }),
    disp: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.1, 1.5) }),
    steel: std({ color: '#B9BCC0', roughness: 0.38, metalness: 1 }),
    glass: phy({ color: '#08080A', roughness: 0.04, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03 }),
    black: std({ color: '#141414', roughness: 0.4, metalness: 0.7 }),
    brass: std({ color: '#B8935A', roughness: 0.28, metalness: 1 }),
    seat: std({ color: '#E7E0D2', roughness: 0.97 }),
    clay: std({ color: '#D9CFBF', roughness: 0.85 }),
    leaf: std({ color: '#5F7550', roughness: 0.8 }),
    glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.7, 2.0) }),
    paper: std({ color: '#FFF6E6', roughness: 1, emissive: '#FFE9C4', emissiveIntensity: 0.6 })
  };
  const WOODS = { ceviz: woodTex('#6B4428', '#2E1A0C', 21), mese: woodTex('#C9A77A', '#8A6A3F', 22) };
  const STONES = { beyaz: stoneTex('beyaz'), siyah: stoneTex('siyah'), krem: stoneTex('krem') };
  const FLOORS = { mese: floorTex('mese'), koyu: floorTex('koyu'), beton: floorTex('beton') };
  // gerçek malzeme dokuları (yüklenince yordamsal dokuların yerini alır)
  const TX = new URL('../assets/cfg/tx/', import.meta.url).href, loader = new THREE.TextureLoader();
  const real = (file, set, key, also) => loader.load(TX + file + '?v=1', t => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
    set[key] = t; if (also) set[also] = t; if (last) build(last);
  }, undefined, () => {});
  real('ceviz.webp', WOODS, 'ceviz'); real('mese.webp', WOODS, 'mese');
  real('mermer-beyaz.webp', STONES, 'beyaz'); real('mermer-siyah.webp', STONES, 'siyah'); real('traverten.webp', STONES, 'krem');
  real('parke.webp', FLOORS, 'mese', 'koyu'); real('beton.webp', FLOORS, 'beton');
  // zemin yansıması: sahne, zeminin altındaki sanal kameradan düşük çözünürlükte çizilir
  const reflRT = new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const vcam = new THREE.PerspectiveCamera(), floorU = { tRefl: { value: reflRT.texture }, reflM: { value: new THREE.Matrix4() }, reflK: { value: 0.5 }, reflBlur: { value: 2.0 } };
  let floorMesh = null, reflOK = true;
  M.floor.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, floorU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 reflM;\nvarying vec4 vRefl;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvRefl = reflM * modelMatrix * vec4( transformed, 1.0 );');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRefl;\nuniform float reflK;\nuniform float reflBlur;\nvarying vec4 vRefl;')
      .replace('#include <opaque_fragment>', 'float rFres = pow( 1.0 - clamp( dot( normalize( vViewPosition ), normal ), 0.0, 1.0 ), 2.2 );\nvec3 rCol = texture2D( tRefl, vRefl.xy / vRefl.w, reflBlur ).rgb;\noutgoingLight = outgoingLight * ( 1.0 - 0.35 * reflK * rFres ) + min( rCol, vec3( 0.85 ) ) * reflK * ( 0.04 + 0.96 * rFres );\n#include <opaque_fragment>');
  };
  const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  function reflect() {
    if (!reflOK || !floorMesh) return;
    try {
      camera.updateMatrixWorld(); camera.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(camera.quaternion);
      vcam.position.set(camera.position.x, -camera.position.y, camera.position.z); vcam.up.set(_u.x, -_u.y, _u.z);
      vcam.lookAt(vcam.position.x + _f.x, vcam.position.y - _f.y, vcam.position.z + _f.z);
      vcam.fov = camera.fov; vcam.aspect = camera.aspect; vcam.near = camera.near; vcam.far = camera.far; vcam.updateProjectionMatrix(); vcam.updateMatrixWorld();
      floorU.reflM.value.copy(_bias).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
      const prev = renderer.getRenderTarget(); floorMesh.visible = false;
      renderer.setRenderTarget(reflRT); renderer.clear(); renderer.render(scene, vcam);
      renderer.setRenderTarget(prev); floorMesh.visible = true;
    } catch (e) { reflOK = false; floorU.reflK.value = 0; if (floorMesh) floorMesh.visible = true; }
  }
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 20);
  const sph = new THREE.SphereGeometry(1, 28, 20);

  let root = null, dirty = true, running = false, zoom = 1, baseDist = 6, lastLay = '', last = null;
  const target = new THREE.Vector3();

  const rnd = rng(77);
  function texGeo(w, h, d, sc, ou, ov) { // doku gerçek ölçüde: sc metre = 1 tekrar
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dm = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dm[f][0] / sc + ou, uv.getY(i) * dm[f][1] / sc + ov); }
    return g;
  }
  function box(parent, w, h, d, mat, x, y, z, shadow = true) { // (x,y,z) = en küçük köşe
    if (mat === M.wood || mat === M.stone) {
      const st = mat === M.stone, g = st ? texGeo(w, h, d, 2.6, x / 2.6 + 0.13, (y * 0.6 + z) / 2.6) : texGeo(w, h, d, 1.5, rnd(), rnd());
      const tm = new THREE.Mesh(g, mat); tm.position.set(x + w / 2, y + h / 2, z + d / 2); tm.castShadow = shadow; tm.receiveShadow = true; parent.add(tm); return tm;
    }
    const m = new THREE.Mesh(unit, mat); m.scale.set(w, h, d); m.position.set(x + w / 2, y + h / 2, z + d / 2);
    m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
  }
  function rod(parent, r, len, mat, x, y, z, axis) { // merkez konumlu silindir
    const m = new THREE.Mesh(cyl, mat); m.scale.set(r, len, r); m.position.set(x, y, z);
    if (axis === 'x') m.rotation.z = Math.PI / 2; if (axis === 'z') m.rotation.x = Math.PI / 2;
    m.castShadow = true; parent.add(m); return m;
  }

  /* gövde: kapakların arkasında koyu derz bırakır (kapak araları gerçek dolap gibi okunur) */
  function carcass(g, x, y, w, h, d, mat, inset) {
    box(g, w, h, d - 0.004, mat, x, y, 0);
    if (w > 0.06) box(g, w - 0.036, h - (inset ? 0.036 : 0), 0.004, mat === M.wood ? M.carcW : M.carc, x + 0.018, y + (inset ? 0.018 : 0), d - 0.004, false);
  }
  function tap(g, mat, x, y, z) { // kuğu boynu batarya
    const pts = [[0, 0, 0], [0, 0.24, 0], [0, 0.33, 0.035], [0, 0.345, 0.1], [0, 0.31, 0.165], [0, 0.265, 0.18]].map(p => new THREE.Vector3(p[0], p[1], p[2]));
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0105, 12, false), mat); m.position.set(x, y, z); m.castShadow = true; g.add(m);
    rod(g, 0.021, 0.035, mat, x, y + 0.0175, z, 'y'); rod(g, 0.005, 0.085, mat, x + 0.05, y + 0.075, z, 'x');
  }

  /* kapak: ön yüzü z düzleminde, (x,y) sol alt köşe */
  function door(g, c, x, y, w, h, z, mat, handleAt) {
    box(g, w - G, h - G, 0.019, mat, x + G / 2, y + G / 2, z);
    if (c.model === 'shaker') { // çerçeveli kapak
      const f = Math.min(0.065, w * 0.22), t = 0.008, zz = z + 0.019;
      box(g, w - G, f, t, mat, x + G / 2, y + G / 2, zz, false); box(g, w - G, f, t, mat, x + G / 2, y + h - f - G / 2, zz, false);
      box(g, f, h - G - f * 2, t, mat, x + G / 2, y + f + G / 2, zz, false); box(g, f, h - G - f * 2, t, mat, x + w - f - G / 2, y + f + G / 2, zz, false);
    }
    if (c.handle === 'yok' || !handleAt) return;
    const hm = c.model === 'shaker' ? M.brass : M.black, zz = z + 0.045;
    const horiz = handleAt === 'top' || handleAt === 'mid';
    const hx = handleAt === 'left' ? x + 0.045 : handleAt === 'right' ? x + w - 0.045 : x + w / 2;
    const hy = handleAt === 'top' ? y + h - 0.05 : handleAt === 'mid' ? y + h / 2 : handleAt === 'low' ? y + 0.3 : y + h / 2;
    if (c.handle === 'dugme') { const k = new THREE.Mesh(sph, hm); k.scale.setScalar(0.016); k.position.set(hx, horiz ? hy : y + h / 2, zz); k.castShadow = true; g.add(k); rod(g, 0.006, 0.03, hm, hx, horiz ? hy : y + h / 2, zz - 0.014, 'z'); }
    else { const len = horiz ? Math.min(0.32, w * 0.55) : Math.min(0.5, h * 0.35); rod(g, 0.006, len, hm, hx, horiz ? hy : y + h / 2, zz, horiz ? 'x' : 'y'); }
  }

  /* bir duvar boyunca dolap dizisi; yerel x: 0..L, ön yüz +z */
  function run(c, L, o) {
    const g = new THREE.Group(); if (L <= 0.05) return g;
    const tallW = o.tall ? (L >= 3.4 ? 1.5 : L >= 2.0 ? 0.6 : 0) : 0;
    const tallH = Math.min(c.h - 0.02, c.upper === 'tavan' ? c.h - 0.02 : 2.16);
    const tx = o.tall === 'end' ? L - tallW : 0;          // boy dolap başlangıcı
    const bx = o.tall === 'start' ? tallW : 0, bl = L - tallW; // alt dolap bölümü
    const tallMat = c.woodKey ? M.wood : M.front;
    // alt dolaplar
    if (bl > 0.05) {
      box(g, bl, PL, BD - 0.08, M.plinth, bx, 0, 0);
      const hasSink = !!o.sink && bl >= 0.9, hasHob = hasSink && bl >= 1.75, SW = 0.5, SZ0 = 0.13, SZ1 = 0.5, SDp = 0.19;
      const sx = hasHob ? bx + bl * (o.tall === 'start' ? 0.28 : 0.72) - 0.25 : bx + bl / 2 - 0.25, hx = bx + bl * (o.tall === 'start' ? 0.68 : 0.3) - 0.3;
      if (hasSink) {
        carcass(g, bx, PL, sx - bx, BH, BD - 0.022, M.front); carcass(g, sx + SW, PL, bx + bl - sx - SW, BH, BD - 0.022, M.front);
        box(g, SW, BH - SDp - 0.01, BD - 0.03, M.carc, sx, PL, 0);
      } else carcass(g, bx, PL, bl, BH, BD - 0.022, M.front);
      const n = Math.max(1, Math.round(bl / 0.6)), w = bl / n, top = c.handle === 'yok' ? 0.028 : 0;
      if (top) box(g, bl, top, 0.01, M.plinth, bx, PL + BH - top, BD - 0.03, false); // kulpsuz kanal
      for (let i = 0; i < n; i++) {
        const x = bx + i * w;
        if (i % 3 === 1) { const hs = [0.14, (BH - top - 0.14) / 2, (BH - top - 0.14) / 2]; let y = PL + BH - top;
          hs.forEach(hh => { y -= hh; door(g, c, x, y, w, hh, BD - 0.022, M.front, c.handle === 'dugme' ? 'mid' : 'top'); }); }
        else door(g, c, x, PL, w, BH - top, BD - 0.022, M.front, c.model === 'shaker' || c.handle === 'dugme' ? 'top' : 'top');
      }
      if (hasSink) {                                                                        // tezgah (evye boşluklu)
        box(g, sx - bx, WT, BD + 0.02, M.stone, bx, PL + BH, 0); box(g, bx + bl - sx - SW, WT, BD + 0.02, M.stone, sx + SW, PL + BH, 0);
        box(g, SW, WT, SZ0, M.stone, sx, PL + BH, 0); box(g, SW, WT, BD + 0.02 - SZ1, M.stone, sx, PL + BH, SZ1);
        const by = CT - SDp, t = 0.006;                                                      // tezgah altı çelik evye
        box(g, SW, t, SZ1 - SZ0, M.steel, sx, by, SZ0, false);
        box(g, SW, SDp - WT, t, M.steel, sx, by, SZ0 - t, false); box(g, SW, SDp - WT, t, M.steel, sx, by, SZ1, false);
        box(g, t, SDp - WT, SZ1 - SZ0, M.steel, sx - t, by, SZ0, false); box(g, t, SDp - WT, SZ1 - SZ0, M.steel, sx + SW, by, SZ0, false);
        rod(g, 0.028, 0.004, M.plinth, sx + SW / 2, by + t + 0.002, (SZ0 + SZ1) / 2, 'y').castShadow = false;
      } else box(g, bl, WT, BD + 0.02, M.stone, bx, PL + BH, 0);
      const bsTop = c.upper === 'yok' || o.low ? CT + 0.12 : UY;
      box(g, bl, bsTop - CT, 0.015, M.stone, bx, CT, 0, false);                             // tezgah arası
      if (c.upper !== 'yok' && !o.low) {                                                    // üst dolaplar
        const uh = (c.upper === 'tavan' ? c.h - 0.02 : 2.16) - UY, um = c.model === 'modern' || c.model === 'japandi' ? M.wood : M.front;
        const E = BD - UD, eS = o.upExt === 'start' && bx === 0 ? E : 0, eE = o.upExt === 'end' && o.tall !== 'end' ? E : 0; // köşede üst dolap duvara kadar uzar
        const ux = bx - eS, ul = bl + eS + eE, un = Math.max(1, Math.round(ul / 0.6)), uw = ul / un;
        carcass(g, ux, UY, ul, uh, UD - 0.02, um, true);
        for (let i = 0; i < un; i++) door(g, c, ux + i * uw, UY, uw, uh, UD - 0.02, um, c.handle === 'yok' ? null : 'low');
        box(g, bl - 0.04, 0.006, 0.02, M.glow, bx + 0.02, UY - 0.007, UD - 0.08, false);    // dolap altı LED
      }
      if (hasSink) {                                                                        // batarya, ocak, davlumbaz
        tap(g, c.model === 'shaker' ? M.brass : c.model === 'modern' ? M.chrome : M.black, sx + SW / 2, CT, 0.07);
        if (hasHob) {
          box(g, 0.6, 0.006, 0.5, M.glass, hx, CT, 0.07, false);
          [[0.16, 0.36, 0.075], [0.44, 0.36, 0.095], [0.16, 0.15, 0.095], [0.44, 0.15, 0.075]].forEach(b => { const r = new THREE.Mesh(new THREE.RingGeometry(b[2] - 0.003, b[2], 48), M.ring); r.rotation.x = -Math.PI / 2; r.position.set(hx + b[0], CT + 0.0068, 0.07 + 0.5 - b[1]); g.add(r); });
          box(g, 0.14, 0.0005, 0.012, M.ring, hx + 0.23, CT + 0.0062, 0.07 + 0.455, false);
          if (c.upper !== 'yok' && !o.low) box(g, 0.56, 0.025, UD + 0.06, M.steel, hx + 0.02, UY - 0.03, 0, false);
        }
        const vx = hasHob ? (sx + hx) / 2 + 0.3 : -1; if (hasHob) {                                                     // vazo ve kesme tahtaları
        rod(g, 0.05, 0.16, M.clay, vx, CT + 0.08, 0.2, 'y'); const vs = new THREE.Mesh(sph, M.clay); vs.scale.set(0.07, 0.06, 0.07); vs.position.set(vx, CT + 0.2, 0.2); vs.castShadow = true; g.add(vs);
        [[-0.05, 0.32, 0.5], [0.06, 0.4, -0.3], [0, 0.46, 0.15]].forEach(p => { const st = rod(g, 0.004, p[1], M.leaf, vx + p[0], CT + 0.24 + p[1] / 2, 0.2, 'y'); st.rotation.z = p[2]; });
        const cb = box(g, 0.24, 0.34, 0.02, M.wood, bx + bl - 0.5, CT, 0.03); cb.rotation.x = -0.12; }
      }
    }
    // boy dolaplar: buzdolabı + fırın kolonu
    if (tallW) {
      box(g, tallW, PL, BD - 0.08, M.plinth, tx, 0, 0);
      carcass(g, tx, PL, tallW, tallH - PL, BD - 0.022, tallMat, true);
      const fw = tallW > 0.6 ? 0.9 : 0.6, fx = o.tall === 'end' ? tx + tallW - fw : tx, ox = o.tall === 'end' ? tx : tx + fw;
      if (c.model === 'modern') { // inox buzdolabı
        box(g, fw - 0.02, 1.95 - PL, 0.03, M.steel, fx + 0.01, PL, BD - 0.022);
        box(g, fw - 0.024, 0.004, 0.032, M.plinth, fx + 0.012, PL + 0.62, BD - 0.022, false);
        box(g, 0.004, 1.95 - PL - 0.62, 0.032, M.plinth, fx + fw / 2, PL + 0.62, BD - 0.022, false);
        rod(g, 0.008, 0.7, M.steel, fx + fw / 2 - 0.05, 1.3, BD + 0.05, 'y'); rod(g, 0.008, 0.7, M.steel, fx + fw / 2 + 0.05, 1.3, BD + 0.05, 'y');
        door(g, c, fx, 1.95, fw, tallH - 1.95, BD - 0.022, tallMat, null);
      } else {
        door(g, c, fx, PL, fw / 2, 1.25, BD - 0.022, tallMat, 'right'); door(g, c, fx + fw / 2, PL, fw / 2, 1.25, BD - 0.022, tallMat, 'left');
        door(g, c, fx, PL + 1.25, fw, tallH - PL - 1.25, BD - 0.022, tallMat, c.handle === 'yok' ? null : 'low');
      }
      if (tallW > 0.6) {
        door(g, c, ox, PL, 0.6, 0.62, BD - 0.022, tallMat, c.handle === 'yok' ? null : 'top');
        [0.74, 1.22].forEach(y => {                                                          // ankastre fırın + mikrodalga
          box(g, 0.564, 0.452, 0.02, M.black, ox + 0.018, y, BD - 0.022);
          box(g, 0.5, 0.27, 0.004, M.glass, ox + 0.05, y + 0.045, BD - 0.002, false);
          rod(g, 0.007, 0.46, M.steel, ox + 0.3, y + 0.352, BD + 0.03, 'x'); [-0.2, 0.2].forEach(dx => rod(g, 0.005, 0.03, M.steel, ox + 0.3 + dx, y + 0.352, BD + 0.014, 'z'));
          box(g, 0.1, 0.02, 0.002, M.disp, ox + 0.25, y + 0.405, BD - 0.002, false);
          [-0.19, 0.19].forEach(dx => rod(g, 0.014, 0.012, M.steel, ox + 0.3 + dx, y + 0.415, BD + 0.004, 'z'));
        });
        door(g, c, ox, 1.70, 0.6, tallH - 1.70, BD - 0.022, tallMat, null);
      }
    }
    return g;
  }

  function island(c) {
    const g = new THREE.Group(), L = c.il, D = c.id, fall = c.model === 'modern' || c.model === 'mono';
    const seatL = L >= 2.0 ? Math.min(1.1, L * 0.38) : 0, bodyL = L - seatL - (fall ? 0.03 : 0), x0 = fall ? 0.03 : 0;
    box(g, bodyL - 0.06, PL, D - 0.16, M.plinth, x0 + 0.03, 0, 0.08);
    box(g, bodyL, BH, D - 0.044, M.front, x0, PL, 0.02); box(g, bodyL - 0.036, BH, 0.004, M.carc, x0 + 0.018, PL, D - 0.024, false);
    const n = Math.max(1, Math.round(bodyL / 0.9)), w = bodyL / n, top = c.handle === 'yok' ? 0.028 : 0;
    for (let i = 0; i < n; i++) [0, 1].forEach(r => {
      const hh = (BH - top) / 2;
      door(g, c, x0 + i * w, PL + r * hh, w, hh, D - 0.02, M.front, 'top');
    });
    const over = fall ? 0 : 0.03;
    box(g, L + over * 2, WT + (c.model === 'shaker' ? 0.01 : 0), D + 0.04, M.stone, -over, PL + BH, -0.02);
    if (fall) { box(g, 0.03, PL + BH, D + 0.04, M.stone, 0, 0, -0.02); box(g, 0.03, PL + BH, D + 0.04, M.stone, L - 0.03, 0, -0.02); }
    if (seatL) { // tabureler
      const k = seatL > 0.95 ? 2 : 1;
      for (let i = 0; i < k; i++) {
        const sx = x0 + bodyL + seatL * (i + 0.5) / k, sz = D - 0.08, sm = c.model === 'mono' ? M.black : M.seat, lm = c.model === 'japandi' || c.model === 'shaker' ? M.wood : M.black;
        const s = new THREE.Mesh(cyl, lm); s.scale.set(0.185, 0.025, 0.185); s.position.set(sx, 0.645, sz); s.castShadow = true; g.add(s);
        const cu = new THREE.Mesh(sph, sm); cu.scale.set(0.18, 0.035, 0.18); cu.position.set(sx, 0.665, sz); cu.castShadow = true; g.add(cu);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(p => { const lg = rod(g, 0.011, 0.645, lm, sx + p[0] * 0.14, 0.3225, sz + p[1] * 0.14, 'y'); lg.rotation.z = -p[0] * 0.05; lg.rotation.x = p[1] * 0.05; });
        { const fr = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.006, 8, 36), lm); fr.rotation.x = Math.PI / 2; fr.position.set(sx, 0.24, sz); g.add(fr); }
      }
    }
    const bw = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.black); bw.scale.set(0.17, 0.09, 0.17); bw.position.set(L * 0.3, CT + 0.1 + (c.model === 'shaker' ? 0.01 : 0), D * 0.45); bw.castShadow = true; g.add(bw);
    const pl = new THREE.PointLight('#FFD9A0', 1.1, 3.6, 2); pl.position.set(L / 2, Math.min(c.h - 0.5, 1.75) - 0.12, D / 2); g.add(pl);
    // sarkıt
    const py = Math.min(c.h - 0.5, 1.75), cx = L / 2, cz = D / 2;
    if (c.model === 'japandi') { const s = new THREE.Mesh(sph, M.paper); s.scale.setScalar(0.17); s.position.set(cx, py + 0.22, cz); g.add(s); rod(g, 0.003, c.h - py - 0.39, M.black, cx, (c.h + py + 0.39) / 2, cz, 'y'); }
    else if (c.model === 'shaker') [-0.4, 0.4].forEach(dx => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.brass); s.scale.setScalar(0.13); s.position.set(cx + dx, py, cz); g.add(s); rod(g, 0.003, c.h - py - 0.13, M.black, cx + dx, (c.h + py + 0.13) / 2, cz, 'y'); })
    else { const bl = Math.min(L * 0.75, 2.2); box(g, bl, 0.02, 0.03, M.black, cx - bl / 2, py, cz - 0.015, false); box(g, bl - 0.02, 0.004, 0.02, M.glow, cx - bl / 2 + 0.01, py - 0.004, cz - 0.01, false);
      [-1, 1].forEach(s => rod(g, 0.0025, c.h - py - 0.02, M.black, cx + s * bl * 0.42, (c.h + py + 0.02) / 2, cz, 'y')); }
    return g;
  }

  function limit() { // kamera göz hizasında kalsın: tavanın üstünden bakılmaz
    const hh = (last ? last.h : 2.7) - 0.25 - target.y;
    controls.minPolarAngle = Math.acos(Math.min(0.9, Math.max(0.05, hh / (baseDist * zoom))));
  }
  function build(c) {
    if (root) { scene.remove(root); root.traverse(o => { if (o.geometry && o.geometry !== unit && o.geometry !== cyl && o.geometry !== sph) o.geometry.dispose(); }); }
    root = new THREE.Group(); scene.add(root);
    // malzemeleri güncelle
    M.front.color.set(c.frontHex); M.carc.color.set(c.frontHex).multiplyScalar(0.3);
    M.carcW.color.set((c.woodKey || (c.model === 'shaker' ? 'ceviz' : 'mese')) === 'ceviz' ? '#24160C' : '#6A553A'); M.front.roughness = c.model === 'shaker' ? 0.62 : 0.5;
    M.wood.map = WOODS[c.woodKey || (c.model === 'shaker' ? 'ceviz' : 'mese')]; M.wood.bumpMap = M.wood.map; M.wood.bumpScale = 0.35; M.wood.needsUpdate = true;
    M.stone.map = STONES[c.top]; M.stone.roughness = c.top === 'krem' ? 0.42 : 0.14; M.stone.clearcoat = c.top === 'krem' ? 0.1 : 0.55; M.stone.needsUpdate = true;
    const ft = FLOORS[c.floor]; M.floor.map = ft; M.floor.color.set(c.floor === 'koyu' && ft === FLOORS.mese ? '#6E5240' : c.floor === 'beton' ? '#C9C6C0' : '#B9AD9C'); M.floor.roughness = c.floor === 'beton' ? 0.7 : 0.42; M.floor.needsUpdate = true;

    const W = c.a, lay = c.lay;
    let D = Math.max(BD + 1.6, lay === 'l' || lay === 'u' ? c.b : 0, lay === 'u' ? c.c : 0);
    if (c.d) D = Math.max(D, c.d);
    // zemin ve duvarlar
    const lw = lay === 'l' || lay === 'u', rw = lay === 'u', SM = 1.15;
    const wx0 = lw ? 0 : -SM, wx1 = rw ? W : W + SM, DR = D + 3.2, RW = wx1 - wx0;             // kapalı oda
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(RW, DR), M.floor);
    { const sc = ft.image && ft.image.width > 1500 ? (c.floor === 'beton' ? 3.0 : 2.4) : (c.floor === 'beton' ? 2.4 : 1.6); ft.repeat.set(RW / sc, DR / sc); }
    fl.rotation.x = -Math.PI / 2; fl.position.set((wx0 + wx1) / 2, 0, DR / 2); fl.receiveShadow = true; root.add(fl); floorMesh = fl;
    floorU.reflK.value = reflOK ? (c.floor === 'beton' ? 0.16 : c.floor === 'koyu' ? 0.34 : 0.24) : 0; floorU.reflBlur.value = c.floor === 'beton' ? 3.6 : 2.8;
    box(root, RW, c.h, 0.1, M.wall, wx0, 0, -0.1, false);
    const win = !rw;                                                                             // boş yan duvarda pencere
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(RW, DR), M.ceil); cl.rotation.x = Math.PI / 2; cl.position.set((wx0 + wx1) / 2, c.h, DR / 2); cl.castShadow = win; root.add(cl);
    { const sg = new THREE.CircleGeometry(0.042, 24), nx = Math.max(2, Math.round(W / 1.1));                                  // tavan spotları
      [1.05, Math.min(D - 0.2, 2.5)].forEach(z => { for (let k = 0; k < nx; k++) { const d = new THREE.Mesh(sg, M.glow); d.rotation.x = Math.PI / 2; d.position.set(W * (k + 0.5) / nx, c.h - 0.004, z); root.add(d); } }); }
    box(root, RW, 0.08, 0.012, M.wall, wx0, 0, 0, false);                                        // süpürgelik
    const strip = (x, ry, z0, z1, y0, y1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, y1 - y0), M.wall); m.rotation.y = ry; m.position.set(x, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = win; root.add(m); };
    strip(wx0, Math.PI / 2, 0, DR, 0, c.h);                                                      // yan duvarlar tek yüzlü: dışarıdan bakınca görüşü kapatmaz
    const wz0 = BD + 0.55, wz1 = wz0 + 2.1, wy0 = 0.92, wy1 = Math.min(c.h - 0.35, 2.3);
    if (!win) strip(wx1, -Math.PI / 2, 0, DR, 0, c.h);
    else {
      strip(wx1, -Math.PI / 2, 0, wz0, 0, c.h); strip(wx1, -Math.PI / 2, wz1, DR, 0, c.h);
      strip(wx1, -Math.PI / 2, wz0, wz1, 0, wy0); strip(wx1, -Math.PI / 2, wz0, wz1, wy1, c.h);
      const sky = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 3.2), M.sky); sky.rotation.y = -Math.PI / 2; sky.position.set(wx1 + 0.5, (wy0 + wy1) / 2, (wz0 + wz1) / 2); root.add(sky);
      const fr = 0.045, fx = wx1 - 0.02;                                                         // doğrama
      box(root, 0.05, fr, wz1 - wz0, M.black, fx, wy0, wz0, false); box(root, 0.05, fr, wz1 - wz0, M.black, fx, wy1 - fr, wz0, false);
      [wz0, (wz0 + wz1) / 2 - fr / 2, wz1 - fr].forEach(z => box(root, 0.05, wy1 - wy0, fr, M.black, fx, wy0, z, false));
      box(root, 0.16, 0.03, wz1 - wz0 + 0.1, M.ceil, wx1 - 0.16, wy0 - 0.03, wz0 - 0.05, false);  // denizlik
    }
    // dolap dizileri
    const tallA = lay === 'duz' ? 'start' : lay === 'l' || lay === 'par' ? 'end' : null;
    const A = run(c, W, { tall: tallA, sink: true }); root.add(A);
    if (lay === 'l' || lay === 'u') { const B = run(c, c.b - BD, { tall: null, upExt: 'end' }); B.rotation.y = Math.PI / 2; B.position.set(0, 0, c.b); root.add(B); }
    if (lay === 'u') { const C = run(c, c.c - BD, { tall: 'end', upExt: 'start' }); C.rotation.y = -Math.PI / 2; C.position.set(W, 0, BD); root.add(C); }
    if (lay === 'par') { const len = Math.min(c.b, W), P = run(c, len, { tall: null, low: true }); P.rotation.y = Math.PI; P.position.set((W - len) / 2 + len, 0, D); root.add(P); }
    if (c.ada) {
      const fL = lay === 'l' || lay === 'u' ? BD : 0, fR = lay === 'u' ? BD : 0, yEnd = lay === 'par' ? D - BD : D;
      // ada, dolaplarla asla iç içe çizilmez: sığmıyorsa çizimde kısaltılır, hiç sığmıyorsa çizilmez
      const il = Math.min(c.il, W - fL - fR - (fL ? 0.5 : 0) - (fR ? 0.5 : 0)), id = Math.min(c.id, yEnd - BD - 0.7);
      if (il >= 0.8 && id >= 0.5) {
        const pass = Math.max(0.35, Math.min(1.2, (yEnd - BD - id) / (lay === 'par' ? 2 : 1.6)));
        const I = island(Object.assign({}, c, { il, id })); I.position.set(fL + (W - fL - fR - il) / 2, 0, BD + pass); root.add(I);
      }
    }
    // ışık ve kamera
    if (win) { const zc = (wz0 + wz1) / 2; sun.position.set(wx1 + 5, 4.7, zc - 1.1); sun.target.position.set(wx1 - 2.6, 0, zc + 0.5); sun.intensity = 5.2; }
    else { sun.position.set(W / 2 - 1.5, c.h + 3.2, Math.min(D, 4.2) * 0.6 + 2.6); sun.target.position.set(W / 2, 0, Math.min(D, 4.2) * 0.3); sun.intensity = 1.6; }
    fill.position.set(W / 2 - 1, 2.6, D + 5); fill.target.position.set(W / 2, 1, 0);
    const sc = sun.shadow.camera, R = Math.max(W, D) * 0.75 + 3; sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 0.5; sc.far = 34; sc.updateProjectionMatrix();
    const depth = c.ada || lay !== 'duz' ? D : BD + 1.2;
    const old = target.clone(), off = camera.position.clone().sub(old), had = off.lengthSq() > 0.01;
    target.set(W / 2, 1.05, lay === 'par' ? D / 2 : Math.min(depth, 4.2) * 0.32);
    const fovH = 2 * Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect);
    const tv = Math.tan(camera.fov * Math.PI / 360), th = Math.tan(fovH / 2);
    if (lay === 'par') baseDist = Math.max((D + 0.3) / (2 * th), (Math.min(c.h, 2.7) + 0.1) / (2 * tv)) + W * 0.5;   // koridor boyunca
    else baseDist = Math.max((W + 0.5) / (2 * th), (Math.min(c.h, 2.7) + 0.1) / (2 * tv)) + Math.min(depth, 4.2) * 0.36;
    const keep = had && lay === lastLay;
    const az0 = lay === 'par' ? -Math.PI * 0.47 : lay === 'u' ? 0 : lay === 'l' ? 0.33 : -0.33, el0 = lay === 'u' ? 0.2 : lay === 'par' ? 0.17 : 0.15;
    const dir = keep ? off.normalize() : new THREE.Vector3(Math.sin(az0) * Math.cos(el0), Math.sin(el0), Math.cos(az0) * Math.cos(el0)); lastLay = lay;
    if (lay === 'par') { controls.minAzimuthAngle = -Math.PI * 0.56; controls.maxAzimuthAngle = -Math.PI * 0.4; }
    else { const azM = lay === 'u' ? 0.16 : 0.3; controls.minAzimuthAngle = -Math.PI * azM; controls.maxAzimuthAngle = Math.PI * azM; }
    limit();
    camera.position.copy(target).addScaledVector(dir, baseDist * zoom);
    controls.target.copy(target); controls.update(); renderer.shadowMap.needsUpdate = true; dirty = true;
  }

  let composer = null, gtao = null;
  try {
    const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    gtao = new GTAOPass(scene, camera, 4, 4);
    gtao.blendIntensity = 1;
    gtao.updateGtaoMaterial({ radius: 0.55, distanceExponent: 1.6, thickness: 1.2, scale: 1.25, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, radiusExponent: 1, rings: 2, samples: 16 });
    composer.addPass(gtao);
    composer.addPass(new OutputPass());
  } catch (e) { composer = null; }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); { const pr = renderer.getPixelRatio(); reflRT.setSize(Math.max(64, Math.round(w * pr / 2)), Math.max(64, Math.round(h * pr / 2))); } if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
    camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true;
  }
  function draw() {
    reflect();
    if (composer) { try { composer.render(); return; } catch (e) { composer = null; } }
    renderer.render(scene, camera);
  }
  function frame() {
    if (!running) return;
    if (controls.update() || dirty) { draw(); dirty = false; }
    requestAnimationFrame(frame);
  }
  controls.addEventListener('change', () => { dirty = true; });
  const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null; if (ro) ro.observe(canvas);
  return {
    update(c) { last = c; resize(); build(c); },
    start() { if (!running) { running = true; resize(); dirty = true; requestAnimationFrame(frame); } },
    stop() { running = false; },
    zoom(f) { zoom = Math.min(1.5, Math.max(0.55, zoom * f)); limit(); const dir = camera.position.clone().sub(target).normalize(); camera.position.copy(target).addScaledVector(dir, baseDist * zoom); dirty = true; },
    reset() { zoom = 1; camera.position.copy(target); if (last) build(last); }
  };
}
