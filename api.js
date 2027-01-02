/* Datenquellen: Open Library, Wikipedia, Wikidata und Google Books für Bücher, TMDB für Filme und Serien */
window.Api = (() => {
  const keys = { tmdb: '', google: '' };
  const TODAY = () => new Date();
  /* Vergleichsform eines Titels. Gemerkt, weil das Regal beim Zeichnen tausendfach dieselben Titel vergleicht. */
  const ktMemo = new Map();
  const kt = s => {
    const v = String(s || ''), old = ktMemo.get(v); if (old !== undefined) return old;
    const k = v.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    if (ktMemo.size > 20000) ktMemo.clear();
    ktMemo.set(v, k); return k;
  };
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
  const FIELDS = 'key,title,readinglog_count,author_name,first_publish_year,cover_i,number_of_pages_median,subject,ratings_average,ratings_count,editions,editions.key,editions.title,editions.language,editions.cover_i,editions.isbn';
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

  /* alte Bücher tragen bei Open Library viele Schlagworte, daraus wird sonst schnell ein Liebesroman oder Krimi */
  const OLD = /^(|Roman|Liebesroman|Krimi und Thriller|Historischer Roman|Jugendbuch|Klassiker)$/;
  const classic = (genre, year) => year && year < 1930 && OLD.test(genre || '');
  const bookGenre = (subjects, year) => { const g = rawGenre(subjects, year); return classic(g, year) && g ? 'Klassiker' : g; };
  function rawGenre(subjects, year) {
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
    s = s.replace(/\s+-\s+Ausgabe .*$/i, '').replace(/\s*\([^()]*\b(Band|Bd\.?|Teil)?\s*\d{1,2}\)$/i, '') || s;
    const cut = s.split(/\s+[—–]\s+/);
    if (cut.length === 2) s = kt(cut[1]) === kt(work) ? cut[0] : kt(cut[0]) === kt(work) ? cut[1] : cut.join(': ');
    s = s.replace(/[.,:;]?\s*\(?(Roman|Thriller|Kriminalroman)\)?\.?$/i, '').replace(/[.,;:]$/, '').trim();
    return s || String(t || '').trim();
  };
  const LATIN = /^[\u0000-\u024F\u2010-\u2026]+$/;
  function olBook(d) {
    const e = d.editions?.docs?.[0], de = (e?.language?.includes('ger') || (e && !e.language?.length && e.isbn?.some(n => /^(978)?3\d{9}$/.test(n))));
    const quatsch = /^no, |original english|english-language/i, work = quatsch.test(d.title) ? '' : tidy(d.title), title = de && !quatsch.test(e.title) ? tidy(e.title, d.title) : work || tidy(e?.title);
    return drop({
      type: 'book', ol: d.key, title, titleEn: work && kt(work) !== kt(title) && LATIN.test(work) ? work : '', author: (d.author_name || []).slice(0, 2).join(', '),
      year: d.first_publish_year, pages: d.number_of_pages_median, genre: bookGenre(d.subject, d.first_publish_year),
      img: olCover(de && e.cover_i || d.cover_i), ger: de || undefined, isbn: e?.isbn?.find(i => i.length === 13), stars: d.ratings_average, log: d.readinglog_count, en: e?.language?.includes('eng') || undefined,
    });
  }
  const JUNK = /lekt[üu]rehilf|lekt[üu]reschl[üu]ssel|supersummary|literaturanalyse|didaktisch|unterrichtseinheit|turbo-learning|k[öo]nigs erl[äa]uterung|interpretation|\bsummary of\b|study guide|sparknotes|zusammenfassung|unterrichts|arbeitsheft|lehrerheft|workbook|kalender|h[öo]rbuch/i;
  async function olSearch(q, { sort = '', limit = 10, subj = false } = {}) {
    const b = await get(`${OL}/search.json?q=${encodeURIComponent(q)}&lang=de&limit=${limit}${sort ? '&sort=' + sort : ''}&fields=${FIELDS}`);
    const seen = new Set();
    return (b.docs || []).filter(d => d.title && !JUNK.test(d.title + ' ' + (d.editions?.docs?.[0]?.title || ''))).map(d => subj ? { ...olBook(d), subj: d.subject } : olBook(d))
      .filter(x => { const k = kt(x.title) + '|' + kt(x.author); return !seen.has(k) && seen.add(k); });
  }
  const olq = s => String(s || '').replace(/["\\:()[\]{}^~*?!+\-/]/g, ' ').replace(/\s+/g, ' ').trim();

  /* ---- Suche aus drei Quellen: Deutsche Nationalbibliothek (deutsche Titel), Open Library (Beliebtheit, Cover), Apple Books (Text, Cover) ---- */
  const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const lastName = a => fold(String(a || '').split(',')[0]).split(' ').pop();
  /* gleiche Person: ein gemeinsamer Nachname, bei langen Namen auch in anderer Umschrift (Dostojewski, Dostoevsky) */
  const whos = a => String(a || '').split(/,|&|;| und | and /).map(v => fold(v).split(' ').pop()).filter(v => v.length > 1);
  const sameWho = (a, b) => whos(a).some(x => whos(b).some(y => x === y || (x.length > 6 && y.length > 6 && x[0] === y[0] && lev(x, y, 2) <= 2)));
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let p = Array.from({ length: b.length + 1 }, (_, i) => i), pp;
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (pp && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1);
      }
      pp = p; p = c;
    }
    return p[b.length];
  }
  /* wie gut ein Suchwort zu einem Text passt, Tippfehler erlaubt */
  function near(w, words) {
    let best = 0;
    for (const v of words) {
      if (v === w) return 1;
      if (w.length > 2 && v.startsWith(w)) best = Math.max(best, .9);
      const max = w.length > 6 ? 2 : w.length > 3 ? 1 : 0;
      if (max && best < .75 && lev(w, v, max) <= max) best = .75;
      if (w.length > 3 && best < .6 && v.includes(w)) best = .6;
    }
    return best;
  }
  /* Füllwörter zählen kaum, sonst wäre bei "Die Kreutzersonate" jedes Buch mit "Die" ein halber Treffer */
  const FILL = new Set('der die das den dem des ein eine einer eines und oder von vom im in am an zu zur zum mit the a an of and to on for'.split(' '));
  const heavy = w => FILL.has(w) ? .15 : 1;
  const covers = (words, text) => { const t = fold(text).split(' '), all = words.reduce((n, w) => n + heavy(w), 0); return all ? words.reduce((n, w) => n + near(w, t) * heavy(w), 0) / all : 0; };
  const raws = q => String(q).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

  const AGENRE = [
    ['Roman', /kurzgeschicht/i], ['Science-Fiction', /science[- ]?fiction/i], ['Fantasy', /fantasy/i], ['Krimi und Thriller', /krimi|thriller|mystery|detektiv|polizeiroman|cosy|spürnase|true crime/i], ['Horror', /horror/i], ['Liebesroman', /liebesroman|romantik|new adult/i],
    ['Historischer Roman', /histor.*(roman|belletristik)/i], ['Jugendbuch', /jugend/i], ['Kinderbuch', /kinder/i], ['Comic und Manga', /comic|manga|graphic/i], ['Lyrik und Drama', /lyrik|poesie|gedicht|drama|theater/i], ['Klassiker', /klassi/i],
    ['Roman', /belletristik|literatur|roman/i], ['Biografie', /biogra|memoir/i], ['Wirtschaft', /wirtschaft|finanz|management|karriere|business|marketing|investi/i], ['Psychologie und Ratgeber', /psycholog|selbst|ratgeber|gesundheit|beziehung|spiritu|ern[äa]hrung/i],
    ['Wissenschaft und Technik', /wissenschaft|natur|technik|computer|mathe|physik|biologie|medizin/i], ['Geschichte und Politik', /geschichte|politik|zeitgeschehen/i],
  ];
  const appleGenre = g => {
    const l = (g || []).filter(x => x !== 'Bücher'); if (!l.length) return '';
    const of = x => AGENRE.find(e => e[1].test(x))?.[0], first = of(l[0]) || 'Sachbuch';
    return first === 'Roman' ? l.map(of).find(x => ['Science-Fiction', 'Fantasy', 'Krimi und Thriller', 'Horror', 'Historischer Roman'].includes(x)) || first : first;
  };
  const plain = t => new DOMParser().parseFromString(String(t || '').replace(/<br\s*\/?>|<\/p>/gi, '\n'), 'text/html').body.textContent.replace(/\u00a0/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  /* Schülerhilfen heißen bei Apple nur „Titel von Autor“, erst der Text verrät sie */
  const study = (x, text) => { const t = fold(x.title), a = fold(String(x.author || '').split(',')[0]); return JUNK.test(x.title) || (!!a && t.endsWith(' von ' + a)) || /lekt[üu]reschl[üu]ssel|lekt[üu]rehilfe|abiturthema|k[öo]nigs erl[äa]uterung/i.test(String(text || '').slice(0, 400)); };
  const shopTitle = t => tidy(String(t || '').replace(/\s*[([](enhanced edition|[^()[\]]*(ausgabe|edition))[)\]]/gi, ''));
  /* Apple beantwortet diese Suche auf dem iPhone nicht. Dort fragt die Zwischenstelle in Supabase (relay), sobald es sie gibt.
     Ohne sie reichen die beiden anderen Quellen. */
  const APPLE = !/iPhone|iPod/.test(navigator.userAgent);
  let relay = null, relayNew = null;
  const shopOn = () => !self.STAPEL_OHNE_SHOP && (APPLE || !!relay);
  const shopGet = (term, n, timeout) => APPLE
    ? get(`https://itunes.apple.com/search?country=de&media=ebook&limit=${n}&term=${encodeURIComponent(term)}`, { timeout })
    : relay(term, n);
  /* dieselbe Suche kurz hintereinander (Inhalt, Bewertung) fragt Apple nur einmal */
  const shopMemo = new Map();
  function shopOnce(term) {
    const old = shopMemo.get(term); if (old && Date.now() - old.at < 3e5) return old.p;
    const p = shopGet(term, 25, 7000); shopMemo.set(term, { at: Date.now(), p }); p.catch(() => shopMemo.delete(term));
    if (shopMemo.size > 40) shopMemo.delete(shopMemo.keys().next().value);
    return p;
  }
  async function apple(q) {
    if (!shopOn()) return [];
    const b = await shopOnce(String(q).slice(0, 110));
    return (b.results || []).filter(d => d.trackName && d.artistName).map((d, i) => {
      const text = plain(d.description), names = d.artistName.split(/\s*,\s*|\s+&\s+/).filter(Boolean);
      return drop({
        type: 'book', title: shopTitle(d.trackName), titleEn: '', author: names[0], names, genre: appleGenre(d.genres), year: +(d.releaseDate || '').slice(0, 4) || undefined,
        img: d.artworkUrl100?.replace(/\/\d+x\d+bb/, '/400x400bb'), stars: d.averageUserRating, votes: d.userRatingCount || 0, link: d.trackViewUrl, pos: i, lang: german(text) ? 'de' : english(text) ? 'en' : text ? 'xx' : '',
        ...(text.length > 80 && german(text) ? { summary: text.slice(0, 2500), sumSrc: { name: 'Apple Books', url: d.trackViewUrl } } : {}),
      });
    });
  }
  /* Deutsche Nationalbibliothek: alle deutschen Ausgaben mit Originaltitel, Seitenzahl und Übersetzer */
  /* steht ein Titel in zwei Sprachen da, zählt der deutsche */
  const DT = /(^|\s)(der|die|das|den|dem|des|ein|eine|einer|und|im|am|vom|zum|zur|nicht|von|mit)(\s|$)/i;
  const einTitel = t => { const l = String(t).split(/\s+=\s+/); return l.length < 2 || l.some(v => v.length < 4) ? t : l.find(v => DT.test(v)) || l[0]; };
  async function dnb(query, n = 100, all0 = false) {
    const u = 'https://services.dnb.de/sru/dnb?version=1.1&operation=searchRetrieve&recordSchema=oai_dc&maximumRecords=' + n + '&query=' + encodeURIComponent(`(${query})${all0 ? '' : ' and mat=books'} and spr=ger`);
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 9000);
    let xml; try { const r = await fetch(u, { signal: ctl.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); xml = new DOMParser().parseFromString(await r.text(), 'text/xml'); } finally { clearTimeout(timer); }
    const by = new Map(), flip = s => s.split(',').map(t => t.trim()).filter(t => t && !/^\d{3,4}/.test(t)).reverse().join(' ');
    for (const d of xml.getElementsByTagName('dc')) {
      const all = k => [...d.getElementsByTagName('dc:' + k)].map(e => e.textContent.trim()), raw = all('title')[0]; if (!raw) continue;
      const orig = /^\[([^\]]+)\]\s*;\s*/.exec(raw), title = tidy(einTitel(raw.slice(orig ? orig[0].length : 0).split(' / ')[0].split(' | ')[0].split(' : ')[0].split(' ; ')[0]));
      const who = all('creator'), pick = r => who.filter(c => c.includes('[' + r + ']')).map(c => flip(c.replace(/\s*\[.*$/, ''))), names = pick('Verfasser');
      if (!title || !names.length || JUNK.test(raw)) continue;
      const key = fold(title) + '|' + lastName(names[0]), e = by.get(key) || { type: 'book', title, titleEn: '', author: names.slice(0, 2).join(', '), eds: 0, tr: [], isbns: [], from: 'dnb' };
      e.eds++; e.tr.push(...pick('Übersetzer'));
      const y = +/\d{4}/.exec(all('date')[0])?.[0]; if (y && !(e.year < y)) e.year = y;
      const n = +/(\d+)\s*(Seiten|S\.)/.exec(all('format')[0])?.[1];
      const isbn = all('identifier').map(t => /^97[89][-\d]{10,14}/.exec(t)?.[0].replace(/-/g, '')).find(t => t?.length === 13); if (isbn) { e.isbn ||= isbn; e.isbns.push(isbn); }
      if (n > 20) (e.pg ||= []).push([n, isbn]);
      if (orig && ![fold(title), lastName(names[0])].includes(fold(orig[1]))) e.orig ||= orig[1].trim();
      if (/\b(aus d|[üu]bers)[^;]{0,40}(engl|amerik)/i.test(raw)) e.isEn = true;
      by.set(key, e);
    }
    return [...by.values()].map(({ pg, ...e }) => {
      if (e.isEn && e.orig) e.titleEn = e.orig;
      if (pg) { const m = pg.map(p => p[0]).sort((a, b) => a - b)[pg.length >> 1], h = pg.find(p => p[1] && Math.abs(p[0] - m) <= m * .15); e.pages = m; if (h) e.isbn = h[1]; }
      return e;
    });
  }
  /* Beliebtheit, Cover und Erscheinungsjahr zu ISBNs, alles in einer Anfrage */
  const byIsbn = l => l.length ? olSearch(`isbn:(${l.join(' OR ')})`, { limit: 40 }).catch(() => []) : Promise.resolve([]);

  /* dasselbe über deutsche Titel und Nachnamen, das findet auch Klassiker mit vielen Ausgaben */
  function byTitle(l) {
    const t = uniq(l.slice(0, 10).map(x => olq(x.title))), who = uniq(l.slice(0, 10).map(x => lastName(x.author))).filter(n => n.length > 1).slice(0, 4); if (!t.length || !who.length) return Promise.resolve([]);
    return olSearch(`(${t.map(v => `alternative_title:"${v}"`).join(' OR ')}) AND (${who.map(n => `author:${n} OR author_alternative_name:${n}`).join(' OR ')})`, { limit: 40 });
  }

  const names3 = x => uniq([x.title, x.titleEn, x.orig].map(fold));
  /* gleiche Bücher aus mehreren Quellen zusammenlegen */
  function joinBooks(A, D, O) {
    const out = D.map(d => ({ ...d })), tr = new Set(D.flatMap(d => d.tr).map(fold));
    const hit = x => out.find(y => {
      if (x.isbn && y.isbns?.includes(x.isbn)) return true;
      const b = names3(y); if (!names3(x).some(t => b.includes(t))) return false;
      return lastName(x.author) === lastName(y.author) || (x.names || []).some(n => lastName(n) === lastName(y.author)) || (!LATIN.test(x.author) && fold(x.title).length > 6);
    });
    for (const a of A) {
      const h = hit(a);
      if (!h) { const n = a.names.filter(m => !tr.has(fold(m))); out.push({ ...a, author: n.slice(0, a.lang === 'de' ? 1 : 2).join(', ') || a.author }); continue; }
      if (h.from === 'dnb' && a.lang !== 'de' && fold(a.title) !== fold(h.title)) { h.votesEn = Math.max(h.votesEn || 0, a.votes); if (a.lang === 'en') h.titleEn ||= a.title; continue; }
      if (h.votes !== undefined && (h.votes >= a.votes || a.lang !== 'de')) continue;
      const { title, titleEn, author, year, names, ...rest } = a; Object.assign(h, rest); if (year && !(h.year < year)) h.year = year;
    }
    for (const o of O) {
      const h = hit(o); if (!h) { out.push({ ...o }); continue; }
      if (o.enCover && o.img && !h.img) h.enCover = true;
      h.ol ||= o.ol; h.log = Math.max(h.log || 0, o.log || 0); h.img ||= o.img; h.pages ||= o.pages; h.isbn ||= o.isbn; h.genre ||= o.genre; h.stars ||= o.stars;
      if (o.year && !(h.year < o.year)) h.year = o.year;
      const e = o.titleEn || (o.en && fold(o.title) !== fold(h.title) ? o.title : ''); if (e) h.titleEn ||= e;
    }
    return out;
  }
  function rank(list, q) {
    const w = fold(q).split(' ').filter(Boolean), full = fold(q);
    const rows = list.map(x => {
      const who = [x.author, ...(x.names || [])].join(' ');
      return { x, t: names3(x), c: covers(w, `${x.title} ${x.titleEn || ''} ${x.orig || ''} ${who}`), a: covers(w, who), pop: Math.max(Math.log2(1 + (x.votes || 0) + (x.votesEn || 0) / 2) * 6.5, Math.log2(1 + (x.log || 0)) * 5) + Math.log2(1 + (x.eds || 0)) * 3 };
    });
    const byAuthor = rows.filter(r => r.a >= .74).length > 2;
    for (const r of rows) {
      const { x, t } = r, exact = t.includes(full), begins = t.some(s => s.startsWith(full + ' '));
      r.s = r.c * 100 + r.pop + (r.a >= .74 ? 35 : 0) + (byAuthor ? (exact && r.a < .74 && r.pop > 25 ? 45 : 0) : exact ? 45 : begins ? 18 : 0) + (x.img ? 8 : -12) + (x.lang === 'de' || x.from === 'dnb' ? 10 : x.lang === 'xx' ? -60 : x.en && !x.titleEn && byAuthor ? -15 : 0) + Math.max(0, 6 - (x.pos ?? 6));
      if (!LATIN.test(x.title)) r.s -= 40;
    }
    const top = Math.max(0, ...rows.map(r => r.c)), min = Math.min(.72, Math.max(.5, top - .3));
    return { top, list: rows.filter(r => r.c >= min).sort((a, b) => b.s - a.s).map(r => r.x) };
  }
  /* Tolstoi, Tolstoj: gleicher Titel mit ähnlichem Nachnamen ist dasselbe Buch */
  function twins(l) {
    const out = [];
    for (const x of l) {
      const n = lastName(x.author), t = fold(x.title), h = n.length > 4 && out.find(y => { const m = lastName(y.author), max = Math.min(n.length, m.length) > 9 ? 3 : 2; return fold(y.title) === t && m.length > 4 && lev(n, m, max) <= max; });
      if (!h) { out.push({ ...x }); continue; }
      const plainName = a => /^[A-Za-zÄÖÜäöüßéè .,'-]+$/.test(a);
      if (!plainName(h.author) && plainName(x.author)) h.author = x.author;
      for (const k of ['img', 'ol', 'pages', 'isbn', 'genre', 'titleEn', 'orig', 'summary', 'sumSrc', 'stars']) h[k] ||= x[k];
      if (x.year && !(h.year < x.year)) h.year = x.year;
    }
    return out;
  }
  const neat = ({ names, votes, votesEn, link, pos, eds, tr, isbns, from, isEn, log, lang, en, ger, ...x }) => drop(x);

  /* opt.raw: genau so suchen, wie es dasteht. opt.fix: die Schreibweise, nach der stattdessen gesucht wurde. opt.tip: eine andere Schreibweise, die nur angeboten wird. */
  async function searchBooks(q, show, opt) {
    const digits = q.replace(/[\s-]/g, '');
    if (/^\d{9}[\dX]$|^\d{13}$/i.test(digits)) {
      const [o, d] = await Promise.all([olSearch('isbn:' + digits).catch(() => []), dnb('num=' + digits, 5).catch(() => [])]), l = joinBooks([], d, o);
      return l.length ? l.map(neat).slice(0, 5) : googleSearch('isbn:' + digits);
    }
    const w = raws(q).slice(0, 10), text = w.join(' '); if (!w.length) return [];
    let miss = 0;
    /* jede Quelle hat nur begrenzt Zeit, eine langsame hält die anderen nicht auf */
    const lim = (p, ms) => Promise.race([p.catch(() => { miss++; return []; }), new Promise(ok => setTimeout(ok, ms, []))]);
    const exact = l => l.length === 1 ? `tit=${l[0]} or per=${l[0]}` : l.map(v => 'woe=' + v).join(' and ');
    const slow = lim(olSearch(olq(q), { limit: 14 }), 9000), goog = lim(googleSearch(q), 4000), hint = opt.raw ? [] : lim(spell(w), 3000);
    let [a, d] = await Promise.all([lim(apple(text), 4000), lim(dnb(exact(w)), 6000)]), term = q, slow2 = [];
    let r = rank(joinBooks(a, d, []), term);
    const fresh = (old, l) => { const k = x => fold(x.title) + '|' + x.author, seen = new Set(old.map(k)); return old.concat(l.filter(x => !seen.has(k(x)) && seen.add(k(x)))); };
    /* andere Schreibweisen probieren */
    const tried = async () => Promise.all((await hint).slice(0, 2).map(async right => {
      const fixed = right.join(' '), [a2, d2] = await Promise.all([lim(apple(fixed), 4000), lim(dnb(exact(right)), 6000)]), na = fresh(a, a2), nd = fresh(d, d2);
      return { fixed, a: na, d: nd, r: rank(joinBooks(na, nd, []), fixed) };
    }));
    if (r.top >= .97 && r.list.length < 3 && !opt.raw) {
      /* Gibt es die Eingabe genau so, bleibt es dabei. Findet eine andere Schreibweise deutlich mehr, wird sie nur angeboten. */
      const l = await Promise.race([tried(), new Promise(ok => setTimeout(ok, 2000, []))]);
      opt.tip = l.find(t => t.r.top >= .97 && t.r.list.length > 5)?.fixed || '';
    }
    if (r.top < .97) {
      /* sonst die Schreibweise nehmen, die am besten trifft */
      const good = (await tried()).filter(t => t.r.list.length && t.r.top >= .8 && t.r.top > r.top).sort((p, q) => (q.r.top >= .97) - (p.r.top >= .97))[0];
      if (good) { ({ a, d, r } = good); term = good.fixed; opt.fix = term; slow2 = lim(olSearch(olq(term), { limit: 14 }), 9000); }
      if (r.top < .8) {
        /* sonst nur Wortanfang und Wortende vergleichen und Wörter einzeln weglassen */
        const long = w.map((v, i) => [v.length, i]).filter(e => e[0] > 3).sort((x, y) => y[0] - x[0]).slice(0, 3).map(e => e[1]), less = w.length === 1 ? [] : long.map(i => w.filter((_, k) => k !== i)).filter(l => l.some(v => !FILL.has(v)));
        const stem = w.filter(v => !FILL.has(v)).map(v => v.length < 4 ? `woe=${v}` : `(woe=${v.slice(0, Math.max(3, Math.ceil(v.length * .6)))}*${v.length > 7 ? ` or woe=${v.slice(0, 4)}*${v.slice(-4)}` : ''})`).join(' and ');
        const [ds, as] = await Promise.all([Promise.all([stem, ...less.map(exact)].filter(Boolean).map(t => lim(dnb(t, 60), 5000))), Promise.all(less.map(l => lim(apple(l.join(' ')), 4000)))]);
        a = fresh(a, as.flat()); d = fresh(d, ds.flat()); r = rank(joinBooks(a, d, []), q);
      }
    }
    /* erste Treffer sofort zeigen, Beliebtheit und fehlende Cover kommen danach */
    if (r.list.length) show?.(twins(r.list).map(neat).slice(0, 14));
    const need = r.list.slice(0, 45).filter(x => x.isbns?.length && !x.ol), ids = [];
    for (const n of [-1, 0, -2, 1]) for (const x of need) { const v = x.isbns.at(n); if (v) ids.push(v); } // je Titel erst die älteste, dann die neueste Ausgabe
    const head = r.list[0], alt = head && !head.img && (head.titleEn || head.orig);
    /* jede weitere Quelle ergänzt die Liste, sobald sie antwortet */
    const got = [[], [], [], [], [], []];
    const now = () => { r = rank(joinBooks(a, d, got.flat()), term); return twins(r.list).map(neat).slice(0, 14); };
    await Promise.all([
      lim(byTitle(r.list.filter(x => !x.ol && !x.img)), 14000), lim(byIsbn(uniq(ids).slice(0, 56)), 12000), slow, slow2,
      alt ? lim(olSearch(`${olq(alt)} ${lastName(head.author)}`, { limit: 3 }), 8000).then(l => l.map(x => ({ ...x, enCover: true }))) : [], goog,
    ].map((p, k) => Promise.resolve(p).then(l => { if (l.length) { got[k] = l; show?.(now()); } })));
    if (miss > 2 && !r.list.length) throw new Error('Keine Quelle erreichbar');
    return now();
  }
  /* Rechtschreibhilfe: Wikipedia findet Titel und Namen auch mit Tippfehlern. Liefert bis zu drei Schreibweisen, die wahrscheinlichste zuerst.
     1. Artikel, deren Titel ähnlich beginnt, 2. unscharfe Volltextsuche (Wort~), dort zählt, welche Schreibweise in den Treffern am häufigsten steht,
     3. der Vorschlag „Meintest du“ der Volltextsuche. */
  const NOISE = /^(b[uü]ch|buch|roman|h(ö|oe)rbuch|film|serie|staffel)$/;
  const plainAe = t => t.replace(/([aou])e/g, '$1');
  const off = (a, b) => { const x = fold(a), y = fold(b), max = x.length > 6 ? 2 : x.length > 2 ? 1 : 0; return x === y ? 0 : Math.min(lev(x, y, max), lev(plainAe(x), y, max) + .5) <= max ? Math.max(.5, Math.min(lev(x, y, max), lev(plainAe(x), y, max) + .5)) : 9; };
  async function spell(all) {
    const core = all.filter(v => !NOISE.test(v)), w = core.some(v => !FILL.has(v)) ? core : all, text = w.join(' ');
    const words = w.filter(v => !FILL.has(v) && v.length > 1), search = (q, prop) => WP('de', `list=search&srlimit=8&srprop=${prop}&srinfo=suggestion&srsearch=` + encodeURIComponent(q), 2600).catch(() => null);
    const [open, vague, said] = await Promise.all([
      get('https://de.wikipedia.org/w/api.php?action=opensearch&profile=fuzzy&redirects=resolve&limit=8&format=json&origin=*&search=' + encodeURIComponent(text), { timeout: 2600 }).catch(() => null),
      words.length ? search(words.map(v => v.length > 2 && !/\d/.test(v) ? v + '~' : v).join(' '), 'snippet') : null, search(text, ''),
    ]);
    const out = [], add = l => { const t = l.join(' '); if (t && t !== all.join(' ') && !out.some(o => o.join(' ') === t)) out.push(l); };
    /* 1. */
    const near1 = (v, tw) => tw.map((x, i) => [FILL.has(x) && !FILL.has(v) ? 9 : off(v, x), i, x]).filter(e => e[0] < 9 && (e[0] === 0 || v.length > 3 || !FILL.has(v))).sort((p, q) => p[0] - q[0] || p[1] - q[1])[0];
    const titles = (Array.isArray(open?.[1]) ? open[1] : []).map(t => {
      const tw = raws(t.replace(/\(.*?\)/g, '')), hit = w.map(v => near1(v, tw)), miss = w.filter((v, i) => !hit[i] && !FILL.has(v)).length;
      /* kurze Wörter nur ändern, wenn ein anderes Wort des Titels genau passt */
      const shaky = w.some((v, i) => hit[i]?.[0] && fold(v).length < 4) && !w.some((v, i) => hit[i]?.[0] === 0 && !FILL.has(v));
      return miss || shaky ? null : { n: hit.reduce((n, h) => n + (h?.[0] || 0), 0), l: w.map((v, i) => hit[i]?.[2] || v) };
    }).filter(Boolean).sort((p, q) => p.n - q.n);
    if (titles[0]?.n === 0) { add(w); return out; } // richtig geschrieben
    if (titles[0]) add(titles[0].l);
    /* 2. */
    const votes = w.map(() => new Map());
    for (const [i, h] of (vague?.query?.search || []).entries()) {
      const tw = new Set([...raws(h.title), ...[...String(h.snippet || '').matchAll(/searchmatch">([^<]+)</g)].flatMap(m => raws(m[1]))]);
      w.forEach((v, k) => { if (!FILL.has(v)) for (const x of tw) { const d = FILL.has(x) ? 9 : off(v, x); if (d < 9) votes[k].set(x, (votes[k].get(x) || 0) + (1 - d / 10) / (1 + i / 8)); } });
    }
    const best = w.map((v, k) => FILL.has(v) ? v : [...votes[k]].sort((p, q) => q[1] - p[1])[0]?.[0] || '');
    const full = best.every(Boolean); if (full) add(best);
    /* 3. */
    const tip = raws(said?.query?.searchinfo?.suggestion || ''); if (tip.length) add(tip);
    if (!full && best.some(v => v && !FILL.has(v))) add(best.map((v, i) => v || w[i]));
    return out.slice(0, 3);
  }
  /* ein bestimmtes Buch: deutscher Text und Cover von Apple, Angaben von der Nationalbibliothek */
  async function appleOne(x) {
    const last = lastName(x.author), b = fold(x.title), l = await apple(`${x.title} ${last}`);
    return l.filter(y => { const a = fold(y.title); return (a === b || a.startsWith(b + ' ') || b.startsWith(a + ' ')) && y.names.some(n => lastName(n) === last); }).sort((p, q) => (q.lang === 'de') - (p.lang === 'de') || house(q.img) - house(p.img) || q.votes - p.votes)[0];
  }
  /* fehlendes Genre: Apple, sonst die Schlagworte von Open Library. Antwortet Apple nicht, später noch einmal. */
  async function genreFor(x) {
    let bad = null; const one = t => appleOne({ ...x, title: t }).catch(e => { bad = e; return null; });
    if (shopOn()) for (const t of uniq([x.title, headOf(x.title)])) { const f = await one(t); if (f?.genre) return classic(f.genre, x.year) ? 'Klassiker' : f.genre; if (bad) break; }
    const o = (x.ol ? (await olSearch(`key:"${x.ol}"`, { limit: 1 }).catch(e => { bad ||= e; return []; }))[0] : null) || await findBook(x).catch(e => { bad ||= e; return null; });
    if (o?.genre && o.genre !== 'Sachbuch') return o.genre; // das heißt dort nur: keine Schlagworte gefunden, auch bei Romanen
    /* Apple nicht gefragt (am iPhone ohne Zwischenstelle) heißt nicht, dass es kein Genre gibt */
    if (bad || !shopOn()) throw bad || Object.assign(new Error('Apple nicht erreichbar'), { status: 503 });
    return '';
  }
  /* Google zeigt Cover zu einer ISBN auch ohne Schlüssel. Fehlt eins, kommt ein Platzhalter mit immer gleichen Maßen. */
  const EMPTY = ['', '128x184', '128x170', '575x750', '300x391', '400x522', '800x1043'];
  /* '' heißt: kein brauchbares Bild. Ein Fehler heißt: Google war nicht erreichbar, später noch einmal. */
  const measure = u => new Promise((ok, no) => { const i = new Image(), t = setTimeout(() => no(new Error('Google antwortet nicht')), 8000); i.onload = () => { clearTimeout(t); ok(i.naturalHeight > i.naturalWidth && i.naturalWidth > 100 ? i.naturalWidth + 'x' + i.naturalHeight : ''); }; i.onerror = () => { clearTimeout(t); no(new Error('Google nicht erreichbar')); }; i.src = u; });
  const googleMemo = new Map();
  /* zoom=2 gibt es nur in guter Qualität (dann auch groß, siehe large), zoom=1 oft auch bei älteren Ausgaben */
  function googleCover(isbn) {
    const old = googleMemo.get(isbn); if (old) return old;
    const u = z => `https://books.google.com/books/content?vid=ISBN${isbn}&printsec=frontcover&img=1&zoom=${z}&w=400`;
    const p = (async () => !EMPTY.includes(await measure(u(2))) ? u(2) : !EMPTY.includes(await measure(u(1))) ? u(1) : '')();
    googleMemo.set(isbn, p); p.catch(() => googleMemo.delete(isbn)); return p;
  }
  const isGoogle = u => /^https:\/\/books\.google\.com\//.test(u || '');
  /* Apple erlaubt seine Cover nur als Werbung für das jeweilige Buch, deshalb zeigt Stapel sie seit Update 65 nicht mehr. Die Adresse
     bleibt Kennung für das Buch: Oft steckt die ISBN darin, dann ist es bei Google dasselbe Bild. Gefundenes merkt sich das Gerät. */
  const isShop = u => /^https:\/\/is\d-ssl\.mzstatic\.com\//.test(u || '');
  const shopId = u => String(u).split('/v4/')[1]?.split('/')[3] || String(u), DAY = 864e5;
  let picMap = null, picSave = 0;
  const pics = () => { if (!picMap) { try { picMap = new Map(JSON.parse(localStorage.getItem('stapel-cover') || '[]'));
    /* bis Update 84 konnten Bilder von Open Library zu einem anderen Buch gehören, deshalb einmal neu suchen */
    if (localStorage.getItem('stapel-cover-v') !== '2') { for (const [k, v] of [...picMap]) if (/openlibrary/.test(v[0])) picMap.delete(k); localStorage.setItem('stapel-cover', JSON.stringify([...picMap])); localStorage.setItem('stapel-cover-v', '2'); } } catch { picMap ??= new Map(); } } return picMap; };
  function keepPic(id, u) {
    const m = pics(); m.delete(id); m.set(id, [u, Math.floor(Date.now() / DAY)]);
    while (m.size > 900) m.delete(m.keys().next().value);
    clearTimeout(picSave); picSave = setTimeout(() => { try { localStorage.setItem('stapel-cover', JSON.stringify([...m])); } catch {} }, 800);
  }
  /* undefined: noch nicht gesucht, '': es gibt keins. Danach wird zwei Wochen lang nicht wieder gesucht. */
  function picNow(u) { const v = pics().get(shopId(u)); return !v || (!v[0] && Date.now() / DAY - v[1] > 14) ? undefined : v[0]; }
  const picJobs = new Map();
  /* Kennung eines Buchs, dessen Bild erst gesucht werden muss: Apples Adresse, ohne jedes Bild die ISBN oder das Werk. '' heißt: nichts zu suchen. */
  function picKey(x) {
    if (x.type && x.type !== 'book') return '';
    const u = x.cover || x.img || ''; if (u) return isShop(u) ? u : '';
    return x.title && x.author && (x.isbn || x.ol || x.wd) ? 'b:' + (x.isbn || x.ol || x.wd) : '';
  }
  function pic(x) {
    const u = picKey(x), id = shopId(u), now = u ? picNow(u) : ''; if (now !== undefined) return Promise.resolve(now);
    if (!picJobs.has(id)) { const p = findPic(x).then(v => { keepPic(id, v); return v; }).finally(() => picJobs.delete(id)); picJobs.set(id, p); }
    return picJobs.get(id);
  }
  async function findPic(x) {
    let small = '', bad = null; const own = String(x.isbn || '');
    for (const i of uniq([isbnIn(x.cover), isbnIn(x.img), /^9783\d{9}\d$/.test(own) || (x.lang === 'en' && /^\d{13}$/.test(own)) ? own : ''])) {
      const u = await googleCover(i).catch(e => { bad = e; return ''; }); if (/zoom=2/.test(u)) return u; small ||= u;
    }
    const l = await coverChoices(x, true).catch(e => { bad = e; return []; });
    const best = l.find(u => /zoom=2/.test(u)) || small || l[0] || ''; if (!best && bad) throw bad;
    return best;
  }
  /* bekannte Verlage an der ISBN erkennen: Bei Klassikern gibt es sonst vor allem Billigausgaben im Selbstverlag */
  const HOUSE = /^9783(423|596|10|518|458|15|257|499|498|492|442|453|328|446|462|8321|8333|7466|351|8412|548|550|8437|426|404|7857|7517|7325|7306|86647|608|551|406|0369|630|641|7645|7341|455|311|7175|86820|86150|8218|8270|649|7891|401|473|570|7415|60239|7152|89667|95614|7160|293|88747|312|552|7017|85787|86532)/;
  const isbnIn = u => /97[89]\d{10}/.exec(String(u || ''))?.[0] || '', house = u => HOUSE.test(isbnIn(u)) ? 1 : 0;
  /* alle Cover, die sich zu einem Buch finden lassen: Google, dann Open Library mit deutschen Ausgaben zuerst. first: Findet Google etwas, reicht das. */
  async function coverChoices(x, first = false) {
    const last = lastName(x.author), b = fold(x.title), fits = t => { const a = fold(t); return a === b || a.startsWith(b + ' ') || b.startsWith(a + ' '); };
    /* bad zählt Quellen, die nicht geantwortet haben: Dann heißt „nichts gefunden“ nicht, dass es kein Cover gibt */
    let bad = 0; const oops = () => { bad++; return []; }, oops0 = () => { bad++; return ''; };
    const goog = (async () => {
      const l = raws(String(x.author || '').split(',')[0]).pop(), t = raws(x.title);
      const d = l && t.length ? await dnb([...t.map(v => 'tit=' + v), 'per=' + l].join(' and '), 100, true).catch(oops) : [];
      const n = uniq([isbnIn(x.cover), isbnIn(x.img), x.isbn, ...d.filter(y => fits(y.title)).flatMap(y => y.isbns)]).filter(v => /^\d{13}$/.test(v)).sort((p, q) => house(q) - house(p)).slice(0, 12);
      return (await Promise.all(n.map(v => googleCover(v).catch(oops0)))).filter(Boolean).sort((p, q) => house(q) - house(p) || /zoom=2/.test(q) - /zoom=2/.test(p)); // bekannte Verlage, dann scharfe zuerst
    })().catch(() => []);
    if (first) { const l = await goog; if (l[0]) return l; }
    const ol = (async () => {
      const works = uniq([x.ol, ...(await olSearch(`${olq(x.title)} ${olq(last)}`, { limit: 3 }).catch(oops)).filter(y => sameWho(y.author, x.author) && (fits(y.title) || (x.titleEn && kt(x.titleEn) && [y.title, y.titleEn].some(t => kt(t) === kt(x.titleEn))))).map(y => y.ol)]).slice(0, 2);
      const e = (await Promise.all(works.map(k => get(`${OL}${k}/editions.json?limit=80`).then(r => r.entries || []).catch(oops)))).flat().filter(v => v.covers?.[0] > 0);
      const de = v => v.languages?.some(l => /ger$/.test(l.key)) || [...(v.isbn_13 || []), ...(v.isbn_10 || [])].some(n => /^(978)?3\d{8}[\dX]$/.test(n));
      return uniq([...e.filter(de), ...e.filter(v => !de(v))].map(v => v.covers[0])).slice(0, 12).map(olCover);
    })().catch(() => []);
    const [g, o] = await Promise.all([goog, ol]), all = uniq([...g, ...o]);
    if (first && !all.length && bad) throw new Error('Quelle nicht erreichbar');
    return all;
  }
  /* Titel ohne Untertitel. Die Nationalbibliothek liefert ihn hier immer ohne, gesucht wird aber mit allen Wörtern des ganzen Titels,
     deshalb trifft der Vergleich trotzdem den richtigen Band. */
  const bare = t => fold(String(t || '').split(/\s*:\s+|\s+[-\u2013\u2014]\s+|\.\s+(?=[A-ZÄÖÜ])/)[0]);
  async function dnbOne(x) {
    const l = raws(String(x.author || '').split(',')[0]).pop(), t = raws(x.title); if (!l || !t.length) return;
    return (await dnb([...t.map(v => 'tit=' + v), 'per=' + l].join(' and '), 20)).find((y, i, a) => fold(y.title) === fold(x.title) || (!a.some(z => fold(z.title) === fold(x.title)) && bare(y.title) === bare(x.title)));
  }
  /* nur die Seitenzahl: Nationalbibliothek, dann Open Library, dann Google. undefined heißt: niemand kennt sie. */
  async function pagesOf(x) {
    let bad = 0; const ok = n => n > 20 && n < 5000 ? n : 0, no = () => { bad++; };
    return ok((await dnbOne(x).catch(no))?.pages) || ok((await findBook(x).catch(no))?.pages) || ok((await google(x).catch(() => null))?.pages) || (bad ? Promise.reject(new Error('Quelle nicht erreichbar')) : undefined);
  }
  async function findBook(x) {
    if (x.isbn) { const r = await olSearch('isbn:' + x.isbn, { limit: 1 }).catch(() => []); if (r[0]) return r[0]; }
    const last = String(x.author || '').split(',')[0].trim().split(' ').pop();
    for (const t of uniq([x.title, x.titleEn, x.orig])) {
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

  /* Bücher mit englischem Titel, etwa aus dem Goodreads-Import: den deutschen Titel suchen.
     Wikidata kennt Klassiker und Bekanntes, die Nationalbibliothek nennt zu Übersetzungen den Originaltitel. */
  async function deTitle(x) {
    const main = String(x.title).split(/:\s/)[0].trim(), k = fold(main), last = lastName(x.author); if (!k || !last) return null;
    const alike = n => { const m = lastName(n); return m === last || (m.length > 4 && last.length > 4 && lev(m, last, 3) <= (Math.min(m.length, last.length) > 7 ? 3 : 2)); };
    const W = 'https://www.wikidata.org/w/api.php?format=json&origin=*&', ent = (ids, p) => get(`${W}action=wbgetentities&props=${p}&languages=de|en&ids=${ids.join('|')}`).then(r => r.entities || {});
    const ids = ((await get(`${W}action=wbsearchentities&type=item&language=en&uselang=en&limit=7&search=${encodeURIComponent(main)}`)).search || []).map(e => e.id);
    if (ids.length) {
      const e = await ent(ids, 'labels|claims');
      const c = ids.map(i => ({ de: e[i]?.labels?.de?.value, en: e[i]?.labels?.en?.value, by: (e[i]?.claims?.P50 || []).map(p => p.mainsnak?.datavalue?.value?.id).filter(Boolean) })).filter(v => v.by.length && v.de && fold(v.en) === k);
      if (c.length) {
        const a = await ent(uniq(c.flatMap(v => v.by)).slice(0, 40), 'labels');
        const hit = c.find(v => v.by.some(i => ['en', 'de'].some(g => a[i]?.labels?.[g] && alike(a[i].labels[g].value))));
        if (hit) return fold(hit.de) === k || !LATIN.test(hit.de) ? null : { title: hit.de, titleEn: hit.en };
      }
    }
    const d = await dnb([...raws(main).map(v => 'tit=' + v), 'per=' + raws(String(x.author).split(',')[0]).pop()].join(' and '), 40);
    if (d.some(y => fold(y.title) === k)) return null; // so heißt es auch auf Deutsch
    const hit = d.filter(y => y.orig && fold(y.orig) === k).sort((p, q) => q.eds - p.eds || p.title.length - q.title.length)[0];
    return hit ? { title: hit.title, titleEn: main } : null;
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
    const v = (b.items || []).map(i => i.volumeInfo).find(i => i.description?.length > 150 && german(i.description));
    return v && { text: v.description.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''), url: v.infoLink?.replace(/^http:/, 'https:'), pages: v.pageCount };
  }
  const english = t => (String(t).match(/\b(the|and|is|of|with|his|her|to|in|that)\b/gi) || []).length > Math.max(2, String(t).split(' ').length / 14);
  /* deutscher Text? Es zählt die Sprache mit den meisten kleinen Wörtern. Früher reichte ein einziges „den“, das es auch im Schwedischen
     und Türkischen gibt, so kamen fremde Ausgaben unter „Neu für dich“. */
  const TONGUE = ['der|die|das|und|ist|ein|eine|einen|einer|einem|nicht|mit|von|dem|des|sich|auf|für|im|zu|wird|als|auch|sie|er|aus|nach', 'the|and|is|of|a|with|his|her|to|in|that|for', 'och|att|som|är|på|ett|en|för|av|hon|han|inte|det|till|sig', 'og|er|som|på|et|en|av|af|hun|han|ikke|det|til|seg|sig', 've|bir|bu|için|ile|çok|daha|olan|gibi|kadar|onun|ne', 'ja|on|että|hän|oli|ei|joka|kun|mutta|hänen|se', 'de|het|een|en|van|is|zijn|niet|haar|dat|met|op', 'le|la|les|et|une|un|des|est|dans|que|qui|pour|il|elle', 'el|la|los|las|y|una|un|que|de|en|con|su|por|es', 'il|la|di|e|che|un|una|per|con|non|del|si|è', 'i|w|na|z|że|się|nie|do|jest|to|jego|jej'].map(w => new Set(w.split('|')));
  const deutsch = t => { const w = String(t || '').toLowerCase().split(/[^\p{L}]+/u).slice(0, 220), n = TONGUE.map(l => w.filter(v => l.has(v)).length); return n[0] > 1 && n.slice(1).every(v => v < n[0]); };
  /* Buchstaben, die es in deutschen Buchtiteln nicht gibt */
  const foreign = t => /[åøæşğıİłśżźńřőűõãșțđ]/i.test(String(t || '').normalize('NFC'));
  const german = t => (String(t).match(/\b(der|die|das|und|ist|ein|eine|nicht|mit|von|den|sich)\b/gi) || []).length > (String(t).match(/\b(the|and|is|of|a|with|his|her|to)\b/gi) || []).length;

  /* Inhaltstext gezielt suchen, wenn einer fehlt oder nur ein kurzer Lexikonsatz da ist.
     Untertitel stören bei der Suche, deshalb zählt nur der Haupttitel. Die Klappentexte der Nationalbibliothek darf eine
     Webseite nicht auslesen, aber verlinken. */
  const headOf = t => String(t || '').split(/\s*:\s|\s+[—–]\s+/)[0].replace(/\s*\([^()]*\)\s*$/, '').trim();
  const fitsTo = b => t => { const a = fold(t); return a === b || a.startsWith(b + ' ') || (a.length > 3 && b.startsWith(a + ' ')); };
  async function blurb(x) {
    const l = raws(String(x.author || '').split(',')[0]).pop(), t = raws(headOf(x.title)), fits = fitsTo(fold(headOf(x.title))); if (!l || !t.length) return;
    const u = 'https://services.dnb.de/sru/dnb?version=1.1&operation=searchRetrieve&recordSchema=MARC21-xml&maximumRecords=50&query=' + encodeURIComponent(`(${[...t.map(v => 'tit=' + v), 'per=' + l].join(' and ')}) and mat=books and spr=ger`);
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 9000);
    let xml; try { const r = await fetch(u, { signal: ctl.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); xml = new DOMParser().parseFromString(await r.text(), 'text/xml'); } finally { clearTimeout(timer); }
    const out = [];
    for (const r of xml.getElementsByTagNameNS('*', 'recordData')) {
      const f = [...r.getElementsByTagNameNS('*', 'datafield')], of = (n, c) => f.filter(e => e.getAttribute('tag') === n).map(e => [...e.children].filter(v => v.getAttribute('code') === c).map(v => v.textContent).join(' '));
      const title = (of('245', 'a')[0] || '').replace(/[\u0098\u009c]/g, '').trim(), isbn = (of('020', 'a')[0] || '').replace(/-/g, '');
      const link = f.filter(e => e.getAttribute('tag') === '856' && /Inhaltstext/.test(e.textContent)).map(e => [...e.children].find(v => v.getAttribute('code') === 'u')?.textContent)[0];
      if (/^https?:\/\//.test(link || '') && fits(title) && !JUNK.test(title + ' ' + of('245', 'b')[0])) out.push({ link: link.replace(/^http:/, 'https:'), s: (fold(title) === fold(headOf(x.title)) ? 2 : 0) + (HOUSE.test(isbn) ? 1 : 0) });
    }
    return out.sort((a, b) => b.s - a.s)[0]?.link;
  }
  async function bookText(x) {
    const main = headOf(x.title), last = lastName(x.author), y = { ...x, title: main }, fits = fitsTo(fold(main));
    const shop = (async () => {
      const ok = l => l.filter(v => v.summary && fits(v.title) && !JUNK.test(v.title) && v.names.some(n => lastName(n) === last)).sort((p, q) => (q.lang === 'de') - (p.lang === 'de') || q.votes - p.votes);
      const a = ok(await apple(`${main} ${last}`)); if (a[0]?.lang === 'de') return a[0];
      return ok(await apple(main))[0] || a[0];
    })();
    const ol = (async () => {
      const k = x.ol || (await findBook(y))?.ol; if (!k) return;
      const [w, e] = await Promise.all([get(OL + k + '.json').catch(() => null), get(`${OL}${k}/editions.json?limit=80`).then(r => r.entries || []).catch(() => [])]);
      const t = [w, ...e].map(v => v && (typeof v.description === 'string' ? v.description : v.description?.value)).filter(v => v?.length > 80).map(v => v.split(/\n-{3,}|\n\s*\(\[source|\n\[1\]/i)[0].trim());
      const de = t.filter(german).sort((p, q) => q.length - p.length)[0], text = de || t[0];
      return text && { text, de: !!de, name: 'Open Library', url: OL + k };
    })();
    const all = await Promise.allSettled([shop, ol, wiki(y), blurb(x), x.tg ? null : google(y)]), [a, o, w, link, g] = all.map(r => r.value);
    const c = [g?.text && german(g.text) && { ...g, name: 'Google Books' }, a?.lang === 'de' && { text: a.summary, ...a.sumSrc }, o?.de && o, w?.text && { ...w, name: 'Wikipedia (CC BY-SA)' }].find(Boolean); // nie Englisch
    /* nichts gefunden, aber eine Quelle war nicht erreichbar: später noch einmal */
    if (!c && !link && all.some(r => r.status === 'rejected')) throw Object.assign(new Error('Quelle nicht erreichbar'), { gda: !!keys.google && !x.tg && all[4].status === 'fulfilled' });
    return drop({ again: all[0].status === 'rejected' || undefined, gaus: (keys.google && all[4].status === 'rejected') || undefined, blurb: link, ...(c ? { summary: c.text.slice(0, 2500), sumSrc: { name: c.name, url: c.url } } : {}) });
  }

  /* alle Bücher eines Autors auf Deutsch, die beliebtesten zuerst. Open Library kennt Autoren unter mehreren Schreibweisen,
     deshalb läuft die Suche dort über die Kennung der Person. */
  async function byAuthor(name, ol) {
    const w = raws(name), last = lastName(name), first = fold(name).split(' ')[0]; let miss = 0;
    const lim = (p, ms, e = []) => Promise.race([p.catch(() => { miss++; return e; }), new Promise(ok => setTimeout(ok, ms, e))]);
    const me = n => { const f = fold(n).split(' '); return f.at(-1) === last && (f.length < 2 || f[0][0] === first[0]); };
    const mine = l => l.filter(x => x.lang !== 'xx' && (x.names || String(x.author).split(', ')).slice(0, 2).some(me));
    const works = (async () => {
      let k = ol && (await lim(get(OL + ol + '.json'), 5000, null))?.authors?.[0]?.author?.key?.split('/').pop();
      if (!k) k = (await get(OL + '/search/authors.json?limit=5&q=' + encodeURIComponent(name))).docs?.filter(v => [v.name, ...(v.alternate_names || [])].some(me)).sort((p, q) => (q.work_count || 0) - (p.work_count || 0))[0]?.key;
      return olSearch(k ? 'author_key:' + k : `author:"${olq(name)}"`, { sort: 'readinglog', limit: 60 });
    })();
    works.catch(() => {});
    const [a, d] = (await Promise.all([lim(apple(w.join(' ')), 6000), lim(dnb(w.map(v => 'per=' + v).join(' and '), 100), 9000)])).map(mine), ids = [];
    for (const n of [-1, 0, -2, 1]) for (const x of joinBooks(a, d, [])) { const v = x.isbns?.at(n); if (v) ids.push(v); }
    const [o, i] = await Promise.all([lim(works, 14000), lim(byIsbn(uniq(ids).slice(0, 80)), 14000)]);
    const pop = x => Math.max(Math.log2(1 + (x.votes || 0) + (x.votesEn || 0) / 2) * 6.5, Math.log2(1 + (x.log || 0)) * 5) + Math.log2(1 + (x.eds || 0)) * 3;
    const all = twins(joinBooks(a, d, [...i, ...o].map(x => LATIN.test(x.author) ? x : { ...x, author: name })).filter(x => LATIN.test(x.title) && !JUNK.test(x.title) && pop(x) > 0).sort((p, q) => pop(q) - pop(p)));
    const de = all.filter(x => x.from === 'dnb' || x.lang === 'de' || x.ger), seen = new Set();
    if (!all.length && miss) throw new Error('Keine Quelle erreichbar');
    return (de.length > 2 ? de : all).filter(x => { const k = fold(headOf(x.title)); return !seen.has(k) && seen.add(k); }).slice(0, 60).map(neat);
  }

  async function bookDetails(x) {
    let y = x, p = {};
    const shop = x.sumSrc?.name === 'Apple Books' && x.summary, take = f => { if (f) { p = { ...p, ...merge(y, f) }; y = { ...y, ...p }; } };
    const [nb, ap] = await Promise.all([x.full && x.pages ? null : dnbOne(x).catch(() => null), shop && x.img && !x.enCover && x.genre ? null : appleOne(x).catch(() => null)]);
    if (ap?.lang === 'de' && ap.img && (!x.img || x.enCover)) { p.img = ap.img; p.enCover = false; y = { ...y, img: ap.img }; }
    if (nb?.author && !x.full && lastName(nb.author) === lastName(x.author)) p.author = nb.author;
    if (nb?.orig) y = { ...y, orig: nb.orig };
    take(ap && { ...ap, year: undefined }); take(nb && { ...nb, year: undefined });
    if (!y.ol || !y.img) { const f = await findBook(y).catch(() => null) || (nb?.isbns.length ? (await byIsbn(nb.isbns.slice(0, 6)))[0] : null); take(f); if (f?.year && !x.full && f.year < x.year) p.year = f.year; }
    if (!y.year) { const n = Math.min(nb?.year || 9999, ap?.year || 9999); if (n < 9999) p.year = n; }
    const store = shop ? { text: x.summary, ...x.sumSrc } : ap?.lang === 'de' && ap.summary ? { text: ap.summary, ...ap.sumSrc } : null;
    const [w, g, o] = await Promise.all([wiki(y).catch(() => null), google(y).catch(() => null), y.ol ? get(OL + y.ol + '.json').catch(() => null) : null]);
    const od = typeof o?.description === 'string' ? o.description : o?.description?.value;
    const olText = od && od.split(/\n-{3,}|\n\s*\(\[source|\n\[1\]/i)[0].trim();
    const src = g?.text && german(g.text) ? { text: g.text, name: 'Google Books', url: g.url } : store ? store : olText && german(olText) ? { text: olText, name: 'Open Library', url: OL + y.ol } : w?.text ? { text: w.text, name: 'Wikipedia (CC BY-SA)', url: w.url } : null; // nie Englisch
    if (!store && !(g?.text && german(g.text)) && !(olText && german(olText))) p.blurb = await blurb(y).catch(() => undefined);
    drop(p);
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
    if (!x.titleEn) { if (f.titleEn && kt(x.title) === kt(f.titleEn)) { p.title = f.title; p.titleEn = f.titleEn; } else { const e = f.titleEn || (x.orig && f.en && kt(f.title) === kt(x.orig) ? f.title : ''); const t = kt(e) !== kt(x.title) && e || ''; if (t) p.titleEn = t; } } // leer lassen zählt nicht als Fund
    return p;
  }

  const DULL = /^fiction|fiction$|, fiction|reading level|large type|bestseller|general$|language materials|accessible|daisy|translations|literature|^roman|nyt:|book$|books$|novels?$|^children|juvenile|-- |series:|stories$| & |^amerikan|^(europe|england|london|germany|france|united states|new york)/i;
  /* ---- Ähnliche Bücher ---- Wikipedia findet Artikel mit verwandtem Inhalt (deutsch und englisch), Wikidata liefert deutsche
     Titel und Autoren, Open Library Cover und Beliebtheit. Gemeinsame Schlagwörter allein führten zu beliebigen Treffern. */
  const WP = (l, q, timeout = 9000) => get(`https://${l}.wikipedia.org/w/api.php?format=json&origin=*&action=query&${q}`, { timeout });
  const sparql = q => get('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { timeout: 20000 }).then(b => b.results?.bindings || []);
  const HEUTE = 'incategory:"Literarisches Werk" incategory:"Literatur (21. Jahrhundert)"';
  /* Genre als Kategorie der deutschen Wikipedia */
  const FACH = { Fantasy: 'incategory:"Fantasyliteratur"', 'Krimi und Thriller': 'incategory:"Kriminalliteratur|Kriminalroman|Thriller (Literatur)"', 'Science-Fiction': 'incategory:"Science-Fiction-Literatur"', Horror: 'incategory:"Horrorliteratur"', 'Historischer Roman': 'incategory:"Historischer Roman"', Jugendbuch: 'incategory:"Jugendliteratur"', Kinderbuch: 'incategory:"Kinderliteratur"', Biografie: 'incategory:"Autobiografie|Biografie|Memoiren"', ...Object.fromEntries(['Sachbuch', 'Geschichte und Politik', 'Wissenschaft und Technik', 'Wirtschaft', 'Psychologie und Ratgeber'].map(g => [g, 'deepcat:"Sachliteratur"'])) };
  /* und umgekehrt aus den Kategorien eines Artikels, das erste passende zählt */
  const KATS = [['Comic und Manga', /manga|comic|anime|light novel/i], ['Lyrik und Drama', /gedicht|lyrik|drama$|theaterst/i], ['Krimi und Thriller', /kriminal|thriller/i], ['Fantasy', /fantasy/i], ['Science-Fiction', /science-fiction|dystopie/i], ['Horror', /horror/i], ['Historischer Roman', /historischer roman/i], ['Liebesroman', /liebesroman/i], ['Roman', /entwicklungsroman|autofiktion/i],
    ['Kinderbuch', /kinderliteratur|kinderbuch|bilderbuch|märchen/i], ['Jugendbuch', /jugendliteratur|jugendroman/i], ['Biografie', /autobiogra|^biogra|memoiren|reiseliteratur/i], ['Roman', /^roman, epik$|erzählung|novelle/i], ['Geschichte und Politik', /sachliteratur \((politik|geschichte)|politisches buch|zeitgeschicht|geschichtsschreibung|gesamtdarstellung/i], ['Wirtschaft', /wirtschaft|ökonom/i], ['Psychologie und Ratgeber', /psycholog|ratgeber/i], ['Wissenschaft und Technik', /wissenschaft/i], ['Sachbuch', /sachliteratur|essay/i]];
  /* Zu Artikeln der deutschen Wikipedia: v Aufrufe in den letzten 30 Tagen, v0 in den 30 davor, g Genre, weg: kein einzelnes Buch.
     Die Aufrufe sind ein guter Anhalt dafür, was hierzulande bekannt ist. Beides sind freie Daten. */
  /* deutscher Titel: der Artikel heißt meist wie das Buch, nur Zusätze wie „(Roman)“ oder „. Gereon Raths erster Fall“ fallen weg */
  function wikiTitle(e) {
    const t = String(e.wt || '').replace(/ \([^()]*\)$/, ''); if (!t) return e.de || e.en;
    return e.de && t.startsWith(e.de) && /^\. /.test(t.slice(e.de.length)) ? e.de : t;
  }
  async function wikiMeta(titles, nurRuhm = false) {
    const m = new Map(titles.map(t => [t, { k: [] }])), sum = l => l.reduce((s, n) => s + (n || 0), 0);
    const all = async (size, prop, next, take) => {
      const by = []; for (let i = 0; i < titles.length; i += size) by.push(titles.slice(i, i + size));
      await Promise.all([0, 1, 2].map(async () => { for (let g; (g = by.shift());) for (let n = 0, c = ''; n < 8; n++) {
        const b = await WP('de', prop + '&titles=' + encodeURIComponent(g.join('|')) + c).catch(() => null); if (!b) break;
        for (const p of Object.values(b.query?.pages || {})) { const e = m.get(p.title); if (e) take(e, p); }
        if (!b.continue?.[next]) break; c = `&${next}=${encodeURIComponent(b.continue[next])}`;
      } }));
    };
    await Promise.all([
      all(25, 'prop=pageviews&pvipdays=60', 'pvipcontinue', (e, p) => { if (p.pageviews) { const l = Object.values(p.pageviews); e.v = sum(l.slice(-30)); e.v0 = sum(l.slice(0, -30)); } }),
      nurRuhm ? 0 : all(40, 'prop=categories&cllimit=500&clshow=!hidden', 'clcontinue', (e, p) => { for (const c of p.categories || []) e.k.push(c.title.replace(/^[^:]+:/, '')); }),
    ]);
    for (const [t, e] of m) {
      if (e.k.length) { e.g = KATS.find(([, re]) => e.k.some(c => re.test(c)))?.[0]; e.weg = !e.k.some(c => c === 'Literarisches Werk' || /^Sachliteratur/.test(c)) || e.k.some(c => /anthologie/i.test(c)) || (e.k.some(c => /^(Buchreihe|Romanzyklus|Roman-?Reihe|Literarischer Zyklus)/i.test(c)) && !e.k.includes('Roman, Epik')) || undefined; }
      delete e.k; m.set(t, drop(e));
    }
    return m;
  }
  async function wikiLike(x) {
    let qid = (await wiki(x).catch(() => null))?.qid;
    if (!qid) {
      const last = lastName(x.author), t = [x.titleEn, x.title].filter(Boolean);
      for (const n of t) {
        const p = Object.values((await WP('en', 'prop=extracts|pageprops&exintro=1&explaintext=1&generator=search&gsrlimit=4&gsrsearch=' + encodeURIComponent(`${n} ${x.author || ''}`)).catch(() => ({}))).query?.pages || {}).sort((a, b) => a.index - b.index)
          .find(p => { const h = kt(p.title.replace(/\(.*?\)/, '')); return h === kt(n) && fold(p.extract).includes(last); });
        if (p) { qid = p.pageprops?.wikibase_item; break; }
      }
    }
    if (!qid) return [];
    const links = (await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${qid}&props=sitelinks&sitefilter=dewiki|enwiki&format=json&origin=*`)).entities?.[qid]?.sitelinks || {};
    const like = (l, t, f) => t ? WP(l, 'prop=pageprops&ppprop=wikibase_item&generator=search&gsrnamespace=0&gsrlimit=36&gsrsearch=' + encodeURIComponent(`morelikethis:"${t}" ${f}`)).then(b => Object.values(b.query?.pages || {}).sort((p, q) => p.index - q.index).map(p => p.pageprops?.wikibase_item).filter(Boolean)).catch(() => []) : [];
    /* Genre vom Buch, sonst aus dem eigenen Artikel. Gesucht wird vor allem im selben Genre und zu neueren Büchern unter Neuerem: In allen
       Artikeln gesucht landen Klassiker vorn, die nur dieselben Wörter benutzen. Dazu kommen bekannte Bücher des Genres als Auffüller. */
    const own = links.dewiki ? (await wikiMeta([links.dewiki.title]).catch(() => new Map())).get(links.dewiki.title)?.g || '' : '';
    const gen = x.genre && x.genre !== 'Sachbuch' ? x.genre : own || x.genre || '', base = x.year > 1994 ? HEUTE : 'incategory:"Literarisches Werk"', kat = FACH[gen] || (PLAIN.has(gen) ? 'incategory:"Roman, Epik"' : '');
    const [de, en, same, free, top] = await Promise.all([like('de', links.dewiki?.title, 'incategory:"Literarisches Werk|Sachliteratur|Comic"'), like('en', links.enwiki?.title, 'hastemplate:"Infobox book"'),
      FACH[gen] ? like('de', links.dewiki?.title, base + ' ' + FACH[gen]) : [], like('de', links.dewiki?.title, base),
      kat ? WP('de', 'prop=pageprops&ppprop=wikibase_item&generator=search&gsrnamespace=0&gsrlimit=40&gsrqiprofile=popular_inclinks_pv&gsrsearch=' + encodeURIComponent(base + ' ' + kat)).then(b => Object.values(b.query?.pages || {}).sort((p, q) => p.index - q.index).map(p => p.pageprops?.wikibase_item).filter(Boolean)).catch(() => []) : []]);
    const main = same.length > 7 ? same : free;
    const rank = new Map(), add = (l, w) => l.forEach((q, i) => rank.set(q, (rank.get(q) || 0) + w / (1 + i / 9)));
    add(main, 1); if (main === same) add(free, .35); add(de, .35); add(en, main.length > 9 ? .6 : 1);
    top.forEach((q, i) => rank.set(q, (rank.get(q) || 0) + (NONFIC.includes(gen) ? .1 : .22) / (1 + i / 25))); rank.delete(qid);
    const l = (await wikiItems([...rank.keys()])).map(e => ({ ...e, r: rank.get(e.id) })).sort((p, q) => q.r - p.r);
    const m = await wikiMeta(l.filter(e => e.wt).slice(0, 60).map(e => e.wt)).catch(() => new Map());
    return Object.assign(l.map(e => ({ ...e, ...m.get(e.wt) })).filter(e => !e.weg), { own: gen });
  }
  /* Bücher aus Wikidata: Titel, Autoren, Jahr, Artikel und Kennung bei Open Library. Reihen fallen weg. */
  async function wikiItems(ids) {
    if (!ids.length) return [];
    const by = {};
    for (const r of await sparql(`SELECT ?i ?n ?de ?en ?ol ?w ?a (YEAR(?d) AS ?y) WHERE { VALUES ?i {${ids.map(i => 'wd:' + i).join(' ')}} ?i wikibase:sitelinks ?n; wdt:P50 ?p. FILTER NOT EXISTS{?i wdt:P527 []} OPTIONAL{?p rdfs:label ?ad FILTER(LANG(?ad)="de")} OPTIONAL{?p rdfs:label ?ae FILTER(LANG(?ae)="en")} BIND(COALESCE(?ad,?ae) AS ?a) OPTIONAL{?i rdfs:label ?de FILTER(LANG(?de)="de")} OPTIONAL{?i rdfs:label ?en FILTER(LANG(?en)="en")} OPTIONAL{?i wdt:P648 ?ol} OPTIONAL{?i wdt:P577 ?d} OPTIONAL{?w schema:about ?i; schema:isPartOf <https://de.wikipedia.org/>} }`)) {
      const id = r.i.value.split('/').pop(), e = by[id] ??= { id, n: +r.n.value, de: r.de?.value, en: r.en?.value, art: !!r.w, wt: r.w && decodeURIComponent(r.w.value.split('/wiki/')[1] || '').replace(/_/g, ' '), who: [], year: 9999 };
      if (/^OL\d+W$/.test(r.ol?.value || '')) e.ol = '/works/' + r.ol.value;
      if (r.a?.value && !e.who.includes(r.a.value)) e.who.push(r.a.value);
      if (+r.y?.value) e.year = Math.min(e.year, +r.y.value);
    }
    return Object.values(by).filter(e => (e.de || e.en) && e.who.length);
  }
  /* Genres, bei denen ein anderes sofort auffällt */
  const SHARP = new Set(['Krimi und Thriller', 'Science-Fiction', 'Fantasy', 'Horror', 'Liebesroman', 'Kinderbuch', 'Comic und Manga', 'Historischer Roman', 'Lyrik und Drama']);
  async function similarBooks(x) {
    const l = await wikiLike(x), art = l.own; l.splice(44);
    if ((!x.genre || x.genre === 'Sachbuch') && art) x = { ...x, genre: art };
    const known = l.filter(e => e.ol).map(e => `key:"${e.ol}"`), rest = l.filter(e => !e.ol && !e.g).slice(0, 8).map(e => `(title:"${olq(e.en || e.de)}" AND author:"${olq(e.who[0])}")`);
    /* nacheinander: Open Library lehnt gleichzeitige Abfragen oft ab */
    const ask = async q => { for (let i = 0; i < 2 && q.length; i++) try { return await olSearch(q.join(' OR '), { limit: 60, subj: true }); } catch { await new Promise(r => setTimeout(r, 1500)); } return []; };
    const docs = await ask(known.concat(known.length && x.ol ? `key:"${x.ol}"` : [])); docs.push(...await Promise.race([ask(rest), new Promise(r => setTimeout(r, 5000, []))]));
    if (known.length && !docs.length) throw Object.assign(new Error('Open Library antwortet nicht'), { status: 503 });
    const doc = e => docs.find(d => d.ol === e.ol) || docs.find(d => lastName(d.author) === lastName(e.who[0]) && [d.title, d.titleEn].some(t => t && [e.de, e.en].some(n => n && kt(n) === kt(t))));
    const dry = NONFIC.includes(x.genre), kid = g => /^(Kinder|Jugend)buch$/.test(g);
    /* gemeinsame, möglichst seltene Schlagwörter */
    const mine = docs.find(d => d.ol === x.ol) || (l.length ? (await olSearch(olq(`${x.titleEn || x.title} ${String(x.author || '').split(',')[0]}`), { limit: 1, subj: true }).catch(() => []))[0] : null);
    const bag = d => new Set((d?.subj || []).map(fold).filter(t => t && !DULL.test(t))), own = bag(mine), df = {}; for (const d of docs) for (const t of bag(d)) df[t] = (df[t] || 0) + 1;
    const near = d => { let v = 0; for (const t of bag(d)) if (own.has(t)) v += 1 / Math.sqrt(df[t] || 1); return Math.min(v / 1.5, 1); };
    const scored = l.map(e => {
      const d = doc(e), year = e.year < 9999 ? e.year : d?.year, g = e.g || d?.genre || '';
      if (!e.art && !d?.ger && !(e.de && e.en && kt(e.de) !== kt(e.en))) return null; // auf Deutsch nicht zu finden
      /* Sachbuch und Erzähltes nie mischen. Bei Open Library heißt „Sachbuch“ oft nur: keine Schlagworte. */
      if (x.genre && (dry ? !NONFIC.includes(g) : NONFIC.includes(g) && g !== 'Sachbuch')) return null;
      const s = e.r * 3.2 + Math.min(Math.log2(1 + e.n) / 10, .5) + (e.v ? Math.max(0, Math.min((Math.log10(1 + e.v) - 1.3) / 1.7, 1)) : Math.min(Math.log10(1 + (d?.log || 0)) / 8, .4)) + (g && g === x.genre ? .5 : 0) - (g && NONFIC.includes(g) !== dry ? 1.2 : 0) - (g && kid(g) && !kid(x.genre) ? 1 : 0) - (SHARP.has(g) && SHARP.has(x.genre) && g !== x.genre ? .9 : 0) - (PLAIN.has(x.genre) && ODD.has(g) ? .6 : 0) - (e.g && fern(x.genre, g) ? 1.3 : 0) - ((g === 'Comic und Manga' || /manga/i.test(e.de + e.en)) && !/Comic/.test(x.genre) ? 2.5 : 0) - (x.year && year ? Math.min(Math.abs(year - x.year) / 45, 1) * 1.5 : .4) - (d?.img || e.wt ? 0 : .7) + 1.4 * near(d);
      const title = e.wt ? wikiTitle(e) : e.de || d?.title || e.en;
      return drop({ type: 'book', ol: d?.ol || e.ol, title, titleEn: e.en && kt(e.en) !== kt(title) && LATIN.test(e.en) ? e.en : '', author: e.who.slice(0, 2).join(', '), year, pages: d?.pages, genre: g, img: d?.img, isbn: d?.isbn, wd: e.id, score: s });
    }).filter(Boolean).sort((p, q) => q.score - p.score);
    /* zu wenig Passendes, etwa bei neuen deutschen Büchern: nach dem Inhalt in Apples Katalog suchen */
    const more = scored.filter(e => e.score > 2).length < 6 || scored.length < 24 ? await shopLike(x).catch(() => []) : [], have = new Set(scored.map(e => kt(e.title)));
    const all = scored.concat(more.filter(e => !have.has(kt(e.title)))).sort((p, q) => q.score - p.score), floor = Math.max(1.2, (all[0]?.score || 0) * .25), self = kt(headOf(x.title));
    /* höchstens zwei Bücher je Autor, und das schwache Ende fällt weg */
    const n = {}, fit = all.filter(e => kt(headOf(e.title)) !== self), good = fit.filter((e, i) => e.score > floor || i < 8), low = fit.filter(e => !good.includes(e) && e.score > .3);
    return [...good, ...low].filter(e => { const a = lastName(e.author); return (n[a] = (n[a] || 0) + 1) <= 2; }).slice(0, 60);
  }
  /* Bücher aus denselben Jahren im deutschen Apple-Katalog, geordnet nach der Ähnlichkeit der Beschreibung */
  const WORD = { Roman: 'roman', 'Krimi und Thriller': 'thriller', 'Science-Fiction': 'science fiction', Fantasy: 'fantasy', Horror: 'horror', Liebesroman: 'liebesroman', 'Historischer Roman': 'historischer roman', Jugendbuch: 'jugendbuch', Kinderbuch: 'kinderbuch', Biografie: 'biografie', Sachbuch: 'sachbuch', 'Geschichte und Politik': 'politik', 'Wissenschaft und Technik': 'wissen', Wirtschaft: 'wirtschaft', 'Psychologie und Ratgeber': 'ratgeber' };
  const STOP = new Set('aber alle allem allen aller alles also andere anderen auch beim bist dabei damit dann dass dein doch dort durch eine einem einen einer eines einfach einmal erst etwas euch ganz gegen geht hatte hatten ihnen ihre ihrem ihren ihrer immer jede jeden jeder jetzt kann kein keine konnen macht mehr mein muss nach nicht nichts noch oder ohne roman buch bestseller autor autorin geschichte leben schon sehr sein seine seinem seinen seiner seit selbst sich sind soll uber unter waren weil weiter wenn werden wieder will wird zwei zwischen neue neuen neuer grosse grossen spiegel leser leserinnen presse zeitung jahre jahren welt diese diesem diesen dieser dieses'.split(' '));
  /* große Listen teilen sich Bücher aus denselben Jahren, deshalb eine Stunde merken */
  const bigMemo = new Map();
  function shopBig(term) {
    const old = bigMemo.get(term); if (old && Date.now() - old.at < 36e5) return old.p;
    const p = shopGet(term, 200, 9000); bigMemo.set(term, { at: Date.now(), p }); p.catch(() => bigMemo.delete(term));
    if (bigMemo.size > 24) bigMemo.delete(bigMemo.keys().next().value);
    return p;
  }
  /* Schritt 0: das Erscheinungsjahr und die Jahre daneben. Jeder weitere Schritt nimmt zwei Jahre mehr dazu. */
  const STEPS = 5;
  async function shopLike(x, step = 0) {
    if (!shopOn() || !x.genre) return []; // ohne Genre wären das beliebige Romane
    const now = TODAY().getFullYear(), y = Math.min(x.year || now, now), text = x.summary || (await appleOne(x).catch(() => null))?.summary || '';
    const words = t => new Set(fold(plain(t)).split(' ').filter(v => v.length > 3 && !STOP.has(v)).map(v => v.slice(0, 7)));
    const years = [y]; for (let i = 1; years.length < 3 + 2 * STEPS; i++) { if (y + i <= now) years.push(y + i); years.push(y - i); }
    const b = (await Promise.all((step ? years.slice(1 + 2 * step, 3 + 2 * step) : years.slice(0, 3)).map(v => shopBig(`${WORD[x.genre] || 'roman'} ${v}`).catch(() => ({}))))).flatMap(v => v.results || []), seen = new Set();
    const l = b.filter(d => d.trackName && d.artistName && d.userRatingCount > 4 && german(d.description) && !JUNK.test(d.trackName) && !/leseprobe|sammelband|bundle|gesamtausgabe|trilogie/i.test(d.trackName)).filter(d => { const k = fold(headOf(shopTitle(d.trackName))); return !seen.has(k) && seen.add(k); });
    const bags = l.map(d => words(d.description)), df = {}; for (const w of bags) for (const t of w) df[t] = (df[t] || 0) + 1;
    const idf = t => Math.log((l.length + 1) / (df[t] || 1)), len = w => Math.sqrt([...w].reduce((s, t) => s + (df[t] ? idf(t) ** 2 : 0), 0)) || 1, own = words(text);
    return l.map((d, i) => {
      const g = appleGenre(d.genres), cos = [...bags[i]].reduce((s, t) => s + (own.has(t) ? idf(t) ** 2 : 0), 0) / len(own) / len(bags[i]), title = shopTitle(d.trackName), who = d.artistName.split(/\s*,\s*|\s+&\s+/)[0];
      if (lastName(who) === lastName(x.author) || cos < .035 || EROTIK.test(plain(d.description).slice(0, 1500)) || (g !== x.genre && cos < .08) || NONFIC.includes(g) !== NONFIC.includes(x.genre) || (PLAIN.has(x.genre) && ODD.has(g) && cos < .16)) return null;
      return drop({ type: 'book', title, titleEn: '', author: who, year: +(d.releaseDate || '').slice(0, 4) || undefined, genre: g, img: d.artworkUrl100?.replace(/\/\d+x\d+bb/, '/400x400bb'), score: Math.min(cos * 14, 2.4) + (g === x.genre ? .3 : -.6) - (/^(Kinder|Jugend)buch$/.test(g) && !/^(Kinder|Jugend)buch$/.test(x.genre) ? .8 : 0) + (d.averageUserRating - 4) * 1.2 + Math.log10(d.userRatingCount) / 3 });
    }).filter(e => e?.score > .9).sort((p, q) => q.score - p.score).slice(0, 24);
  }
  /* zu einem Roman aus dem Leben passt Fantasy nur, wenn der Inhalt wirklich ähnlich ist */
  const EROTIK = /erotisch|erotik|heiße? (nächte|affäre|szenen)|dark romance|BDSM|sinnliche/i;
  const PLAIN = new Set(['Roman', 'Klassiker', 'Historischer Roman', 'Krimi und Thriller']), ODD = new Set(['Fantasy', 'Science-Fiction', 'Horror', 'Kinderbuch', 'Comic und Manga']);
  /* beide Genres bekannt, aber eins Sachbuch und das andere Erzähltes */
  /* Wer Krimis oder Fantasy sucht, will meist auch dabei bleiben */
  const NAH = [['Fantasy', 'Science-Fiction'], ['Horror', 'Krimi und Thriller']], fern = (a, b) => NAH.some(n => n.includes(a) && !n.includes(b));
  const apart = (a, b) => a.type === 'book' && !!a.genre && !!b.genre && NONFIC.includes(a.genre) !== NONFIC.includes(b.genre);
  const NONFIC = ['Biografie', 'Sachbuch', 'Geschichte und Politik', 'Wissenschaft und Technik', 'Wirtschaft', 'Psychologie und Ratgeber'];
  /* Vorschläge „Für dich“ aus allen eigenen Titeln (ab Update 92). seeds: eigene Titel mit Gewicht w und Vorrat l (beste zuerst, vs = Güte
     von 0 bis 1). Mehrere Treffer stützen sich, jeder weitere zählt weniger. Titel desselben Autors teilen sich ihr Gewicht, damit
     eine lange Reihe nicht alles bestimmt. nein: Abgelehntes, alt: zuletzt Gezeigtes, weg(y): steht schon da. */
  function mix({ seeds, nein = [], alt = [], weg = () => false, max = 30 }) {
    const who = x => lastName(String(x.author || '').split(',')[0]), key = y => y.tmdb || fold(headOf(y.title)) + '|' + who(y);
    const per = {}; for (const x of seeds) if (x.type === 'book' && who(x)) per[who(x)] = (per[who(x)] || 0) + 1;
    const no = new Set(nein.map(key)), noWho = new Set(nein.filter(e => e.type === 'book').map(who).filter(Boolean)), quelle = {}; for (const e of nein) for (const g of e.q || []) quelle[g] = (quelle[g] || 0) + 1;
    const W = x => x.w / Math.sqrt(per[who(x)] || 1) * .75 ** (quelle[x.id] || 0);
    /* wie viel vom eigenen Regal in welches Genre fällt */
    const gen = {}, miss = {}; let all = 0; for (const x of seeds) if (x.genre && x.w > 0) { gen[x.genre] = (gen[x.genre] || 0) + W(x); all += W(x); } for (const e of nein) if (e.genre) miss[e.genre] = (miss[e.genre] || 0) + 1;
    const teil = g => g && all ? (gen[g] || 0) / all : 0, lust = y => (y.genre ? .6 + Math.min(teil(y.genre) * 2.2, .55) : .75) / (1 + .25 * Math.max(0, (miss[y.genre] || 0) - 1));
    const m = new Map();
    for (const x of seeds) x.l.forEach((y, i) => {
      const k = key(y); if (no.has(k) || apart(x, y)) return;
      const e = m.get(k) || m.set(k, { y, c: [] }).get(k); if (!e.y.img && y.img) e.y = y; const v = W(x) * (y.vs ?? .8 / (1 + i / 5)), d = e.c.find(c => c[1] === x); if (!d) e.c.push([v, x]); else if (Math.abs(v) > Math.abs(d[0])) d[0] = v;
    });
    const l = [...m.values()].map(e => {
      const plus = e.c.filter(c => c[0] > 0).sort((a, b) => b[0] - a[0]), minus = e.c.filter(c => c[0] < 0).reduce((a, c) => a + c[0], 0);
      return { y: e.y, g: plus.map(c => c[1]), v: (plus.reduce((a, c, i) => a + c[0] / (1 + i * .55), 0) + minus * .7) * lust(e.y) * (noWho.has(who(e.y)) ? .35 : 1) * (alt.includes(e.y.tmdb || e.y.title) ? .3 : 1) };
    }).filter(e => e.v > 0 && e.g.length);
    /* der Reihe nach das Beste, aber gemischt: ein Titel je Autor, derselbe Anlass und dasselbe Genre zählen jedes Mal weniger */
    const out = [], by = {}, of = {}, ge = {};
    while (l.length && out.length < max) {
      let b = -1, bv = 0;
      l.forEach((e, i) => {
        const w = e.y.type === 'book' && who(e.y), q = teil(e.y.genre), n = ge[e.y.genre] || 0, v = e.v * (w && by[w] ? .15 : 1) * .62 ** (of[e.g[0].id] || 0) * (e.y.genre && n > Math.max(1, q * out.length + 1) ? .7 : 1);
        if (v > bv) { bv = v; b = i; }
      });
      if (b < 0) break;
      const [e] = l.splice(b, 1); if (weg(e.y)) continue;
      const w = e.y.type === 'book' && who(e.y); out.push(e); if (w) by[w] = 1; of[e.g[0].id] = (of[e.g[0].id] || 0) + 1; if (e.y.genre) ge[e.y.genre] = (ge[e.y.genre] || 0) + 1;
    }
    return out;
  }
  const thumb = u => u?.replace(/\/\d+x\d+bb/, '/400x400bb');
  /* ---- Liste einlesen (ab Update 79): eingefügter Text oder erkannter Text aus Bildern ----
     Zeilen werden gesäubert, Titel und Autor stehen in einer Zeile („Titel, Autor“, „Titel von Autor“, „Autor: Titel“) oder untereinander.
     Was davon Titel und was Autor ist, entscheidet am Ende der Katalog: Ein Fund zählt nur, wenn Titel und Name wirklich passen. */
  const OBERFL = /^(gelesen|ungelesen|lese ich( gerade)?|am lesen|aktuell|wunschliste|merkliste|merkzettel|sub|stapel ungelesener b[üu]cher|bibliothek|(meine )?b[üu]cher(regal)?|abgebrochen|angefangen|begonnen|beendet|h[öo]rbuch|e-?book|taschenbuch|hardcover|gebundene? ?(ausgabe)?|rezension(en)?|bewertung(en)?|suchen?|filter(n)?|sortier.*|alle( anzeigen)?|mehr( anzeigen)?|weniger|profil|home|start(seite)?|entdecken|community|regale?|statistik(en)?|want to read|to[- ]?read|read|currently reading|reading|did not finish|dnf|my books|books|library|search|profile|shel(f|ves)|rat(ed|ing)|reviews?|finished|started|edit|teilen|share|zur[üu]ck|fertig|bearbeiten|neu|lesestatus|status|autor(in|en)?|titel|authors?|titles?|genre|liste|serien?|reihen?|filme|freunde|einstellungen|abbrechen|hinzuf[üu]gen|add|menu|men[üu])$/i;
  const KLEIN = /^(von|van|de|der|den|di|da|dos|la|le|du|zu|zur|und|and|al|el|ten|ter|st|jr|sr)\.?$/i;
  const nameish = (s, einzeln) => { const t = String(s || '').trim().replace(/^von\s+/i, ''), w = t.split(/\s+|(?<=\.)(?=\p{Lu})/u); return !/\d/.test(t) && w.length <= 6 && w.length >= (einzeln ? 1 : 2) && /^\p{Lu}/u.test(t) && w.every(v => KLEIN.test(v) || /^\p{Lu}[\p{L}'’.\-]*,?$/u.test(v)); };
  const umName = s => { const p = String(s).trim().replace(/^(von|by)\s+/i, '').split(/\s*,\s*/); return p.length === 2 && p.every(v => v && v.split(/\s+/).length < 3) ? `${p[1]} ${p[0]}` : p.join(', '); };
  /* eine Zeile: Text, dazu Sterne und Datum, falls sie dabeistehen */
  function zeile(roh) {
    let s = String(roh || '').replace(/[\u200b-\u200f\ufeff\ufe0f]/g, '').replace(/\u00a0/g, ' '), rt = 0, tag = '';
    s = s.replace(/[★⭐]+[★⭐☆✩½]*/u, m => { rt = Math.min(5, [...m].filter(c => c === '★' || c === '⭐').length + (m.includes('½') ? .5 : 0)); return ' '; }).replace(/[☆✩]+/g, ' ');
    s = s.replace(/(^|[\s(,;|–-])([0-5](?:[.,]\d{1,2})?)\s*(?:\/\s*5(?![\d.])|von 5\b|(?:sterne?|stars?)\b)\)?/i, (m, a, z) => { const v = +z.replace(',', '.'); if (v <= 5) rt ||= v; return a === '(' ? ' ' : a; });
    s = s.replace(/\b(\d{1,2})\.\s?(\d{1,2})\.\s?((?:19|20)\d\d)\b/, (m, d, k, j) => { if (+k && +k < 13 && +d && +d < 32) tag = `${j}-${k.padStart(2, '0')}-${d.padStart(2, '0')}`; return ' '; }).replace(/\b((?:19|20)\d\d)[-/](\d\d)[-/](\d\d)\b/, (m, j, k, d) => { if (+k && +k < 13 && +d && +d < 32) tag = `${j}-${k}-${d}`; return ' '; });
    s = s.replace(/\(([^)]*\b(band|teil|bd|vol|#)\.?\s*\d+[^)]*)\)/i, ' ').replace(/[([]\s*(19|20)\d\d\s*[)\]]/g, ' ').replace(/\b\d{2,4}\s*(seiten|pages|pp\.)/i, ' ').replace(/\(\s*\)/g, ' ');
    s = s.replace(/^\s*(\[[ x]?\]|[•·▪◦*>✓✔☐☑□■●○\-–—]+)\s*/i, '').replace(/^\s*\d{1,3}[.)]\s+/, '').replace(/[\s,;|–—-]+$/, '').replace(/^["„“”»«]([^"„“”»«]+)["“”»«]$/, '$1').replace(/\s+/g, ' ').trim();
    if (!/\p{L}{2}/u.test(s) || OBERFL.test(s) || /^\d+\s*(b[üu]cher|books|titel|%|min|tage?n?|std)\b/i.test(s) || /^(seite|page|vor|zuletzt|noch)\s+\d/i.test(s) || /^((mo|di|mi|do|fr|sa|so)\.?|montag|dienstag|mittwoch|donnerstag|samstag|sonntag|(jan|feb|m[äa]r|apr|jun|jul|aug|sept?|okt|oct|nov|de[zc])\.?|(januar|februar|märz|april|juni|juli|august|september|oktober|november|dezember|january|february|march|june|july|october|december)|(mai|may)\s\d+)(\s*\d+)?$/iu.test(s)) s = '';
    return { s, rt: Math.round(rt * 4) / 4, tag };
  }
  /* Text in Blöcke: Leerzeilen trennen, sofern nicht nach jeder Zeile eine steht. Kopierte Tabellen mit Kopfzeile gehen auch. */
  function listBlocks(text) {
    const t = String(text || '').replace(/\r/g, ''), kopf = t.trim().split('\n')[0], sep = ['\t', ';', ','].find(c => kopf.split(c).length > 1);
    if (sep && /(^|[\t;,"])\s*(buch)?(titel|title)\b/i.test(kopf) && /aut(h)?or/i.test(kopf)) {
      const zelle = l => { const o = []; let f = '', q = false; for (const c of l) { if (c === '"') q = !q; else if (c === sep && !q) { o.push(f); f = ''; } else f += c; } return [...o, f].map(v => v.trim()); };
      const [h, ...r] = t.trim().split('\n').map(zelle), at = re => h.findIndex(v => re.test(v)), a = at(/^(buch)?(titel|title)$/i) < 0 ? at(/titel|title/i) : at(/^(buch)?(titel|title)$/i), b = at(/aut(h)?or/i), c = at(/^(star )?rating$|my rating|bewertung|sterne/i), d = at(/last date read|date read|beendet|gelesen am|finished/i);
      return r.filter(z => z[a]).map(z => ({ fest: [z[a], z[b] || ''], rt: Math.min(5, Math.round((+(z[c] || '').replace(',', '.') || 0) * 4) / 4), tag: /^(\d{4})[-/](\d\d)[-/](\d\d)/.exec(z[d] || '')?.slice(1, 4).join('-') || '' }));
    }
    const b = t.split(/\n\s*\n/).map(p => p.split('\n').filter(l => l.trim())).filter(p => p.length);
    return b.every(p => p.length === 1) ? [b.flat()] : b;
  }
  /* mögliche Trennungen einer Zeile in Titel und Autor, die wahrscheinlichste zuerst */
  function trenne(s) {
    const out = [], add = (t, w) => { t = t.trim().replace(/^["„“”»«]|["“”»«]$/g, ''); w = w.trim(); if (t && w && !out.some(o => o[0] === t)) out.push([t, umName(w)]); };
    const kl = /^(.+?)\s*\(([^()]+)\)$/.exec(s); if (kl && nameish(kl[2])) add(kl[1], kl[2]);
    for (const [re, einzeln] of [[/\t|;|\s\|\s/, 1], [/\s[-–—]\s/, 1], [/\s(?:von|by)\s(?=\p{Lu})/u, 0], [/:\s/, 0], [/,\s/, 0]]) {
      const p = s.split(re).map(v => v.trim()).filter(Boolean); if (p.length < 2) continue;
      if (re.source.startsWith(',') && p.length === 3 && nameish(p[1], 1) && nameish(p[2], 1) && !/\s/.test(p[1] + p[2])) add(p[0], `${p[2]} ${p[1]}`);
      const r = p.at(-1), l = p.slice(0, -1).join(', ');
      if (nameish(r)) add(l, r);
      if (nameish(p[0])) add(p.slice(1).join(' '), p[0]);
      if (einzeln && !out.length) { if (nameish(r, 1)) add(l, r); if (nameish(p[0], 1)) add(p.slice(1).join(' '), p[0]); }
    }
    return out.slice(0, 3);
  }
  /* ---- Cover erkennen (ab Update 83) ---- z: Zeilen {t, h} aus einem Cover, so wie sie dort stehen: Titel über mehrere Zeilen, Namen
     getrennt, dazu Verlag, „Roman“ und Werbung. Deshalb wird nichts zerlegt, sondern umgekehrt geprüft: Welches Buch aus den Katalogen
     passt am besten zu allen Wörtern auf dem Cover? */
  const STAUB = new Set('roman romane thriller krimi kriminalroman psychothriller novelle erzahlung erzahlungen geschichten sachbuch biografie autobiografie spiegel bestseller bestsellerautor bestsellerautorin beststeller platz nummer autor autorin autoren verlag band teil fall ausgabe taschenbuch buch bucher horbuch neu new york times sunday number one author novel novels book books winner sieger preis prize international erfolg weltbestseller millionen verfilmt film kino netflix gelesen ubersetzt deutsch englischen amerikanischen mit nachwort vorwort originalausgabe diogenes piper rowohlt suhrkamp heyne goldmann fischer ullstein hanser dtv lubbe droemer knaur penguin btb insel dumont beck klett cotta aufbau galiani kiepenheuer witsch dva reclam rororo blanvalet limes kampa atb kiwi luchterhand carlsen arena loewe tor edition jahres'.split(' '));
  /* „DERANSCHLAG“ ist meist „Der Anschlag“. Diese Wörter fangen nur zufällig so an. */
  const ART = new Set('derselbe dieselbe dasselbe dieser dieses diesmal dienstag diener diebstahl diebin dealer denken denkmal einsam einsamkeit einfach einmal eindringling einhorn einstein einstellung theater theorie theresa theodor therapie dennoch dennis demokratie dementia demian einander eintritt eingang'.split(' '));
  async function coverBuch(z, { de, ol, namen, eigene = [] }) {
    /* zusammengeklebte Wörter trennen („GiselePelicot“, „im20.Jahrhundert“) */
    const Z = z.map(e => ({ h: e.h || 1, t: String(e.t).replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2').replace(/(\p{L})(\d)/gu, '$1 $2').replace(/(^|\s)(der|die|das|den|dem|eine|ein|the)(\p{L}{5,})/giu, (m, v, a, b) => ART.has(fold(a + b)) || !/^\p{Lu}+$|^\p{Lu}\p{L}*$/u.test(a + b) || /^(der|die|das|den|dem|ein)[^\p{L}]*$/iu.test(b) ? m : `${v}${a}${b} ${b}`) })).filter(e => /\p{L}{2}|\d/u.test(e.t)); if (!Z.length) return null;
    const alle = fold(Z.map(e => e.t).join(' ')), eng = alle.replace(/ /g, ''), gross = Math.max(...Z.map(e => e.h)), worte = alle.split(' ');
    /* über zwei Zeilen getrennte Wörter und Namen gehören auch dazu */
    const text = alle + ' ' + worte.slice(1).map((w, i) => worte[i] + w).join(' ');
    const da = w => { w = fold(w); return !w ? 0 : Math.max(near(w, text.split(' ')), w.length > 4 && eng.includes(w) ? .95 : 0, w.length === 3 && worte.some(v => v.length < 9 && (v.startsWith(w) || v.endsWith(w))) ? .8 : 0); };
    const deckt = l => { const n = l.reduce((s, w) => s + heavy(fold(w)), 0); return n ? l.reduce((s, w) => s + da(w) * heavy(fold(w)), 0) / n : 0; };
    /* Die Nationalbibliothek findet „Würger“ nicht unter „wurger“: gesucht wird mit der Schreibweise vom Cover */
    const roh = new Map(); for (const e of Z) for (const w of raws(e.t)) roh.set(fold(w), w);
    const wie = w => roh.get(w) || w;
    /* Gewicht der Wörter: Großes zählt mehr */
    const W = new Map(); for (const e of Z) for (const w of fold(e.t).split(' ')) if (w.length > 2 && !FILL.has(w) && !STAUB.has(w)) W.set(w, Math.max(W.get(w) || 0, (e.h / gross) ** .8));
    const stark = [...W].sort((a, b) => b[1] - a[1]).map(e => e[0]);
    /* wer es geschrieben hat: bekannte Namen, sonst alles, was wie ein Name aussieht */
    const wer = [], dazu = p => { const l = p.map(v => v.toLowerCase()).filter(v => v.length > 1); if (l.length && !wer.some(q => fold(q.at(-1)) === fold(l.at(-1)))) wer.push(l); };
    for (const n of namen) { const l = raws(n).filter(v => v.length > 1 && !KLEIN.test(v)); if (l.length > 1 && l.every(v => da(v) >= .75) && da(l.at(-1)) >= (l.at(-1).length > 5 ? .75 : .95)) dazu(l); }
    const bekannt = wer.length, namig = s => { const w = s.trim().split(/\s+/), k = w.map(fold); return w.length > 1 && w.length < 5 && !/\d/.test(s) && w.every(v => /^\p{Lu}[\p{L}'’.\-]*$/u.test(v)) && !k.some(v => STAUB.has(v) || (FILL.has(v) && !KLEIN.test(v))) ? w.filter(v => !KLEIN.test(v)) : null; };
    if (!bekannt) for (const [i, e] of Z.entries()) { const a = namig(e.t); if (a) dazu(a); else if (!/\s/.test(e.t.trim()) && Z[i + 1] && !/\s/.test(Z[i + 1].t.trim())) { const b = namig(`${e.t.trim()} ${Z[i + 1].t.trim()}`); if (b) dazu(b); } }
    const note = x => {
      const titel = [x.title, headOf(x.title), x.titleEn, x.orig].filter(Boolean), T = Math.max(...titel.map(t => deckt(raws(t)))), l = raws(x.author.split(',')[0]).filter(v => v.length > 1), A = l.length ? da(l.at(-1)) : 0, V = l.length > 1 ? Math.max(...l.slice(0, -1).map(da)) : A;
      const kennt = fold(titel.join(' ') + ' ' + x.author).split(' '); let s = 0, n = 0; for (const [w, g] of W) { n += g; s += g * (near(w, kennt) || (kennt.some(k => k.length > 3 && w.includes(k)) ? .8 : 0)); }
      const E = n ? s / n : 0; return { x, T, A, V, E, s: T * .45 + (A >= .75 ? .24 : 0) + (V >= .75 ? .06 : 0) + E * .25 + Math.min(.03, Math.log2(1 + (x.eds || 0) + (x.log || 0) / 9) * .006) };
    };
    const gut = e => (e.A >= .75 && e.T >= .7) || (e.T >= .92 && (e.E >= .55 || (e.V >= .75 && e.E >= .3)) && raws(e.x.title).some(w => w.length > 3 && !FILL.has(fold(w))));
    /* Name steht da, vom Titel ist aber nur ein Teil lesbar: als Vorschlag zum Prüfen */
    const knapp = e => e.A >= .75 && e.V >= .75 && e.T >= .4 && e.E >= .3;
    /* Steht es schon im eigenen Regal? Die Wörter des Titels müssen groß auf dem Cover stehen, sonst wäre „Der siebte Rath-Roman“ das Buch „Rath“.
       Bei Doppelbänden zählt so der Titel, unter dem das Buch im Regal steht. */
    const wucht = t => { const k = raws(headOf(t)).map(fold).filter(w => w.length > 2 && !FILL.has(w)); return k.length ? Math.min(...k.map(w => Math.max(0, ...[...W].map(([v, g]) => v === w || (w.length > 4 && (lev(v, w, 1) <= 1 || v.includes(w))) ? g : 0)))) : 0; };
    const meins = eigene.map(note).filter(e => e.A >= .75 && e.V >= .75 && e.T >= .9 && Math.max(...[e.x.title, e.x.titleEn].filter(Boolean).map(wucht)) >= .4).sort((a, b) => b.s - a.s);
    if (meins.length) return { q: meins[0].x.title, f: { x: meins[0].x, alt: meins.slice(0, 6).map(e => e.x), sure: true } };
    let l = [], best = [], fast = []; const werte = n => { for (const x of n) if (!l.some(y => fold(y.title) === fold(x.title) && lastName(y.author) === lastName(x.author) && (y.from === 'dnb') === (x.from === 'dnb'))) l.push(x); const m = joinBooks([], l.filter(x => x.from === 'dnb'), l.filter(x => x.from !== 'dnb')); const n0 = m.map(note).sort((a, b) => b.s - a.s); best = n0.filter(gut); fast = n0.filter(knapp); return best[0]?.s >= .8; };
    const frei = p => stark.filter(w => !p.some(n => lev(fold(n), w, 1) <= 1)).slice(0, 7).map(wie), zahl = worte.filter(w => /^\d{1,4}$/.test(w)).slice(0, 2);
    for (const p of wer.slice(0, 4)) {
      const w = [...frei(p), ...zahl]; if (!w.length) continue;
      if (werte(await de(`per=${p.at(-1)}${p.length > 1 && bekannt ? ' and per=' + p[0] : ''} and (${w.map(v => 'woe=' + v).join(' or ')})`))) break;
      /* nichts dabei, etwa weil Titelwörter zusammenkleben: alles von dieser Person */
      if (!best.length && p.length > 1 && werte(await de(p.map(v => 'per=' + v).join(' and ')))) break;
    }
    if (!best.length && stark.length === 1) werte((await Promise.all([de('tit=' + wie(stark[0])), ol(stark[0])])).flat());
    if (!(best[0]?.s >= .8) && stark.length > 1) {
      /* kein Name gefunden oder nichts dazu: die größten Wörter, und Open Library für Titel auf Englisch */
      const k = stark.slice(0, 4).map(wie), paare = [[k[0], k[1]], [k[0], k[2]], [k[1], k[2]]].filter(p => p[0] && p[1]);
      werte((await Promise.all([de(paare.map(p => `(woe=${p[0]} and woe=${p[1]})`).join(' or ')), ol(stark.slice(0, 4).join(' ')), wer[0] ? ol([wer[0].at(-1), ...frei(wer[0]).slice(0, 2)].join(' ')) : []])).flat());
    }
    if (!(best[0]?.s >= .75) && keys.google) werte(await Promise.race([googleSearch(stark.slice(0, 7).join(' ')).catch(() => []), new Promise(ok => setTimeout(ok, 7000, []))]));
    const q = Z.filter(e => !fold(e.t).split(' ').every(w => STAUB.has(w) || FILL.has(w))).sort((a, b) => b.h - a.h).slice(0, 3).map(e => e.t).join(' ').slice(0, 80);
    if (!best.length && fast.length && !(fast[1] && fast[0].s - fast[1].s < .08)) return { q, f: { x: fast[0].x, alt: fast.slice(0, 6).map(e => e.x), sure: false } };
    if (!best.length) return { q, f: null };
    const [a] = best; return { q, f: { x: a.x, alt: best.slice(0, 6).map(e => e.x), sure: a.A >= .75 && a.T >= .9 && (a.E >= .45 || (a.V >= .75 && raws(headOf(a.x.title)).some(w => w.length > 3 && !FILL.has(fold(w)))))
      && !best.some(e => e !== a && a.s - e.s < .06 && !(e.A >= .75 && (fold(headOf(e.x.title)) === fold(headOf(a.x.title)) || fold(e.x.title).endsWith(' ' + fold(headOf(a.x.title)))))) } };
  }
  /* findet die Bücher zu Blöcken von Zeilen. {cover: Zeilen} ist ein Cover aus einem Bild. hit(liste, fertig, alle) meldet den Zwischenstand. */
  async function listBooks(blocks, { hit, stop = () => false, namen = [], eigene = [] } = {}) {
    const kenne = uniq([...namen, ...Object.values(LESE).flat()]);
    const merk = new Map(), einmal = (k, f) => { if (!merk.has(k)) merk.set(k, f()); return merk.get(k); };
    let fehler = 0, gut = 0, olZug = Promise.resolve();
    /* Open Library lehnt gleichzeitige Abfragen ab, deshalb eine nach der anderen */
    const ol = q => einmal('o' + q, () => (olZug = olZug.then(() => stop() ? [] : Promise.race([olSearch(olq(q), { limit: 8 }), new Promise(ok => setTimeout(ok, 7000, []))])).catch(() => [])));
    const de = q => einmal('d' + q, () => dnb(q, 60).then(l => (gut++, l), () => (fehler++, [])));
    const kern = s => { const w = raws(s), k = w.filter(v => !FILL.has(v) && v.length > 1); return (k.length ? k : w).slice(0, 7); };
    const wer = (x, w) => { const n = lastName(x.author), l = fold(w).split(' '); return n.length > 1 && l.some(v => v === n || (n.length > 4 && lev(v, n, 1) <= 1)); };
    const titel = (x, t, a, b) => [x.title, headOf(x.title), x.titleEn, x.orig].some(v => v && covers(raws(v), t) >= a && covers(kern(t), v) >= b);
    const ordne = (l, t, w) => rank(joinBooks([], l.filter(x => x.from === 'dnb'), l.filter(x => x.from !== 'dnb')), w ? `${t} ${w}` : t).list;
    const paar = async (t, w) => {
      const q = kern(t).map(v => 'woe=' + v).join(' and ') + ' and per=' + (raws(w).filter(v => !KLEIN.test(v) && v.length > 1).at(-1) || raws(w).at(-1));
      const ok = l => l.filter(x => wer(x, w) && titel(x, t, .74, .55));
      let l = await de(q), r = ok(ordne(l, t, w)); if (!r.length) { l = [...l, ...await ol(`${t} ${fold(w).split(' ').at(-1)}`)]; r = ok(ordne(l, t, w)); }
      return r.length ? { x: r[0], alt: r.slice(0, 6), sure: true } : null;
    };
    const allein = async t => {
      const k = kern(t), q = k.length > 1 ? k.map(v => 'woe=' + v).join(' and ') : 'tit=' + k[0], [d, o] = await Promise.all([de(q), ol(t)]);
      const r = ordne([...d, ...o], t).filter(x => titel(x, t, .9, .9)), namen = new Set(r.slice(0, 6).map(x => lastName(x.author)));
      return r.length ? { x: r[0], alt: r.slice(0, 6), sure: namen.size < 2 && fold(headOf(r[0].title)) === fold(t) } : null;
    };
    const out = [], neu = (i, q, f, z) => { out.push({ i, q, rt: z.rt || 0, tag: z.tag || '', bild: z.bild, ...(f || { x: null, alt: [], sure: false }) }); };
    let fertig = 0; const alle = blocks.reduce((n, b) => n + (b.fest || b.cover ? 1 : b.length), 0);
    const zeigen = () => hit?.(liste(), fertig, alle);
    /* dasselbe Buch zweimal (Cover und Text im Bild) nur einmal, Zeilen ohne Fund bleiben stehen */
    const liste = () => { const seen = new Map(), l = []; for (const e of out.slice().sort((a, b) => a.i - b.i)) { const k = e.x ? fold(headOf(e.x.title)) + '|' + lastName(e.x.author) : '?' + (e.bild ? e.i : fold(e.q)), v = seen.get(k); if (v) { v.rt ||= e.rt; v.tag ||= e.tag; if (!v.sure && e.sure) Object.assign(v, { x: e.x, alt: e.alt, sure: true }); continue; } const c = { ...e }; seen.set(k, c); l.push(c); } return l; };
    async function block(b, nr) {
      if (b.cover) {
        const c = await coverBuch(b.cover, { de, ol, namen: kenne, eigene }).catch(() => null), z = { rt: 0, tag: '', bild: b.bild };
        for (const t of b.text || []) { const e = zeile(t); z.rt ||= e.rt; z.tag ||= e.tag; }
        neu(nr, c?.q || '', c?.f, z); fertig++; return zeigen();
      }
      if (b.fest) { const [t, w] = b.fest, f = (w && await paar(headOf(t).replace(/\s*\([^()]*\)\s*$/, ''), umName(w.split(/[,;&]/).length > 2 ? w.split(/[,;&]/)[0] : w))) || await allein(headOf(t)); neu(nr, w ? `${t}, ${w}` : t, f, b); fertig++; return zeigen(); }
      /* gesäuberte Zeilen. Sterne oder Datum allein in einer Zeile gehören zum Titel darüber. */
      const L = []; for (const r of b) { const z = zeile(r); if (z.s) L.push(z); else { if (L.length) { L.at(-1).rt ||= z.rt; L.at(-1).tag ||= z.tag; } fertig++; } }
      const eins = async i => {
        const z = L[i], n = L[i + 1], m = L[i + 2], plus = (...l) => ({ rt: l.find(e => e?.rt)?.rt, tag: l.find(e => e?.tag)?.tag });
        for (const [t, w] of trenne(z.s)) { const f = await paar(t, w); if (f) return [1, z.s, f, z]; }
        if (n && nameish(n.s)) { const f = await paar(z.s, umName(n.s)); if (f) return [2, `${z.s}, ${n.s}`, f, plus(z, n)]; }
        if (n && nameish(z.s)) { const f = await paar(n.s, umName(z.s)); if (f) return [2, `${n.s}, ${z.s}`, f, plus(z, n)]; }
        if (m && nameish(m.s) && !trenne(n.s).length) { const f = await paar(`${z.s} ${n.s}`, umName(m.s)); if (f) return [3, `${z.s} ${n.s}, ${m.s}`, f, plus(z, n, m)]; }
        const f = await allein(z.s); if (f) return [1, z.s, f, z];
        return [1, z.s, null, z];
      };
      for (let i = 0; i < L.length && !stop();) {
        /* den vermutlich nächsten Titel schon mitfragen */
        const vor = trenne(L[i].s).length ? i + 1 : i + 2; if (L.length > 3 && vor < L.length) eins(vor).catch(() => {});
        const [k, q, f, z] = await eins(i); neu(nr + i / 1000, q, f, z); i += k; fertig += k; zeigen();
      }
    }
    /* steht in den meisten Zeilen beides, ist jede Zeile für sich */
    const einzeln = blocks.flatMap(b => !b.fest && !b.cover && b.length > 3 && b.filter(l => trenne(zeile(l).s).length).length > b.length * .6 ? b.map(l => [l]) : [b]);
    const q = einzeln.map((b, i) => [b, i]); await Promise.all([0, 1, 2].map(async () => { for (let e; !stop() && (e = q.shift());) await block(...e); }));
    if (!gut && fehler) throw new Error('Keine Quelle erreichbar');
    /* zuletzt mit der großen Suche (Tippfehler, andere Schreibweisen), was wie ein Buch aussieht */
    const rest = out.filter(e => !e.x && !blocks[e.i]?.cover && raws(e.q).length > 1).slice(0, 10);
    for (const e of rest) { if (stop()) break; const l = await Promise.race([searchBooks(e.q, null, {}).catch(() => []), new Promise(ok => setTimeout(ok, 15000, []))]), t = trenne(e.q)[0], r = l.filter(x => covers(kern(headOf(x.title)), e.q) >= .8 && (!t || wer(x, t[1]))); if (r.length) { Object.assign(e, { x: r[0], alt: l.slice(0, 6), sure: false }); zeigen(); } }
    return liste();
  }
  /* ---- Neu für dich ---- was höchstens sieben Monate alt ist oder angekündigt wurde */
  const inDays = n => { const d = TODAY(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const BUNDLE = /bundle|sammelband|leseprobe|gesamtausgabe|schuber|trilogie|\b\d ?in ?1\b|kommentierte|schmuckausgabe|einfacher sprache|b[äa]nde? \d+ ?(-|–|bis|und|&) ?\d+/i;
  /* mehrere Bücher in einem Band: drei Titel hintereinander oder zwei andere Bücher derselben Person im Titel */
  const PART = /^(ein |der |die |das )?(\S+-?)?(band|teil|buch|roman|thriller|krimi|kriminalroman|novelle|fall|folge|staffel)\b/i;
  const bundle = (t, others = []) => { const p = String(t || '').replace(/^[^:]{3,40}:\s*/, '').split(/\s+[-–—+|\/]\s+/).filter(v => v.length > 3 && !PART.test(v)), k = ' ' + fold(t) + ' '; return BUNDLE.test(t) || p.length > 2 || new Set(others.map(o => fold(headOf(o))).filter(o => o.length > 4 && o !== fold(headOf(t)) && k.includes(' ' + o + ' '))).size > 1; };
  const MANY = /sammelband|\b\d ?-? ?in ?-? ?(1|einem)\b|(zwei|drei|vier|fünf|beiden|alle|\d) (\S+ )?(romane|bücher|bände|krimis|thriller|fälle|teile) (der reihe )?in einem/i;
  /* Neuerscheinungen (ab Update 77) kommen von der Deutschen Nationalbibliothek: Titeldaten sind frei (CC0), Angekündigtes steht dort
     Monate vorher. Nach Genre liefert sie Tausende Treffer mit viel Selbstverlegtem, deshalb geht es immer über Namen. LESE nennt viel
     gelesene Autorinnen und Autoren je Genre, die Reihenfolge ergibt sich aus den Aufrufen ihrer Artikel in der Wikipedia. */
  const LESE = Object.fromEntries(Object.entries({
    'Krimi und Thriller': 'Sebastian Fitzek|Freida McFadden|Nele Neuhaus|Charlotte Link|Andreas Gruber|Arno Strobel|Volker Klüpfel|Rita Falk|Klaus-Peter Wolf|Jussi Adler-Olsen|Donna Leon|Jean-Luc Bannalec|Ursula Poznanski|Marc Elsberg|Simon Beckett|Karin Slaughter|Jo Nesbø|Lucy Foley|Richard Osman|John Grisham|Dan Brown|Lee Child|Michael Connelly|Martin Walker|Romy Hausmann|Melanie Raabe|Karsten Dusse|Bernhard Aichner|Camilla Läckberg|Viveca Sten|Jörg Maurer|Alex Beer|Robert Galbraith|Harlan Coben|Anthony Horowitz|Volker Kutscher|Cay Rademacher|Tess Gerritsen|Val McDermid|Chris Carter|Andreas Winkelmann|Eva Almstädt|Ragnar Jónasson|Nicola Förg|Friedrich Ani',
    Roman: 'Daniel Kehlmann|Juli Zeh|Dörte Hansen|Benedict Wells|Ewald Arenz|Caroline Wahl|Martin Suter|Mariana Leky|Joachim Meyerhoff|Heinz Strunk|Christian Kracht|Bernhard Schlink|Haruki Murakami|Elena Ferrante|Sally Rooney|Ian McEwan|Isabel Allende|Jojo Moyes|Takis Würger|Alina Bronsky|Judith Hermann|Robert Seethaler|Wolf Haas|Susanne Abel|Kristine Bilkau|Alena Schröder|Daniel Glattauer|Ferdinand von Schirach|Michel Houellebecq|Jonas Jonasson|Fredrik Backman|Matt Haig|Jonathan Franzen|Margaret Atwood|Salman Rushdie|Colson Whitehead|Shida Bazyar|Saša Stanišić|Marc-Uwe Kling|Wladimir Kaminer|Elke Heidenreich|Monika Helfer|Sven Regener|Elizabeth Strout|Claire Keegan|Han Kang|Annie Ernaux|Leïla Slimani|Karl Ove Knausgård|Clemens Meyer|Jenny Erpenbeck|Ildikó von Kürthy',
    Fantasy: 'Sarah J. Maas|Rebecca Yarros|Cornelia Funke|Kai Meyer|Walter Moers|Brandon Sanderson|Joe Abercrombie|Leigh Bardugo|Holly Black|Bernhard Hennen|Markus Heitz|Christopher Paolini|V. E. Schwab|Jay Kristoff|Jennifer L. Armentrout|Kerstin Gier|Robin Hobb|George R. R. Martin|Andrzej Sapkowski|Samantha Shannon|Laura Kneidl|Marah Woolf',
    'Science-Fiction': 'Andreas Eschbach|Andreas Brandhorst|Andy Weir|Cixin Liu|John Scalzi|Adrian Tchaikovsky|Frank Schätzing|Phillip P. Peterson|Blake Crouch|Suzanne Collins|Neal Stephenson|Theresa Hannig|Becky Chambers|Pierce Brown|Martha Wells',
    Horror: 'Stephen King|Joe Hill|Wolfgang Hohlbein|Grady Hendrix|Dean Koontz|Stephen Graham Jones|Paul Tremblay|Thomas Olde Heuvelt',
    Liebesroman: 'Colleen Hoover|Mona Kasten|Emily Henry|Ana Huang|Ali Hazelwood|Nicholas Sparks|Lilly Lucas|Sarah Sprinz|Elle Kennedy|Abby Jimenez|Cecelia Ahern|Bianca Iosivoni|Kira Mohn|Carley Fortune|Jenny Colgan|Petra Hülsmann|Lucy Score|Hannah Grace',
    'Historischer Roman': 'Ken Follett|Rebecca Gablé|Iny Lorentz|Carmen Korn|Peter Prange|Daniel Wolf|Sabine Ebert|Jeffrey Archer|Miriam Georg|Kristin Hannah|Petra Durst-Benning|Robert Harris|Bernard Cornwell|Corina Bomann|Anne Jacobs|Ulf Schiewe|Charlotte Roth',
    Jugendbuch: 'Karen M. McManus|Holly Jackson|Adam Silvera|John Green|Alice Oseman|Kirsten Boie|Rainbow Rowell|Angie Thomas|Cassandra Clare|Rick Riordan|Tamara Bach|Lynette Noni',
    Kinderbuch: 'Jeff Kinney|Margit Auer|Paul Maar|Sabine Bohlmann|Katja Brandis|Alice Pantermüller|Andreas Steinhöfel|Erhard Dietl|Ingo Siegner|Joanne K. Rowling|Julia Donaldson|Dav Pilkey|Liz Pichon|Sven Nordqvist',
    Biografie: 'Walter Isaacson|Hape Kerkeling|Christian Berkel|Volker Weidermann|Florian Illies|Édouard Louis|Didier Eribon|Joachim Sartorius',
    Sachbuch: 'Bas Kast|Richard David Precht|Rutger Bregman|Axel Hacke|Dirk Oschmann|Peter Wohlleben|Bill Bryson|Malcolm Gladwell|Carolin Emcke|Nele Pollatschek|Jan Weiler|Hanno Sauer',
    'Geschichte und Politik': 'Yuval Noah Harari|Timothy Snyder|Anne Applebaum|Ilko-Sascha Kowalczuk|Harald Jähner|Herfried Münkler|Christopher Clark|Heinrich August Winkler|Volker Ullrich|Carlo Masala|Peter Frankopan|Mary Beard|Steffen Mau',
    'Wissenschaft und Technik': 'Harald Lesch|Mai Thi Nguyen-Kim|Carlo Rovelli|Brian Greene|Stefan Klein|Merlin Sheldrake|Siddhartha Mukherjee|Giulia Enders|Dirk Brockmann|Michio Kaku|Hannah Ritchie',
    Wirtschaft: 'Gerd Kommer|Maja Göpel|Ulrike Herrmann|Michael Lewis|Nassim Nicholas Taleb|Daniel Stelter|Thomas Piketty|Morgan Housel|Ray Dalio|Marcel Fratzscher|Simon Sinek',
    'Psychologie und Ratgeber': 'Stefanie Stahl|Eckart von Hirschhausen|James Clear|Leon Windscheid|Brené Brown|Rolf Dobelli|John Strelecky|Ryan Holiday|Cal Newport|Robert Greene|Franca Cerutti',
  }).map(([g, l]) => [g, l.split('|')]));
  async function sru(query, schema, n = 100, ab = 1) {
    const u = `https://services.dnb.de/sru/dnb?version=1.1&operation=searchRetrieve&recordSchema=${schema}&maximumRecords=${n}&startRecord=${ab}&query=` + encodeURIComponent(query);
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
    try { const r = await fetch(u, { signal: ctl.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return new DOMParser().parseFromString(await r.text(), 'text/xml'); } finally { clearTimeout(timer); }
  }
  /* drei Abfragen gleichzeitig, der Reihe nach, damit die Bibliothek nicht überrannt wird */
  async function zuZweit(l, f) { const out = [], q = l.map((e, i) => [e, i]); await Promise.all([0, 1, 2].map(async () => { for (let e; (e = q.shift());) out[e[1]] = await f(e[0]); })); return out; }
  const teile = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
  /* Sondersachen, die kein neues Buch sind */
  const BEIWERK = /ab klasse|textausgabe|theater der gegenwart|graphic novel|schmuckausgabe|jubil[äa]ums|sonderausgabe|sammleredition|malbuch|notizbuch|eintragbuch|puzzlebuch|adventskalender|\bschuber|gro(ß|ss)druck|einfache[rn]? sprache|leichte[rn]? sprache|h[öo]rspiel|escape[- ]?(room|buch|spiel)|r[äa]tsel(buch|heft|block|spa(ß|ss))|quizbox|kartenset|postkarten|tagebuch zum/i;
  const SELBST = /books on demand|\bbod\b|epubli|tredition|independently|neobooks|bookmundo|nova md/i;
  const flipName = s => s.split(',').map(t => t.trim()).filter(t => t && !/^\d{3,4}/.test(t)).reverse().join(' ');
  function neuZeilen(xml) {
    return [...xml.getElementsByTagName('dc')].map(d => {
      const all = k => [...d.getElementsByTagName('dc:' + k)].map(e => e.textContent.trim()), raw = all('title')[0] || '', orig = /^\[([^\]]+)\]\s*;\s*/.exec(raw);
      const title = headOf(tidy(einTitel(raw.slice(orig ? orig[0].length : 0).split(' / ')[0].split(' | ')[0].split(' : ')[0].split(' ; ')[0])).replace(/\s*[-–—]\s+[^-–—]*[.!?]$/, ''));
      return { raw, title, who: all('creator').filter(c => c.includes('[Verfasser]')).map(c => flipName(c.replace(/\s*\[.*$/, ''))), year: +/\d{4}/.exec(all('date')[0])?.[0] || 0, idn: all('identifier').find(t => /^\d{8,9}[\dX]$/.test(t)), isbn: all('identifier').map(t => /^97[89][-\d]{10,14}/.exec(t)?.[0].replace(/-/g, '')).find(t => t?.length === 13), pages: +/(\d+)\s*(Seiten|S\.)/.exec(all('format')[0])?.[1] || 0, haus: all('publisher').join(' '), comic: all('subject').some(s => /^741\.5/.test(s)) };
    }).filter(e => e.title && e.who.length && e.year);
  }
  /* derselbe Mensch: gleicher Nachname, gleicher erster Buchstabe */
  const gleich = (a, b) => { const p = fold(a).split(' '), q = fold(b).split(' '); return p.at(-1) === q.at(-1) && p[0][0] === q[0][0]; };
  const perVon = n => { const w = raws(n).filter(v => v.length > 2); return '(' + (w.length ? w : raws(n)).map(v => 'per=' + v).join(' and ') + ')'; };
  /* neue und angekündigte Bücher dieser Menschen, ohne Neuauflagen. Die Namen gehen in Gruppen zur Bibliothek. */
  async function neuVon(names, { comics = false, fern = 450, alt = 210, je = 3, selbst = true } = {}) {
    const from = inDays(-alt), to = inDays(fern), y0 = +from.slice(0, 4), y1 = +to.slice(0, 4), by = new Map();
    const rows = (await zuZweit(teile(names, 10), async g => {
      const q = `(${g.map(perVon).join(' or ')}) and jhr>=${y0} and jhr<=${y1} and mat=books and spr=ger`, a = await sru(q, 'oai_dc');
      /* mehr als hundert Treffer: die zweite Seite dazu, sonst fehlt das gerade Erschienene */
      return a.getElementsByTagName('dc').length < 100 ? neuZeilen(a) : [...neuZeilen(a), ...neuZeilen(await sru(q, 'oai_dc', 100, 101))];
    })).flat();
    for (const e of rows) {
      const name = names.find(n => e.who.slice(0, 2).some(w => gleich(w, n))); if (!name || JUNK.test(e.raw) || BEIWERK.test(e.raw) || BUNDLE.test(e.title) || foreign(e.title) || (e.comic && !comics) || (!selbst && SELBST.test(e.haus))) continue;
      const k = fold(name) + '|' + fold(e.title), o = by.get(k);
      /* mehrere Ausgaben: die früheste zählt, das Taschenbuch danach ist nichts Neues */
      if (!o || e.year < o.year) by.set(k, { ...e, name, idns: [e.idn, ...(o?.idns || [])] }); else o.idns.push(e.idn);
    }
    /* erst das Datum (schnelle Abfrage), dann nur für Passendes prüfen, ob es denselben Titel schon früher gab */
    const alle = [...by.values()], tage = await neuTage(alle.map(e => e.idn)), alte = new Set();
    const l = alle.filter(e => { e.tag = tage.get(e.idn) || {}; e.date = e.tag.date || `${e.year}-07-01`; return e.date > from && e.date < to && (comics || e.tag.genre !== 'Comic und Manga'); });
    await zuZweit(teile(l, 6), async g => {
      const b = await sru(`(${g.map(e => '(' + [...raws(e.title).slice(0, 5).map(v => 'tit=' + v), perVon(e.name)].join(' and ') + ')').join(' or ')}) and jhr<${Math.max(...g.map(e => e.year))} and mat=books and spr=ger`, 'oai_dc');
      for (const z of neuZeilen(b)) for (const e of g) if (z.year < e.year && fold(z.title) === fold(e.title) && z.who.some(w => gleich(w, e.name))) alte.add(e);
    });
    const out = l.filter(e => !alte.has(e)).map(e => drop({ type: 'book', title: e.title, titleEn: '', author: e.name, genre: sorte(e.tag.genre, e.name), year: +e.date.slice(0, 4), pages: e.pages > 20 ? e.pages : undefined, isbn: e.isbn, date: e.date, dm: e.tag.date ? 1 : undefined, dj: e.tag.date ? undefined : 1 })), nah = e => { const t = new Date(e.date) - TODAY(); return t > 0 ? t * 2 : -t; }, n = {};
    return out.sort((p, q) => nah(p) - nah(q)).filter(e => (n[e.author] = (n[e.author] || 0) + 1) <= je);
  }
  /* „Gegenwartsliteratur“ sagt wenig, bei Liebesromanen und Jugendbüchern weiß es die Namensliste besser */
  const sorte = (g, name) => { const l = Object.keys(LESE).find(k => LESE[k].includes(name)); return g && !(g === 'Roman' && /^(Liebesroman|Jugendbuch)$/.test(l || '')) ? g : l || g; };
  /* Monat und Warengruppe stehen nur im ausführlichen Datensatz. Ohne ihn bleibt das Jahr. */
  const MONATE = ['jan', 'feb', 'mar', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dez'];
  const WARE = [[/Comic|Manga/, 'Comic und Manga'], [/Krimi|Thriller|Spannung/, 'Krimi und Thriller'], [/Historische Romane/, 'Historischer Roman'], [/\/Fantasy/, 'Fantasy'], [/Science Fiction/, 'Science-Fiction'], [/Horror/, 'Horror'], [/Jugendbücher/, 'Jugendbuch'], [/Kinderbücher|Bilderbücher|Erstlese/, 'Kinderbuch'], [/Biogra/, 'Biografie'], [/Gegenwartsliteratur/, 'Roman']];
  async function neuTage(idns) {
    const m = new Map();
    await zuZweit(teile(idns.filter(Boolean), 12), async g => {
      const xml = await sru('(' + g.map(i => 'idn=' + i).join(' or ') + ')', 'MARC21-xml', g.length).catch(() => null); if (!xml) return;
      for (const r of xml.getElementsByTagNameNS('*', 'recordData')) {
        const f = [...r.getElementsByTagNameNS('*', 'datafield')], of = (n, c) => f.filter(e => e.getAttribute('tag') === n).map(e => [...e.children].find(v => v.getAttribute('code') === c)?.textContent || '');
        const id = [...r.getElementsByTagNameNS('*', 'controlfield')].find(e => e.getAttribute('tag') === '001')?.textContent, an = /^(20\d\d)(0[1-9]|1[0-2])$/.exec(of('263', 'a')[0] || ''), da = of('264', 'c').join(' '), j = /20\d\d/.exec(da)?.[0], w = MONATE.findIndex(v => fold(da).split(' ').some(t => t.startsWith(v)));
        const wn = of('653', 'a').find(v => v.startsWith('(VLB-WN)')) || '';
        m.set(id, drop({ date: j && w >= 0 ? `${j}-${String(w + 1).padStart(2, '0')}-01` : an ? `${an[1]}-${an[2]}-01` : undefined, genre: WARE.find(([re]) => re.test(wn))?.[1] }));
      }
    });
    return m;
  }
  const newBooks = (names, comics) => neuVon(names, { comics });
  const nachRuhm = async names => { const m = await wikiMeta(names, true); return names.map(n => [n, m.get(n)?.v || 0]).sort((p, q) => q[1] - p[1]); };
  /* Neues eines Genres: von viel gelesenen Namen, ohne die, die ohnehin im Regal stehen */
  async function newGenre(genre, { skip = new Set(), max = 12 } = {}) {
    const names = (LESE[genre] || []).filter(n => !skip.has(fold(n))); if (!names.length) return [];
    const ruhm = await nachRuhm(names), rang = new Map(ruhm.map(([n], i) => [n, i]));
    return (await neuVon(names, { fern: 300, alt: 150, je: 1, selbst: false })).sort((p, q) => rang.get(p.author) - rang.get(q.author)).slice(0, max);
  }
  /* „Neu und gefragt“: die bekanntesten Namen aller Genres. Erst die vordersten, damit schnell etwas dasteht, dann der Rest. */
  async function newTop(hit) {
    const ruhm = (await nachRuhm(uniq(Object.values(LESE).flat()))).slice(0, 108), v = new Map(ruhm), monat = 30 * DAY;
    /* gerade erschienen zählt am meisten, weit Angekündigtes weniger */
    const wert = e => { const t = (new Date(e.date) - TODAY()) / monat; return (v.get(e.author) + 200) * (t > 1 ? .45 : t > 0 ? .8 : t > -4 ? 1 : .7); };
    const ordne = l => l.slice().sort((p, q) => wert(q) - wert(p)).slice(0, 60), opt = { fern: 130, alt: 210, je: 2, selbst: false };
    /* in drei Wellen, die erste klein, damit bald etwas dasteht */
    let l = [];
    for (const [a, b] of [[0, 15], [15, 50], [50, 108]]) { l = [...l, ...await neuVon(ruhm.slice(a, b).map(e => e[0]), opt)]; if (b < 108 && l.length > 4) hit?.(ordne(l)); }
    return ordne(l);
  }
  /* neue Filme und neu gestartete Serien eines Genres, die beliebtesten zuerst */
  async function newScreens(type, genre) {
    const k = kind(type), g = genreIds[k][genre]; if (!g) return [];
    const day = k === 'tv' ? 'first_air_date' : 'primary_release_date', from = inDays(-120), to = inDays(150);
    const b = await tmdb('discover/' + k, { with_genres: g, sort_by: 'popularity.desc', include_adult: 'false', region: 'DE', [day + '.gte']: from, [day + '.lte']: to, ...(k === 'tv' ? { without_genres: '10767,10763,10764,10766' } : { without_genres: '99' }) });
    return (b.results || []).filter(d => d.poster_path && LATIN.test(d.title || d.name || '') && !foreign(d.title || d.name)).slice(0, 14).map(d => ({ ...card(d, type), genre, date: d.release_date || d.first_air_date })).filter(d => d.date);
  }
  /* „Gerade beliebt“: Bücher, deren Artikel in der deutschen Wikipedia gerade oft gelesen wird. Neue zählen mehr als Schullektüre, und
     was im letzten Monat zugelegt hat, rückt nach vorn. Bis Update 64 war es die Weltliste von Open Library, meist englische Ratgeber. */
  /* hit bekommt nach dem ersten Durchgang eine vorläufige Liste: Die Suche liefert Bekanntes zuerst, deshalb stehen in den ersten
     Treffern jeder Abfrage schon die meisten Bücher, die am Ende oben landen. Der Rest wird nebenher geholt. */
  async function trendingBooks(hit) {
    const find = (f, n) => WP('de', `list=search&srnamespace=0&srprop=&srinfo=&srlimit=${n}&srqiprofile=popular_inclinks_pv&srsearch=` + encodeURIComponent(f)).then(b => (b.query?.search || []).map(p => p.title));
    const got = await Promise.allSettled([find(HEUTE + ' incategory:"Literatur (Deutsch)"', 120), find(HEUTE + ' incategory:"Literatur (Englisch)"', 100), find(HEUTE + ' incategory:"Roman, Epik"', 140), find(HEUTE, 140), find(HEUTE + ' ' + TODAY().getFullYear(), 100), find(HEUTE + ' ' + (TODAY().getFullYear() - 1), 100)]);
    const t = uniq(got.flatMap(r => r.value || [])); if (t.length < 20) throw got.find(r => r.status === 'rejected')?.reason || new Error('Wikipedia antwortet nicht');
    const vorn = new Set(got.flatMap(r => (r.value || []).slice(0, 20))), now = TODAY().getFullYear(), items = new Map(), docs = new Map();
    const liste = async (m, max, warte) => {
      const top = [...m].filter(([, e]) => e.v > 40 && !e.weg && e.g !== 'Comic und Manga').sort((p, q) => q[1].v - p[1].v).slice(0, 140), ids = {}, by = [];
      for (let i = 0; i < top.length; i += 50) by.push(top.slice(i, i + 50).map(e => e[0]));
      for (const b of await Promise.all(by.map(l => WP('de', 'prop=pageprops&ppprop=wikibase_item&titles=' + encodeURIComponent(l.join('|')))))) for (const p of Object.values(b.query?.pages || {})) if (p.pageprops?.wikibase_item) ids[p.pageprops.wikibase_item] = p.title;
      const neu = Object.keys(ids).filter(k => !items.has(k)); for (const k of neu) items.set(k, null); for (const e of await wikiItems(neu)) items.set(e.id, e);
      const l = Object.keys(ids).map(k => items.get(k)).filter(Boolean).map(e => { const x = m.get(ids[e.id]), age = now - e.year, y = e.year < 9999 ? (age < 3 ? 2.2 : age < 6 ? 1.5 : age < 12 ? 1 : .6) : .8; return { ...e, ...x, s: x.v * y * Math.max(.7, Math.min((x.v + 60) / ((x.v0 || 0) + 60), 1.8)) }; })
        .sort((p, q) => q.s - p.s), n = {}, best = l.filter(e => { const a = lastName(e.who[0]); return (n[a] = (n[a] || 0) + 1) <= 3; }).slice(0, max);
      const ol = best.map(e => e.ol).filter(k => k && !docs.has(k)), holen = Promise.all(Array.from({ length: Math.ceil(ol.length / 30) }, (_, i) => olSearch(ol.slice(i * 30, i * 30 + 30).map(k => `key:"${k}"`).join(' OR '), { limit: 40 }).then(b => { for (const d of b) docs.set(d.ol, d); }).catch(() => {})));
      await (warte ? Promise.race([holen, new Promise(r => setTimeout(r, warte))]) : holen);
      return best.map(e => { const d = docs.get(e.ol), title = wikiTitle(e); return drop({ type: 'book', title, titleEn: e.en && kt(e.en) !== kt(title) && LATIN.test(e.en) ? e.en : '', author: e.who.slice(0, 2).join(', '), year: e.year < 9999 ? e.year : undefined, genre: e.g || d?.genre || '', pages: d?.pages, ol: d?.ol || e.ol, isbn: d?.isbn, img: d?.ger ? d.img : undefined, wd: e.id }); });
    };
    const eins = await wikiMeta([...vorn]), rest = wikiMeta(t.filter(x => !vorn.has(x)));
    rest.catch(() => {});
    if (hit) try { const l = await liste(eins, 30, 2500); if (l.length > 7) hit(l); } catch { /* dann eben gleich die ganze Liste */ }
    return liste(new Map([...eins, ...await rest]), 60);
  }
  /* ---------------------------------------------------- Filme und Serien */
  const IMG = 'https://image.tmdb.org/t/p/';
  const tmdb = (path, q = {}) => {
    if (!keys.tmdb) return Promise.reject(Object.assign(new Error('Schlüssel fehlt'), { code: 'no_key' }));
    const long = keys.tmdb.length > 60, p = new URLSearchParams({ language: 'de-DE', ...q, ...(long ? {} : { api_key: keys.tmdb }) });
    const ask = v => get(`https://api.themoviedb.org/3/${path}?${v}`, long ? { headers: { Authorization: 'Bearer ' + keys.tmdb } } : {});
    /* App auf Englisch: Listen zusätzlich auf Englisch holen, damit jeder Titel auch seinen englischen Namen kennt */
    if (!self.STAPEL_EN || q.language || q.with_keywords || !/^(search|trending|discover|movie\/(popular|top_rated)|tv\/(popular|top_rated))/.test(path) || /person/.test(path)) return ask(p);
    const e = new URLSearchParams(p); e.set('language', 'en-US');
    return Promise.all([ask(p), ask(e).catch(() => ({}))]).then(([d, n]) => { const by = new Map((n.results || []).map(r => [r.id, r.title || r.name])); for (const r of d.results || []) r.inEn = by.get(r.id); return d; });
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
    return drop({ type, tmdb: d.id, title, titleEn: d.original_language === 'en' && kt(orig) !== kt(title) ? orig : d.inEn && kt(d.inEn) !== kt(title) ? d.inEn : '', author: '', year: +(d.release_date || d.first_air_date || '').slice(0, 4) || undefined, genre: genreOf(d.genre_ids || d.genres, k), img: d.poster_path ? IMG + 'w342' + d.poster_path : undefined, back: d.backdrop_path ? IMG + 'w780' + d.backdrop_path : undefined });
  }
  const screens = (type, q, year) => tmdb('search/' + kind(type), { query: q, include_adult: 'false', ...(year ? { [type === 'film' ? 'year' : 'first_air_date_year']: year } : {}) }).then(b => (b.results || []).slice(0, 12));
  const searchScreen = async (type, q) => (await screens(type, q)).map(d => card(d, type));
  async function searchScreens(type, q, opt) {
    const w = raws(q).slice(0, 10); if (!w.length) return [];
    /* wie genau die besten Treffer passen und ob ein bekannter dabei ist */
    const rate = (l, w) => { const hit = l.slice(0, 6).map(d => [covers(w, [d.title, d.name, d.original_title, d.original_name].filter(Boolean).join(' ')), d.vote_count || 0]), top = Math.max(0, ...hit.map(h => h[0])); return { l, top, votes: Math.max(0, ...hit.filter(h => h[0] > top - .05).map(h => h[1])) }; };
    const now = rate(await screens(type, q), w), done = l => l.map(d => card(d, type));
    if (opt.raw || (now.top >= .97 && now.votes > 20)) return done(now.l);
    /* Jahr am Ende: „Dune 2021“ */
    const year = /^(19|20)\d\d$/.test(w.at(-1)) && w.length > 1 && w.at(-1);
    if (year && !now.l.length) { const l = await screens(type, w.slice(0, -1).join(' '), year).catch(() => []); if (l.length) return done(l); }
    /* genauer Treffer: dabei bleiben, eine bekanntere Schreibweise nur anbieten */
    const same = now.top >= .97;
    const tries = await Promise.all((await spell(w).catch(() => [])).slice(0, 3).map(async f => ({ fixed: f.join(' '), ...rate(await screens(type, f.join(' ')).catch(() => []), f) })));
    const good = tries.filter(t => t.l.length && t.top >= .75 && (same ? t.votes > 20 + now.votes * 5 : t.top > now.top || !now.l.length)).sort((p, q) => (q.top >= .97) - (p.top >= .97) || (Math.abs(q.top - p.top) < .05 ? q.votes - p.votes : q.top - p.top))[0];
    if (!good) return done(now.l);
    if (same) { opt.tip = good.fixed; return done(now.l); }
    opt.fix = good.fixed; return done(good.l);
  }
  async function findScreen(x) {
    for (const t of uniq([x.title, x.titleEn])) { const r = await searchScreen(x.type, t), near = r.filter(y => !x.year || !y.year || Math.abs(y.year - x.year) < 2); const hit = near.find(y => [kt(y.title), kt(y.titleEn)].includes(kt(t))) || near[0]; if (hit) return hit; }
  }
  function watch(d) {
    const w = (d['watch/providers'] || d).results?.DE, n = a => uniq((a || []).map(p => String(p.provider_name).trim())).slice(0, 40);
    const day = TODAY(), at = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    return { at, v: 2, flat: n(w?.flatrate), free: n([...(w?.free || []), ...(w?.ads || [])]), rent: n([...(w?.rent || []), ...(w?.buy || [])]), cinema: [], src: [{ title: 'JustWatch', url: w?.link || 'https://www.justwatch.com/de' }] };
  }
  /* App auf Englisch: Inhaltstext und englischer Titel. sumEn ohne t heißt: gesucht, aber nichts gefunden. */
  async function englishText(x) {
    if (x.type !== 'book') {
      const id = x.tmdb || (await findScreen(x))?.tmdb, k = kind(x.type); if (!id) return { sumEn: { no: 1 } };
      const d = await tmdb(`${k}/${id}`, { language: 'en-US' }), n = d.title || d.name;
      return drop({ sumEn: d.overview ? { t: d.overview, name: 'TMDB', url: `https://www.themoviedb.org/${k}/${id}` } : { no: 1 }, titleEn: n && kt(n) !== kt(x.title) ? n : undefined });
    }
    const en = t => english(t) && !german(t); let miss = 0;
    const k = x.ol || (await findBook(x).catch(() => { miss++; }))?.ol;
    if (k) {
      const [w, e] = await Promise.all([get(OL + k + '.json').catch(() => { miss++; }), get(`${OL}${k}/editions.json?limit=80`).then(r => r.entries || []).catch(() => { miss++; return []; })]);
      const t = [w, ...e].map(v => v && (typeof v.description === 'string' ? v.description : v.description?.value)).filter(v => v?.length > 80 && en(v)).map(v => v.split(/\n-{3,}|\n\s*\(\[source|\n\[1\]/i)[0].trim()).sort((p, q) => q.length - p.length)[0];
      if (t) return { sumEn: { t: t.slice(0, 2500), name: 'Open Library', url: OL + k } };
    }
    const last = lastName(x.author);
    for (const n of uniq([x.titleEn, x.title]).filter(Boolean)) {
      const l = Object.values((await WP('en', 'prop=extracts|info&inprop=url&exintro=1&explaintext=1&generator=search&gsrlimit=4&gsrsearch=' + encodeURIComponent(`${n} ${x.author || ''}`))).query?.pages || {}).sort((p, q) => p.index - q.index);
      const p = l.find(v => kt(v.title.replace(/\(.*?\)/, '')) === kt(n) && fold(v.extract).includes(last));
      if (p?.extract) return { sumEn: { t: p.extract.trim().slice(0, 2500), name: 'Wikipedia (CC BY-SA)', url: p.fullurl } };
    }
    if (miss) throw new Error('Quelle nicht erreichbar');
    return { sumEn: { no: 1 } };
  }
  /* nur die Streaminganbieter, für die Auffrischung im Hintergrund */
  async function streams(x) {
    const id = x.tmdb || (await findScreen(x))?.tmdb; if (!id) return { watch: watch({}) };
    const d = await tmdb(`${kind(x.type)}/${id}/watch/providers`).catch(e => { if (e.status === 404) return {}; throw e; });
    return drop({ tmdb: x.tmdb ? undefined : id, watch: watch(d) });
  }
  /* Filme eines Regisseurs und Serien eines Serienschöpfers, sortiert nach der Zahl der Bewertungen */
  async function makerId(name, x) {
    const id = x?.tmdb, k = kt(name); let who;
    if (id) {
      const d = await tmdb(`${kind(x.type)}/${id}`, { append_to_response: 'credits' }).catch(() => null);
      who = [...(d?.created_by || []), ...(d?.credits?.crew || []).filter(m => m.job === 'Director')].find(m => kt(m.name) === k)?.id;
    }
    who ||= ((await tmdb('search/person', { query: name })).results || []).sort((p, q) => (kt(q.name) === k) - (kt(p.name) === k) || (q.popularity || 0) - (p.popularity || 0))[0]?.id;
    return who;
  }
  async function byMaker(name, x) {
    const who = await makerId(name, x); if (!who) return [];
    const crew = (await tmdb(`person/${who}/combined_credits`)).crew || [];
    const pick = (media, jobs, type) => { const seen = new Set(); return crew.filter(c => c.media_type === media && jobs.includes(c.job)).sort((p, q) => (q.vote_count || 0) - (p.vote_count || 0) || (q.popularity || 0) - (p.popularity || 0)).filter(c => !seen.has(c.id) && seen.add(c.id)).slice(0, 60).map(c => drop({ ...card(c, type), score: c.vote_count > 20 ? c.vote_average : undefined })); };
    const tv = pick('tv', ['Creator'], 'series');
    return [...pick('movie', ['Director'], 'film'), ...(tv.length || x?.type !== 'series' ? tv : pick('tv', ['Executive Producer', 'Director', 'Writer'], 'series'))];
  }
  /* Hauptdarsteller: bei Serien zuerst, wer in den meisten Folgen dabei ist */
  function castOf(d) {
    const tv = d.aggregate_credits?.cast, seen = new Set();
    const l = tv ? tv.map(c => ({ ...c, character: [...(c.roles || [])].sort((p, q) => (q.episode_count || 0) - (p.episode_count || 0))[0]?.character })).sort((p, q) => (q.total_episode_count || 0) - (p.total_episode_count || 0) || p.order - q.order) : [...(d.credits?.cast || [])].sort((p, q) => p.order - q.order);
    return l.filter(c => c.id && c.name && !seen.has(c.id) && seen.add(c.id)).slice(0, 12).map(c => drop({ id: c.id, n: c.name, r: (c.character || '').slice(0, 80) || undefined, p: c.profile_path || undefined }));
  }
  /* Durchschnitt aller Nutzer eines Dienstes auf 5 Sterne: r Wert, n Zahl der Bewertungen, s Dienst. Unter drei Bewertungen sagt er nichts, dann ist n 0. */
  const crowdOf = (r, n, s, u) => r > 0 && n > 2 ? drop({ r: Math.round(Math.min(r, 5) * 100) / 100, n, s, u }) : { n: 0 };
  const screenCrowd = d => crowdOf(d.vote_average / 2, d.vote_count, 'TMDB');
  /* Bücher: Apple Books in Deutschland. Hat dort kaum jemand bewertet, zählt Open Library mit, der mit mehr Bewertungen gewinnt.
     Der Titel muss genau passen, sonst stünde bei Band 1 die Bewertung des Sammelbands. */
  async function crowd(x) {
    if (x.type !== 'book') { const id = x.tmdb || (await findScreen(x))?.tmdb; return id ? screenCrowd(await tmdb(`${kind(x.type)}/${id}`)) : { n: 0 }; }
    const main = headOf(x.title), last = lastName(x.author), t = [x.title, main].map(fold); let err;
    const a = (await apple(`${main} ${last}`).catch(e => { err = e; return []; }))
      .filter(y => y.votes && y.stars && [y.title, headOf(y.title)].some(v => t.includes(fold(v))) && y.names.some(n => lastName(n) === last)).sort((p, q) => q.votes - p.votes)[0];
    const A = a ? crowdOf(a.stars, a.votes, 'Apple Books', a.link) : { n: 0 }; if (A.n > 4) return A;
    const O = await (async () => {
      const k = x.ol || (await findBook(x))?.ol; if (!k) return { n: 0 };
      const d = (await get(`${OL}/search.json?q=${encodeURIComponent(`key:"${k}"`)}&limit=1&fields=key,ratings_average,ratings_count`)).docs?.[0];
      return d ? crowdOf(d.ratings_average, d.ratings_count, 'Open Library', OL + k) : { n: 0 };
    })().catch(e => { err = e; return { n: 0 }; });
    const best = O.n > A.n ? O : A; if (!best.n && err) throw err;
    return best;
  }
  const castQ = k => k === 'tv' ? 'aggregate_credits' : 'credits';
  async function cast(x) {
    const id = x.tmdb || (await findScreen(x))?.tmdb; if (!id) return [];
    return castOf(await tmdb(`${kind(x.type)}/${id}`, { append_to_response: castQ(kind(x.type)) }));
  }
  /* Filme und Serien mit einer Darstellerin oder einem Darsteller. Kleine Rollen rutschen nach hinten,
     Auftritte als sie selbst, Talkshows und einzelne Gastfolgen fallen weg. */
  async function byActor(id) {
    const all = ((await tmdb(`person/${+id}/combined_credits`)).cast || []).filter(c => !c.video && !/^(self|selbst|sich selbst|(er|sie) selbst|himself|herself)\b/i.test((c.character || '').trim()) && !/uncredited|archive|archiv/i.test(c.character || '') && !(c.genre_ids || []).some(g => [10763, 10764, 10767, 99].includes(g)));
    const w = c => (c.vote_count || 0) * (c.order == null || c.order < 6 ? 1 : c.order < 13 ? .5 : .15);
    const pick = (media, type) => { const seen = new Set(); return all.filter(c => c.media_type === media && (media === 'movie' || (c.episode_count || 0) > 2)).sort((p, q) => w(q) - w(p) || (q.popularity || 0) - (p.popularity || 0)).filter(c => !seen.has(c.id) && seen.add(c.id)).slice(0, 60).map(c => drop({ ...card(c, type), score: c.vote_count > 20 ? c.vote_average : undefined })); };
    return [...pick('movie', 'film'), ...pick('tv', 'series')];
  }
  /* neue und angekündigte Filme eines Regisseurs, mit deutschem Kinostart, falls TMDB ihn kennt */
  async function newFilms(name, x) {
    const who = await makerId(name, x); if (!who) return [];
    const from = inDays(-210), to = inDays(540), seen = new Set(), out = [];
    const l = ((await tmdb(`person/${who}/movie_credits`)).crew || []).filter(c => c.job === 'Director' && c.release_date > inDays(-400) && c.release_date < to && c.poster_path && !c.video && !(c.genre_ids || []).includes(99) && !seen.has(c.id) && seen.add(c.id)).sort((p, q) => (q.popularity || 0) - (p.popularity || 0)).slice(0, 4);
    for (const c of l) {
      const d = await tmdb('movie/' + c.id, { append_to_response: 'release_dates' }), de = (d.release_dates?.results?.find(r => r.iso_3166_1 === 'DE')?.release_dates || []).filter(r => r.type > 1 && r.type < 5).map(r => r.release_date.slice(0, 10)).sort()[0];
      const date = de || c.release_date; if (date < from || date > to || (d.runtime && d.runtime < 50)) continue;
      out.push(drop({ ...card(c, 'film'), author: name, date }));
    }
    return out;
  }
  /* neueste Staffeln einer Serie */
  async function newSeason(x) {
    const id = x.tmdb || (await findScreen(x))?.tmdb; if (!id) return [];
    const s = ((await tmdb('tv/' + id)).seasons || []).filter(v => v.season_number > 1 && v.air_date > inDays(-210) && v.air_date < inDays(450)).sort((p, q) => p.season_number - q.season_number);
    return s.map(v => ({ n: v.season_number, date: v.air_date })).slice(-2);
  }
  async function screenDetails(x) {
    let p = {}, id = x.tmdb; const k = kind(x.type);
    if (!id) { const f = await findScreen(x); if (!f) return {}; p = merge(x, f); id = f.tmdb; }
    const d = await tmdb(`${k}/${id}`, { append_to_response: castQ(k) + ',translations,watch/providers' });
    const c = card(d, x.type), en = d.translations?.translations?.find(t => t.iso_639_1 === 'en')?.data || {}, enT = en.title || en.name;
    Object.assign(p, { tmdb: id, img: c.img, back: c.back, watch: watch(d), cast: castOf(d), pub: { ...screenCrowd(d), d: TODAY().toLocaleDateString('sv') } });
    if (!x.year && c.year) p.year = c.year;
    if (!x.genre && c.genre) p.genre = c.genre;
    if (!x.titleEn && !p.titleEn) { const e = c.titleEn || enT; p.titleEn = e && kt(e) !== kt(p.title || x.title) ? e : ''; }
    if (!x.author) p.author = (k === 'tv' ? d.created_by : d.credits?.crew?.filter(m => m.job === 'Director') || []).map(m => m.name).slice(0, 3).join(', ');
    if (k === 'movie') { if (!x.minutes && d.runtime) p.minutes = d.runtime; } else {
      const eps = (d.seasons || []).filter(s => s.season_number > 0 && s.episode_count > 0).map(s => s.episode_count);
      if (eps.length) Object.assign(p, { eps, seasons: eps.length, episodes: eps.reduce((a, b) => a + b, 0) });
      const m = d.episode_run_time?.[0] || d.last_episode_to_air?.runtime; if (!x.minutes && m) p.minutes = m;
    }
    const text = d.overview;
    if (!text) { const w = await wiki({ title: p.title || x.title, titleEn: x.titleEn || p.titleEn, author: x.author || p.author }).catch(() => null); if (w?.text) { p.summary = w.text; p.sumSrc = { name: 'Wikipedia (CC BY-SA)', url: w.url }; } }
    if (self.STAPEL_EN && en.overview) p.sumEn = { t: en.overview, name: 'TMDB', url: `https://www.themoviedb.org/${k}/${id}` };
    if (text) { p.summary = text; p.sumSrc = { name: 'TMDB', url: `https://www.themoviedb.org/${k}/${id}` }; }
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
    let one = await tmdb('discover/' + k, q);
    /* für die Top 250 reichen die strengen Grenzen manchmal nicht, dann einmal lockern */
    if (!y && !dec && one.total_results < 250) { q['vote_count.gte'] = Math.round(q['vote_count.gte'] / 2.5); one = await tmdb('discover/' + k, q); }
    const more = await Promise.all(Array.from({ length: 12 }, (_, i) => i + 2).filter(p => p <= one.total_pages).map(p => tmdb('discover/' + k, { ...q, page: p }).catch(() => ({})))), seen = new Set();
    return [one, ...more].flatMap(p => p.results || []).filter(d => !seen.has(d.id) && seen.add(d.id)).slice(0, 250).map(d => ({ ...card(d, type), score: Math.round(d.vote_average * 10) / 10 }));
  }
  /* ---- Ähnliche Filme und Serien ---- Kandidaten: Empfehlungen von TMDB, Titel mit denselben Stichwörtern und vom selben
     Regisseur. Danach zählt, was wirklich passt: seltene gemeinsame Stichwörter, Genres, Machart, Zeit und Bewertung. */
  const BLAND = /stinger|woman director|independent film|based on|sequel|prequel|remake|reboot|3d|imax|violence|nudity|^sex$|black and white|cult film|blockbuster|live action|short film|christmas|anthology|^murder$|^love$|^suspense$|miniseries|spin off|shared universe|^dc |^marvel|new york|los angeles|london|california|paris|^[a-z]+ing$/i;
  const likeCache = new Map();
  async function similarScreen(x) {
    const id = x.tmdb || (await findScreen(x))?.tmdb; if (!id) return [];
    const ck = x.type + id; if (likeCache.has(ck)) return likeCache.get(ck);
    const k = kind(x.type), p = `${k}/${id}`, one = (u, q) => tmdb(u, q).then(r => r.results || []).catch(() => []);
    const d = await tmdb(p, { append_to_response: 'keywords,recommendations' + (k === 'movie' ? ',credits' : '') });
    const gen = new Set((d.genres || []).map(g => g.id)), kw = l => (l?.keywords || l?.results || []).filter(w => !BLAND.test(w.name)), mine = kw(d.keywords), own = new Set(mine.map(w => w.id));
    const dir = d.credits?.crew?.find(m => m.job === 'Director')?.id, base = { include_adult: 'false', sort_by: 'vote_count.desc', 'vote_count.gte': k === 'tv' ? 60 : 150 };
    /* je Stichwort eine Abfrage: Sie liefert Kandidaten und zeigt, wie selten das Stichwort ist */
    const words = mine.slice(0, 12), rare = {};
    const [r2, by, sim, ...hits] = await Promise.all([
      one(p + '/recommendations', { page: 2 }), dir ? one('discover/movie', { ...base, with_crew: dir }) : [], one(p + '/similar'),
      ...words.map(w => tmdb('discover/' + k, { ...base, with_keywords: w.id }).then(r => { rare[w.id] = 1 / Math.log2(3 + (r.total_results || 0)); return r.results || []; }).catch(() => [])),
    ]);
    const pool = new Map(), put = (l, f) => l.forEach((r, i) => { if (r.id !== id && r.poster_path && r.id) { const e = pool.get(r.id) || pool.set(r.id, { r, s: 0 }).get(r.id); f(e, i); } });
    put([...(d.recommendations?.results || []), ...r2], (e, i) => { e.s += 1.9 / (1 + i / 12); });
    hits.forEach((l, n) => put(l, e => { e.s += 1.6 * (rare[words[n].id] || 0); })); put(by, e => { e.s += .9; e.dir = 1; }); put(sim, () => {});
    const year = +(d.release_date || d.first_air_date || '').slice(0, 4), animated = 16, family = 10751, docu = 99, horror = 27;
    for (const e of pool.values()) {
      const g = new Set(e.r.genre_ids || []), both = [...g].filter(v => gen.has(v)).length, y = +(e.r.release_date || e.r.first_air_date || '').slice(0, 4), n = e.r.vote_count || 0;
      e.s += gen.size && g.size ? 2.2 * both / (gen.size + g.size - both) : 0; if (gen.size && !both) e.s -= 1.5;
      for (const [v, m] of [[animated, 1.6], [docu, 1.6], [horror, 1], [family, .8]]) if (g.has(v) !== gen.has(v)) e.s -= m;
      e.s += ((n * (e.r.vote_average || 0) + 150 * 6.3) / (n + 150) - 6.3) * .55 - (n < 40 ? .8 : 0) - (y && year ? Math.min(Math.abs(y - year) / 30, 1) * .9 : 0) + (e.r.original_language === d.original_language ? .35 : 0);
    }
    /* die besten 22 genauer ansehen: ihre Stichwörter */
    const top = [...pool.values()].sort((a, b) => b.s - a.s).slice(0, 22);
    if (own.size) {
      await Promise.all(top.map(async e => { e.k = new Set(kw(await tmdb(`${k}/${e.r.id}/keywords`).catch(() => null)).map(w => w.id)); }));
      const w = v => rare[v] || .12, all = [...own].map(w).sort((a, b) => b - a).slice(0, 6).reduce((a, b) => a + b, 0) || 1;
      for (const e of top) { let v = 0; for (const t of e.k) if (own.has(t)) v += w(t); e.s += Math.min(v / all, 1) * 4.5 - (v || !e.k.size ? 0 : own.size > 3 ? 1 : .4); }
    }
    top.sort((a, b) => b.s - a.s);
    /* Nachschub für „Andere zeigen“: der Rest nach Punkten, solange Genre und Machart passen */
    const first = new Set(top), good = top.filter((e, i) => e.s > Math.max(1, top[0].s * .3) || i < 8), rest = [...pool.values()].filter(e => !first.has(e) && e.s > .9).sort((a, b) => b.s - a.s);
    let n = 0; const out = [...good, ...rest].filter(e => !e.dir || ++n < 6).slice(0, 90).map(e => card(e.r, x.type));
    if (out.length) likeCache.set(ck, out);
    return out;
  }
  return {
    cast, byActor, sameWho, pages: pagesOf,
    keys, kt, merge, study, foreign, bundle, deutsch, fold, tvGenres,
    search: (type, q, show, opt = {}) => type === 'book' ? searchBooks(q, show, opt) : searchScreens(type, q, opt),
    find: x => x.type === 'book' ? findBook(x) : findScreen(x),
    details: x => x.type === 'book' ? bookDetails(x) : screenDetails(x),
    apart, mix, similar: x => x.type === 'book' ? similarBooks(x) : similarScreen(x),
    likeMore: shopLike, likeSteps: STEPS,
    best: bestScreen, streams, englishText,
    trendingBooks, crowd, get apple() { return shopOn(); }, get viaRelay() { return !APPLE && !!relay; }, get needRelay() { return !APPLE && !self.STAPEL_OHNE_SHOP; }, setRelay: (f, g) => { relay = f; relayNew = g; }, genreFor, newsFor: g => !!LESE[g], newBooks, newGenre, newTop, listBlocks, listBooks, zeile, newScreens, newFilms, newSeason, inDays, shop: appleOne, covers: coverChoices, isShop, isGoogle, pic, picNow, picKey, isbnIn, text: bookText, german, by: (type, name, x) => type === 'book' ? byAuthor(name, x?.author === name ? x.ol : '') : byMaker(name, x), deTitle, classic,
    /* große Bilder für die Titelseite */
    large: u => String(u || '').replace(/-M\.jpg$/, '-L.jpg').replace('/t/p/w342/', '/t/p/w500/').replace(/^(https:\/\/books\.google\.com\/.*&zoom=2)(&w=\d+)?$/, '$1&w=800'),
  };
})();
