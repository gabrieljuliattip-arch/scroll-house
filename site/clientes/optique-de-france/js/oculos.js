/* ==========================================================
   Optique de France — óculos 3D feitos em código (Three.js)
   buildGlasses(estilo) devolve um THREE.Group com:
     group.userData.lenses = [lenteEsquerda, lenteDireita]
     group.userData.lensSize = { w, h }  (tamanho da lente no modelo)
   Estilos: formato (round | square | cateye | aviator | panto)
            acabamento (black | tortoise | gold | crystal | wine | silver)
   ========================================================== */
import * as THREE from '../vendor/three.module.min.js';

/* ---------- Contorno da lente (superelipse deformada) ---------- */
function lensPoints(shape, w, h, n = 72) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    let e = 2.0;                       // expoente da superelipse
    if (shape === 'square') e = 4.2;
    if (shape === 'panto') e = 2.8;
    if (shape === 'cateye') e = 3.0;
    if (shape === 'aviator') e = 2.4;
    let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * w / 2;
    let y = Math.sign(s) * Math.pow(Math.abs(s), 2 / e) * h / 2;
    if (shape === 'cateye') {
      // canto de fora sobe, base afina
      const out = (x / (w / 2) + 1) / 2;        // 0 = lado do nariz, 1 = lado de fora
      if (y > 0) { y *= 1 + 0.55 * Math.pow(out, 2.5); }
      else y *= 0.8 + 0.15 * out;
    }
    if (shape === 'aviator') {
      // gota: base mais larga para o lado do nariz
      if (y < 0) { y *= 1.25; x -= (y / h) * w * 0.18; }
      else y *= 0.82;
    }
    if (shape === 'panto' && y > 0) y *= 0.9;
    pts.push(new THREE.Vector2(x, y));
  }
  return pts;
}

function offsetPoints(pts, d) {
  // desloca cada ponto pela normal (contorno fechado, sentido anti-horário)
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length];
    const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
    out.push(new THREE.Vector2(pts[i].x + (ty / l) * d, pts[i].y - (tx / l) * d));
  }
  return out;
}

/* ---------- Textura de tartaruga (acetato) ---------- */
let tortoiseTex = null;
function tortoiseTexture() {
  if (tortoiseTex) return tortoiseTex;
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#3a1d0c'; g.fillRect(0, 0, 512, 512);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 520; i++) {
    const x = rnd() * 512, y = rnd() * 512, r = 5 + rnd() * 22;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const tone = rnd();
    const col = tone > 0.6 ? '200,120,45' : tone > 0.3 ? '120,60,20' : '20,8,4';
    gr.addColorStop(0, `rgba(${col},${0.55 + rnd() * 0.4})`);
    gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 1.6, r, rnd() * 3, 0, 7); g.fill();
  }
  tortoiseTex = new THREE.CanvasTexture(c);
  tortoiseTex.colorSpace = THREE.SRGBColorSpace;
  tortoiseTex.wrapS = tortoiseTex.wrapT = THREE.RepeatWrapping;
  tortoiseTex.repeat.set(0.7, 0.7);
  return tortoiseTex;
}

function frameMaterial(finish) {
  switch (finish) {
    case 'gold':   return new THREE.MeshPhysicalMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.22, clearcoat: 0.4 });
    case 'silver': return new THREE.MeshPhysicalMaterial({ color: 0xd9dde2, metalness: 1, roughness: 0.2 });
    case 'tortoise': return new THREE.MeshPhysicalMaterial({ map: tortoiseTexture(), roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
    case 'crystal': return new THREE.MeshPhysicalMaterial({ color: 0xe9e2d4, roughness: 0.1, transparent: true, opacity: 0.42, clearcoat: 1, depthWrite: false });
    case 'wine':   return new THREE.MeshPhysicalMaterial({ color: 0x4a0e1c, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.06 });
    default:       return new THREE.MeshPhysicalMaterial({ color: 0x0b0b0d, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 });
  }
}

const GOLD = () => new THREE.MeshPhysicalMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.25 });

