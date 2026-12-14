// Globo holográfico: rede de pontos conectados, órbitas com partículas
// e uma base de luz pontilhada embaixo. Desenhado num <canvas>.
window.Globe = function (canvas) {
  const ctx = canvas.getContext('2d');
  const TILT = 0.32;
  const N = 380;                    // quantidade de pontos da rede
  let W = 0, H = 0, R = 0, cx = 0, cy = 0, rot = 0, scale = 0, last = 0, t0 = 0;

  // pontos distribuídos na esfera (espiral de Fibonacci + leve variação)
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pts = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y);
    const th = i * 2.399963 + (rnd() - .5) * .35;
    pts.push([Math.cos(th) * r, y, Math.sin(th) * r, rnd()]);
  }
  // cada ponto liga nos 3 vizinhos mais próximos
  const edges = [];
  const seen = new Set();
  pts.forEach((a, i) => {
    const near = pts.map((b, j) => [j, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2])
      .filter(d => d[0] !== i).sort((p, q) => p[1] - q[1]).slice(0, 3);
    for (const [j] of near) {
      const k = i < j ? i + '-' + j : j + '-' + i;
      if (!seen.has(k)) { seen.add(k); edges.push([i, j]); }
    }
  });

  // órbitas: [raio x, raio y, ângulo, velocidade, nº de partículas]
  const orbits = [[1.85, .30, -.10, .00035, 2], [1.6, .42, .22, -.00028, 2], [2.05, .22, .04, .00022, 1]];

  const proj = new Array(N);
  function project() {
    const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(TILT), st = Math.sin(TILT), s = R * scale;
    for (let i = 0; i < N; i++) {
      const p = pts[i];
      const x = p[0] * cr - p[2] * sr, z = p[0] * sr + p[2] * cr;
      const y2 = p[1] * ct - z * st, z2 = p[1] * st + z * ct;
      proj[i] = [cx + x * s, cy - y2 * s, z2];
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2; cy = H / 2 - (W < 640 ? 0 : H * .03);
    R = W >= 1200 ? Math.min(W * .14, H * .25) : Math.max(80, Math.min(W * (W < 640 ? .36 : .2), H * (W < 640 ? .34 : .3)));
    document.documentElement.style.setProperty('--gr', R + 'px');
    document.documentElement.style.setProperty('--gy', cy + 'px');
  }

  const glow = (x, y, r, a, col) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  };

  // desenha metade da órbita (back = parte de trás do globo)
  function orbit(o, t, back) {
    const [rx, ry, ang, sp, n] = o, s = R * scale;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    ctx.strokeStyle = `rgba(120,220,255,${back ? .18 : .45})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, rx * s, ry * s, 0, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI); ctx.stroke();
    for (let k = 0; k < n; k++) {
      const a = t * sp + k * Math.PI;
      const isBack = Math.sin(a) < 0;
      if (isBack !== back) continue;
      const x = Math.cos(a) * rx * s, y = Math.sin(a) * ry * s;
      glow(x, y, 16, back ? .25 : .7, '160,235,255');
      ctx.fillStyle = back ? 'rgba(220,250,255,.5)' : '#fff';
      ctx.beginPath(); ctx.arc(x, y, back ? 2 : 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // base pontilhada embaixo do globo
  function platform(t) {
    const s = R * scale, py = cy + s * 1.12;
    glow(cx, py, s * .9, .16, '79,216,255');
    for (let ring = 1; ring <= 9; ring++) {
      const rx = s * (.25 + ring * .15), ry = rx * .16, count = 40 + ring * 14;
      ctx.fillStyle = `rgba(110,215,255,${.75 - ring * .07})`;
      const off = t * .00008 * (ring % 2 ? 1 : -1);
      for (let i = 0; i < count; i++) {
        const a = off + (i / count) * Math.PI * 2;
        ctx.fillRect(cx + Math.cos(a) * rx - .8, py + Math.sin(a) * ry - .8, 1.6, 1.6);
      }
    }
  }

  // anel de medição com graus
  function hudRing(t, s) {
    const r = s * 1.2, rot = t * .00005;
    ctx.save(); ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(79,216,255,.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '600 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let d = 0; d < 360; d += 5) {
      const a = d * Math.PI / 180 + rot, big = d % 30 === 0;
      const r2 = r + (big ? 9 : 4);
      ctx.strokeStyle = big ? 'rgba(79,216,255,.7)' : 'rgba(79,216,255,.3)';
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); ctx.stroke();
      if (big) { ctx.fillStyle = 'rgba(143,233,255,.6)'; ctx.fillText(String(d).padStart(3, '0'), Math.cos(a) * (r + 20), Math.sin(a) * (r + 20)); }
    }
    // arco âmbar que percorre o anel
    ctx.strokeStyle = 'rgba(255,179,71,.8)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, r - 5, -t * .0006, -t * .0006 + .7); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r - 5, -t * .0006 + Math.PI, -t * .0006 + Math.PI + .3); ctx.stroke();
    ctx.restore();
  }

  function frame(t) {
    const dt = Math.min(50, t - (last || t)); last = t;
    if (!t0) t0 = t;
    const k = Math.min(1, (t - t0) / 1400); scale = 1 - Math.pow(1 - k, 3);   // cresce ao aparecer
    rot += dt * .00012;
    ctx.clearRect(0, 0, W, H);
    const s = R * scale;

    platform(t);
    orbits.forEach(o => orbit(o, t, true));

    // corpo do globo: brilho interno e borda
    const body = ctx.createRadialGradient(cx - s * .2, cy - s * .25, s * .1, cx, cy, s);
    body.addColorStop(0, 'rgba(40,120,190,.30)'); body.addColorStop(.75, 'rgba(10,50,100,.35)'); body.addColorStop(1, 'rgba(79,216,255,.28)');
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, s, 0, Math.PI * 2); ctx.fill();
    glow(cx, cy, s * 1.25, .10, '79,216,255');

    // rede: linhas e pontos, mais fortes na frente
    project();
    ctx.lineWidth = .8;
    for (const [i, j] of edges) {
      const a = proj[i], b = proj[j], z = (a[2] + b[2]) / 2;
      ctx.strokeStyle = `rgba(120,215,255,${.06 + (z + 1) * .2})`;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    for (let i = 0; i < N; i++) {
      const p = proj[i], z = p[2], tw = pts[i][3];
      if (tw > .93 && z > 0) {               // alguns pontos piscam forte
        const pulse = .5 + .5 * Math.sin(t * .003 + tw * 40);
        glow(p[0], p[1], 7 + pulse * 6, .5 * pulse + .2, '170,240,255');
      }
      ctx.fillStyle = `rgba(200,245,255,${.15 + (z + 1) * .38})`;
      ctx.beginPath(); ctx.arc(p[0], p[1], z > 0 ? 1.4 : .9, 0, Math.PI * 2); ctx.fill();
    }
    // borda luminosa
    ctx.strokeStyle = 'rgba(130,225,255,.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, s, 0, Math.PI * 2); ctx.stroke();

    orbits.forEach(o => orbit(o, t, false));
    if (W >= 640 && s > 20) hudRing(t, s);
    requestAnimationFrame(frame);
  }

  const ro = new ResizeObserver(() => { resize(); if (api.onResize) api.onResize(); });
  ro.observe(canvas);
  resize();
  const api = {
    start() { requestAnimationFrame(frame); },
    get center() { return [cx, cy]; },
    get radius() { return R; },
    get rotation() { return rot; },
    points: N,
    edges: edges.length,
    onResize: null
  };
  return api;
};
