// Le code est après le # : il n'est jamais envoyé à l'hébergeur du site.
const lire = () => { const c = location.hash.replace(/[^A-Za-z0-9]/g, '').slice(-12).toUpperCase(); const ok = c.length === 12;
  document.getElementById('ok').hidden = !ok; document.getElementById('ko').hidden = ok;
  if (ok) { document.getElementById('code').textContent = c.match(/.{4}/g).join('-'); document.getElementById('ouvrir').href = `kynora://g/${c}`; } };
addEventListener('hashchange', lire); lire();
