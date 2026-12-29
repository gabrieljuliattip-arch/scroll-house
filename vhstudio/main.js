/* ==========================================================
   Espelhado — cena 3D: peça pintada (speed shape), politriz e água.
   A pose da peça vem da posição das seções na tela;
   o polimento e as gotas seguem o progresso das seções fixas.
   ========================================================== */
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createDetailingStudio } from './js/env.js';
import { createShape } from './js/shape.js';
import { createPolisher } from './js/polisher.js';
import { createWater } from './js/water.js';

gsap.registerPlugin(ScrollTrigger);

const isMobile = () => window.innerWidth < 768;

/* ---------- Desempenho ----------
   largura(): o painel "Personalizar" pode ocupar a lateral. A cena para enquanto a prévia do celular está aberta
   e baixa a resolução aos poucos se o aparelho não acompanhar. */
const largura = () => window.innerWidth - (window.ESTUDIO_DOCK || 0);
let dpr = Math.min(window.devicePixelRatio, isMobile() ? 1.5 : 2);
let pausada = false, soma = 0, quadros = 0, antes = 0, dprAntes = dpr, acertado = false;
function ritmo(dt) {
  soma += dt; quadros += 1;
  if (quadros < 45) return;
  const media = soma / quadros; soma = 0; quadros = 0;
  if (acertado || media < 0.024) return;
  if (antes && media > antes * 0.93) { dpr = dprAntes; acertado = true; }   // baixar não ajudou (tela de 30 Hz, economia de bateria): volta e para
  else if (dpr > 0.8) { antes = media; dprAntes = dpr; dpr = Math.max(0.8, dpr * 0.8); }
  else return;
  renderer.setPixelRatio(dpr);
}
const clamp = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/* ---------- Renderer ---------- */
const canvas = document.querySelector('#webgl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(dpr);
renderer.setSize(largura(), window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.environment = createDetailingStudio(renderer);
const camera = new THREE.PerspectiveCamera(30, largura() / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 14);
const key = new THREE.DirectionalLight(0xffffff, 1.4);
key.position.set(-3, 6, 8);
scene.add(key, new THREE.AmbientLight(0xffffff, 0.15));

/* ---------- Objetos ---------- */
const shape = createShape(isMobile());
const polisher = createPolisher();
polisher.group.scale.setScalar(0.62);
shape.group.add(polisher.group);
const water = createWater(shape.sample);
shape.group.add(water.mesh);
const rig = new THREE.Group();
rig.add(shape.group);
scene.add(rig);

const halfW = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * camera.aspect;
const sx = () => Math.min(halfW() * 0.42, 3.1);
const M = isMobile;

const SECTIONS = [...document.querySelectorAll('main > section')];
let proposta = '';
const cabe = () => Math.min(1, camera.aspect / 1.55);   // tela mais estreita (painel aberto): peça menor, sem encostar no texto
const POSES = [
  () => proposta === 'premium' ? { x: 0, y: M() ? 1.2 : 0.95, rx: 0.3, ry: -0.22, s: M() ? 0.56 : Math.min(1.1, halfW() * 0.3) } : ({ x: M() ? 0 : sx() * 0.92, y: M() ? 1.65 : -0.35, rx: 0.32, ry: -0.36, s: M() ? 0.5 : 0.9 * cabe() }), // hero
  () => ({ x: M() ? 0 : sx() * 0.95, y: M() ? 1.75 : -0.3, rx: M() ? 0.34 : 0.26, ry: M() ? -0.18 : -0.24, s: M() ? 0.52 : 0.92 * cabe() }),     // polimento
  () => ({ x: M() ? 0 : sx() * 0.95, y: M() ? 1.85 : -0.35, rx: M() ? 0.5 : 0.42, ry: -0.12, s: M() ? 0.52 : 0.92 * cabe() }),   // vitrificação
  () => ({ x: M() ? 0 : -sx() * 1.05, y: M() ? 7 : 1.9, rx: 0.3, ry: 0.3, s: M() ? 0.45 : 0.4 }),     // planos
  () => ({ x: M() ? 0 : -sx() * 1.05, y: M() ? 7 : 1.9, rx: 0.3, ry: 0.5, s: M() ? 0.45 : 0.4 }),     // serviços
  () => ({ x: M() ? 0 : -sx() * 0.75, y: 8, rx: 0.12, ry: 0.9, s: 0.5 }),                                 // contato
];

function zone(el) {
  const r = el.getBoundingClientRect(), vh = window.innerHeight;
  return { stick: clamp(-r.top / Math.max(1, r.height - vh)), enter: clamp((vh - r.top) / vh) };
}

/* ---------- Mouse ---------- */
const mouseRaw = { x: 0, y: 0 }, mouse = { x: 0, y: 0 };
window.addEventListener('pointermove', (e) => {
  mouseRaw.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseRaw.y = (e.clientY / window.innerHeight) * 2 - 1;
});

/* ---------- HUD do polimento ---------- */
const $micron = document.getElementById('gaugeMicron');
const $pct = document.getElementById('gaugePct');
const $steps = [...document.querySelectorAll('#process li')];
let lastPct = -1;

/* ---------- Loop ---------- */
const clock = new THREE.Clock();
const live = { ...POSES[0](), y: -6, wipe: 0.35, pol: 0, wat: 0 };
let started = false;
const P = new THREE.Vector3(), N = new THREE.Vector3();

let rodando = false;
function tick() {
  rodando = true;
  const dt = Math.min(clock.getDelta(), 0.1);
  if (dt < 0.1) ritmo(dt);
  const t = clock.elapsedTime;
  const k = 1 - Math.exp(-dt * 5);
  const vh = window.innerHeight;
  mouse.x = lerp(mouse.x, mouseRaw.x, 1 - Math.exp(-dt * 3));
  mouse.y = lerp(mouse.y, mouseRaw.y, 1 - Math.exp(-dt * 3));

  // pose: mistura sequencial conforme cada seção entra na tela
  const pose = POSES[0]();
  for (let i = 1; i < SECTIONS.length; i++) {
    const r = SECTIONS[i].getBoundingClientRect();
    const kk = ease(clamp((vh * 0.8 - r.top) / (vh * 0.7)));
    const q = POSES[i]();
    for (const key in pose) pose[key] = lerp(pose[key], q[key], kk);
  }
  if (started) for (const key in pose) live[key] = lerp(live[key], pose[key], k);

  // progresso do polimento e da água
  const zp = zone(SECTIONS[1]), zw = zone(SECTIONS[2]);
  live.pol = lerp(live.pol, zp.stick, k * 1.3);
  live.wat = lerp(live.wat, zw.stick, k * 1.3);
  const wipe = lerp(0.35, 3.4, ease(clamp(live.pol / 0.92)));
  shape.uniforms.uWipe.value = wipe;
  shape.uniforms.uTime.value = t;

  rig.position.set(live.x, live.y + Math.sin(t * 0.9) * 0.05, 0);
  rig.rotation.set(live.rx + mouse.y * 0.08, live.ry + mouse.x * 0.14 + Math.sin(t * 0.35) * 0.04, -0.04);
  rig.scale.setScalar(live.s);

  // politriz segue a linha de polimento, subindo e descendo em passadas
  const lift = THREE.MathUtils.smoothstep(wipe, 2.7, 3.3);
  polisher.group.visible = lift < 0.999;
  if (polisher.group.visible) {
    const yPass = 0.3 + Math.sin(t * 1.1) * 0.55;
    let hit = shape.sample(wipe, yPass, P, N) || shape.sample(wipe, 0.18, P, N) || shape.sample(Math.min(wipe, 2.4), 0.12, P, N);
    if (hit) {
      P.addScaledVector(N, lift * 1.5);
      polisher.place(P, N, t, dt, -0.55 + Math.sin(t * 0.7) * 0.08);
    }
  }

  // HUD
  const pct = Math.round(clamp((wipe - 0.35) / 3.05) * 100);
  if (pct !== lastPct) {
    lastPct = pct;
    $pct.textContent = `${pct}%`;
    $micron.textContent = pct < 35 ? 'Fosco' : pct < 80 ? 'Acetinado' : 'Espelho';
    $steps.forEach((li, i) => li.classList.toggle('is-on', live.pol >= i * 0.24 || (i === 0 && live.pol > 0.01)));
  }

  water.mesh.visible = live.wat > 0.001;
  if (water.mesh.visible) water.update(live.wat);

  renderer.render(scene, camera);
  if (!pausada) requestAnimationFrame(tick);
}

window.addEventListener('resize', () => {
  camera.aspect = largura() / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(largura(), window.innerHeight);
  ScrollTrigger.refresh();
});

/* ---------- Planos: troca de porte muda os preços ---------- */
const $porte = () => document.getElementById('fPorte');
function setSize(size) {
  const idx = size.startsWith('SUV') ? 1 : 0;
  document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.size === size)));
  document.querySelectorAll('[data-price]').forEach((el) => { el.textContent = `R$ ${el.dataset.price.split('|')[idx]}`; });
  $porte().value = size;
}
document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => setSize(b.dataset.size)));
$porte().addEventListener('change', (e) => setSize(e.target.value));

