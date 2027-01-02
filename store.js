/* Speicher: Kopie auf dem Gerät, dazu Supabase, sobald in config.js Zugänge stehen. Offline wird gesammelt und später gesendet. */
window.Store = (() => {
  const cfg = window.REGAL_CONFIG || {}, cloud = !!(cfg.supabaseUrl && cfg.supabaseKey && window.supabase);
  /* Link aus der Mail zum Zurücksetzen: merken, bevor Supabase die Adresse aufräumt */
  let recovery = /[#&]type=recovery\b/.test(location.hash), checked = '';
  const sb = cloud ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey) : null;
  let fresh = !cloud, user = null, items = {}, queue = {}, base = {}, since = '', listen = () => {}, busy = false, timer = 0, failed = 0, epoch = 0, heal = false;
  const key = k => `regal:${user?.id || 'lokal'}:${k}`;
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(key(k))) ?? d; } catch { return d; } };
  const put = (k, v) => { try { localStorage.setItem(key(k), JSON.stringify(v)); return true; } catch { return false; } };
  /* Titel aufs Gerät schreiben kostet bei großen Regalen spürbar Zeit. Deshalb gesammelt und erst kurz nach dem Tippen,
     spätestens beim Verlassen der Seite. Titel, Warteschlange und Grundstand immer zusammen, damit sie zueinander passen. */
  let dirty = 0;
  /* localStorage fasst in Safari nur rund 2,6 Millionen Zeichen, und wenn es voll ist, kann auch die Anmeldung nicht mehr gespeichert werden.
     Große Regale (ab Update 78) liegen deshalb in IndexedDB, zusammen mit ihrem Zeitstempel. Was noch nicht gesendet ist, steht zusätzlich
     unter „offen“ in localStorage, denn IndexedDB schreibt verzögert und könnte beim Schließen der App abbrechen. */
  const GROSS = 1.2e6;
  let gross = false, voll = false, rev = 0, dbp = null;
  const db = () => dbp ||= new Promise((ok, no) => { const q = indexedDB.open('stapel', 1); q.onupgradeneeded = () => q.result.createObjectStore('titel'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => { dbp = null; no(q.error || new Error('IndexedDB')); }; });
  const dbDo = async (art, f) => { const b = await db(); return new Promise((ok, no) => { const t = b.transaction('titel', art), q = f(t.objectStore('titel')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error || new Error('IndexedDB')); }); };
  const vollMelden = () => { if (!voll) { voll = true; api.full?.(); } };
  const write = () => {
    if (!dirty) return; clearTimeout(dirty); dirty = 0; rev++;
    if (!gross) {
      const t = JSON.stringify(items); let da = false;
      if (t.length < GROSS || !self.indexedDB) try { localStorage.setItem(key('items'), t); da = true; } catch {}
      if (!da) { if (!self.indexedDB) { put('queue', queue); put('base', base); return vollMelden(); } gross = true; localStorage.removeItem(key('items')); put('db', 1); }
    }
    if (gross) { const k = key('items'), o = { items, since }; put('offen', Object.fromEntries(Object.keys(queue).map(id => [id, items[id] || null]))); dbDo('readwrite', s => s.put(o, k)).catch(vollMelden); }
    /* Bei großen Regalen liest nur eine ältere Fassung der App diesen Zeitstempel. Mit einem uralten Datum holt sie alles neu, statt Titel zu vermissen. */
    put('queue', queue); put('base', base); put('since', gross ? '2000-01-01T00:00:00Z' : since);
  };
  const later = () => { if (!dirty) dirty = setTimeout(() => (window.requestIdleCallback || (f => f()))(write, { timeout: 400 }), 350); };
  addEventListener('pagehide', write);
  document.addEventListener('visibilitychange', () => { if (document.hidden) write(); });
  const isMeta = id => id.startsWith('meta-');
  const emit = () => listen({ items: Object.fromEntries(Object.entries(items).filter(([id]) => !isMeta(id))), pending: Object.keys(queue).length, offline: failed > 0 });

  function load() { queue = read('queue', {}); base = read('base', {}); /* Titel in localStorage trotz „db“: Eine ältere Fassung der App hat danach geschrieben, dann gilt ihr Stand */ gross = !!read('db', 0) && localStorage.getItem(key('items')) === null; if (gross) return loadDb(); items = read('items', {}); since = read('since', ''); heal = !!since && !read('voll', 0); }
  /* Fehlt die Ablage oder antwortet sie nicht, holt der Abgleich alles neu */
  async function loadDb() {
    const e = epoch, o = await Promise.race([dbDo('readonly', s => s.get(key('items'))), new Promise((_, no) => setTimeout(() => no(new Error('IndexedDB antwortet nicht')), 4000))]).catch(err => { console.warn(err?.message || err); return null; });
    if (e !== epoch) return; items = o?.items || {}; since = o?.since || '';
    for (const [id, x] of Object.entries(read('offen', {}))) if (queue[id]) { if (x) items[id] = x; else delete items[id]; }
    heal = !!since && !read('voll', 0);
  }
  /* Zwei Geräte ändern denselben Titel: jede Angabe einzeln vergleichen, damit keins das andere überschreibt.
     base ist der letzte Stand vom Server, bevor hier etwas geändert wurde. */
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function mix(old, mine, theirs) {
    const out = { ...theirs };
    for (const k of new Set([...Object.keys(old), ...Object.keys(mine)])) if (!eq(old[k], mine[k])) { if (mine[k] === undefined) delete out[k]; else out[k] = mine[k]; }
    return out;
  }
  function save(id, x) {
    stuck.delete(id);
    if (cloud && !queue[id]) base[id] = items[id] || null;
    if (x) items[id] = x; else delete items[id];
    if (cloud) { queue[id] = (queue[id] || 0) + 1; clearTimeout(timer); timer = setTimeout(sync, 500); }
    later();
  }
  const stuck = new Set(), rest = () => Object.keys(queue).filter(id => !stuck.has(id));
  async function push(e) {
    let step = 100;
    for (;;) {
      const ids = rest().slice(0, step); if (!ids.length) return;
      const seen = Object.fromEntries(ids.map(id => [id, queue[id]])), sent = Object.fromEntries(ids.map(id => [id, items[id] || null]));
      const { error } = await sb.from('items').upsert(ids.map(id => ({ user_id: user.id, id, data: items[id] || {}, deleted: !items[id] })));
      /* Die Datenbank lehnt den Inhalt ab, nicht die Verbindung: einzeln senden und nur den einen Titel auf dem Gerät behalten */
      if (error && /^(22|23|54)/.test(error.code || '') && e === epoch) { if (ids.length > 1) step = 1; else stuck.add(ids[0]); continue; }
      if (error) throw error; if (e !== epoch) return;
      for (const id of ids) if (queue[id] === seen[id]) { delete queue[id]; delete base[id]; } else base[id] = sent[id];
      later();
    }
  }
  async function pull(e) {
    const from0 = since; let changed = false, from = !heal && since && new Date(new Date(since) - 5000).toISOString(), last = null;
    /* Seitenweise hinter dem zuletzt gelesenen Titel weiter. Mit festen Seitennummern fehlte einer, wenn ein anderes Gerät mittendrin
       etwas ändert: Der Titel rückt ans Ende, alle danach rutschen eins vor, und genau an der Seitengrenze fällt einer durch. */
    for (;;) {
      let q = sb.from('items').select('id,data,deleted,updated_at').order('updated_at').order('id').limit(500);
      if (last) q = q.or(`updated_at.gt."${last.updated_at}",and(updated_at.eq."${last.updated_at}",id.gt."${last.id}")`);
      else if (from) q = q.gt('updated_at', from);
      const { data, error } = await q; if (error) throw error; if (e !== epoch) return;
      for (const r of data) {
        if (r.updated_at > since) since = r.updated_at;
        if (queue[r.id]) {
          if (!items[r.id]) continue; // hier gelöscht bleibt gelöscht
          if (r.deleted) { if (base[r.id]) { delete items[r.id]; delete queue[r.id]; delete base[r.id]; changed = true; } continue; }
          const m = mix(base[r.id] || {}, items[r.id], r.data); base[r.id] = r.data;
          if (!eq(m, items[r.id])) { items[r.id] = m; changed = true; }
          continue;
        }
        if (r.deleted) { if (items[r.id]) { delete items[r.id]; changed = true; } } else if (JSON.stringify(items[r.id]) !== JSON.stringify(r.data)) { items[r.id] = r.data; changed = true; }
      }
      if (data.length < 500) break; last = data[499];
    }
    /* heal: einmal je Gerät alles holen, falls beim ersten Laden vor Update 53 ein Titel durchgefallen ist */
    if (!from) { heal = false; put('voll', 1); }
    /* Der Zeitstempel darf nie vor den Titeln auf dem Gerät stehen, sonst fehlten sie nach einem Abbruch */
    if (changed || Object.keys(queue).length) later(); else if (since !== from0 && !dirty) { if (gross) later(); else put('since', since); }
    return changed;
  }
  async function sync() {
    if (!cloud || !user || busy) return; busy = true; const e = epoch, was = failed; let changed = false;
    try { changed = await pull(e); if (e === epoch) fresh = true; await push(e); failed = 0; } catch (err) { failed++; console.warn('Sync', err?.message || err); clearTimeout(timer); timer = setTimeout(sync, Math.min(60000, 3000 * 2 ** failed)); }
    busy = false; if (e !== epoch) return sync();
    if (changed || !!was !== !!failed) emit();
    if (!failed && rest().length) { clearTimeout(timer); timer = setTimeout(sync, 300); }
  }
  async function appKeys() {
    Object.assign(window.Api.keys, read('keys', {}), Object.fromEntries(['tmdb', 'google'].filter(k => cfg[k]).map(k => [k, cfg[k]])));
    if (!cloud || !user) return;
    const { data } = await sb.from('app_config').select('key,value');
    if (data && user) { const o = Object.fromEntries(data.map(r => [r.key, r.value.trim()])); put('keys', o); Object.assign(window.Api.keys, o); }
  }
  async function start(u) {
    write(); epoch++; fresh = !cloud; user = u; items = {}; queue = {}; base = {}; since = ''; failed = 0; const e = epoch, w = load(); if (w) { await w; if (e !== epoch) return; }
    const k = appKeys().catch(() => {});
    if (cloud && u && !since) { await Promise.race([sync(), new Promise(r => setTimeout(r, 8000))]); await Promise.race([k, new Promise(r => setTimeout(r, 3000))]); } else sync();
    emit();
  }
  /* Abmelden: alles von diesem Gerät entfernen */
  function wipe() { clearTimeout(dirty); dirty = 0; if (read('db', 0)) { const k = key('items'); dbDo('readwrite', s => s.delete(k)).catch(() => {}); } gross = false; for (const k of ['items', 'queue', 'base', 'since', 'voll', 'keys', 'antworten', 'db', 'offen']) localStorage.removeItem(key(k)); clearTimeout(timer); user = null; epoch++; items = {}; queue = {}; base = {}; since = ''; }
  const fail = e => { throw Object.assign(new Error(e.message), { code: e.code || e.name, status: e.status }); };

  let coverNo = 0; // bis dahin die Zwischenstelle für Cover nicht fragen
  async function ask17(name, args) {
    if (!cloud || !user) throw Object.assign(new Error('nicht angemeldet'), { status: 401 });
    const { data, error } = await sb.rpc(name, args);
    if (error) { if (error.code === 'PGRST202' || error.code === '42883') throw Object.assign(new Error('SQL fehlt'), { code: 'no_sql' }); fail(error); }
    if (data?.error) throw Object.assign(new Error('Apple ' + data.error), { status: +data.error });
    return data;
  }

  addEventListener('online', () => sync());
  document.addEventListener('visibilitychange', () => { if (!document.hidden || Object.keys(queue).length) sync(); });
  addEventListener('focus', () => sync()); addEventListener('pageshow', () => sync());
  setInterval(() => { if (!document.hidden) sync(); }, 20000);

  /* Meldet sich in einem anderen Tab jemand anderes an, gilt die neue Anmeldung auch hier. Dann neu laden, sonst steht hier das falsche Konto.
     Ungesendetes bleibt auf dem Gerät, jedes Konto hat seinen eigenen Platz. */
  const wechsel = id => { if (user && id && id !== user.id && !wechsel.an) { wechsel.an = true; write(); location.reload(); } };
  if (cloud) addEventListener('storage', e => { if (e.key && e.key === sb.auth.storageKey && e.newValue) try { wechsel(JSON.parse(e.newValue)?.user?.id); } catch {} });
  const watch = fn => sb.auth.onAuthStateChange((ev, s) => { if (ev === 'SIGNED_IN') wechsel(s?.user?.id); if (ev === 'SIGNED_OUT' && user) { write(); user = null; epoch++; fn({ signedOut: true }); } if (ev === 'PASSWORD_RECOVERY') fn({ recovery: true }); });
  /* gespeicherte Anmeldung lesen, ohne sie zu erneuern. Nur wenn schon Titel auf dem Gerät liegen und kein Link aus einer Mail offen ist. */
  function known() {
    if (recovery || /[#&](access_token|error|type)=|[?&]code=/.test(location.href)) return null;
    try {
      const s = JSON.parse(localStorage.getItem(sb.auth.storageKey)), u = s?.user;
      return u?.id && s.refresh_token && localStorage.getItem(`regal:${u.id}:since`) ? u : null;
    } catch { return null; }
  }

  const api = {
    cloud, get user() { return user; }, save, sync,
    /* für die Widgets der iPhone-App: alle Einträge und eine Zahl, die bei jeder Änderung steigt */
    get alles() { return items; }, get rev() { return rev; },
    /* true, sobald in dieser Sitzung einmal der Stand vom Server da war */
    get fresh() { return fresh; },
    /* noch nicht gesendete Änderungen */
    get pending() { return cloud ? Object.keys(queue).length : 0; },
    async settle() { if (navigator.onLine === false) return; await sync(); for (let i = 0; (busy || (!failed && rest().length)) && i < 60; i++) await new Promise(r => setTimeout(r, 100)); },
    async init(fn) {
      listen = fn;
      if (!cloud) { user = null; await start(null); return true; }
      /* Schon einmal hier angemeldet: sofort mit der Kopie auf dem Gerät starten. Ob die Anmeldung noch gilt, klärt sich nebenbei,
         sonst wartet der Start jedes Mal auf das Netz. Gilt sie nicht mehr, meldet onAuthStateChange die Abmeldung. */
      const quick = known();
      if (quick) { watch(fn); await start(quick); return true; }
      const { data } = await sb.auth.getSession();
      watch(fn);
      if (!data.session) return false;
      await start(data.session.user); return true;
    },
    meta: id => items['meta-' + id], setMeta: (id, v) => save('meta-' + id, v),
    async signIn(email, password) { const { data, error } = await sb.auth.signInWithPassword({ email, password }); if (error) fail(error); await start(data.user); },
    async signUp(email, password, name) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name } } }); if (error) fail(error);
      if (!data.session) return false;
      await sb.from('profiles').upsert({ user_id: data.user.id, name });
      /* neue Konten sind für Freunde von Freunden erst einmal unsichtbar (ab Update 86, das SQL dazu gilt auch für Konten mit Bestätigung per Mail) */
      try { await sb.rpc('friend_privacy', { show: false }); } catch {}
      await start(data.user); return true;
    },
    /* Passwort vergessen: Code per Mail, danach neues Passwort. checked merkt sich den eingelösten Code, falls nur das Passwort abgelehnt wird. */
    get recovery() { return recovery; }, recovered() { recovery = false; },
    async resetMail(email) { checked = ''; const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: self.STAPEL_WEB || location.origin + location.pathname }); if (error) fail(error); },
    async resetPw(email, code, password) {
      if (checked !== email + code) { const { error } = await sb.auth.verifyOtp({ email, token: code, type: 'recovery' }); if (error) fail(error); checked = email + code; }
      await this.newPw(password); checked = ''; const { data } = await sb.auth.getUser(); await start(data.user);
    },
    /* dasselbe Passwort wie vorher ist kein Fehler */
    async newPw(password) { const { error } = await sb.auth.updateUser({ password }); if (error && error.code !== 'same_password') fail(error); },
    /* now: vorher wurde schon alles gesendet oder bewusst darauf verzichtet */
    async signOut(now) { if (!now) { await sync(); for (let i = 0; busy && i < 40; i++) await new Promise(r => setTimeout(r, 100)); } const pt = self.STAPEL_PUSH?.token; if (pt) await this.pushForget(pt).catch(() => {}); wipe(); await sb.auth.signOut({ scope: 'local' }); },
    /* eigene Cover liegen getrennt von der Datenbank, deshalb zuerst einzeln löschen */
    async deleteAccount() {
      const box = sb.storage.from('covers');
      for (let i = 0; i < 30; i++) {
        const { data, error } = await box.list(user.id, { limit: 100 }); if (error) fail(error);
        if (!data?.length) break;
        const { error: e2 } = await box.remove(data.map(f => `${user.id}/${f.name}`)); if (e2) fail(e2);
      }
      const { error } = await sb.rpc('delete_account'); if (error) fail(error); wipe(); await sb.auth.signOut({ scope: 'local' }).catch(() => {}); },
    async profile(name) { if (name) { const { error } = await sb.from('profiles').upsert({ user_id: user.id, name }); if (error) fail(error); return name; } const { data } = await sb.from('profiles').select('name').maybeSingle(); if (data) return data.name; const n = (user.user_metadata?.name || user.email.split('@')[0]).slice(0, 40); await sb.from('profiles').upsert({ user_id: user.id, name: n }); return n; },
    /* der noch gültige Link. Ein neuer macht den alten ungültig, deshalb nur auf ausdrücklichen Wunsch. */
    async openInvite() { const { data } = await sb.from('invites').select('code,expires_at').eq('user_id', user.id).gt('expires_at', new Date().toISOString()).order('expires_at', { ascending: false }).limit(1); return data?.[0]?.code || null; },
    async invite() { const { data, error } = await sb.rpc('create_invite'); if (error) fail(error); return data; },
    async accept(code) { const { data, error } = await sb.rpc('accept_invite', { invite: code }); if (error) fail(error); return data; },
    async friends() { const { data, error } = await sb.rpc('friends_overview'); if (error) fail(error); return data || []; },
    /* Zwischenstelle für Apples Buchkatalog, gibt es erst nach dem SQL zu Update 15 */
    async apple(q, n) {
      if (!cloud || !user) throw Object.assign(new Error('nicht angemeldet'), { status: 401 });
      const { data, error } = await sb.rpc('apple_books', { q, n });
      if (error) fail(error);
      if (data?.error) throw Object.assign(new Error('Apple ' + data.error), { status: data.error });
      return data;
    },
    /* Bilddaten eines Covers von Google, für Farben und Bilder zum Teilen. Gibt es erst nach dem SQL zu Update 65. */
    canCover: () => cloud && !!user && Date.now() > coverNo,
    async coverData(isbn, big = false) {
      if (!cloud || !user || Date.now() < coverNo || !/^\d{13}$/.test(isbn || '')) return null;
      const { data, error } = await sb.rpc('cover_data', { isbn, big });
      if (error) { coverNo = Date.now() + (error.code === 'PGRST202' || error.code === '42883' ? 36e5 : 6e4); return null; }
      if (!data?.b) { if (data?.error) coverNo = Date.now() + 3e4; return null; }
      return 'data:' + (/^image\/(jpeg|png|gif|webp)$/.test(data.t) ? data.t : 'image/jpeg') + ';base64,' + data.b;
    },
    /* beides gibt es erst nach dem SQL zu Update 17 */
    async appleNew(q) { return ask17('apple_new', { q }); },
    /* Feedback gibt es erst nach dem SQL zu Update 21. null heißt: noch nicht vorhanden. */
    async inbox() {
      if (!cloud || !user) return null;
      const { data, error } = await sb.rpc('feedback_inbox');
      if (error) { if (error.code === 'PGRST202' || error.code === '42883') return null; fail(error); }
      return data;
    },
    async sendFeedback(message, info) { const { error } = await sb.rpc('send_feedback', { message, info }); if (error) fail(error); },
    async removeReview(id) { const { data, error } = await sb.rpc('remove_review', { feedback_id: id }); if (error) fail(error); return data === true; },
    async feedbackDone(id, done) { const { error } = await sb.rpc('feedback_done', { feedback_id: id, is_done: done }); if (error) fail(error); },
    /* Empfehlungen und ganze Listen gibt es erst, wenn das SQL zu Update 12 ausgeführt ist. null heißt: noch nicht vorhanden. */
    async recs() {
      if (!cloud || !user) return null;
      const late = read('antworten', []);
      for (const a of late) { const { error } = await sb.rpc('answer_recommendations', a); if (error) break; put('antworten', read('antworten', []).filter(b => b.ids[0] !== a.ids[0])); }
      const { data, error } = await sb.rpc('open_recommendations');
      if (error) { if (error.code === 'PGRST202' || error.code === '42883') return null; fail(error); }
      const done = new Set(read('antworten', []).flatMap(a => a.ids)); return (data || []).filter(r => !done.has(r.id));
    },
    async recommend(to, key, item, message) { const { data, error } = await sb.rpc('send_recommendation', { to_ids: to, item_key: key, item, message }); if (error) fail(error); return data; },
    /* ohne Netz gemerkt und beim nächsten Laden nachgeholt */
    async answerRec(ids, accepted) { const a = { ids, accepted }; put('antworten', [...read('antworten', []), a]); const { error } = await sb.rpc('answer_recommendations', a); if (!error) put('antworten', read('antworten', []).filter(b => b.ids[0] !== ids[0])); },
    /* Regal eines Freundes (Holz und Dekostücke) und das Sparschwein gibt es erst mit dem SQL zu Update 45 */
    async friendShelf(friend) { if (!cloud || !user) return null; const { data, error } = await sb.rpc('friend_shelf', { friend }); if (error) { if (error.code === 'PGRST202' || error.code === '42883') return null; fail(error); } return data; },
    async supporter() { if (!cloud || !user) return false; const { data, error } = await sb.rpc('is_supporter'); return !error && data === true; },
    async friendTitles(friend, kind) { const { data, error } = await sb.rpc('friend_titles', { friend, kind }); if (error) fail(error); return data || []; },
    /* Freunde von Freunden gibt es erst mit dem SQL zu Update 25. null heißt: noch nicht vorhanden. */
    async friendReqs() { if (!cloud || !user) return null; const { data, error } = await sb.rpc('open_friend_requests'); if (error) { if (error.code === 'PGRST202' || error.code === '42883') return null; fail(error); } return data || []; },
    async friendsOf(friend) { const { data, error } = await sb.rpc('friends_of', { friend }); if (error) fail(error); return data || []; },
    async askFriend(other) { const { data, error } = await sb.rpc('request_friend', { other }); if (error) fail(error); return data; },
    async unaskFriend(other) { const { error } = await sb.rpc('withdraw_request', { other }); if (error) fail(error); },
    async answerFriend(other, accept) { const { data, error } = await sb.rpc('answer_friend_request', { other, accept }); if (error) fail(error); return data; },
    async friendPrivacy(show) { const { data, error } = await sb.rpc('friend_privacy', show === undefined ? {} : { show }); if (error) fail(error); return data; },
    /* Kurzrezensionen gibt es erst mit dem SQL zu Update 27. null heißt: noch nicht vorhanden. */
    async reviews() { if (!cloud || !user) return null; const { data, error } = await sb.rpc('friend_reviews'); if (error) { if (error.code === 'PGRST202' || error.code === '42883') return null; fail(error); } return data || []; },
    /* Neues von Freunden gibt es erst mit dem SQL zu Update 39, eigene Einträge und Herzen mit dem zu Update 44. null heißt: noch nicht vorhanden. */
    async feed() { if (!cloud || !user) return null; let { data, error } = await sb.rpc('news_feed'); if (error && (error.code === 'PGRST202' || error.code === '42883')) ({ data, error } = await sb.rpc('friend_feed')); if (error) { if (error.code === 'PGRST202' || error.code === '42883') return null; fail(error); } return data || []; },
    async like(owner, item, on) { const { data, error } = await sb.rpc('like_news', { owner, item, is_on: on }); if (error) fail(error); return data === true; },
    /* Melden und Blockieren gibt es erst mit dem SQL zu Update 28. null heißt: noch nicht vorhanden. */
    /* Antworten und die Freunde zu einem Titel gibt es erst mit dem SQL zu Update 51, Nachrichten mit dem zu Update 52. null heißt: nicht (mehr) sichtbar */
    async replies(owner, item) { const { data, error } = await sb.rpc('item_replies', { owner, item }); if (error) fail(error); return data; },
    async reply(owner, item, body) { const { data, error } = await sb.rpc('send_reply', { owner, item, body }); if (error) fail(error); return data; },
    async unreply(reply) { const { error } = await sb.rpc('delete_reply', { reply }); if (error) fail(error); },
    async chats() { if (!cloud || !user) return null; const { data, error } = await sb.rpc('my_chats'); if (error) { if (error.code === 'PGRST202' || error.code === '42883') return null; fail(error); } return data || []; },
    async chat(friend, before, known) { const { data, error } = await sb.rpc('open_chat', { friend, before: before || null, known: known || null }); if (error) fail(error); return data; },
    async say(friend, body, item) { const { data, error } = await sb.rpc('send_message', { friend, body: body || '', item: item || null }); if (error) fail(error); return data; },
    /* Herz für eine Nachricht, erst mit dem SQL zu Update 75 */
    async likeMsg(message, on) { const { data, error } = await sb.rpc('like_message', { message, is_on: on }); if (error) fail(error); return data === true; },
    async unsay(message) { const { error } = await sb.rpc('delete_message', { message }); if (error) fail(error); },
    async titleFriends(kind, titles, tmdb, ol, isbn) { const { data, error } = await sb.rpc('title_friends', { kind, titles, tmdb: tmdb ? String(tmdb) : null, ol: ol || null, isbn: isbn || null }); if (error) fail(error); return data || []; },
    /* Zusammen lesen gibt es erst mit dem SQL zu Update 57. null heißt: noch nicht vorhanden. */
    async readAlong(books) { const { data, error } = await sb.rpc('read_along', { books }); if (error) { if (error.code === 'PGRST202' || error.code === '42883') return null; fail(error); } return data || []; },
    async sendRemark(book, pos, body) { const { data, error } = await sb.rpc('send_remark', { book, pos, body }); if (error) fail(error); return data || []; },
    async delRemark(remark) { const { error } = await sb.rpc('delete_remark', { remark }); if (error) fail(error); },
    /* Prüft die Wortwahl, bevor etwas für andere sichtbar wird. Ohne Netz oder ohne SQL zu Update 53 gilt ein Text als in Ordnung, die Datenbank prüft selbst noch einmal. */
    async textOk(t) { if (!cloud || !user || navigator.onLine === false) return true; try { const { data, error } = await Promise.race([sb.rpc('text_ok', { t }), new Promise(r => setTimeout(() => r({}), 2500))]); return error ? true : data !== false; } catch { return true; } },
    async reportText(ref, kind, reason, message) { const { error } = await sb.rpc('report_text', { ref, kind, reason, message: message || '' }); if (error) fail(error); },
    async blocks() { if (!cloud || !user) return null; const { data, error } = await sb.rpc('my_blocks'); if (error) { if (error.code === 'PGRST202' || error.code === '42883') return null; fail(error); } return data || []; },
    async block(other) { const { error } = await sb.rpc('block_person', { other }); if (error) fail(error); },
    async unblock(other) { const { error } = await sb.rpc('unblock_person', { other }); if (error) fail(error); },
    async report(other, reason, message, item) { const { error } = await sb.rpc('report_person', { other, reason, message: message || '', item: item || null }); if (error) fail(error); },
    /* Mitteilungen (ab SQL zu Update 90). null heißt: noch nicht vorhanden. */
    async pushSettings(change) { if (!cloud || !user) return null; const { data, error } = await sb.rpc('push_settings', { change: change || null }); if (error) { if (error.code === 'PGRST202' || error.code === '42883') return null; fail(error); } return data; },
    async pushRegister(token, lang) { const { data, error } = await sb.rpc('push_register', { token, lang }); if (error) fail(error); return data === true; },
    async pushForget(token) { await Promise.race([sb.rpc('push_forget', { token }), new Promise(r => setTimeout(r, 2500))]); },
    /* Profilbilder (ab SQL zu Update 93), eigenes und die der Freunde. null heißt: noch nicht vorhanden. */
    async pictures(known) { const { data, error } = await sb.rpc('friend_pictures', { known: known || {} }); if (error) { if (error.code === 'PGRST202' || error.code === '42883') return null; fail(error); } return data || []; },
    async setPicture(v) { const { data, error } = await sb.rpc('set_picture', { v }); if (error) fail(error); return data; },
    async reportPicture(person, message) { const { error } = await sb.rpc('report_picture', { person, message: message || '' }); if (error) fail(error); },
    async reportedPicture(id) { const { data, error } = await sb.rpc('reported_picture', { feedback_id: id }); if (error) fail(error); return data; },
    async reviewLimit() { const { data, error } = await sb.rpc('review_limit'); return error ? 0 : +data || 0; },
    async unfriend(id) { const { error } = await sb.rpc('remove_friend', { friend: id }); if (error) fail(error); },
    async chart(id) { if (!cloud || !user) return null; const { data } = await sb.from('charts').select('data,updated_at').eq('id', id).maybeSingle(); return data; },
    /* eigenes Cover: ohne Konto als kleines Bild auf dem Gerät, sonst im Online-Speicher */
    async uploadCover(blob) {
      if (!cloud || !user) return new Promise((r, j) => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = j; f.readAsDataURL(blob); });
      const path = `${user.id}/${crypto.randomUUID()}.jpg`, { error } = await sb.storage.from('covers').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }); if (error) fail(error);
      return sb.storage.from('covers').getPublicUrl(path).data.publicUrl;
    },
  };
  return api;
})();

/* Zeichnungen fürs Bücherregal, bevor app.js startet. Fehlt die Datei, bleibt das Regal ohne Deko. */
document.write('<script src="deko.js"><\/script>');
/* Englisch gewählt: Übersetzung laden. Fehlt die Datei, bleibt Stapel deutsch. */
try { if (localStorage.getItem('stapel-sprache') === 'en') document.write('<script src="en.js"><\/script>'); } catch {}
