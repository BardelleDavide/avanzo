/* Avanzo – sincronizzazione facoltativa tra dispositivi.
   I dati vengono cifrati qui (AES-GCM, chiave dalla password) e poi salvati in un Gist segreto del proprio GitHub. */
(function () {
  'use strict';
  const KEY = 'avanzo.sync', FILE = 'avanzo-dati.json', API = 'https://api.github.com';
  const b64 = u => { let s = ''; u.forEach(c => { s += String.fromCharCode(c); }); return btoa(s); };
  const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  let cfg = null; try { cfg = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* niente */ }
  const save = () => (cfg ? localStorage.setItem(KEY, JSON.stringify(cfg)) : localStorage.removeItem(KEY));

  async function key(pass, salt) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function seal(obj, pass) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pass, salt), new TextEncoder().encode(JSON.stringify(obj)));
    return JSON.stringify({ avanzo: 1, salt: b64(salt), iv: b64(iv), dati: b64(new Uint8Array(ct)) });
  }
  async function unseal(text, pass) {
    const o = JSON.parse(text);
    try {
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(o.iv) }, await key(pass, un64(o.salt)), un64(o.dati));
      return JSON.parse(new TextDecoder().decode(pt));
    } catch (e) { throw new Error('La password di cifratura non corrisponde a quella usata sull\'altro dispositivo.'); }
  }
  async function api(path, method, body) {
    let r;
    try {
      r = await fetch(API + path, { method: method || 'GET', cache: 'no-store', body: body && JSON.stringify(body),
        headers: { Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json' } });
    } catch (e) { throw new Error('Nessuna connessione: riprovo più tardi.'); }
    if (r.status === 401) throw new Error('GitHub non accetta il token: forse è scaduto o copiato male.');
    if (r.status === 403 || (r.status === 404 && method)) throw new Error('Il token non ha il permesso sui Gist (serve "gist").');
    if (r.status === 404) { const e = new Error('Archivio non trovato'); e.missing = true; throw e; }
    if (!r.ok) throw new Error('GitHub ha risposto con errore ' + r.status + '.');
    return r.json();
  }

  let busy = false, again = false, timer = 0, status = { state: cfg ? 'idle' : 'off', msg: '' }, host = null;
  const set = (state, msg) => { status = { state, msg: msg || '' }; host.onStatus(status); };

  async function run() {
    if (!cfg || !host) return;
    if (busy) { again = true; return; }
    busy = true; set('busy');
    try {
      if (!cfg.gist) {
        const list = await api('/gists?per_page=100');
        const g = list.find(x => x.files && x.files[FILE]); if (g) { cfg.gist = g.id; save(); }
      }
      let remote = null;
      if (cfg.gist) {
        try { remote = await unseal((await api('/gists/' + cfg.gist)).files[FILE].content, cfg.pass); }
        catch (e) { if (!e.missing) throw e; delete cfg.gist; save(); }
      }
      const local = host.get(), rv = remote && remote.updatedAt, lv = local && local.updatedAt;
      let action = 'none';
      if (!remote) action = local ? 'push' : 'none';
      else if (!local) action = 'pull';
      else if (rv !== lv) {
        const lc = lv !== cfg.last, rc = rv !== cfg.last;
        action = lc && rc ? await host.conflict(local, remote) : rc ? 'pull' : 'push';
      } else { cfg.last = lv; save(); }
      const cur = host.get();
      if ((cur && cur.updatedAt) !== lv) again = true; // modificato nel frattempo: si ricomincia
      else if (action === 'pull') { if (!host.set(remote)) throw new Error('I dati remoti non sono leggibili.'); cfg.last = rv; save(); }
      else if (action === 'push') {
        const files = { [FILE]: { content: await seal(local, cfg.pass) } };
        if (cfg.gist) await api('/gists/' + cfg.gist, 'PATCH', { files });
        else cfg.gist = (await api('/gists', 'POST', { description: 'Avanzo – dati cifrati', public: false, files })).id;
        cfg.last = lv; save();
      }
      set('ok');
    } catch (e) { set('error', e.message); }
    busy = false;
    if (again) { again = false; run(); }
  }
  window.Sync = {
    init(h) { host = h; if (cfg) run(); document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); }); addEventListener('online', run); },
    touch() { if (cfg) { clearTimeout(timer); timer = setTimeout(run, 2000); } },
    connect(token, pass) { cfg = { token, pass }; save(); return run(); },
    disconnect() { cfg = null; save(); set('off'); },
    run, get on() { return !!cfg; }, get status() { return status; }, available: !!(window.crypto && crypto.subtle), _test: { seal, unseal }
  };
})();
