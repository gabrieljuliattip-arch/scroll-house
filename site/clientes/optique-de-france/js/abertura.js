/* ==========================================================
   Optique de France — abertura
   1. o óculos gira da vista 3/4 para a frontal
      (vídeo do giro, se existir; senão, transição entre as duas fotos)
   2. o título aparece: fora de foco no geral, nítido só dentro das lentes
   3. ao rolar, o título inteiro entra em foco
   Com "reduzir movimento", vai direto para o passo 2.
   ========================================================== */
(function () {
  var stage = document.querySelector('[data-stage]');
  if (!stage) return;
  var sharp = stage.querySelector('.t-sharp');
  var video = stage.querySelector('.g-video');
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pronto() { stage.classList.add('girou'); setTimeout(function () { stage.classList.add('pronto'); }, calmo ? 0 : 500); }
  function girarFotos() {
    stage.classList.add('inicio');
    setTimeout(function () { stage.classList.add('girou'); }, 700);
    setTimeout(function () { stage.classList.add('pronto'); }, 1700);
  }

  if (calmo) { if (video) video.remove(); pronto(); }
  else if (video) {
    stage.classList.add('girou');            // o vídeo cobre as fotos enquanto toca
    video.addEventListener('ended', function () { stage.classList.add('pronto'); });
    var falhou = function () { if (video.parentNode) { video.remove(); girarFotos(); } };
    video.addEventListener('error', falhou);
    var fontes = video.querySelectorAll('source');
    if (fontes.length) fontes[fontes.length - 1].addEventListener('error', falhou);
    var p = video.play(); if (p && p.catch) p.catch(falhou);
  } else {
    var img = stage.querySelector('.g-34');
    if (img.complete) girarFotos(); else { img.addEventListener('load', girarFotos); img.addEventListener('error', pronto); }
  }

  // ao rolar, o título todo entra em foco
  var tick = false;
  function foco() {
    tick = false;
    var r = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.45)));
    sharp.style.setProperty('--all', r.toFixed(3));
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(foco); } }, { passive: true });
  foco();
})();
