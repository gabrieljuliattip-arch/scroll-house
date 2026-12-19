/* ==========================================================
   Optique de France — abertura com óculos 3D
   O título fica fora de foco; só o que está atrás da lente fica nítido.
   Em aparelho fraco, sem WebGL ou com "reduzir movimento",
   fica a imagem estática e o texto 100% nítido.
   ========================================================== */
const hero = document.querySelector('.hero');
const canvas = document.getElementById('hero3d');
const sharp = document.querySelector('.hero-title .sharp');
const title = document.querySelector('.hero-title');
const hint = document.querySelector('.hero-hint');

function capaz() {
  if (!hero || !canvas || !sharp) return false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const c = navigator.connection; if (c && c.saveData) return false;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) return false;
  if (navigator.deviceMemory && navigator.deviceMemory < 3) return false;
  try { const t = document.createElement('canvas'); return !!(t.getContext('webgl2') || t.getContext('webgl')); }
  catch (e) { return false; }
}

async function iniciar() {
  const { buildGlasses, makeStage, THREE } = await import('./oculos.js');
  const { renderer, scene } = await makeStage(canvas);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const glasses = buildGlasses({ shape: 'square', finish: 'black' });
  const pivot = new THREE.Group(); pivot.add(glasses); scene.add(pivot);
  const { lenses, lensSize } = glasses.userData;

  let W = 0, H = 0, unit = 1, mobile = false;
  function resize() {
    W = hero.clientWidth; H = hero.clientHeight; mobile = W < 760;
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    unit = H / (2 * 10 * Math.tan(THREE.MathUtils.degToRad(15)));   // px por unidade em z=0
    const alvo = mobile ? W * 0.72 : Math.min(W * 0.42, 600);       // largura do óculos na tela (px)
    pivot.scale.setScalar(alvo / unit / 3.9);
  }
  resize(); addEventListener('resize', resize);

  // Para onde a lente aponta (px dentro da abertura)
  const alvo = { x: 0, y: 0 }, atual = { x: 0, y: 0 };
  let mouse = null, off = 0, t0 = performance.now();
  const finePointer = matchMedia('(pointer: fine)').matches;
  if (finePointer) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    hero.addEventListener('pointerleave', () => { mouse = null; });
  } else if (hint) hint.remove();

  function caminhoAuto(t) {
    // passeio lento da lente sobre o título
    const r = title.getBoundingClientRect(), h = hero.getBoundingClientRect();
    const cx = r.left - h.left + r.width / 2, cy = r.top - h.top + r.height / 2;
    const ax = mobile ? 0.07 : 0.32, ay = mobile ? 0.32 : 0.28;
    return { x: cx + Math.sin(t * 0.00042) * r.width * ax, y: cy + Math.sin(t * 0.00071 + 1) * r.height * ay };
  }

  const v = new THREE.Vector3();
  function tela(obj, x, y) {
    v.set(x, y, 0); obj.localToWorld(v); v.project(camera);
    return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H };
  }

  let visivel = true;
  new IntersectionObserver((e) => { visivel = e[0].isIntersecting; if (visivel) loop(); }).observe(hero);

  canvas.classList.add('on');
  document.documentElement.classList.add('has3d');
  if (hint) hint.classList.add('show');

  let raf = 0;
  function loop() { cancelAnimationFrame(raf); raf = requestAnimationFrame(quadro); }
  function quadro(now) {
    if (!visivel) return;
    const t = now - t0;
    const entrada = Math.min(1, t / 1400), ease = 1 - Math.pow(1 - entrada, 3);
    const rolagem = Math.min(1, Math.max(0, scrollY / (H * 0.7)));

    const auto = caminhoAuto(t);
    const p = mouse || auto;
    alvo.x = p.x; alvo.y = p.y;
    atual.x += (alvo.x - atual.x) * 0.07; atual.y += (alvo.y - atual.y) * 0.07;
    if (t < 50) { atual.x = alvo.x; atual.y = alvo.y; }

    // centro da lente esquerda deve cair no ponto-alvo
    const s = pivot.scale.x;
    off += ((mouse ? (lensSize.w / 2 + 0.26) * s * unit : 0) - off) * 0.07;   // com mouse, a lente esquerda segue o cursor
    const px = atual.x + off, py = atual.y;
    pivot.position.set((px - W / 2) / unit, -(py - H / 2) / unit - (1 - ease) * 6 + rolagem * 2.4, 0);

    const vx = (alvo.x - atual.x) / W, vy = (alvo.y - atual.y) / H;
    glasses.rotation.set(
      0.08 + vy * 1.2 + Math.sin(t * 0.0009) * 0.04 + rolagem * 0.5,
      -0.08 + vx * 1.6 + (1 - ease) * 1.6 + rolagem * 2.2,
      -vx * 0.5 + Math.sin(t * 0.0007) * 0.03
    );
    renderer.render(scene, camera);

    // máscara nítida nas lentes (coordenadas relativas ao título)
    const tr = sharp.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    const ox = tr.left - hr.left, oy = tr.top - hr.top;
    const [a, b] = lenses.map((l) => {
      const c = tela(l, 0, 0), e = tela(l, lensSize.w / 2, 0), d = tela(l, -lensSize.w / 2, 0), u = tela(l, 0, lensSize.h / 2), n = tela(l, 0, -lensSize.h / 2);
      return { x: c.x - ox, y: c.y - oy, rx: Math.hypot(e.x - d.x, e.y - d.y) / 2 * 0.96, ry: Math.hypot(u.x - n.x, u.y - n.y) / 2 * 0.96 };
    });
    const st = sharp.style;
    st.setProperty('--x1', a.x + 'px'); st.setProperty('--y1', a.y + 'px');
    st.setProperty('--x2', b.x + 'px'); st.setProperty('--y2', b.y + 'px');
    st.setProperty('--rx', ((a.rx + b.rx) / 2) + 'px'); st.setProperty('--ry', ((a.ry + b.ry) / 2) + 'px');
    // fora da lente o texto desfoca na entrada e volta a ficar nítido ao rolar
    const foco = Math.max(1 - ease, rolagem);
    st.setProperty('--all', foco.toFixed(3));
    title.style.setProperty('--hero-blur', ((1 - foco) * (mobile ? 4 : 6)).toFixed(2) + 'px');

    raf = requestAnimationFrame(quadro);
  }
  loop();
  addEventListener('scroll', () => { if (visivel) loop(); }, { passive: true });
}

if (capaz()) {
  const go = () => iniciar().catch((e) => { console.warn('3D desligado:', e); });
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
}
