// Efeitos da tela de inicialização: diagnóstico de módulos, medidores,
// onda de sinal, radar, fluxo de dados e cronômetro.
window.BootFX = (function () {
  const $ = id => document.getElementById(id);
  let running = false, timers = [], t0 = 0;
  const every = (fn, ms) => timers.push(setInterval(fn, ms));
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  // marcações em volta do núcleo
  function ticks() {
    let s = '';
    for (let i = 0; i < 72; i++) {
      const a = i * 5 * Math.PI / 180, long = i % 6 === 0;
      const r1 = long ? 95 : 97, r2 = 100;
      s += `<line x1="${100 + Math.cos(a) * r1}" y1="${100 + Math.sin(a) * r1}" x2="${100 + Math.cos(a) * r2}" y2="${100 + Math.sin(a) * r2}"/>`;
    }
    $('ticks').innerHTML = s;
  }

  // lista de módulos com barras que carregam uma a uma
  function modules(list, duration) {
    const ul = $('mods');
    ul.innerHTML = list.map(n => `<li><span class="mn">${n}</span><span class="ms">aguardando</span><i><b></b></i></li>`).join('');
    const items = [...ul.children], step = duration / items.length;
    items.forEach((li, i) => {
      later(() => { li.classList.add('load'); li.querySelector('.ms').textContent = 'carregando'; }, i * step);
      later(() => { li.classList.add('done'); li.querySelector('.ms').textContent = 'OK'; }, i * step + step * 1.4);
    });
  }

  // medidores com valores que oscilam
  function gauges() {
    const g = [['CPU', 34], ['Memória', 52], ['Rede', 18], ['GPU', 61]];
    $('gauges').innerHTML = g.map(([n]) => `<div class="gg"><span>${n}</span><i><b></b></i><em>0%</em></div>`).join('');
    const rows = [...$('gauges').children];
    every(() => {
      g.forEach((v, i) => {
        v[1] = Math.max(8, Math.min(97, v[1] + (Math.random() - .45) * 14));
        rows[i].querySelector('b').style.width = v[1] + '%';
        rows[i].querySelector('em').textContent = Math.round(v[1]) + '%';
        rows[i].classList.toggle('hot', v[1] > 85);
      });
    }, 140);
  }

  // fluxo de dados em hexadecimal
  function stream() {
    const pre = $('stream'), lines = [];
    const hx = n => Array.from({ length: n }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase()).join(' ');
    every(() => {
      const addr = '0x' + Math.floor(Math.random() * 65535).toString(16).padStart(4, '0').toUpperCase();
      lines.push(`${addr}  ${hx(8)}`);
      if (lines.length > 11) lines.shift();
      pre.textContent = lines.join('\n');
    }, 70);
  }

  function sizeCanvas(c) {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr; }
    const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [ctx, w, h];
  }

  // onda do sinal + radar, desenhados a cada quadro
  function loop(t) {
    if (!running) return;
    const el = (t - t0) / 1000;
    $('btimer').textContent = 'T+' + String(Math.floor(el / 60)).padStart(2, '0') + ':' + (el % 60).toFixed(2).padStart(5, '0');

    const wave = $('wave');
    if (wave.clientWidth) {
      const [ctx, w, h] = sizeCanvas(wave);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(79,216,255,.15)'; ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
      const amp = Math.min(1, el / 2) * h * .36;
      [['#4fd8ff', 1, 0], ['rgba(255,179,71,.8)', .55, 1.7]].forEach(([col, k, ph]) => {
        ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const y = h / 2 + Math.sin(x * .045 + t * .006 + ph) * amp * k + Math.sin(x * .13 - t * .011) * amp * .25 * k;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      });
      $('hz').textContent = (2.4 + Math.sin(t * .002) * .6).toFixed(2) + ' Hz';
    }

    const radar = $('radar');
    if (radar.clientWidth) {
      const [ctx, w, h] = sizeCanvas(radar);
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 4, a = t * .0025;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(79,216,255,.3)'; ctx.lineWidth = 1;
      [1, .66, .33].forEach(k => { ctx.beginPath(); ctx.arc(cx, cy, r * k, 0, Math.PI * 2); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
      const g = ctx.createConicGradient ? ctx.createConicGradient(a - .9, cx, cy) : null;
      if (g) {
        g.addColorStop(0, 'rgba(79,216,255,0)'); g.addColorStop(.14, 'rgba(79,216,255,.45)'); g.addColorStop(.145, 'rgba(79,216,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      }
      let found = 0;
      blips.forEach(b => {
        const d = ((a - b.a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        if (el > b.at) found++;
        if (el < b.at) return;
        const alpha = Math.max(.15, 1 - d / 3);
        ctx.fillStyle = `rgba(255,179,71,${alpha})`;
        ctx.beginPath(); ctx.arc(cx + Math.cos(b.a) * b.r * r, cy + Math.sin(b.a) * b.r * r, 2.6, 0, Math.PI * 2); ctx.fill();
      });
      $('nodes').textContent = found + ' nós';
    }
    requestAnimationFrame(loop);
  }
  const blips = Array.from({ length: 9 }, (_, i) => ({ a: i * 2.1 + .4, r: .3 + ((i * 37) % 60) / 100, at: .5 + i * .55 }));

  return {
    start(duration) {
      running = true; t0 = performance.now();
      ticks(); modules(window.SH.modules, duration * .85); gauges(); stream();
      requestAnimationFrame(loop);
    },
    stop() { running = false; timers.forEach(id => { clearInterval(id); clearTimeout(id); }); timers = []; }
  };
})();
