// Choisit la langue : ?lang=, sinon celle du navigateur. Sans JavaScript, les deux s'affichent.
(() => { const q = new URLSearchParams(location.search).get('lang'); const l = (q || navigator.language || 'fr').startsWith('fr') ? 'fr' : 'en';
  document.documentElement.lang = l; document.body.className = l; window.LANGUE = l;
  const a = document.querySelector('.langue'); if (a) { const autre = l === 'fr' ? 'en' : 'fr'; a.textContent = autre === 'en' ? 'English' : 'Français'; a.lang = ''; a.removeAttribute('lang'); a.href = `?lang=${autre}` + (/access_token|refresh_token/.test(location.hash) ? '' : location.hash); } })();
