/* Datenquellen: Open Library, Wikipedia, Wikidata und Google Books für Bücher, TMDB für Filme und Serien */
window.Api = (() => {
  const keys = { tmdb: '', nyt: '', google: '' };
  const TODAY = () => new Date();
  const kt = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const uniq = a => [...new Set(a.filter(Boolean))];
  const drop = o => { for (const k in o) if (o[k] === undefined || o[k] === null) delete o[k]; return o; };

  async function get(url, opts = {}) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), opts.timeout || 15000);
    try {
      const r = await fetch(url, { signal: ctl.signal, headers: opts.headers });
      if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status });
      return await r.json();
    } finally { clearTimeout(timer); }
  }

  /* ------------------------------------------------------------ Bücher */
  const OL = 'https://openlibrary.org';
  const FIELDS = 'key,title,author_name,first_publish_year,cover_i,number_of_pages_median,subject,ratings_average,ratings_count,editions,editions.key,editions.title,editions.language,editions.cover_i,editions.isbn';
  const olCover = id => id > 0 ? `https://covers.openlibrary.org/b/id/${id}-M.jpg` : undefined;

  const SUBJECT = [
    ['Science-Fiction', /science[- ]fiction|dystopi/i, 'science fiction'],
    ['Fantasy', /fantasy|magic|wizard|dragons/i, 'fantasy'],
    ['Krimi und Thriller', /thriller|suspense|mystery|detective|crime|murder|krimi/i, 'thriller'],
    ['Horror', /horror|ghost stor|vampire/i, 'horror'],
    ['Liebesroman', /romance|love stor|man-woman relationships/i, 'romance'],
    ['Historischer Roman', /historical fiction|fiction, historical|historischer roman/i, 'historical fiction'],
    ['Jugendbuch', /young adult|jugendbuch|bildungsroman/i, 'young adult fiction'],
    ['Kinderbuch', /juvenile|children's stories|kinderbuch|picture book/i, 'juvenile fiction'],
    ['Comic und Manga', /comic|graphic novel|manga/i, 'graphic novels'],
    ['Lyrik und Drama', /poetry|drama\b|plays|lyrik/i, 'poetry'],
    ['Biografie', /biograph|memoir/i, 'biography'],
    ['Wirtschaft', /business|economic|finance|management|entrepreneur/i, 'business'],
    ['Psychologie und Ratgeber', /psycholog|self-help|personal growth|success|habit|conduct of life/i, 'psychology'],
    ['Wissenschaft und Technik', /physics|biology|mathematic|technology|computer science|evolution|cosmology|engineering/i, 'science'],
    ['Geschichte und Politik', /history|politic|government|world war|civilization/i, 'history'],
    ['Klassiker', /classic/i, 'classics'],
  ];
  const FACT = new Set(['Biografie', 'Wirtschaft', 'Psychologie und Ratgeber', 'Wissenschaft und Technik', 'Geschichte und Politik']);

  function bookGenre(subjects, year) {
    const s = (subjects || []).filter(x => !/^(nyt|series|collection):|reading level|large type|language materials/i.test(x));
    if (!s.length) return '';
    const fiction = s.some(x => /\b(fiction|novela?s?|roman)\b/i.test(x) && !/non-?fiction/i.test(x));
    let best = '', score = 0;
    for (const [g, re] of SUBJECT) {
      if (fiction === FACT.has(g)) continue;
      const n = s.filter(x => re.test(x)).length * (g === 'Klassiker' ? .6 : g === 'Kinderbuch' ? .8 : 1);
      if (n > score) { best = g; score = n; }
    }
    if (best) return best;
    return fiction ? (year && year < 1950 ? 'Klassiker' : 'Roman') : 'Sachbuch';
  }

  const tidy = (t, work) => {
    let s = String(t || '').replace(/\s+/g, ' ').trim();
    const cut = s.split(/\s+[—–]\s+/);
    if (cut.length === 2) s = kt(cut[1]) === kt(work) ? cut[0] : kt(cut[0]) === kt(work) ? cut[1] : cut.join(': ');
    s = s.replace(/[.,:;]?\s*\(?(Roman|Thriller|Kriminalroman)\)?\.?$/i, '').replace(/[.,;:]$/, '').trim();
    return s || String(t || '').trim();
  };
  const LATIN = /^[\u0000-\u024F\u2010-\u2026]+$/;
  function olBook(d) {
    const e = d.editions?.docs?.[0], de = e?.language?.includes('ger');
    const work = tidy(d.title), title = de ? tidy(e.title, d.title) : work;
    return drop({
      type: 'book', ol: d.key, title, titleEn: kt(work) !== kt(title) && LATIN.test(work) ? work : '', author: (d.author_name || []).slice(0, 2).join(', '),
      year: d.first_publish_year, pages: d.number_of_pages_median, genre: bookGenre(d.subject, d.first_publish_year),
      img: olCover(de && e.cover_i || d.cover_i), isbn: e?.isbn?.find(i => i.length === 13), stars: d.ratings_average,
    });
  }
  const JUNK = /lekt[üu]rehilf|k[öo]nigs erl[äa]uterung|interpretation|\bsummary of\b|study guide|sparknotes|zusammenfassung|unterrichts|arbeitsheft|lehrerheft|workbook/i;
  async function olSearch(q, { sort = '', limit = 10 } = {}) {
    const b = await get(`${OL}/search.json?q=${encodeURIComponent(q)}&lang=de&limit=${limit}${sort ? '&sort=' + sort : ''}&fields=${FIELDS}`);
    const seen = new Set();
    return (b.docs || []).filter(d => d.title && !JUNK.test(d.title + ' ' + (d.editions?.docs?.[0]?.title || ''))).map(olBook)
      .filter(x => { const k = kt(x.title) + '|' + kt(x.author); return !seen.has(k) && seen.add(k); });
  }
  const olq = s => String(s || '').replace(/["\\:()[\]{}^~*?!+\-/]/g, ' ').replace(/\s+/g, ' ').trim();

  async function searchBooks(q) {
    const digits = q.replace(/[\s-]/g, '');
    if (/^\d{9}[\dX]$|^\d{13}$/i.test(digits)) { const r = await olSearch('isbn:' + digits); return r.length ? r : googleSearch('isbn:' + digits); }
    const [a, g] = await Promise.all([olSearch(olq(q), { limit: 14 }), googleSearch(q).catch(() => [])]);
    const list = a.sort((x, y) => !!y.img - !!x.img), same = (x, y) => kt(x.title) === kt(y.title) && kt(x.author).split(' ').pop() === kt(y.author).split(' ').pop();
    for (const y of g) if (y.img && !list.some(x => same(x, y))) list.push(y);
    const words = kt(q).split(' '), hits = x => words.filter(w => kt(`${x.title} ${x.titleEn} ${x.author}`).includes(w)).length;
    return list.map((x, i) => ({ x, i, h: hits(x) })).sort((a, b) => b.h - a.h || a.i - b.i).map(e => e.x).slice(0, 12);
  }
  async function findBook(x) {
    if (x.isbn) { const r = await olSearch('isbn:' + x.isbn, { limit: 1 }).catch(() => []); if (r[0]) return r[0]; }
    const last = String(x.author || '').split(',')[0].trim().split(' ').pop();
    for (const t of uniq([x.title, x.titleEn])) {
      const r = await olSearch(`${olq(t)} ${olq(last)}`, { limit: 5 });
      const hit = r.find(y => [kt(y.title), kt(y.titleEn)].some(a => a && (a === kt(t) || a.startsWith(kt(t)) || kt(t).startsWith(a))));
      if (hit) return hit;
    }
    return (await googleSearch(`${x.title} ${last}`).catch(() => [])).find(y => kt(y.title) === kt(x.title) && kt(y.author).includes(kt(last)));
  }
  /* Google Books kennt auch ganz neue deutsche Titel, braucht aber einen Schlüssel */
  async function googleSearch(q) {
    if (!keys.google) return [];
    const b = await get(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&country=DE&maxResults=12&printType=books&key=${encodeURIComponent(keys.google)}`);
    return (b.items || []).map(i => i.volumeInfo).filter(v => v?.title && v.authors && !JUNK.test(v.title)).map(v => drop({
      type: 'book', title: tidy(v.title), titleEn: '', author: v.authors.slice(0, 2).join(', '), year: +(v.publishedDate || '').slice(0, 4) || undefined, pages: v.pageCount || undefined,
      genre: v.categories ? bookGenre(v.categories) : '', img: v.imageLinks?.thumbnail?.replace(/^http:/, 'https:').replace('&edge=curl', ''), isbn: v.industryIdentifiers?.find(i => i.type === 'ISBN_13')?.identifier,
    }));
  }

  async function wiki(x) {
    const last = kt(String(x.author || '').split(',')[0]).split(' ').pop();
    const u = 'https://de.wikipedia.org/w/api.php?action=query&prop=extracts|pageprops|info&inprop=url&exintro=1&explaintext=1&redirects=1&format=json&origin=*&generator=search&gsrlimit=4&gsrsearch=' + encodeURIComponent(`${x.title} ${x.author || ''}`);
    const pages = Object.values((await get(u)).query?.pages || {}).sort((a, b) => a.index - b.index);
    const p = pages.find(p => { const t = kt(p.title.replace(/\(.*?\)/, '')), e = kt(p.extract); return [kt(x.title), kt(x.titleEn)].some(n => n && (t === n || t.startsWith(n + ' ') || n.startsWith(t + ' '))) && (!last || e.includes(last)); });
    return p && { text: p.extract?.trim(), url: p.fullurl, qid: p.pageprops?.wikibase_item };
  }
  async function saga(qid) {
    const q = `SELECT ?sLabel ?p ?n ?de ?en (MIN(YEAR(?d)) AS ?y) WHERE { wd:${qid} wdt:P179 ?s. ?p p:P179 ?st. ?st ps:P179 ?s; pq:P1545 ?n. OPTIONAL{?p wdt:P577 ?d} OPTIONAL{?p rdfs:label ?de FILTER(LANG(?de)="de")} OPTIONAL{?p rdfs:label ?en FILTER(LANG(?en)="en")} SERVICE wikibase:label{bd:serviceParam wikibase:language "de,en"} } GROUP BY ?sLabel ?p ?n ?de ?en LIMIT 80`;
    const b = await get('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { timeout: 30000 });
    const by = {};
    for (const r of b.results?.bindings || []) { const name = r.sLabel?.value, n = r.n?.value; if (!/^\d+$/.test(n) || !(r.de || r.en)) continue; (by[name] ??= []).push({ n: +n, title: r.de?.value || r.en.value, titleEn: r.en && r.de && kt(r.en.value) !== kt(r.de.value) ? r.en.value : '', year: +r.y?.value || undefined }); }
    const best = Object.entries(by).filter(([k]) => !/^Q\d+$/.test(k)).sort((a, b) => a[1].length - b[1].length).find(e => e[1].length > 1);
    if (!best) return;
    const seen = new Set(), parts = best[1].sort((a, b) => a.n - b.n).filter(p => !seen.has(p.n) && seen.add(p.n)).slice(0, 30).map(drop);
    return parts.length > 1 ? { name: best[0], parts } : undefined;
  }
  async function google(x) {
    if (!keys.google) return;
    const q = x.isbn ? 'isbn:' + x.isbn : `intitle:"${x.title}" inauthor:"${String(x.author || '').split(',')[0]}"`;
    const b = await get(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&langRestrict=de&country=DE&maxResults=5&key=${encodeURIComponent(keys.google)}`);
    const v = (b.items || []).map(i => i.volumeInfo).find(i => i.description?.length > 150);
    return v && { text: v.description.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''), url: v.infoLink?.replace(/^http:/, 'https:'), pages: v.pageCount };
  }
  const german = t => (String(t).match(/\b(der|die|das|und|ist|ein|eine|nicht|mit|von|den|sich)\b/gi) || []).length > (String(t).match(/\b(the|and|is|of|a|with|his|her|to)\b/gi) || []).length;

  async function bookDetails(x) {
    let y = x, p = {};
    if (!x.ol || !x.img) { const f = await findBook(x).catch(() => null); if (f) { p = merge(x, f); y = { ...x, ...p }; } }
    const [w, g, o] = await Promise.all([wiki(y).catch(() => null), google(y).catch(() => null), y.ol ? get(OL + y.ol + '.json').catch(() => null) : null]);
    const od = typeof o?.description === 'string' ? o.description : o?.description?.value;
    const olText = od && od.split(/\n-{3,}|\n\s*\(\[source|\n\[1\]/i)[0].trim();
    const src = g?.text ? { text: g.text, name: 'Google Books', url: g.url } : olText && german(olText) ? { text: olText, name: 'Open Library', url: OL + y.ol } : w?.text ? { text: w.text, name: 'Wikipedia (CC BY-SA)', url: w.url } : olText ? { text: olText, name: 'Open Library', url: OL + y.ol } : null;
    if (src) { p.summary = src.text.slice(0, 2500); p.sumSrc = { name: src.name, url: src.url }; }
    if (!y.pages && g?.pages) p.pages = g.pages;
    if (w?.qid && !x.full) {
      const l = await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${w.qid}&props=labels&languages=en&format=json&origin=*`).catch(() => null), en = l?.entities?.[w.qid]?.labels?.en?.value;
      if (en) p.titleEn = kt(en) === kt(p.title || y.title) ? '' : en;
    }
    if (w?.qid) { const s = await saga(w.qid).catch(() => null); if (s) p.saga = s; }
    return p;
  }
  /* übernimmt nur, was fehlt; deutscher Titel ersetzt den englischen */
  function merge(x, f) {
    const p = {};
    for (const k of ['ol', 'tmdb', 'img', 'back', 'genre', 'pages', 'minutes', 'year', 'author', 'isbn', 'seasons', 'episodes', 'eps']) if (!x[k] && f[k]) p[k] = f[k];
    if (!x.titleEn) { if (f.titleEn && kt(x.title) === kt(f.titleEn)) { p.title = f.title; p.titleEn = f.titleEn; } else p.titleEn = kt(f.titleEn) !== kt(x.title) && f.titleEn || ''; }
    return p;
  }

  const DULL = /^fiction|fiction$|, fiction|reading level|large type|bestseller|general$|language materials|accessible|daisy|translations|literature|^roman|nyt:|book$|books$|novels?$|^children|juvenile|-- |series:|stories$| & |^amerikan|^(europe|england|london|germany|france|united states|new york)/i;
  async function similarBooks(x) {
    let ol = x.ol; if (!ol) ol = (await findBook(x))?.ol; if (!ol) return [];
    const subs = (await get(OL + ol + '.json')).subjects || [], g = SUBJECT.find(s => s[0] === x.genre)?.[2];
    const topics = uniq(subs.filter(s => typeof s === 'string' && s.length < 32 && !DULL.test(s) && /^[\x20-\x7E]+$/.test(s))).slice(0, 5);
    const not = `-author_name:"${olq(String(x.author || '').split(',')[0])}"`, base = `${g ? `subject:"${g}" ` : ''}`, tail = `language:ger ${not} readinglog_count:[25 TO *]`;
    let r = topics.length ? await olSearch(`${base}(${topics.map(t => `subject:"${olq(t)}"`).join(' OR ')}) ${tail}`, { sort: 'rating', limit: 12 }) : [];
    if (r.length < 4 && g) r = r.concat(await olSearch(`${base}${tail} ratings_count:[25 TO *]`, { sort: 'rating', limit: 16 }));
    const seen = new Set([ol]);
    return r.filter(y => !seen.has(y.ol) && seen.add(y.ol)).slice(0, 10);
  }
  async function bestBooks({ year, art, genre }) {
    const now = TODAY().getFullYear(), dec = /^(\d{4})er$/.exec(year)?.[1], y = +year;
    const when = dec ? `first_publish_year:[${dec} TO ${+dec + 9}]` : y ? `first_publish_year:${y}` : '';
    const sub = SUBJECT.find(s => s[0] === genre)?.[2];
    const what = sub ? `subject:"${sub}"` : genre === 'Roman' || art === 'fikt' ? 'subject:fiction' : genre === 'Sachbuch' || art === 'sach' ? '-subject:fiction' : '';
    const steps = y >= now - 1 ? [[4, 40], [2, 15]] : y ? [[25, 100], [6, 40]] : [[genre ? 60 : 200, 300], [20, 100]];
    let r = [];
    for (const [n, log] of steps) { r = await olSearch(`${when} ${what} language:ger ratings_count:[${n} TO *] readinglog_count:[${log} TO *]`.trim(), { sort: 'rating', limit: 24 }); if (r.length >= 8) break; }
    return r.slice(0, 20);
  }
  async function trendingBooks() {
    const b = await get(`${OL}/trending/weekly.json?limit=20`);
    return (b.works || []).map(olBook).slice(0, 20);
  }
  const caps = s => String(s || '').toLowerCase().replace(/(^|[\s\-(])(\p{L})/gu, (m, a, c) => a + c.toUpperCase()).replace(/\b(Of|The|A|An|And|In|To|For|On|At|By|With)\b/g, m => m.toLowerCase()).replace(/^./, c => c.toUpperCase());
  async function nyt(list) {
    const b = await get(`https://api.nytimes.com/svc/books/v3/lists/current/${list}.json?api-key=${encodeURIComponent(keys.nyt)}`), r = b.results || {};
    return { stand: r.published_date, list: (r.books || []).slice(0, 15).map(x => drop({ type: 'book', title: caps(x.title), titleEn: '', author: x.author, isbn: x.primary_isbn13, img: x.book_image?.replace(/^http:/, 'https:'), genre: '' })) };
  }

  /* ---------------------------------------------------- Filme und Serien */
  const IMG = 'https://image.tmdb.org/t/p/';
  const tmdb = (path, q = {}) => {
    if (!keys.tmdb) return Promise.reject(Object.assign(new Error('Schlüssel fehlt'), { code: 'no_key' }));
    const long = keys.tmdb.length > 60, p = new URLSearchParams({ language: 'de-DE', ...q, ...(long ? {} : { api_key: keys.tmdb }) });
    return get(`https://api.themoviedb.org/3/${path}?${p}`, long ? { headers: { Authorization: 'Bearer ' + keys.tmdb } } : {});
  };
  const kind = t => t === 'series' ? 'tv' : 'movie';
  const GID = {
    movie: { 28: 'Action', 12: 'Abenteuer', 16: 'Animation', 35: 'Komödie', 80: 'Krimi', 99: 'Dokumentation', 18: 'Drama', 14: 'Fantasy', 36: 'Krieg und Geschichte', 27: 'Horror', 10402: 'Musik', 9648: 'Thriller', 10749: 'Romanze', 878: 'Science-Fiction', 53: 'Thriller', 10752: 'Krieg und Geschichte', 37: 'Abenteuer', 10751: 'Abenteuer' },
    tv: { 10759: 'Action', 16: 'Animation', 35: 'Komödie', 80: 'Krimi', 99: 'Dokumentation', 18: 'Drama', 10765: 'Science-Fiction', 9648: 'Thriller', 10768: 'Krieg und Geschichte', 37: 'Abenteuer', 10751: 'Komödie' },
  };
  const FIRST = ['Animation', 'Dokumentation', 'Horror', 'Science-Fiction', 'Fantasy', 'Krieg und Geschichte'];
  const genreOf = (ids, k) => { const g = (ids || []).map(i => GID[k][i.id || i]).filter(Boolean); return FIRST.find(f => g.includes(f)) || g[0] || ''; };
  const genreIds = { movie: { Action: '28', Abenteuer: '12', Animation: '16', Komödie: '35', Krimi: '80', Dokumentation: '99', Drama: '18', Fantasy: '14', 'Krieg und Geschichte': '10752|36', Horror: '27', Musik: '10402', Romanze: '10749', 'Science-Fiction': '878', Thriller: '53' }, tv: { Action: '10759', Animation: '16', Komödie: '35', Krimi: '80', Dokumentation: '99', Drama: '18', 'Science-Fiction': '10765', Fantasy: '10765', Thriller: '9648', 'Krieg und Geschichte': '10768' } };
  const tvGenres = Object.keys(genreIds.tv);

  function card(d, type) {
    const k = kind(type), title = d.title || d.name || '', orig = d.original_title || d.original_name || '';
    return drop({ type, tmdb: d.id, title, titleEn: d.original_language === 'en' && kt(orig) !== kt(title) ? orig : '', author: '', year: +(d.release_date || d.first_air_date || '').slice(0, 4) || undefined, genre: genreOf(d.genre_ids || d.genres, k), img: d.poster_path ? IMG + 'w342' + d.poster_path : undefined, back: d.backdrop_path ? IMG + 'w780' + d.backdrop_path : undefined });
  }
  const searchScreen = async (type, q) => ((await tmdb('search/' + kind(type), { query: q, include_adult: 'false' })).results || []).slice(0, 12).map(d => card(d, type));
  async function findScreen(x) {
    for (const t of uniq([x.title, x.titleEn])) { const r = await searchScreen(x.type, t), near = r.filter(y => !x.year || !y.year || Math.abs(y.year - x.year) < 2); const hit = near.find(y => [kt(y.title), kt(y.titleEn)].includes(kt(t))) || near[0]; if (hit) return hit; }
  }
  function watch(d) {
    const w = d['watch/providers']?.results?.DE, n = a => uniq((a || []).map(p => p.provider_name)).slice(0, 10);
    const day = TODAY(), at = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    return { at, flat: n(w?.flatrate), free: n([...(w?.free || []), ...(w?.ads || [])]), rent: n([...(w?.rent || []), ...(w?.buy || [])]), cinema: [], src: [{ title: 'JustWatch', url: w?.link || 'https://www.justwatch.com/de' }] };
  }
  async function screenDetails(x) {
    let p = {}, id = x.tmdb; const k = kind(x.type);
    if (!id) { const f = await findScreen(x); if (!f) return {}; p = merge(x, f); id = f.tmdb; }
    const d = await tmdb(`${k}/${id}`, { append_to_response: 'credits,translations,recommendations,watch/providers' });
    const c = card(d, x.type), en = d.translations?.translations?.find(t => t.iso_639_1 === 'en')?.data || {}, enT = en.title || en.name;
    Object.assign(p, { tmdb: id, img: c.img, back: c.back, watch: watch(d) });
    if (!x.year && c.year) p.year = c.year;
    if (!x.genre && c.genre) p.genre = c.genre;
    if (!x.titleEn && !p.titleEn) { const e = c.titleEn || enT; p.titleEn = e && kt(e) !== kt(p.title || x.title) ? e : ''; }
    if (!x.author) p.author = (k === 'tv' ? d.created_by : d.credits?.crew?.filter(m => m.job === 'Director') || []).map(m => m.name).slice(0, 3).join(', ');
    if (k === 'movie') { if (!x.minutes && d.runtime) p.minutes = d.runtime; } else {
      const eps = (d.seasons || []).filter(s => s.season_number > 0 && s.episode_count > 0).map(s => s.episode_count);
      if (eps.length) Object.assign(p, { eps, seasons: eps.length, episodes: eps.reduce((a, b) => a + b, 0) });
      const m = d.episode_run_time?.[0] || d.last_episode_to_air?.runtime; if (!x.minutes && m) p.minutes = m;
    }
    const text = d.overview || en.overview; if (text) { p.summary = text; p.sumSrc = { name: 'TMDB', url: `https://www.themoviedb.org/${k}/${id}` }; }
    const rec = (d.recommendations?.results || []).filter(r => r.poster_path).slice(0, 10).map(r => card(r, x.type)); if (rec.length) p.similar = rec;
    if (d.belongs_to_collection) {
      const col = await tmdb('collection/' + d.belongs_to_collection.id).catch(() => null);
      const parts = (col?.parts || []).filter(q => q.release_date).sort((a, b) => a.release_date.localeCompare(b.release_date)).map((q, i) => { const e = card(q, 'film'); return drop({ n: i + 1, tmdb: e.tmdb, title: e.title, titleEn: e.titleEn, year: e.year, img: e.img, back: e.back }); });
      if (parts.length > 1) p.saga = { name: col.name.replace(/\s*[-(]?\s*(Filmreihe|Collection|Reihe)\)?$/i, ''), parts };
    }
    return drop(p);
  }
  async function bestScreen(type, { year, genre }) {
    const k = kind(type), now = TODAY().getFullYear(), dec = /^(\d{4})er$/.exec(year)?.[1], y = +year, f = k === 'tv' ? 'first_air_date' : 'primary_release_date';
    const q = { sort_by: 'vote_average.desc', include_adult: 'false', 'vote_count.gte': y >= now ? 80 : y ? 250 : genre ? 1500 : 4000 };
    if (k === 'tv') q['vote_count.gte'] = Math.round(q['vote_count.gte'] / 3);
    if (y) { q[f + '.gte'] = y + '-01-01'; q[f + '.lte'] = y + '-12-31'; } else if (dec) { q[f + '.gte'] = dec + '-01-01'; q[f + '.lte'] = +dec + 9 + '-12-31'; }
    if (genre && genreIds[k][genre]) q.with_genres = genreIds[k][genre];
    return ((await tmdb('discover/' + k, q)).results || []).slice(0, 20).map(d => ({ ...card(d, type), score: Math.round(d.vote_average * 10) / 10 }));
  }
  const similarScreen = async x => { const id = x.tmdb || (await findScreen(x))?.tmdb; return id ? ((await tmdb(`${kind(x.type)}/${id}/recommendations`)).results || []).filter(r => r.poster_path).slice(0, 12).map(r => card(r, x.type)) : []; };

  return {
    keys, kt, merge, tvGenres,
    search: (type, q) => type === 'book' ? searchBooks(q) : searchScreen(type, q),
    find: x => x.type === 'book' ? findBook(x) : findScreen(x),
    details: x => x.type === 'book' ? bookDetails(x) : screenDetails(x),
    similar: x => x.type === 'book' ? similarBooks(x) : similarScreen(x),
    best: (type, f) => type === 'book' ? bestBooks(f) : bestScreen(type, f),
    trendingBooks, nyt,
    /* große Bilder für die Titelseite */
    large: u => String(u || '').replace(/-M\.jpg$/, '-L.jpg').replace('/t/p/w342/', '/t/p/w500/'),
  };
})();
