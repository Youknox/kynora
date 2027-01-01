// Preuve d'identité : un e-mail reçu dans la boîte du compte. La session ne vit que dans cette page, jamais enregistrée.
const $ = (i) => document.getElementById(i), fr = window.LANGUE === 'fr', dire = (f, e) => { $('erreur').textContent = fr ? f : e; };
let jeton = null, email = '';
const montrer = (e) => { for (const x of ['adresse', 'code', 'confirmer', 'fini', 'garde']) $('e-' + x).hidden = x !== e; $('erreur').textContent = ''; };
const appel = async (chemin, o = {}) => { const r = await fetch(API + chemin, { method: o.corps ? 'POST' : 'GET', headers: { apikey: CLE, 'content-type': 'application/json', ...(jeton ? { authorization: `Bearer ${jeton}` } : {}) }, body: o.corps && JSON.stringify(o.corps) }); const t = await r.text(); let d = null; try { d = JSON.parse(t); } catch {} return { ok: r.ok, statut: r.status, code: d?.error_code ?? d?.code, d }; };
const avec = (b, f) => $(b).addEventListener('click', async () => { $(b).disabled = true; $('erreur').textContent = ''; try { await f(); } catch { dire('Pas de connexion. Rien n’a été effacé. Réessaie.', 'No connection. Nothing was erased. Try again.'); } finally { $(b).disabled = false; } });
const identifier = async () => { const r = await appel('/auth/v1/user'); if (!r.ok || !r.d?.email) { jeton = null; montrer('adresse'); dire('Ce lien a expiré. Demande un nouvel e-mail.', 'This link has expired. Ask for a new email.'); return; } $('qui').textContent = r.d.email; montrer('confirmer'); };
avec('b-envoyer', async () => {
  email = $('email').value.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { dire('Cette adresse ne semble pas valide.', 'This address does not look valid.'); return; }
  const r = await appel('/auth/v1/otp?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { corps: { email, create_user: false } });
  if (r.statut === 429) { dire('Trop d’essais. Attends quelques minutes.', 'Too many attempts. Wait a few minutes.'); return; }
  if (r.code === 'email_address_invalid' || r.code === 'validation_failed') { dire('Cette adresse ne semble pas valide.', 'This address does not look valid.'); return; }
  // Compte inexistant ou adresse non autorisée : même écran, pour ne pas révéler qui joue.
  if (!r.ok && r.code !== 'otp_disabled' && r.code !== 'user_not_found' && r.code !== 'email_address_not_authorized') { dire('L’e-mail n’a pas pu partir. Réessaie plus tard, ou passe par l’application.', 'The email could not be sent. Try later, or use the app.'); return; }
  $('code').value = ''; montrer('code'); $('code').focus();
});
avec('b-code', async () => { const r = await appel('/auth/v1/verify', { corps: { type: 'email', email, token: $('code').value.trim() } }); if (!r.ok || !r.d?.access_token) { dire('Ce code ne correspond pas ou a expiré.', 'This code does not match or has expired.'); return; } jeton = r.d.access_token; await identifier(); });
avec('b-supprimer', async () => { const r = await appel('/rest/v1/rpc/delete_my_account', { corps: {} }); if (!r.ok) { dire('La suppression a échoué. Rien n’a été effacé. Réessaie.', 'Deletion failed. Nothing was erased. Try again.'); return; } jeton = null; montrer('fini'); });
avec('b-garder', async () => { await appel('/auth/v1/logout?scope=local', { corps: {} }); jeton = null; montrer('garde'); });
$('b-retour').addEventListener('click', () => montrer('adresse'));
const h = new URLSearchParams(location.hash.slice(1)); if (location.hash) history.replaceState(null, '', location.pathname + location.search);
if (h.get('access_token')) { jeton = h.get('access_token'); identifier().catch(() => dire('Pas de connexion. Recharge la page.', 'No connection. Reload the page.')); } else if (h.get('error')) dire('Ce lien a expiré ou a déjà servi. Demande un nouvel e-mail.', 'This link has expired or was already used. Ask for a new email.');