/* ---------- Óculos completo ---------- */
export function buildGlasses({ shape = 'square', finish = 'black', sun = false, accent = true } = {}) {
  const metal = finish === 'gold' || finish === 'silver';
  const W = shape === 'aviator' ? 1.62 : 1.5;        // largura da lente
  const H = shape === 'square' ? 1.12 : shape === 'cateye' ? 1.0 : shape === 'aviator' ? 1.25 : 1.2;
  const rim = metal ? 0.06 : 0.12;                    // espessura do aro
  const depth = metal ? 0.05 : 0.12;
  const gap = metal ? 0.5 : 0.52;                    // ponte
  const cx = W / 2 + gap / 2;                         // centro de cada lente

  const group = new THREE.Group();
  const fMat = frameMaterial(finish);
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: sun ? 0x2a2216 : 0xffffff, metalness: 0, roughness: 0.04,
    transparent: true, opacity: sun ? 0.82 : 0.1, clearcoat: 1, clearcoatRoughness: 0,
    envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide,
  });

  const lenses = [];
  [-1, 1].forEach((side) => {
    let inner = lensPoints(shape, W, H);
    if (side === -1) inner = inner.map((p) => new THREE.Vector2(-p.x, p.y)).reverse();
    const outer = offsetPoints(inner, rim);

    // Aro
    const s = new THREE.Shape(outer);
    s.holes.push(new THREE.Path(inner.slice().reverse()));
    const rimGeo = new THREE.ExtrudeGeometry(s, {
      depth, bevelEnabled: true, bevelThickness: metal ? 0.02 : 0.04,
      bevelSize: metal ? 0.02 : 0.035, bevelSegments: 3, curveSegments: 48,
    });
    rimGeo.translate(0, 0, -depth / 2);
    const rimMesh = new THREE.Mesh(rimGeo, fMat);
    rimMesh.position.x = side * cx;
    group.add(rimMesh);

    // Lente (levemente curva)
    const lensGeo = new THREE.ShapeGeometry(new THREE.Shape(inner), 48);
    const pos = lensGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, -0.06 * (x * x + y * y));
    }
    lensGeo.computeVertexNormals();
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.set(side * cx, 0, 0.01);
    lens.renderOrder = 2;
    group.add(lens);
    lenses.push(lens);

    // Haste
    const hx = side * (cx + W / 2 + rim * 0.6);
    const temple = new THREE.CatmullRomCurve3([
      new THREE.Vector3(hx, H * 0.22, -0.02),
      new THREE.Vector3(hx + side * 0.06, H * 0.2, -1.2),
      new THREE.Vector3(hx + side * 0.04, H * 0.16, -2.6),
      new THREE.Vector3(hx + side * 0.02, -0.25, -3.25),
    ]);
    const tGeo = new THREE.TubeGeometry(temple, 48, metal ? 0.035 : 0.06, 10, false);
    const tMesh = new THREE.Mesh(tGeo, fMat);
    tMesh.scale.set(1, 1, 1);
    group.add(tMesh);

    // Ponteira e dobradiça em dourado
    if (accent && !metal) {
      const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.22), GOLD());
      hinge.position.set(hx, H * 0.22, -0.12);
      group.add(hinge);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 12), GOLD());
      pin.rotation.x = Math.PI / 2;
      pin.position.set(hx + side * 0.04, H * 0.2, -0.75);
      group.add(pin);
    }
    // Plaqueta (metal)
    if (metal) {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12),
        new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 0.1 }));
      pad.scale.set(0.6, 1.2, 0.4);
      pad.position.set(side * (gap / 2 + 0.12), -H * 0.12, -0.18);
      group.add(pad);
    }
  });

  // Ponte
  const by = shape === 'aviator' ? H * 0.32 : H * 0.18;
  const bridge = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-gap / 2 - rim * 0.5, by - 0.02, 0),
    new THREE.Vector3(0, by + 0.1, 0.05),
    new THREE.Vector3(gap / 2 + rim * 0.5, by - 0.02, 0),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(bridge, 24, metal ? 0.04 : 0.09, 10, false), fMat));
  if (shape === 'aviator' || metal) {
    const top = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-gap / 2 - 0.1, H * 0.52, 0),
      new THREE.Vector3(0, H * 0.5, 0.03),
      new THREE.Vector3(gap / 2 + 0.1, H * 0.52, 0),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(top, 24, 0.032, 8, false), fMat));
  }

  group.userData.lenses = lenses;
  group.userData.lensSize = { w: W, h: H };
  return group;
}

/* ---------- Palco padrão (renderer + luz) ---------- */
export async function makeStage(canvas, { alpha = true } = {}) {
  const { RoomEnvironment } = await import('../vendor/RoomEnvironment.js');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, preserveDrawingBuffer: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xfff1d6, 2.0); key.position.set(3, 5, 6); scene.add(key);
  const rim = new THREE.PointLight(0xd4af37, 40, 20); rim.position.set(-4, 2, -3); scene.add(rim);
  const rim2 = new THREE.PointLight(0xffe2a0, 25, 20); rim2.position.set(4, -2, -2); scene.add(rim2);
  return { THREE, renderer, scene };
}

export { THREE };
