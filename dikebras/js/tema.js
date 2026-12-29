/* Leva pras páginas da agenda as cores escolhidas no painel "Personalizar" da página inicial (só nesta aba) */
try {
  const t = JSON.parse(sessionStorage.getItem('sh-tema:dikebras'));
  if (t) for (const [k, v] of Object.entries(t)) if (/^--[\w-]+$/.test(k) && /^#[0-9a-f]{6}$/i.test(v)) document.documentElement.style.setProperty(k, v);
} catch (_) { /* segue com as cores da casa */ }