/* ---------- Agendamento: abre o WhatsApp com a mensagem pronta ---------- */
const EVAL = ['Higienização', 'Polimento'];
const svcSel = document.getElementById('fService');
const syncNote = () => { document.getElementById('evalNote').hidden = !EVAL.includes(svcSel.value); };
svcSel.addEventListener('change', syncNote);
document.querySelectorAll('[data-svc]').forEach((b) => b.addEventListener('click', () => { svcSel.value = b.dataset.svc; syncNote(); }));

const WA = '5511994342957';
document.getElementById('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('fName').value.trim();
  const car = document.getElementById('fCar').value.trim();
  const porte = $porte().value;
  const svc = svcSel.value;
  const msg = EVAL.includes(svc)
    ? `Olá, VH Studio Auto! Meu nome é ${name}. Quero uma avaliação de ${svc.toLowerCase()} para o meu ${car} (${porte}). Posso mandar fotos do carro?`
    : `Olá, VH Studio Auto! Meu nome é ${name}. Quero agendar ${svc === 'Vitrificação' ? 'uma vitrificação' : `a ${svc}`} para o meu ${car} (${porte}).`;
  window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
});

/* ---------- Rolagem suave + textos ---------- */
function setupScroll() {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) { e.preventDefault(); lenis.scrollTo(target, { duration: 1.6 }); }
    }));
  }
  gsap.utils.toArray('.stage__text, .servicos__head, .card, .contato__text, .form').forEach((el, i) => {
    gsap.from(el, {
      y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', delay: el.classList.contains('card') ? (i % 4) * 0.08 : 0,
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
    });
  });
}

/* ---------- Início ---------- */
(async function init() {
  const bar = document.getElementById('loaderBar');
  bar.style.width = '40%';
  try {
    await Promise.race([document.fonts.load('900 100px "Big Shoulders Display"'), new Promise((r) => setTimeout(r, 2500))]);
  } catch (_) { /* fonte reserva */ }
  renderer.compile(scene, camera);
  tick();
  bar.style.width = '100%';
  await new Promise((r) => setTimeout(r, 350));
  document.getElementById('loader').classList.add('is-done');
  document.body.classList.remove('is-loading');
  setupScroll();
  gsap.to(live, { y: POSES[0]().y, duration: 1.8, ease: 'expo.out', onComplete: () => { started = true; } });
  gsap.from('.hero__title span', { yPercent: 100, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1 });
  gsap.from('.reveal, .nav', { y: 20, opacity: 0, duration: 0.9, delay: 0.4, ease: 'power3.out', stagger: 0.08 });
})();

document.body.classList.add('is-loading');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

/* A pintura, os flocos metálicos e os detalhes da politriz seguem a cor da marca */
function tinge({ cores: c, prop }) {
  const E = window.ESTUDIO, k = c && E.paraOklch(c.tom);
  shape.mesh.material.color.set(c ? E.deOklch(Math.min(0.46, Math.max(0.36, k.l * 0.72)), Math.min(k.c, 0.2), k.h) : 0xa30d18);
  if (c) shape.uniforms.uFloco.value.set(E.deOklch(0.8, k.c * 0.6, k.h)); else shape.uniforms.uFloco.value.setRGB(1.0, 0.55, 0.45);
  polisher.tinge(c ? c.tom : 0xe3262f);
  proposta = prop;
}

/* ---------- Personalização ao vivo (painel do Estúdio) ---------- */
window.addEventListener('estudio:pausa', (e) => {
  if (pausada === e.detail) return;
  pausada = e.detail;
  if (!pausada && rodando) { clock.getDelta(); requestAnimationFrame(tick); }
});
let refaz = 0;
window.addEventListener('estudio:muda', (e) => {
  tinge(e.detail);
  clearTimeout(refaz); refaz = setTimeout(() => ScrollTrigger.refresh(), 60);  // letra e texto novos mudam as alturas
});
if (window.ESTUDIO) tinge(window.ESTUDIO.estado);
