'use strict';
{
  const $ = (s) => document.querySelector(s),
    app = $('#app');
  /* Sprache: Der Quelltext ist deutsch. Ist Englisch gewählt, hat store.js vorher en.js geladen, das jeden Text beim Anzeigen
     übersetzt. esc() und KEEP() markieren dabei Eingaben und Daten (Titel, Namen, Notizen), die niemand übersetzen darf.
     TX() übersetzt einzelne Sätze, HTML() ganze Ansichten. */
  const LG = self.STAPEL_EN || null,
    MARK = /[\u0001\u0002]/g,
    KEEP = (s) => '\u0001' + String(s ?? '').replace(MARK, '') + '\u0002',
    TX = (s) => (LG ? LG.text(String(s ?? '')) : String(s ?? '')).replace(MARK, ''),
    /* fertige Texte in beiden Sprachen aus datenschutz.html, gehen nicht durch die Übersetzung */
    RAW = (k) => `<i data-raw="${k}"></i>`,
    HTML = (h) => (LG ? LG.html(h) : h).replace(MARK, '').replace(/<i data-raw="(\w+)"><\/i>/, (_, k) => S[k] || '');
  const esc = (s) => {
    const t = String(s ?? '')
      .replace(MARK, '')
      .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    return LG && t ? KEEP(t) : t;
  };
  /* Titel in der Sprache der App, darunter klein der andere */
  const tn = (x) => (LG && x.titleEn) || x.title,
    tn2 = (x) => (LG ? (x.titleEn && x.titleEn !== x.title ? x.title : '') : x.titleEn),
    tt = (x) => esc(tn(x)),
    tt2 = (x) => esc(tn2(x));
  if (LG) {
    document.documentElement.lang = 'en';
    const n = $('nav');
    n.setAttribute('aria-label', TX(n.getAttribute('aria-label')));
    n.innerHTML = HTML(n.innerHTML);
    app.innerHTML = HTML(app.innerHTML);
  }
  const pad = (n) => String(n).padStart(2, '0'),
    iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()),
    today = () => iso(new Date());
  /* Zahlenformate einrichten ist teuer, deshalb jedes nur einmal */
  const fmts = {},
    fmt = (min, max) => (fmts[min + '-' + max] ??= new Intl.NumberFormat(LG ? 'en-US' : 'de-DE', { minimumFractionDigits: min, maximumFractionDigits: max }));
  const nf = (n, k = 0) => fmt(0, k).format(Number(n || 0));
  const hm = (m) =>
    LG
      ? m >= 60
        ? `${Math.floor(m / 60)} h${m % 60 ? ` ${Math.round(m % 60)} min` : ''}`
        : `${Math.round(m)} min`
      : m >= 60
        ? `${Math.floor(m / 60)} Std.${m % 60 ? ` ${Math.round(m % 60)} Min.` : ''}`
        : `${Math.round(m)} Min.`;
  const MON = LG
    ? 'January February March April May June July August September October November December'.split(' ')
    : ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const dd = (s) => {
    if (!s) return '';
    const t = `${+s.slice(8, 10)}${LG ? '' : '.'} ${MON[+s.slice(5, 7) - 1]} ${s.slice(0, 4)}`;
    return LG ? KEEP(t) : t;
  };
  const clean = (s) =>
    String(s ?? '')
      .replace(/\s+[–—]\s+/g, ', ')
      .trim();
  const G = {
    book: [
      'Roman',
      'Klassiker',
      'Krimi und Thriller',
      'Fantasy',
      'Science-Fiction',
      'Historischer Roman',
      'Liebesroman',
      'Horror',
      'Jugendbuch',
      'Kinderbuch',
      'Biografie',
      'Sachbuch',
      'Geschichte und Politik',
      'Wissenschaft und Technik',
      'Wirtschaft',
      'Psychologie und Ratgeber',
      'Comic und Manga',
      'Lyrik und Drama',
    ],
    film: [
      'Drama',
      'Komödie',
      'Thriller',
      'Krimi',
      'Action',
      'Abenteuer',
      'Science-Fiction',
      'Fantasy',
      'Horror',
      'Romanze',
      'Animation',
      'Dokumentation',
      'Krieg und Geschichte',
      'Musik',
    ],
  };
  const ST = {
    book: [
      ['done', 'Gelesen'],
      ['now', 'Lese ich'],
      ['want', 'Merkzettel'],
      ['quit', 'Abgebrochen'],
    ],
    film: [
      ['done', 'Gesehen'],
      ['want', 'Merkzettel'],
      ['quit', 'Abgebrochen'],
    ],
  };
  G.series = G.film.filter((g) => g !== 'Musik');
  ST.series = [
    ['done', 'Gesehen'],
    ['now', 'Schaue ich'],
    ['want', 'Merkzettel'],
    ['quit', 'Abgebrochen'],
  ];
  const KS = ['book', 'film', 'series'],
    KD = {
      book: { one: 'Buch', many: 'Bücher', dat: 'Büchern', ein: 'ein Buch', acc: 'das Buch', by: 'Autor', c: 'var(--p1)' },
      film: { one: 'Film', many: 'Filme', dat: 'Filmen', ein: 'einen Film', acc: 'den Film', by: 'Regie', c: 'var(--p4)' },
      series: { one: 'Serie', many: 'Serien', dat: 'Serien', ein: 'eine Serie', acc: 'die Serie', by: 'Idee', c: 'var(--p2)' },
    };
  const COL = {
    Roman: '#e8442e',
    Klassiker: '#d9b44a',
    'Krimi und Thriller': '#d11f3a',
    Fantasy: '#6b3fd4',
    'Science-Fiction': '#1f4dff',
    'Historischer Roman': '#a5572a',
    Liebesroman: '#ff8fb8',
    Horror: '#7a1428',
    Jugendbuch: '#ff7a1a',
    Kinderbuch: '#ffd23f',
    Biografie: '#1d8a8a',
    Sachbuch: '#0f9d6b',
    'Geschichte und Politik': '#8a7748',
    'Wissenschaft und Technik': '#12a5d8',
    Wirtschaft: '#2b6b4f',
    'Psychologie und Ratgeber': '#f0a58f',
    'Comic und Manga': '#f23ca6',
    'Lyrik und Drama': '#9db4ff',
    Drama: '#e8442e',
    Komödie: '#ffc62e',
    Thriller: '#d11f3a',
    Krimi: '#8f2233',
    Action: '#ff5a1f',
    Abenteuer: '#2f9e5b',
    Romanze: '#ff8fb8',
    Animation: '#35b8f0',
    Dokumentation: '#0f9d6b',
    'Krieg und Geschichte': '#77754a',
    Musik: '#f23ca6',
  };
  const col = (g) => COL[g] || '#8a8a8a',
    /* Bis Update 72 floss das Orange von Bestseller-Aufklebern in tone ein, auch bei schwarzen Covern. Sieht tone danach aus, gilt die
       kräftigste Farbe aus rk (dort zählt der Aufkleber nicht). Ist rk noch nicht da, ein ruhiges Dunkel. */
    aufkl = (c) => {
      const [a, b, e] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
        m = Math.max(a, b, e),
        q = m - Math.min(a, b, e),
        t = q && m === a ? (60 * (b - e)) / q : 180;
      return m > 90 && q / m > 0.3 && t > -4 && t < 24;
    },
    toneRk = (x) => {
      const l = [0, 7, 14].map((i) => x.rk.slice(i, i + 7)),
        w = (c) => {
          const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
          return Math.max(...v) - Math.min(...v);
        };
      return w(l[0]) > 40 ? l[0] : l.slice(1).sort((a, b) => w(b) - w(a)).find((c) => w(c) > 60) || l[0];
    },
    tone = (x) => {
      const c = /^#[0-9a-f]{6}$/i.test(x.tone || '') ? x.tone : col(x.genre);
      if (x.type !== 'book' || !x.tone || !aufkl(c)) return c;
      return /^(#[0-9a-f]{6}){3}$/i.test(x.rk || '') ? toneRk(x) : '#37343c';
    };
  const lumOf = (c) => {
      const f = (v) => {
        v /= 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    },
    conOf = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
    hexOf = (c) =>
      '#' +
      c
        .map((v) =>
          Math.max(0, Math.min(255, Math.round(v)))
            .toString(16)
            .padStart(2, '0'),
        )
        .join('');
  const fgOf = (c) => {
    const n = parseInt(c.slice(1), 16),
      f = (v) => {
        v /= 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
    return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255) > 0.2 ? '#000' : '#fff';
  };
  const IC = {
    heart: '<path d="M12 20.300S3.600 15.400 3.600 9.200A4.600 4.600 0 0 1 12 6.600a4.600 4.600 0 0 1 8.400 2.600c0 6.200-8.400 11.100-8.400 11.100z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    people:
      '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.4-4 3-6 6.500-6s6.100 2 6.500 6M16 5.300a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>',
    cover:
      '<rect x="4" y="4" width="6.500" height="7" rx="1"/><rect x="13.500" y="4" width="6.500" height="7" rx="1"/><rect x="4" y="14" width="6.500" height="6" rx="1"/><rect x="13.500" y="14" width="6.500" height="6" rx="1"/>',
    list: '<path d="M4 5h3.500v4H4zM4 15h3.500v4H4zM11 7h9M11 17h9"/>',
    spine: '<path d="M4 4h4v15H4zM8 7h4v12H8zM14 6.500l3.800-1 3.400 13-3.800 1zM3 21.500h18"/>',
    stapel: '<rect x="4" y="15.500" width="16" height="4.500" rx="1"/><rect x="6" y="10" width="13" height="4.500" rx="1"/><rect x="5" y="4.500" width="12" height="4.500" rx="1"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    edit: '<path d="M4 20l1-4L16.5 4.500a2 2 0 0 1 3 3L8 19z"/>',
    share: '<path d="M12 15V3.500M8 7l4-3.500L16 7M8 10.500H5.500V20.500h13V10.500H16"/>',
    out: '<path d="M8 16L17 7M9 7h8v8"/>',
    find: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
    tour: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',
    more: '<path d="M4 8h16M4 16h16"/>',
    talk: '<path d="M12 4c4.700 0 8.500 3.200 8.500 7.300s-3.800 7.300-8.500 7.300c-1 0-2-.1-2.900-.4L4.800 20l1-3.500C4.300 15.200 3.500 13.300 3.500 11.300 3.500 7.200 7.300 4 12 4z"/>',
    send: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    dots: '<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="2.6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.500v5l4.500-2.500z"/>',
    star: '<path d="M12 3.500l2 6.500 6.500 2-6.500 2-2 6.500-2-6.500-6.500-2 6.500-2z"/>',
    rank: '<path d="M5 20v-6M12 20V4M19 20v-10"/>',
    chat: '<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.500 3.500V17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M8 9.500h8M8 12.700h5"/>',
    globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',
    lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8.500 10.500V7.500a3.500 3.500 0 0 1 7 0v3"/>',
    up: '<path d="M4 4.500h16M12 20V9M7.500 13.500L12 9l4.500 4.500"/>',
    invite: '<circle cx="10" cy="8" r="3.600"/><path d="M3.500 20c.4-3.800 3-5.800 6.500-5.800s6.100 2 6.500 5.800M19 6v6M16 9h6"/>',
    plant: '<path d="M8 14.500h8l-1 6H9zM12 14.500V9M12 10.500C12 7 9.500 5 5.500 5c0 3.800 2.500 5.500 6.500 5.500zM12 9c0-3.200 2.200-5.500 6-5.500 0 3.800-2.200 5.500-6 5.500z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.800h.01"/>',
    bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4"/>',
    turn: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300M19.500 3.500v4.500H15"/>',
  };
  const ico = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

  const S = {
    items: {},
    fq: {},
    ready: false,
    mode: 'load',
    kind: 'book',
    shelf: 'done',
    sort: 'date',
    find: null,
    limit: 120,
    tab: 'regal',
    year: 'all',
    metric: 'pages',
    bar: null,
    /* Statistik: zahl, stapel oder kal, wird nicht gespeichert (jeder Start beginnt mit den Zahlen). kam: offener Monat, 2026-03.
       stm: Monat am Regler des Jahresstapels. zi: Buch, das gerade aus dem Merkzettel gezogen ist. */
    sk: 'zahl',
    stm: null,
    zi: '',
    kam: '',
    gk: 'book',
    q: '',
    res: null,
    /* in dieser Suche auf den Merkzettel gelegt */
    wa: {},
    feed: undefined,
    /* re: Antworten gibt es (SQL zu Update 51 ist da), wr: Freunde je Titel */
    re: false,
    /* Nachrichten: Übersicht (null heißt SQL zu Update 52 fehlt), offene Gespräche je Freund, angefangene Texte */
    chats: undefined,
    tk: {},
    cd: {},
    ca: {}, // Titel einer Empfehlung, der an der nächsten Nachricht hängt, je Freund
    fz: {}, // offene Blöcke in den Neuigkeiten
    wr: {},
    /* Lesepartner je eigenes Buch, null heißt: SQL zu Update 57 fehlt */
    mit: {},
    edit: null,
    form: null,
    busy: {},
    err: {},
    recs: {},
    wish: '',
    imp: null,
    drafts: {},
    dn: 0,
    del: null,
    disc: 'me',
    /* Bücher: Regal ist voreingestellt, der Merkzettel hat eine eigene Ansicht und kein Regal */
    look: 'spine',
    lookw: 'stapel',
    look2: 'cover',
    flook: 'spine',
    nwp: {},
    fs: {},
    sup: false,
    wf: 'all',
    gf: 'all',
    gm: false,
    /* gewählte eigene Liste auf dem Merkzettel */
    ls: '',
    /* Neuigkeiten: alle, book, film oder series. Die Wahl bleibt je Gerät. */
    fk: (() => {
      try {
        return /^(book|film|series)$/.exec(localStorage.getItem('stapel-news'))?.[0] || '';
      } catch {
        return '';
      }
    })(),
    fl: {},
    recIn: null,
    rq: null,
    fof: {},
    showfr: null,
    /* Kurzrezensionen der Freunde. null heißt: das SQL dazu fehlt, dann ist alles ausgeblendet */
    rvs: null,
    rvo: {},
    /* angefangene Bemerkungen je Buch und die offene Zeile auf der Buchseite */
    mjt: {},
    /* Vorschläge, auf die man gerade geantwortet hat: nein, kenn (Sterne offen), da:KENNUNG */
    vx: {},
    mjo: '',
    /* wen ich blockiert habe. null heißt: das SQL dazu fehlt, dann gibt es Melden und Blockieren nicht */
    bl: null,
    per: {},
    ch: { book: 'pop', film: 'top', series: 'tops' },
    cg: '',
    charts: {},
    goals: {},
    ge: false,
    /* gewähltes Jahr beim Jahresziel, leer heißt: wie oben ausgewählt */
    gn: '',
    view: null,
    friends: null,
    fr: null,
    name: '',
    auth: 'in',
    zq: null,
    zt: '',
    zp: '',
    ry: null,
    part: {},
    live: {},
    auto: {},
    moved: {},
  };
  /* bei jeder Änderung hochzählen, daran erkennt die App eine neue Version */
  const VERSION = '02.01.2027, 17:00 Uhr';
  /* Was ist neu: bei jedem Update oben einen Eintrag ergänzen, n ist die Nummer des Updates.
     Die App zeigt ihn beim nächsten Öffnen einmal, nachlesen geht unter Mehr. Jede Zeile: Symbol, Titel, ein Satz.
     Das Fenster ist nur für neue Funktionen und größere behobene Probleme. Kleinigkeiten bekommen als vierte Angabe 'klein',
     dann stehen sie nur unter „Was ist neu“. 'symbol' steht beim neuen Logo, siehe symOld.
     Die Texte brauchen wie alle anderen eine Übersetzung in en.js. */
  const NEWS = [
    ...(self.STAPEL_PUSH
      ? [{ n: 90, d: '2027-01-02', l: [['bell', 'Mitteilungen', 'Dein iPhone sagt Bescheid, wenn dir jemand schreibt, etwas empfiehlt oder antwortet.']] }]
      : []),
    {
      n: 94,
      d: '2027-01-02',
      l: [['people', 'Profilbild', 'Die Auswahl eines Fotos geht nicht mehr verloren und sagt, was gerade passiert.', 'klein']],
    },
    {
      n: 93,
      d: '2027-01-02',
      l: [
        ['people', 'Profilbild', 'Ein Foto oder ein Andenken aus deinem Regal, unter „Mehr“, „Dein Konto“.', 'klein'],
        ['cover', 'Neu für dich', 'Kleiner, und Bücher mit Cover stehen schon beim ersten Öffnen vorn.', 'klein'],
      ],
    },
    {
      n: 92,
      d: '2027-01-02',
      l: [
        ['find', 'Passendere Vorschläge', 'Alle deine Bewertungen und der Merkzettel zählen jetzt mit.', 'klein'],
        ['ok', 'Auf Vorschläge antworten', 'Mit „Nichts für mich“ und „Kenne ich schon“ lernt Stapel deinen Geschmack.', 'klein'],
      ],
    },
    {
      n: 91,
      d: '2027-01-02',
      l: [
        ['edit', 'Was denkst du gerade?', 'Auf der Buchseite schreibst du beim Lesen, Freunde sehen es erst, wenn sie so weit sind.', 'klein'],
        ['spine', 'Lese ich gerade', 'Steht jetzt auf einem eigenen Brett.', 'klein'],
        ['people', 'Neuigkeiten', 'Jeder Eintrag liegt auf einer eigenen Karte.', 'klein'],
      ],
    },
    {
      n: 89,
      d: '2027-01-02',
      l: [['edit', 'Kurzrezensionen', 'In den Neuigkeiten klappst du lange Texte mit „Weiterlesen“ auf.', 'klein']],
    },
    {
      n: 88,
      d: '2027-01-02',
      l: [['plus', 'Lese ich gerade', 'Über das Plus trägst du ein neues Buch direkt ein.', 'klein']],
    },
    {
      n: 87,
      d: '2027-01-01',
      l: [['cover', 'Neu für dich', 'Titel ohne Cover stehen jetzt am Ende.', 'klein'], ['list', 'Statistik', 'Öffnet jetzt mit „Gesamt“, dein Jahresziel steht auch dort.', 'klein']],
    },
    {
      n: 86,
      d: '2027-01-01',
      l: [['lock', 'Neue Konten privater', '„Meine Freunde zeigen“ ist dort anfangs aus.', 'klein']],
    },
    {
      n: 85,
      d: '2027-01-01',
      l: [['cover', 'Cover', 'Falsche Cover bei neuen Büchern behoben, Kacheln und Bestenlisten laden früher.', 'klein']],
    },
    {
      n: 84,
      d: '2027-01-01',
      l: [['list', 'Liste einlesen', 'Bücher mit Untertitel werden jetzt als vorhanden erkannt.', 'klein'], ['cover', 'Neu für dich', 'Die Cover der nächsten Seiten laden im Voraus.', 'klein']],
    },
    {
      n: 83,
      d: '2026-12-31',
      l: [['cover', 'Cover besser erkannt', 'Beim Einlesen von Bildschirmfotos wird jedes Cover einzeln gelesen.', 'klein']],
    },
    {
      n: 82,
      d: '2026-12-31',
      l: [
        ['talk', 'Auf Empfehlungen antworten', 'Die Sprechblase an einer Empfehlung öffnet das Gespräch, der Titel hängt schon dran.'],
        ['people', 'Alle Titel im Block', 'Trägt jemand viel auf einmal ein, zeigt ein Tipp die Cover mit Sternen.', 'klein'],
        ['edit', 'Kurzrezensionen einzeln', 'Sie gehen in den Neuigkeiten nicht mehr in einem Block unter.', 'klein'],
      ],
    },
    {
      n: 81,
      d: '2026-12-31',
      l: [['spine', 'Ruhigeres Regal', 'Kein Sprung beim Start, und die Bücher stellen sich nicht mehr bei jedem Wechsel auf.', 'klein']],
    },
    {
      n: 80,
      d: '2026-12-31',
      l: [['spine', 'Cover sofort da', '„Lese ich gerade“ steht beim Start gleich mit Bildern da.', 'klein']],
    },
    {
      n: 79,
      d: '2026-12-31',
      l: [['list', 'Liste einlesen', 'Text aus READO oder Notizen einfügen, Stapel findet die Bücher.', 'klein']],
    },
    {
      n: 78,
      d: '2026-12-31',
      l: [['spine', 'Platz für sehr große Regale', 'Auch mit mehreren Tausend Titeln passt alles aufs Gerät.', 'klein']],
    },
    {
      n: 77,
      d: '2026-12-31',
      l: [
        ['rank', 'Neu und gefragt', 'Neue Bücher viel gelesener Autoren, unter „Entdecken“, „Bestenliste“.'],
        ['globe', 'Regal auf Englisch', 'Auf den Buchrücken stand „undefined“, das ist behoben.', 'klein'],
        ['star', 'Dein Jahr 2026 im Rückblick', 'Im Januar zeigt Stapel noch das alte Jahr.', 'klein'],
        ['find', '„Neu für dich“ genauer', 'Neuerscheinungen kommen jetzt von der Deutschen Nationalbibliothek.', 'klein'],
      ],
    },
    { n: 76, d: '2026-12-31', l: [['books', 'Jahre am Regal', 'Die Schilder überdecken sich nicht mehr.', 'klein']] },
    {
      n: 75,
      d: '2026-12-30',
      l: [
        ['heart', 'Herz für Nachrichten', 'Tippe zweimal auf eine Nachricht, die dir gefällt.'],
        ['stapel', 'Die Katze lebt auf dem Stapel', 'Sie springt in jedem Monat hinauf und bewegt sich wie im Regal.', 'klein'],
      ],
    },
    {
      n: 74,
      d: '2026-12-30',
      l: [
        ['stapel', 'Dein Merkzettel ist ein Stapel', 'Tippe ein Buch an, dann rutscht es heraus.'],
        ['rank', 'Dein Jahresstapel', 'In der Statistik siehst du, wie hoch du dieses Jahr gelesen hast.'],
        ['ok', 'Ausgelesen kommt auf den Stapel', 'Das Buch fällt oben drauf und dein Stapel wächst.', 'klein'],
      ],
    },
    {
      n: 73,
      d: '2026-12-30',
      l: [
        ['back', 'Regal steht sofort', 'Beim Zurückgehen bauen sich die Bücher nicht mehr neu auf.', 'klein'],
        ['cover', 'Kein falsches Orange', 'Aufkleber auf dem Cover färben Buchrücken und Seite nicht mehr.', 'klein'],
      ],
    },
    {
      n: 72,
      d: '2026-12-30',
      l: [
        ['cover', 'Menü oben schwebt', 'Beim Scrollen geht es mit dem Finger weg und kommt wieder.', 'klein'],
        ['rank', '„Gerade beliebt“ ohne Warten', 'Die Liste steht sofort da und erneuert sich nebenbei.', 'klein'],
      ],
    },
    {
      n: 71,
      d: '2026-12-30',
      l: [['next', 'Rundgang erneuert', 'Mit Bildern und auf dem neuesten Stand, unter „Mehr“.', 'klein']],
    },
    {
      n: 70,
      d: '2026-12-30',
      l: [['plant', 'Sammlung: „Fertig“ fällt mehr auf', '„Wegstellen“ und „Aufstellen“ treten dafür zurück.', 'klein']],
    },
    {
      n: 69,
      d: '2026-12-30',
      l: [
        ['spine', 'Lesekalender', 'In der Statistik siehst du dein Jahr in Covern, Monat für Monat.'],
        ['share', 'Zitate als Bild teilen', 'In den Farben des Covers oder auf deinem Regal.'],
      ],
    },
    {
      n: 68,
      d: '2026-12-30',
      l: [['spine', 'Neue Buchrücken', 'Farben aus dem Cover, Stil und Schrift nach Genre.']],
    },
    {
      n: 67,
      d: '2026-12-30',
      l: [['edit', 'Zitate sehen aus wie Zitate', 'Kursiv, in Anführungszeichen und etwas kleiner.', 'klein']],
    },
    { n: 66, d: '2026-12-30', l: [['star', 'Wärmeres Weiß', 'Die helle Ansicht ist nicht mehr so eisig.', 'klein']] },
    {
      n: 65,
      d: '2026-12-30',
      l: [
        ['find', 'Passendere Buchvorschläge', 'Aus demselben Genre und hierzulande bekannt.'],
        ['rank', '„Gerade beliebt“ für Deutschland', 'Statt englischer Dauerbrenner, zu finden unter „Bestenliste“.'],
        ['cover', 'Cover von Google Books', 'Statt von Apple, mit Link auf der Buchseite.', 'klein'],
        ['turn', 'Direkt zum Buch', 'Ein Tipp unter „Lese ich gerade“ öffnet die Buchseite.', 'klein'],
      ],
    },
    { n: 64, d: '2026-12-29', l: [['star', 'Logo von TMDB', 'Unter „Mehr“, „Quellen“.', 'klein']] },
    /* betrifft nur die iPhone-App, im Browser steht es nirgends */
    ...(self.STAPEL_WEB ? [{ n: 63, d: '2026-12-29', l: [['star', 'App-Symbol hell oder dunkel', 'Unter „Mehr“, „Erscheinungsbild“.']] }] : []),
    {
      n: 62,
      d: '2026-12-29',
      l: [['star', 'Regale von Freunden sofort da', 'Mit Holz und Deko, ohne Umspringen.', 'klein']],
    },
    {
      n: 61,
      d: '2026-12-29',
      l: [['star', 'Ruhiger beim Umschalten', 'Was gleich bleibt, bleibt stehen.', 'klein']],
    },
    {
      n: 59,
      d: '2026-12-29',
      l: [['star', 'Menü in Bewegung', 'Die Markierung gleitet beim Wechseln mit.', 'klein']],
    },
    {
      n: 58,
      d: '2026-12-29',
      l: [['star', 'Schwebendes Menü', 'Unten rund und halbtransparent.', 'klein']],
    },
    {
      n: 57,
      d: '2026-12-29',
      l: [
        ['people', 'Zusammen lesen', 'Lest ihr dasselbe Buch, seht ihr auf der Buchseite, wie weit die anderen sind.'],
        ['list', 'Listen zum Auswählen', 'Mehrere Listen stehen jetzt in einem Auswahlfeld.', 'klein'],
        ['next', 'Wischen klebt am Finger', 'Die nächste Seite kommt gleich mit.', 'klein'],
        ['share', 'Regal als Bild', 'In der Sammlung am Regal auf „Teilen“ tippen.', 'klein'],
      ],
    },
    {
      n: 56,
      d: '2026-12-29',
      l: [
        ['talk', 'Nachrichten löschen', 'Im Chat nach links wischen und das Kreuz antippen.', 'klein'],
        ['rank', 'Jahresziel in Seiten', 'Zähl beim Lesen Seiten statt Bücher, wenn du magst.', 'klein'],
        ['next', 'Wischen statt tippen', 'Wisch zur Seite, um zwischen den Bereichen zu wechseln.', 'klein'],
        ['rank', 'Statistik aufgeräumt', 'Das Jahr wählst du jetzt neben der Überschrift.', 'klein'],
        ['people', 'Freunde sofort da', 'Die Seite öffnet sich ohne Laden.', 'klein'],
      ],
    },
    {
      n: 55,
      d: '2026-12-29',
      l: [['list', 'Weniger im Regal', '„Lese ich gerade“ zeigt nur noch die Cover.', 'klein']],
    },
    {
      n: 54,
      d: '2026-12-29',
      l: [
        ['list', 'Eigene Listen', 'Teil deinen Merkzettel auf, zum Beispiel für den Urlaub.'],
        ['find', 'Neuigkeiten filtern', 'Unter „Freunde“ nur Bücher, Filme oder Serien zeigen.'],
        ['star', 'Weichere dunkle Ansicht', 'Dunkles Violett statt Schwarz.'],
        ['send', 'Titel schicken', 'Beim Schicken nach Büchern, Filmen oder Serien wählen.', 'klein'],
      ],
    },
    {
      n: 53,
      d: '2026-12-28',
      l: [['ok', 'Lesbarer und mit Regeln', 'Neu unter „Mehr“: die Regeln für alles, was Freunde sehen.', 'klein']],
    },
    {
      n: 52,
      d: '2026-12-28',
      l: [['talk', 'Nachrichten an Freunde', 'Schreibt euch und schickt Bücher, Filme oder Serien mit.']],
    },
    {
      n: 51,
      d: '2026-12-28',
      l: [
        ['star', 'Bessere Vorschläge', 'Sachbücher und Romane werden jetzt getrennt.'],
        ['talk', 'Neuigkeiten kommentieren', 'Tipp unter „Freunde“ auf die Sprechblase.'],
      ],
    },
    {
      n: 50,
      d: '2026-12-28',
      l: [
        ['spine', 'Bretter oder Schrank', 'Form und Holz deines Regals wählst du jetzt getrennt.'],
        ['plant', 'Sammlung nach Anlass sortiert', 'Mit neuem Kerzenleuchter. Die Katze gibt es für 15 Andenken.', 'klein'],
        ['find', 'Leben im Regal', 'Fische schwimmen, und die Katze schläft nicht immer.', 'klein'],
      ],
    },
    {
      n: 49,
      d: '2026-12-28',
      l: [['edit', 'Seite einfach eintippen', 'Tipp im Regal auf deinen Stand oder im Buch auf die Zahl.']],
    },
    {
      n: 48,
      d: '2026-12-28',
      l: [
        ['find', 'Fehlende Genres', 'Stapel trägt sie bei Büchern jetzt selbst nach.', 'klein'],
        ['spine', 'Sammlung mit Blick aufs Regal', 'Beim Öffnen rückt das erste Brett ins Bild.', 'klein'],
      ],
    },
    {
      n: 47,
      d: '2026-12-27',
      l: [
        ['star', 'Mehr „Neu für dich“', 'Jetzt auch Neues aus deinen Lieblingsgenres.'],
        ['spine', 'Holz am Regal wechseln', 'Die drei Hölzer stehen unten in deiner Sammlung.', 'klein'],
        ['plant', 'Sammlung neben dem Merkzettel', 'Dort öffnest du deine Deko. Von den Gläsern wählst du eins.', 'klein'],
      ],
    },
    {
      n: 46,
      d: '2026-12-27',
      l: [
        ['back', 'Zurück heißt zurück', 'Wischen und Pfeil führen überall genau eine Seite zurück.'],
        ['plant', 'Deko direkt ins Regal ziehen', 'Halte ein Andenken in deiner Sammlung und zieh es hoch.', 'klein'],
        ['spine', 'Dein Regal steht vorn', 'Wählst du danach Kacheln oder Liste, bleibt es dabei.', 'klein'],
        ['globe', '„Neu für dich“ aufgeräumt', 'Ohne fremdsprachige Ausgaben und Sammelbände.', 'klein'],
      ],
    },
    {
      n: 45,
      d: '2026-12-27',
      l: [
        ['spine', 'Bücherregal aus Holz', 'Eiche, Nussbaum oder Birke, unten in deiner Sammlung.'],
        ['plant', 'Deko zum Freischalten', 'Erlies dir Pflanzen, Pokale und Fische fürs Regal.'],
        ['people', 'Regale deiner Freunde', 'Tipp auf ein Andenken, dann siehst du, wofür es steht.'],
        ['lock', 'Hörbuch als Notiz', 'Die Seiten zählen mit, Freunde sehen es nicht.', 'klein'],
        ['globe', 'Mehr Sprachen', 'Auf der Seite eines Titels zur Auswahl.', 'klein'],
        ['find', 'Fehlende Seitenzahlen', 'Stapel sucht sie jetzt selbst.', 'klein'],
      ],
    },
    {
      n: 44,
      d: '2026-12-27',
      l: [['heart', 'Herzen für Neuigkeiten', 'Unter „Freunde“ stehen jetzt auch deine eigenen.']],
    },
    {
      n: 43,
      d: '2026-12-27',
      l: [['people', 'Freunde nebeneinander', 'Oben in einer Reihe, vorn das Plus zum Einladen.', 'klein']],
    },
    {
      n: 42,
      d: '2026-12-27',
      l: [['cover', 'Neues Logo', 'Der bunte Stapel ist jetzt das Symbol der App.', 'symbol']],
    },
    {
      n: 40,
      d: '2026-12-27',
      l: [
        ['up', 'Jahresziel fürs nächste Jahr', 'In der Statistik neben „Jahresziel“ aufs Jahr tippen.'],
        ['find', 'Vorschläge ohne Warten', '„Neue Vorschläge“ erscheinen jetzt sofort.', 'klein'],
        ['cover', 'Keine Lektürehilfen mehr', 'Schülerhilfen fehlen jetzt unter „Neu für dich“.', 'klein'],
      ],
    },
    {
      n: 39,
      d: '2026-12-27',
      l: [
        ['people', 'Neues von Freunden', 'Wer was beendet, bewertet oder rezensiert hat.'],
        ['find', 'Eine Suche für alles', 'Die Lupe im Regal findet auch neue Titel.'],
        ['back', 'Titelseiten einheitlich', 'Gleiche Knöpfe bei Büchern, Filmen und Serien.', 'klein'],
        ['turn', 'Kein Vorwärtswischen mehr', 'Zurückwischen geht weiter wie gewohnt.', 'klein'],
      ],
    },
    {
      n: 38,
      d: '2026-12-27',
      l: [
        ['up', 'Jahresziel auf einen Blick', 'Grün heißt im Plan, der Strich zeigt den Stand für heute.'],
        ['cover', 'Buchseite mit Farbe bis oben', 'Der leere Streifen über dem Cover ist weg.', 'klein'],
        ['rank', 'Entdecken aufgeräumt', 'Die Charts heißen jetzt Bestenliste.', 'klein'],
      ],
    },
    {
      n: 37,
      d: '2026-12-27',
      l: [
        ['cover', 'Neue Konten starten leer', 'Klare erste Schritte statt Beispieltiteln.', 'klein'],
        ['up', 'Leiste oben läuft ruhiger', 'Sie folgt beim Scrollen dem Finger.', 'klein'],
      ],
    },
    {
      n: 36,
      d: '2026-12-27',
      l: [['find', 'Suche bleibt bei deinem Wort', 'Andere Schreibweisen sind nur noch ein Vorschlag.', 'klein']],
    },
    {
      n: 35,
      d: '2026-12-27',
      l: [['tour', 'Rundgang ergänzt', 'Jetzt auch mit Merkzettel und Statistik.', 'klein']],
    },
    {
      n: 34,
      d: '2026-12-27',
      l: [['list', 'Goodreads-Anleitung', 'Klarer, was nach dem Anmelden zu tun ist.', 'klein']],
    },
    {
      n: 33,
      d: '2026-12-27',
      l: [
        ['tour', 'Rundgang', 'Zeigt dir kurz, wo was ist. Unter „Mehr“.'],
        ['list', 'Goodreads am Handy importieren', 'Neue Anleitung, die in Safari bleibt.'],
      ],
    },
    {
      n: 32,
      d: '2026-12-27',
      l: [
        ['out', 'Mehr Dienste öffnen ihre App', 'Zum Beispiel HBO Max, Joyn und ZDF.', 'klein'],
        ['ok', 'Weniger Neuigkeiten', 'Nach Updates siehst du nur noch das Wichtigste.', 'klein'],
      ],
    },
    {
      n: 31,
      d: '2026-12-27',
      l: [['out', 'Streamingdienste öffnen', 'Antippen öffnet den Dienst, der Titel ist zum Suchen kopiert.']],
    },
    {
      n: 30,
      d: '2026-12-27',
      l: [['people', 'Gerade dabei', 'Bei Freunden getrennt nach Büchern und Serien, mit Fortschritt.']],
    },
    {
      n: 29,
      d: '2026-12-27',
      l: [
        ['play', 'Schneller', 'Start, Regal und Suche reagieren flüssiger.'],
        ['edit', 'Doppeltippen markiert alles', 'In jeder Eingabezeile, auch neben dem Wort.', 'klein'],
        ['chat', 'Längere Kurzrezensionen', 'Jetzt bis zu 1.000 Zeichen.', 'klein'],
      ],
    },
    {
      n: 28,
      d: '2026-12-27',
      l: [['lock', 'Melden und blockieren', 'Auf der Seite deiner Freunde, ganz unten.']],
    },
    {
      n: 27,
      d: '2026-12-27',
      l: [
        ['chat', 'Kurzrezensionen', 'Ein, zwei Sätze für deine Freunde.'],
        ['up', 'Schnell nach oben', 'Tippe unten noch einmal auf den Bereich.', 'klein'],
      ],
    },
    {
      n: 26,
      d: '2026-12-27',
      l: [
        ['find', 'Suche versteht Tippfehler', 'Auch in Namen, bei Filmen und Serien.'],
        ['turn', 'Mehr ähnliche Bücher', '„Andere zeigen“ findet deutlich mehr Titel.', 'klein'],
      ],
    },
    {
      n: 25,
      d: '2026-12-26',
      l: [
        ['people', 'Freunde von Freunden', 'Ansehen und anfragen. Abschalten: „Dein Konto“.'],
        ['star', 'Bewertung der anderen', 'Steht jetzt auf der Seite jedes Titels.'],
        ['ok', 'Merkzettel ohne Sterne', 'Bewerten kannst du, sobald du fertig bist.', 'klein'],
      ],
    },
    {
      n: 24,
      d: '2026-12-26',
      l: [
        ['lock', 'Kontakt und Datenschutz', 'Was Stapel speichert und wer es sieht.'],
        ['turn', 'Passwort vergessen', 'Auf der Anmeldeseite, mit Code per Mail.'],
      ],
    },
    {
      n: 23,
      d: '2026-12-25',
      l: [['ok', 'Besitze ich schon', 'Für Bücher auf dem Merkzettel, mit Filter.']],
    },
    {
      n: 22,
      d: '2026-12-25',
      l: [
        ['people', 'Besetzung', 'Darsteller antippen, weitere Titel sehen.'],
        ['chat', 'Feedback senden', 'Unter „Mehr“ sagen, was besser werden soll.'],
      ],
    },
    {
      n: 20,
      d: '2026-12-25',
      l: [
        ['play', 'Direkt zum Streaminganbieter', 'Auf den Anbieter tippen und losschauen.'],
        ['star', 'Neu für dich', 'Neues, passend zu deinen Bewertungen.'],
        ['rank', 'Meistgekaufte Bücher', 'Die Top 100 der E-Books in Deutschland.'],
        ['globe', 'Stapel auf Englisch', 'Umstellbar unter „Mehr“ bei „Sprache“.'],
        ['lock', 'Passwort ändern', 'Unter „Mehr“ in deinem Konto.', 'klein'],
        ['up', 'Schneller wechseln', 'Die Leiste kommt beim Hochscrollen sofort.', 'klein'],
        ['turn', 'Mehr Nachschub', '„Andere zeigen“ findet viel mehr Titel.', 'klein'],
        ['ok', 'Behoben', 'Hängendes Scrollen und fehlende Cover.'],
      ],
    },
  ];
  let pendingInvite = '';
  /* Titel als Liste. Die Kopie mit Kennung bleibt gemerkt, solange sich der Titel nicht ändert (Speichern legt immer ein neues Objekt an).
     Deshalb Einträge aus list() nie direkt ändern, nur über patch und patchId. */
  const twins = new WeakMap(),
    lib = () => S.items,
    /* noch kein eigener Titel */
    none = () => !Object.keys(S.items).length,
    list = () => {
      const l = lib(),
        out = [];
      for (const id in l) {
        const x = l[id];
        let y = twins.get(x);
        if (y?.id !== id) twins.set(x, (y = { id, ...x }));
        out.push(y);
      }
      return out;
    };
  /* vorAls: solange die Nachbarseite fürs Wischen gebaut wird, gilt ihre Adresse */
  let vorAls = '';
  const route = () => vorAls || location.hash.slice(1) || 'regal';
  const scr = {};
  let cur = null;
  function go(h) {
    if (route() === h) render();
    else if (wegX()) statt(h);
    else location.hash = h;
  }
  /* Verlauf: Jeder Eintrag trägt seine Nummer und die Ebenen, die auf derselben Adresse offen sind (Person, ihre Liste, Suche,
     Bearbeiten). So führt Zurückwischen immer genau einen Schritt zurück, und der Pfeil geht denselben Weg statt vorwärts. */
  let weg = [],
    wegAt = 0,
    wegFrisch = false,
    wegY = null,
    wegOut = null,
    wegT = 0;
  const wegKey = (u) => (u || []).join('|'),
    /* 'x': ein Fenster von unten ist offen, Zurückwischen schließt es */
    wegX = () => !!weg[wegAt]?.u.includes('x'),
    wegTell = () => dispatchEvent(new Event('weg'));
  function wegSet(u, push) {
    const q = { i: wegAt, u };
    push ? history.pushState(q, '') : history.replaceState(q, '');
    weg[wegAt] = { r: route(), u };
    if (push) weg.length = wegAt + 1;
    try {
      sessionStorage.setItem('stapel-weg', JSON.stringify(weg));
    } catch {}
    wegTell();
  }
  /* neue Adresse */
  function wegNeu() {
    weg.length = ++wegAt;
    wegFrisch = true;
    wegSet([]);
  }
  /* Adresse austauschen, ohne einen neuen Schritt anzulegen */
  function hier(h) {
    history.replaceState({ i: wegAt, u: [] }, '', '#' + h);
    wegSet([]);
  }
  function statt(h) {
    hier(h);
    move();
  }
  /* zurück im Verlauf. Ein doppelter Tipp auf den Pfeil zählt einmal. */
  function wegGo(n) {
    if (performance.now() - wegT < 600) return;
    wegT = performance.now();
    history.go(n);
  }
  /* zu einer früheren Seite: im Verlauf zurück, wenn sie dort liegt */
  function up(h) {
    for (let j = wegAt - 1; j >= 0 && weg[j]; j--) if (weg[j].r === h) return wegGo(j - wegAt);
    if (route() === h) render();
    else statt(h);
  }
  const wegLv = () => {
    const r = route(),
      x = /^[td]-/.test(r) && S.edit != null && curItem().x;
    if (r === 'freunde' && S.fr) return ['f:' + S.fr, ...(S.fa ? ['a:' + S.fa.kind] : S.ff ? ['g'] : [])];
    if (r === 'regal' && S.find != null) return ['s'];
    if (r === 'statistik' && S.sk === 'kal' && S.kam) return ['m'];
    return x && x.title ? ['e'] : [];
  };
  /* nach jedem Zeichnen: neue Ebene in den Verlauf legen, geschlossene wieder herausnehmen */
  function wegStep() {
    if (S.view || !S.ready || !weg[wegAt] || weg[wegAt].r !== route() || $('#sheet')) return;
    const u = wegLv(),
      k = wegKey(u),
      h = weg[wegAt].u;
    const frisch = wegFrisch;
    wegFrisch = false;
    if (k === wegKey(h)) return;
    if (u.length > h.length && !frisch) {
      wegAt++;
      return wegSet(u, true);
    }
    if (u.length >= h.length) return wegSet(u);
    const at = wegAt,
      e = weg[at];
    /* wird mehrmals gezeichnet, darf trotzdem nur einmal zurückgegangen werden */
    if (wegOut === e) return;
    setTimeout(() => {
      if (wegOut === e || wegAt !== at || weg[at] !== e || $('#sheet') || wegKey(wegLv()) !== k || e.r !== route()) return;
      let j = at - 1;
      while (j >= 0 && weg[j]?.r === route() && wegKey(weg[j].u) !== k) j--;
      if (j < 0 || weg[j]?.r !== route()) return wegSet(u);
      wegY = scrollY;
      wegOut = e;
      history.go(j - at);
    });
  }
  function wegPop() {
    const q = history.state;
    if (q?.i == null) return;
    const vorher = wegAt;
    wegAt = q.i;
    wegFrisch = false;
    wegOut = null;
    wegT = 0;
    const r = route(),
      u = q.u || [],
      eins = cur === r;
    if (weg[wegAt]?.r !== r || wegKey(weg[wegAt].u) !== wegKey(u)) weg[wegAt] = { r, u };
    wegTell();
    if (/^[td]-/.test(r)) again2 = r;
    if (eins && $('#sheet')) {
      wegY = null;
      return unsheet();
    }
    const y0 = wegY;
    wegY = null;
    if (eins && wegKey(wegLv()) === wegKey(u)) {
      /* selbst geschlossen: Die Seite steht schon richtig, nur die Stelle halten */
      if (y0 != null) for (const t of [0, 60]) setTimeout(() => cur === r && Math.abs(scrollY - y0) > 1 && scrollTo(0, y0), t);
      return;
    }
    let y = 0;
    if (r === 'freunde') {
      const f = u.find((e) => e.startsWith('f:'))?.slice(2) || null,
        a = u.find((e) => e.startsWith('a:'))?.slice(2);
      if (!f) y = S.frs || 0;
      else if (!a && !u.includes('g')) y = S.fy || 0;
      if (f && f !== S.fr) {
        loadFof(f);
        loadShelf(f);
      }
      S.fr = f;
      S.fa = a ? { kind: a, sort: S.fa?.sort || 'new' } : null;
      S.ff = u.includes('g') || null;
      S.del = null;
    } else if (r === 'regal') {
      if (u.includes('s')) S.find ??= '';
      else if (S.find != null) {
        S.find = null;
        findStop();
      }
    } else if (r === 'statistik') {
      if (!u.includes('m')) S.kam = '';
    } else if (eins && !u.includes('e')) S.edit = S.form = null;
    if (!eins) return void (zur = wegAt < vorher); // die Adresse wechselt, gezeichnet wird gleich
    unsheet();
    render();
    if (r === 'freunde' && !S.fr && $('.fro')) $('.fro').scrollLeft = S.frx || 0;
    for (const t of [0, 60]) setTimeout(() => cur === r && wegAt === q.i && Math.abs(scrollY - y) > 1 && scrollTo(0, y), t);
    scrollTo(0, y);
  }
  function toast(t) {
    const e = $('#toast');
    e.textContent = TX(t);
    e.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => (e.hidden = true), 3600);
  }

  function save(id, x) {
    if (x) S.items[id] = x;
    else delete S.items[id];
    Store.save(id, x || null);
    return Promise.resolve();
  }
  const nid = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const strip = (x) => {
    const y = { ...x };
    delete y.id;
    delete y.reason;
    delete y.stars;
    delete y.count;
    delete y.log;
    delete y.en;
    delete y.score;
    delete y.vs;
    delete y.vq;
    for (const k in y) if (y[k] === undefined) delete y[k];
    return y;
  };

  /* Cover */
  const hash = (s) => {
    let h = 7;
    for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h;
  };
  const MO = [
    (h) => `<circle cx="${40 + (h % 40)}" cy="${h % 2 ? 112 : 104}" r="38" stroke="none"/>`,
    (h) => Array.from({ length: 7 }, (_, i) => `<path d="M0 ${84 + i * 10}H100" stroke-width="${1 + i * 1.1}"/>`).join(''),
    (h) => `<path d="M0 150V${80 + (h % 20)}L100 ${120 - (h % 30)}V150Z" stroke="none"/>`,
    (h) => [14, 25, 36, 47].map((r) => `<circle cx="100" cy="150" r="${r * 1.45}" fill="none" stroke-width="5"/>`).join(''),
    (h) =>
      Array.from(
        { length: 30 },
        (_, i) =>
          `<circle cx="${10 + (i % 6) * 16}" cy="${82 + Math.floor(i / 6) * 14}" r="${1.4 + ((i * 7 + h) % 5)}" stroke="none"/>`,
      ).join(''),
    (h) => `<path d="M50 74a34 34 0 0 1 0 68z" stroke="none"/><circle cx="50" cy="108" r="34" fill="none" stroke-width="2"/>`,
    (h) =>
      Array.from(
        { length: 9 },
        (_, i) => `<path d="M${8 + i * 10.5} 150V${142 - (((h >>> i) % 7) + 1) * 9}" stroke-width="5"/>`,
      ).join(''),
  ];
  const cors = (u) =>
    /^https:\/\/(covers\.openlibrary\.org|image\.tmdb\.org|is\d-ssl\.mzstatic\.com|[\w-]+\.supabase\.co)\//.test(u)
      ? ' crossorigin="anonymous"'
      : '';
  const okUrl = (u) => /^(https:\/\/|data:image\/)/.test(u || ''),
    /* rohe Adresse. Eine von Apple ist nur Kennung (siehe Api.pic), picOf liefert dafür das Bild von Google oder Open Library. */
    rawPic = (x) => (okUrl(x.cover) ? x.cover : okUrl(x.img) ? x.img : ''),
    picOf = (x) => {
      const u = rawPic(x),
        k = !u || Api.isShop(u) ? Api.picKey(x) : '';
      return k ? Api.picNow(k) || '' : u;
    };
  /* Bücher, deren Cover noch gesucht wird: Kennung und Buch. picNo: gerade nicht erreichbar, bis dahin das gezeichnete zeigen. */
  const picWait = new Map(),
    picNo = new Map(),
    picPend = (x) => {
      const u = Api.picKey(x);
      return u && !S.edit && Api.picNow(u) === undefined && navigator.onLine !== false && !(picNo.get(u) > Date.now()) ? u : '';
    };
  const hues = (x) => {
    if (rawPic(x) && x.tone) {
      const c = tone(x),
        f = fgOf(c);
      return [c, f, f];
    }
    const c = col(x.genre),
      f = fgOf(c);
    return [
      [c, f, f],
      ['#111', '#fff', c],
      ['#f6f3ee', '#000', c],
      [c, f, f === '#fff' ? '#111' : '#fff'],
    ][hash((x.title || 'Ohne Titel') + x.author) % 4];
  };
  /* schon geladene Bilder sofort zeigen, neue weich einblenden */
  const seen = new Set(),
    regalDa = new Set(); // Regale, die seit dem Start schon zu sehen waren
  /* Cover der laufenden Titel liegen als Kopie auf dem Gerät (ab Update 80), damit sie beim Start ohne Netz sofort dastehen. Google erlaubt
     Kopien nur für kurze Zeit: Sie werden täglich erneuert und nach sieben Tagen verworfen. Der Browser selbst behält sie nicht zuverlässig. */
  const LESE_K = 'stapel-lese',
    leseBild = new Map();
  try {
    for (const [u, b, at] of JSON.parse(localStorage.getItem(LESE_K) || '[]')) if (Date.now() - at < 7 * 864e5 && /^data:image\//.test(b)) leseBild.set(u, [b, at]);
  } catch {}
  const image = (u, c = '') =>
    !c && leseBild.has(u)
      ? `<img src="${esc(leseBild.get(u)[0])}" data-u="${esc(u)}" alt="" class="ok" decoding="sync">`
      : `<img src="${esc(u)}" alt="" class="${c}${seen.has(u) ? ' ok' : ''}" ${seen.has(u) ? 'decoding="sync"' : 'decoding="async"'}${cors(u)}>`;
  /* gezeichnetes Cover. Mit Bild steht es nicht auf der Seite, sondern entsteht erst, wenn das Bild fehlt. */
  const drawnCover = (h, film, t, by) => {
    const w = Math.max(...t.split(/[\s-]+/).map((v) => v.length)),
      fs = Math.max(8.5, Math.min(t.length < 9 ? 22 : t.length < 18 ? 16.5 : t.length < 32 ? 12.5 : 10.5, 86 / (0.6 * Math.min(w, 13)))),
      m = MO[(h >>> 3) % MO.length](h >>> 5);
    return `<svg viewBox="0 0 100 150" preserveAspectRatio="none">${film ? `<g transform="translate(0 -72)">${m}</g><rect y="83" width="100" height="67" stroke="none" style="fill:var(--c)"/><path d="M0 83H100" stroke-width=".8"/>` : m}</svg><b lang="${LG ? 'en' : 'de'}" style="font-size:${fs.toFixed(1)}cqw">${esc(t)}<small>${esc(by)}</small></b>`;
  };
  function cover(x, large) {
    const src = picOf(x),
      big = large && src ? Api.large(src) : src,
      t = tn(x) || TX('Ohne Titel'),
      h = hash((x.title || 'Ohne Titel') + x.author),
      film = x.type !== 'book',
      [bg, tx, mo] = hues(x),
      wait = src ? '' : picPend(x);
    if (wait) picWait.set(wait, x);
    return `<span class="cv${film ? ' f' : ''}${src || wait ? ' pic' : ''}" style="--c:${bg};--t:${tx};--m:${mo}"${wait ? ` data-p="${esc(wait)}"` : ''}${src || wait ? ` data-h="${h}" data-t="${esc(t)}" data-y="${esc(x.author)}"` : ''} aria-hidden="true">${src ? image(src) + (big !== src ? image(big, 'big') : '') : wait ? '' : drawnCover(h, film, t, x.author)}</span>`;
  }
  /* Bild fehlt: das gezeichnete Cover einsetzen */
  function bare(c) {
    if (!c) return;
    c.classList.remove('pic');
    if (!c.querySelector('b') && c.dataset.t != null) c.insertAdjacentHTML('afterbegin', HTML(drawnCover(+c.dataset.h, c.classList.contains('f'), c.dataset.t, c.dataset.y)));
  }
  /* Cover zu Büchern aus Apples Katalog suchen, sobald sie auf dem Bildschirm sind, höchstens sechs auf einmal */
  let picBusy = 0;
  function picShow(u, v) {
    document.querySelectorAll('.cv[data-p]').forEach((c) => {
      if (c.dataset.p !== u) return;
      c.removeAttribute('data-p');
      if (!v) return bare(c);
      const big = c.closest('.hero') ? Api.large(v) : v;
      c.insertAdjacentHTML('beforeend', HTML(image(v) + (big !== v ? image(big, 'big') : '')));
    });
  }
  function picLook() {
    if (document.hidden || picBusy > 5) return;
    for (const c of document.querySelectorAll('.cv[data-p]')) {
      const u = c.dataset.p,
        x = picWait.get(u),
        now = Api.picNow(u);
      if (now !== undefined || !x) {
        picShow(u, now);
        continue;
      }
      if (x === 1) continue;
      const b = c.getBoundingClientRect();
      if (!b.width || b.bottom < -700 || b.top > innerHeight + 1000 || b.right < -300 || b.left > innerWidth + 700) continue;
      picWait.set(u, 1); // läuft
      picBusy++;
      Api.pic(x)
        .catch(() => {
          picNo.set(u, Date.now() + 6e4);
          return '';
        })
        .then((v) => {
          picBusy--;
          picWait.set(u, x);
          picShow(u, v);
        });
      if (picBusy > 5) return;
    }
  }
  /* Cover im Voraus (ab Update 84): Was unter „Neu für dich“ steht und auf den nächsten beiden Seiten kommt, wird schon gesucht und geladen,
     bevor jemand „Andere zeigen“ tippt. Sichtbares hat Vorrang. */
  let vorAn = 0;
  const vorDa = new Set(),
    vorBild = (u) => {
      const i = new Image();
      if (cors(u)) i.crossOrigin = 'anonymous';
      vorAn++;
      i.onload = i.onerror = () => vorAn--;
      i.src = u;
    };
  function picVor() {
    if (document.hidden || navigator.onLine === false || moving() || picBusy > 2) return;
    for (const x of vorList()) {
      if (vorAn > 2) return;
      const u = picOf(x),
        k = u ? '' : picPend(x);
      if (u && !vorDa.has(u)) {
        vorDa.add(u);
        vorBild(u);
      } else if (k && !vorDa.has(k) && picWait.get(k) !== 1) {
        vorDa.add(k);
        vorAn++;
        Api.pic(x)
          .catch(() => picNo.set(k, Date.now() + 6e4))
          .then(() => vorAn--);
      }
    }
  }
  /* im Regal die ersten Kacheln, in der Bestenliste die nächsten Titel, danach „Neu für dich“ */
  let kach = null;
  function vorList() {
    const r = route();
    if (r === 'entdecken') return (S.disc === 'ch' ? chart()?.list?.slice(0, 50) : S.vor) || [];
    if (r !== 'regal') return S.vor || [];
    const k = S.kind + Object.keys(S.items).length;
    if (kach?.k !== k)
      kach = {
        k,
        l: list()
          .filter((x) => x.type === S.kind && x.status === 'done')
          .sort((a, b) => (b.finished || '').localeCompare(a.finished || ''))
          .slice(0, 18),
      };
    return S.vor ? [...kach.l, ...S.vor] : kach.l;
  }
  const vorSeite = (l, na) => [...l.slice(na, na + 3 * NW), ...(na + 3 * NW > l.length ? l.slice(0, NW) : [])];
  setInterval(() => {
    picLook();
    picVor();
  }, 250);
  /* kurz nach dem Start schon die ersten Seiten, damit sie beim Öffnen von „Entdecken“ dastehen */
  setTimeout(() => {
    if (!S.vor) S.vor = vorSeite(news('book'), 0);
  }, 7000);
  /* Bild, das sich weiterverarbeiten lässt (Farbe des Buchrückens, Bild zum Teilen). Google erlaubt das einer Webseite nicht:
     In der App holt es das iPhone (STAPEL_BILD), im Browser die Zwischenstelle in Supabase, sobald es das SQL zu Update 65 gibt. */
  async function pixels(u, big) {
    const i = new Image();
    if (Api.isGoogle(u)) {
      const s = self.STAPEL_BILD ? await self.STAPEL_BILD(big ? u : u.replace(/&w=\d+/, '').replace('zoom=2', 'zoom=1')) : await Store.coverData(Api.isbnIn(u), big);
      if (!s) throw new Error('kein Zugriff auf das Bild');
      i.src = s;
    } else {
      i.crossOrigin = 'anonymous';
      i.src = u;
    }
    await i.decode();
    return i;
  }
  /* Kopien für den nächsten Start: höchstens fünf je Art, was nicht mehr läuft, fällt weg */
  async function leseSpar() {
    if (document.hidden || moving() || navigator.onLine === false || leseSpar.an) return;
    leseSpar.an = true;
    try {
      const n = {},
        us = [...new Set(list().filter((x) => x.status === 'now' && (n[x.type] = (n[x.type] || 0) + 1) <= 5).map(picOf).filter((u) => /^https:/.test(u)))];
      let neu = false;
      for (const u of us) {
        if (Date.now() - (leseBild.get(u)?.[1] || 0) < 864e5) continue;
        try {
          let b;
          if (Api.isGoogle(u)) b = self.STAPEL_BILD ? await self.STAPEL_BILD(u) : canPix() ? await Store.coverData(Api.isbnIn(u), true) : '';
          else {
            const f = await (await fetch(u)).blob();
            b = await new Promise((ok, no) => {
              const l = new FileReader();
              l.onload = () => ok(l.result);
              l.onerror = no;
              l.readAsDataURL(f);
            });
          }
          if (!b || b.length > 2e5 || !/^data:image\//.test(b)) continue;
          const i = new Image();
          i.src = b;
          await i.decode();
          /* Platzhalter von Google („image not available“) nicht behalten */
          const q = i.naturalWidth / i.naturalHeight;
          if (i.naturalWidth < 60 || (Api.isGoogle(u) && q > 0.766 && q < 0.7675)) continue;
          leseBild.set(u, [b, Date.now()]);
          neu = true;
        } catch {}
      }
      for (const u of [...leseBild.keys()]) if (!us.includes(u)) neu = leseBild.delete(u) || neu;
      if (neu) {
        try {
          localStorage.setItem(LESE_K, JSON.stringify([...leseBild].map(([u, [b, at]]) => [u, b, at])));
        } catch {
          localStorage.removeItem(LESE_K);
        }
      }
    } finally {
      leseSpar.an = false;
    }
  }
  setInterval(() => Store.user && leseSpar(), 15000);
  const canPix = () => !!self.STAPEL_BILD || Store.canCover?.();
  const stars = (r, c = '') =>
    `<span class="st ${c}" style="--r:${(r || 0) * 20}%" role="img" aria-label="${r ? nf(r, 2) + ' von 5 Sternen' : 'Nicht bewertet'}"></span>`;
  /* Auf dem Merkzettel zählt keine Bewertung. Eine frühere bleibt gespeichert und kommt mit „Gelesen“ zurück. */
  const rat = (x) => (x.status === 'want' ? 0 : x.rating || 0);
  /* Durchschnitt der anderen: Sterne und dahinter die Zahl mit einer Stelle */
  const nf1 = (n) => fmt(1, 1).format(Number(n)),
    crowdStars = (r) => `${stars(r)} <b class="num">${nf1(r)}</b>`;
  const crowdOld = (x) => !x.pub?.d || (x.type === 'book' && x.pub.n && !x.pub.u) || Date.now() - new Date(x.pub.d) > 30 * 864e5;
  const crowdBy = (x) => {
    const u = okUrl(x.pub.u) ? x.pub.u : x.pub.s === 'TMDB' && x.tmdb ? `https://www.themoviedb.org/${x.type === 'series' ? 'tv' : 'movie'}/${+x.tmdb}` : '';
    return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(x.pub.s)}</a>` : esc(x.pub.s);
  };
  const crowdLine = (x, id) =>
    x.pub?.n
      ? `<p class="crowd">${crowdStars(x.pub.r)} <span class="mut sm num">${nf(x.pub.n)} bei ${crowdBy(x)}</span></p>`
      : S.auto['p' + id] || (!x.pub && x.title && (x.type !== 'book' || x.author))
        ? /* wird noch gesucht oder wurde eben erst nicht gefunden: Platz frei halten, damit beim Laden nichts springt */
          '<p class="crowd" aria-hidden="true">&nbsp;</p>'
        : '';
  /* Seiten zählen auch bei Hörbüchern. Goodreads trägt dort manchmal die Stunden als Seitenzahl ein, solche Zahlen gelten nicht. */
  const pgs = (x) => (x.format === 'audio' && x.pages <= 60 ? 0 : x.pages || 0);
  const epi = (x) => (x.eps?.length ? x.eps.reduce((a, b) => a + b, 0) : x.episodes || 0),
    total = (x) => (x.type === 'series' ? epi(x) : pgs(x));
  const sePos = (x) => {
    let p = x.pos || 0,
      t = epi(x);
    if (!p) return 'Noch keine Folge gesehen';
    if (!x.eps?.length) return t ? `Folge ${p} von ${t}` : `${p} ${p === 1 ? 'Folge' : 'Folgen'} gesehen`;
    let i = 0,
      q = p;
    while (i < x.eps.length - 1 && q > x.eps[i]) q -= x.eps[i++];
    return `Staffel ${i + 1}, Folge ${q} (${p} von ${t})`;
  };
  const posText = (x) => {
    if (x.type === 'series') return sePos(x);
    const t = total(x),
      p = x.pos || 0;
    /* beim Hören kennt man die Seite nicht, deshalb Prozent. Gespeichert wird trotzdem die Seite. */
    return !t || x.format === 'audio' ? `${nf(Math.round(pct(x)))} % geschafft` : `Seite ${nf(p)} von ${nf(t)}`;
  };
  const pct = (x) => Math.min(100, ((x.pos || 0) / (total(x) || 100)) * 100);
  /* Stand zum Eintippen: bei Büchern die Seite, beim Hören und ohne Seitenzahl Prozent. Gespeichert wird immer pos. */
  const inPct = (x) => !total(x) || x.format === 'audio',
    posIn = (x) => (inPct(x) ? Math.round(pct(x)) : x.pos || 0),
    posOut = (x, v) => {
      const max = inPct(x) ? 100 : total(x),
        n = Math.min(max, +String(v).replace(/\D/g, '') || 0);
      return inPct(x) ? Math.round((n / 100) * (total(x) || 100)) : n;
    };
  const info = (x) =>
    [
      x.year,
      x.type === 'series'
        ? [x.seasons && `${x.seasons} ${x.seasons === 1 ? 'Staffel' : 'Staffeln'}`, epi(x) && `${epi(x)} Folgen`]
            .filter(Boolean)
            .join(', ')
        : x.type === 'film'
          ? x.minutes && hm(x.minutes)
          : pgs(x) && nf(pgs(x)) + ' Seiten',
      x.genre,
    ]
      .filter(Boolean)
      .map((v) => esc(TX(v)))
      .join(' · ');
  const kindTabs = () =>
    /* i ist die Markierung, sie gleitet beim Wechsel hinüber (siehe A.kind) */
    `<div class="tka">${KS.map((k) => `<button class="big" data-a="kind" data-v="${k}" aria-pressed="${S.kind === k}">${S.kind === k ? '<i></i>' : ''}<span>${KD[k].many}</span></button>`).join('')}</div>`;
  const offNote = () =>
    S.offline ? `<p class="note">Keine Verbindung. Änderungen werden gesendet, sobald du wieder online bist.</p>` : '';
  /* leeres Regal: drei Wege zum Anfangen, je nach Art */
  const firstBtn = '<button class="btn w" data-a="newt">Ersten Titel suchen</button>';
  const startBox = (k) =>
    none() && S.offline
      ? '<p class="empty">Deine Titel erscheinen hier, sobald du wieder online bist.</p>'
      : `<div class="beg"><h2>Hier stehen bald deine ${KD[k].many}</h2><p class="mut">Womit möchtest du anfangen?</p>${firstBtn}${
          k === 'book'
            ? '<button class="btn s w" data-a="gr">Goodreads-Liste mitnehmen</button>'
            : k === 'film'
              ? '<button class="btn s w" data-a="go" data-v="m-letterboxd">Letterboxd-Liste mitnehmen</button>'
              : ''
        }<button class="btn s w" data-a="tobest">In der Bestenliste stöbern</button></div>`;

  /* Regal als Cover, Buchrücken oder Stapel */
  const last = (a) =>
      String(a || '')
        .split(',')[0]
        .trim()
        .split(' ')
        .pop(),
    clamp = (a, v, b) => Math.max(a, Math.min(b, v)),
    thick = (x) =>
      x.type === 'series'
        ? clamp(26, 20 + (x.seasons || 1) * 6, 56)
        : x.type === 'film'
          ? 26
          : pgs(x)
            ? clamp(20, pgs(x) * 0.052, 60)
            : 28;
  const vars = (x) => {
      const [c, t, m] = hues(x);
      return `--c:${c};--t:${t};--m:${m}`;
    },
    tid = (x) => `data-a="go" data-v="t-${x.id}" aria-label="${tt(x)}, ${esc(x.author)}"`;
  /* Bücherregal aus Holz mit Dekostücken. Was es gibt und wofür, steht in deko.js. Fehlt die Datei, bleibt das Regal ohne Deko.
     Im Abgleich liegt alles in meta-deko: w Holz, got freigeschaltet (bleibt für immer), p aufgestellt.
     Ein Platz merkt sich b, das Buch rechts daneben. Fehlt es, zählt e, die Zahl der Bücher rechts davon. */
  const DKO = window.STAPEL_DEKO,
    /* Form und Holz stecken zusammen in einem Buchstaben. A bis C gab es zuerst, die behalten ihre Bedeutung. */
    HOLZ = ['Eiche', 'Nussbaum', 'Birke'],
    FORM = [
      ['Bretter', 'ADE'],
      ['Schrank', 'FBC'],
    ],
    DMAX = 10,
    /* wachsen mit, im Regal steht immer nur ein Glas */
    FISCH = ['seepferd', 'goldfisch', 'delfin', 'hai', 'wal'];
  const dkm = () => Store.meta('deko') || {},
    holzOf = (w) => (/^[A-F]$/.test(w) ? w : 'A'),
    holz = () => holzOf(dkm().w),
    formOf = (w) => (FORM[0][1].includes(w) ? 0 : 1),
    /* Umschalter für die Form, daneben oder darunter die drei Hölzer. Jeder Knopf trägt schon den neuen Buchstaben. */
    formSeg = () => {
      const n = FORM[formOf(holz())][1].indexOf(holz());
      return segs(
        'holz',
        FORM.map(([t, c]) => [c[n], t]),
        holz(),
        'Form des Regals',
        'k',
      );
    },
    holzBtn = () =>
      [...FORM[formOf(holz())][1]]
        .map((v, i) => `<button data-a="holz" data-v="${v}" aria-pressed="${holz() === v}" aria-label="${HOLZ[i]}"><i class="w${i}"></i></button>`)
        .join('');
  /* die Buchstützen sind ein Stück aus zwei Teilen */
  const dkOf = (k) => (k === 'stL' || k === 'stR' ? 'stuetze' : k),
    dkFam = (k) => (FISCH.includes(k) ? 'fisch' : dkOf(k));
  const dkDef = (k) => {
    k = dkOf(k);
    const p = /^pokal(2[6-9]|[3-9]\d)$/.exec(k);
    if (!DKO) return null;
    if (p) return { k, n: 'Pokal 20' + p[1], t: `Jahresziel 20${p[1]} erreicht`, z: ['p', +('20' + p[1])] };
    if (k === 'schwein') return { k, n: 'Sparschwein', t: 'Unterstützt Stapel', z: ['x', 1] };
    const d = DKO.list.find((d) => d[0] === k);
    return d ? { k, n: d[1], t: d[2], z: d[3] } : null;
  };
  /* drei Pokale im Wechsel, jeder mit seiner Jahreszahl */
  const dkArt = (k) => DKO.art[/^pokal/.test(k) ? 'pokal' + ((+k.slice(5) - 26) % 3) : k];
  const dkSvg = (k, z, id) => {
    const [w, h, c] = dkArt(k);
    return `<svg viewBox="0 0 ${w} ${h}" width="${+(w * z).toFixed(1)}" height="${+(h * z).toFixed(1)}" aria-hidden="true">${c.replaceAll('§', id + k).replace('{J}', k.slice(-2))}</svg>`;
  };
  const dkStand = () => {
    const l = list();
    if (dkStand.v && dkStand.g === S.goals && dkStand.l.length === l.length && dkStand.l.every((x, i) => x === l[i])) return dkStand.v;
    const b = l.filter((x) => x.type === 'book' && x.status === 'done'),
      mo = [...new Set(b.map((x) => (x.finished || '').slice(0, 7)).filter((m) => /^\d{4}-\d\d$/.test(m)))].sort();
    let run = 0,
      m = 0,
      old = -9;
    for (const q of mo) {
      const i = +q.slice(0, 4) * 12 + +q.slice(5);
      run = i === old + 1 ? run + 1 : 1;
      old = i;
      m = Math.max(m, run);
    }
    dkStand.l = l;
    dkStand.g = S.goals;
    return (dkStand.v = {
      n: b.length,
      m,
      p: b.map(pgs),
      s: b.reduce((a, x) => a + pgs(x), 0),
      r: l.filter((x) => (x.status === 'done' || x.status === 'quit') && x.rev?.t?.trim()).length,
    });
  };
  /* wie viel man hat und wie viel man braucht */
  const dkHave = (k) => {
    const [t, z, von] = dkDef(k).z,
      v = dkStand();
    if (t === 'f') return [v.p.filter((n) => n > von).length, z];
    if (t === 'd') return [v.p.filter((n) => n >= von).length, z];
    if (t === 'x') return [S.sup ? 1 : 0, 1];
    if (t === 'g') return [dkKeys().filter((q) => !/[gx]/.test(dkDef(q).z[0]) && dkGot(q)).length, z];
    if (t === 'p') {
      /* zählt das Ziel für Bücher. Wer sich nur Filme oder Serien vornimmt, braucht alle davon. */
      const ks = goal(z, 'pages') ? ['pages'] : goal(z, 'book') ? ['book'] : KS.filter((q) => goal(z, q)),
        w = ks.map((q) => [inYear(z, q), goal(z, q)]).sort((a, b) => a[0] / a[1] - b[0] / b[1]);
      return w[0] || [0, 0];
    }
    return [v[t], z];
  };
  const dkGot = (k) => {
    k = dkOf(k);
    if (k === 'schwein') return !!S.sup;
    const [a, b] = dkHave(k);
    return !!dkm().got?.[k] || (b > 0 && a >= b);
  };
  /* alles, was es zu sammeln gibt. Pokale nur bis zum laufenden Jahr, das Sparschwein erst, wenn man es hat. */
  const dkKeys = () => {
    if (!DKO) return [];
    const l = DKO.list.map((d) => d[0]),
      y = [];
    for (let i = 2026; i <= GY(); i++) if (i === GY() || dkGot('pokal' + (i % 100))) y.push('pokal' + (i % 100));
    return [...l, ...y, ...(S.sup ? ['schwein'] : [])];
  };
  /* nur bekannte Stücke, jedes einmal und höchstens ein Glas */
  const dkClean = (p, ok) => {
    const seen = new Set(),
      fam = new Set(),
      out = [];
    for (const e of Array.isArray(p) ? p : []) {
      if (typeof e?.k !== 'string' || e.k === 'stuetze' || !dkDef(e.k) || !dkArt(e.k) || seen.has(e.k) || !ok(e.k)) continue;
      if (FISCH.includes(e.k) && fam.has('fisch')) continue;
      if (!fam.has(dkFam(e.k)) && fam.size >= DMAX) continue;
      seen.add(e.k);
      fam.add(dkFam(e.k));
      out.push(e);
    }
    return out;
  };
  const dkP = () => (DKO ? dkClean(dkm().p, dkGot) : []),
    dkN = (p) => new Set(p.map((e) => dkFam(e.k))).size;
  /* Platz in der Reihe der Bücher: Nummer des Buchs, vor dem ein Stück steht */
  const dkSlots = (ids, p) => {
    const at = new Map(ids.map((d, i) => [d, i])),
      o = {};
    for (const e of p) (o[at.has(e.b) ? at.get(e.b) : clamp(0, ids.length - (+e.e || 0), ids.length)] ??= []).push(e.k);
    return o;
  };
  /* o: w Holz, slots Dekostücke je Platz, all Zahl aller Bücher, jahr Jahresschilder, fr Regal eines Freundes */
  /* Buchrücken (ab Update 68): Farben aus dem Cover (`rk`), Stil und Schrift nach Genre. `ruecken` rechnet nur und liefert Teile in
     Punkten, gezeichnet wird daraus im Regal (CSS) und auf dem Bild zum Teilen (Canvas). */
  const RK = /^(#[0-9a-f]{6}){3}$/i,
    RKS = {
      ...Object.fromEntries(['Biografie', 'Sachbuch', 'Geschichte und Politik', 'Wissenschaft und Technik', 'Wirtschaft', 'Psychologie und Ratgeber'].map((g) => [g, 'block'])),
      Klassiker: 'band', Fantasy: 'band', 'Historischer Roman': 'band', 'Lyrik und Drama': 'band', 'Krimi und Thriller': 'fade', Horror: 'fade', 'Science-Fiction': 'fade',
    },
    RKF = {
      'Krimi und Thriller': 'Oswald',
      Horror: 'Oswald',
      'Science-Fiction': 'Josefin Sans',
      Fantasy: 'Cormorant Garamond',
      'Historischer Roman': 'Playfair Display',
      Klassiker: 'Playfair Display',
      'Lyrik und Drama': 'Playfair Display',
      Liebesroman: 'Playfair Display',
      Kinderbuch: 'Hanken Grotesk',
      Jugendbuch: 'Hanken Grotesk',
      'Comic und Manga': 'Hanken Grotesk',
    };
  let rkFont = 0; // 0 noch nicht geladen, 1 lädt, 2 da
  function rkLoad() {
    if (rkFont) return;
    rkFont = 1;
    return Promise.all([...new Set([...Object.values(RKF), 'Libre Baskerville'])].map((f) => document.fonts?.load(`${f === 'Hanken Grotesk' ? 700 : 600} 20px "${f}"`).catch(() => {}))).then(() => {
      rkFont = 2;
      rkW.clear();
      rkC.font = '1px serif'; // sonst bleibt die zuletzt benutzte Schrift beim alten Ersatz
      soft();
    });
  }
  /* gerade berechnete Farben, die das Regal noch nicht zeigt. rkFrei zeigt sie alle auf einmal, statt Buch für Buch umzufärben. */
  const rkHalt = new Map(); // Kennung und bisherige Farbe
  function rkFrei() {
    if (!rkHalt.size) return;
    rkHalt.clear();
    if (route() === 'regal' && $('.wood .sp')) {
      const y = drawn;
      soft();
      if (drawn !== y && $('.wood')) {
        $('.wood').classList.add('farb');
        setTimeout(() => $('.wood')?.classList.remove('farb'), 900);
      }
    } else soft();
  }
  const rkW = new Map(),
    rkC = document.createElement('canvas').getContext('2d');
  const rkWide = (s, f, w) => {
    const k = f + s;
    let v = rkW.get(k);
    if (v == null) {
      rkC.font = `${w} 100px "${f}","Hanken Grotesk",sans-serif`;
      rkW.set(k, (v = rkC.measureText(s).width / 100));
    }
    return v;
  };
  const rgbOf = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  function ruecken(x, t, h, vor = -1) {
    const g = x.genre || '',
      hs = hash((x.title || '') + (x.author || '')),
      h0 = hues(x);
    let bg,
      c1,
      c2,
      [c0, , m0] = h0;
    if (RK.test(x.rk || '') && !rkHalt.has(x.id)) [bg, c1, c2] = [0, 7, 14].map((i) => x.rk.slice(i, i + 7));
    else {
      if (rkHalt.has(x.id)) [c0, , m0] = hues({ ...x, rk: undefined, tone: rkHalt.get(x.id) });
      /* Farben des Covers noch unbekannt: Abstufungen der einen Farbe */
      bg = /^#[0-9a-f]{6}$/i.test(c0) ? c0 : c0 === '#111' ? '#111111' : '#888888';
      const v = rgbOf(bg),
        hell = lumOf(v) > 0.3;
      c1 = /^#[0-9a-f]{6}$/i.test(m0) ? m0 : hexOf(v.map((n) => (hell ? n * 0.55 : n + (255 - n) * 0.42)));
      c2 = hexOf(v.map((n) => (hell ? n * 0.78 : n + (255 - n) * 0.2)));
    }
    const v = rgbOf(bg),
      lu = lumOf(v),
      bunt = (c) => (Math.max(...c) - Math.min(...c)) / (Math.max(...c) || 1),
      /* helle, fast weiße Umschläge bleiben schlicht */
      schlicht = lu > 0.78 && bunt(v) < 0.16,
      art = schlicht ? 'plain' : RKS[g] || 'motiv';
    let ink = lu > 0.24 ? '#1a1611' : '#ffffff';
    if (lu < 0.12 && !schlicht) {
      let c = rgbOf(c1);
      if (bunt(c) > 0.3) {
        while (conOf(lu, lumOf(c)) < 6) c = c.map((n) => Math.min(255, n + (255 - n) * 0.08 + 1));
        ink = hexOf(c);
      }
    }
    const f = schlicht ? 'Libre Baskerville' : RKF[g] || (art === 'block' ? ['Hanken Grotesk', 'Josefin Sans', 'Oswald'][hs % 3] : ['Libre Baskerville', 'Playfair Display'][hs % 2]),
      w = f === 'Hanken Grotesk' ? 700 : 600,
      n = f === 'Oswald' ? tn(x).toUpperCase() : tn(x),
      fuss = Math.round(h * { plain: 0.09, block: 0.2, band: 0.13, fade: 0.38, motiv: 0.32 }[art]),
      pt = art === 'band' ? 30 : art === 'plain' ? 22 : 16,
      raum = h - pt - fuss - 8;
    /* Titel in einer oder zwei Zeilen, je nachdem, was größer wird. Ist er zu lang, zuerst ohne Untertitel, dann gekürzt. */
    const satz = (s) => {
      let z = [s],
        q = Math.min(t * 0.6, 20, raum / rkWide(s, f, w));
      const o = s.split(' ');
      if (o.length > 1 && t >= 26)
        for (let i = 1; i < o.length; i++) {
          const p = [o.slice(0, i).join(' '), o.slice(i).join(' ')],
            k = Math.min(t * 0.36, 19, raum / Math.max(rkWide(p[0], f, w), rkWide(p[1], f, w)));
          if (k > q * 1.04) {
            q = k;
            z = p;
          }
        }
      return [z, q];
    };
    let [z, fs] = satz(n);
    if (fs < 9 && /[:.?!–] /.test(n)) [z, fs] = satz(n.split(/[:–] |(?<=[.?!]) /)[0]);
    if (fs < 7.5) {
      fs = 7.5;
      z = z.map((s) => {
        let k = s;
        while (k.length > 3 && rkWide(k + '…', f, w) * fs > raum) k = k.slice(0, -1);
        return k === s ? s : k.trim() + '…';
      });
    }
    const T = [],
      st = (y, d, c) => T.push({ y, h: d, c }),
      F = h - fuss;
    let nr = -1;
    if (art === 'plain') {
      st(10, 1, '#1a161199');
      st(h - 11, 1, '#1a161199');
    } else if (art === 'block') {
      st(F, fuss, c1);
      st(F, 3, c2);
    } else if (art === 'band') {
      st(0, 8, c1);
      st(14, 3, c1);
      st(20, 3, c2);
      st(F, 3, c1);
      st(F + 6, 3, c2);
      st(h - 9, 9, c1);
    } else if (art === 'fade') T.push({ y: F, h: fuss, g: [[0, bg], [0.62, hexOf(rgbOf(c1).map((a, i) => a * 0.85 + v[i] * 0.15))], [1, c2]] });
    else {
      nr = hs % 7;
      if (nr === vor) nr = (nr + 1) % 7;
      const H = fuss,
        n1 = (a) => +a.toFixed(1),
        P = (d, c) => T.push({ d, c }),
        Y = (a) => n1(F + H * a),
        kreis = (a, b, q, c) => P(`M${n1(a - q)} ${n1(b)}a${n1(q)} ${n1(q)} 0 1 0 ${n1(2 * q)} 0a${n1(q)} ${n1(q)} 0 1 0 ${n1(-2 * q)} 0z`, c),
        eck = (a, b, q, k, c) => P(`M${n1(a)} ${n1(b)}h${n1(q)}v${n1(k)}h${n1(-q)}z`, c);
      if (nr === 0) {
        P(`M0 ${h}V${Y(0.55)}L${t} ${Y(0.12)}V${h}z`, c1);
        P(`M0 ${h}V${Y(0.8)}L${t} ${Y(0.55)}V${h}z`, c2);
      } else if (nr === 1) [0.95, 0.68, 0.4, 0.16].forEach((q, i) => kreis(t / 2, h, t * q, [c1, bg, c2, c1][i]));
      else if (nr === 2) for (let i = 0; i < 5; i++) st(h - 7 - i * 9, 5 - i * 0.8, i % 2 ? c2 : c1);
      else if (nr === 3) {
        const q = n1(t / 4),
          k = n1(t * 0.3);
        P(`M0 ${Y(0.55)}q${q} ${-k} ${2 * q} 0t${2 * q} 0V${h}H0z`, c1);
        P(`M0 ${Y(0.78)}q${q} ${k} ${2 * q} 0t${2 * q} 0V${h}H0z`, c2);
      } else if (nr === 4) {
        kreis(t / 2, F + H * 0.5, t * 0.32, c1);
        P(`M0 ${h}V${Y(0.72)}Q${n1(t / 2)} ${Y(0.55)} ${t} ${Y(0.78)}V${h}z`, c2);
      } else if (nr === 5) {
        const q = t / 5;
        eck(0, h - q * 7, t, q * 7, c1);
        for (let a = 0; a < 3; a++) for (let e = 0; e < 2; e++) eck(q * (1 + e * 2), h - q * 6 + a * q * 2, q, q, (a + e + hs) % 3 ? bg : c2);
      } else {
        const bogen = (q, k, c) => P(`M${n1(t / 2 - q)} ${h}V${n1(h - k)}a${n1(q)} ${n1(q)} 0 0 1 ${n1(2 * q)} 0V${h}z`, c);
        bogen(t * 0.38, t * 0.75, c1);
        bogen(t * 0.18, t * 0.7, c2);
      }
    }
    return { bg, ink, f, w, z, fs, lh: z.length > 1 ? 1.12 : 1.3, pt, T, nr, art };
  }
  /* Teile als CSS: Streifen und Verlauf als Farbverläufe, nur Motive brauchen ein kleines SVG */
  function rkCss(k, t, h) {
    const b = [],
      p = k.T.filter((e) => e.d);
    for (const e of k.T)
      if (e.g) b.push(`linear-gradient(${e.g.map(([o, c]) => `${c} ${o * 100}%`).join(',')}) 0 ${e.y}px/100% ${e.h}px no-repeat`);
      else if (!e.d) b.unshift(`linear-gradient(${e.c} 0 0) 0 ${+e.y.toFixed(1)}px/100% ${+e.h.toFixed(1)}px no-repeat`);
    if (p.length)
      b.unshift(
        `url(data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${t}' height='${h}'>${p.map((e) => `<path fill='${e.c}' d='${e.d}'/>`).join('')}</svg>`)
          .replace(/'/g, '%27')
          .replace(/\(/g, '%28')
          .replace(/\)/g, '%29')}) 0 0/${t}px ${h}px no-repeat`,
      );
    return b.concat(k.bg).join(',');
  }
  /* Jahresschilder eines Bretts: Jedes möchte unter seinem ersten Buch sitzen. Stehen zwei zu eng, rücken beide gleich weit
     auseinander. Ab drei dicht hintereinander steht nur ’21 da, sonst säßen sie unter dem falschen Buch. */
  function schilder(l, min, max) {
    const legt = (b) => {
      const D = [0],
        g = [];
      b.forEach((x, i) => (D[i + 1] = D[i] + x + 3));
      l.forEach((e, i) => {
        g.push({ s: e.at - D[i], n: 1 });
        while (g.length > 1 && g.at(-2).s / g.at(-2).n > g.at(-1).s / g.at(-1).n) {
          const z = g.pop();
          g.at(-1).s += z.s;
          g.at(-1).n += z.n;
        }
      });
      const p = g.flatMap((z) => Array(z.n).fill({ q: z.s / z.n, n: z.n }));
      return p.map((z, i) => ({ x: Math.round(clamp(min, z.q, Math.max(min, max - (D[l.length] - 3))) + D[i]), n: z.n }));
    };
    const kurz = legt(l.map(() => 33)).map((z) => z.n > 2);
    return legt(kurz.map((k) => (k ? 21 : 33))).map((z, i) => `<i class="jp${kurz[i] ? ' kurz' : ''}" data-y="${l[i].y}" style="left:${z.x}px">${kurz[i] ? '’' + l[i].y.slice(2) : l[i].y}</i>`);
  }
  function spines(l, o = {}) {
    rkLoad();
    let vor = -1;
    const w = holzOf(o.w),
      ein = formOf(w) ? 4 : 0,
      B = Math.max(260, app.clientWidth - 2 * parseFloat(getComputedStyle(app).paddingLeft)),
      W = B - 2 * ein,
      big = B > 560 ? 1.18 : 1,
      rows = [[]],
      jp = [],
      seen = new Set();
    let x0 = 0,
      n = 0;
    const put = (t, h) => {
      if (rows.at(-1).length && x0 + t > W) {
        rows.push([]);
        x0 = 0;
      }
      rows.at(-1).push(h(x0 + ein));
      x0 += t + 2;
    };
    const deko = (i) => {
      for (const k of o.slots?.[i] || []) {
        const [bw, bh] = dkArt(k),
          m = bw > 70 ? 7 : 4,
          t = Math.round(bw * big),
          d = dkDef(k);
        put(
          t + 2 * m,
          () =>
            `<button class="dk" data-a="${o.fr ? 'dkt' : 'dk'}" data-v="${k}" aria-label="${d.n}, ${d.t}" style="width:${t}px;height:${Math.round(bh * big)}px;margin:0 ${m}px">${dkSvg(k, big, 'r')}</button>`,
        );
      }
    };
    l.forEach((x, i) => {
      deko(i);
      const t = Math.round(thick(x) * big),
        h = Math.round((x.type !== 'book' ? 172 : 158 + (hash(x.title) % 5) * 10) * big),
        k = ruecken(x, t, h, vor),
        y = o.jahr && /^\d{4}/.test(x.finished || '') && !seen.has(x.finished.slice(0, 4)) ? x.finished.slice(0, 4) : '';
      vor = k.nr;
      if (y) seen.add(y);
      put(
        t,
        (at) =>
          `${y && (jp[rows.length - 1] ||= []).push({ at, y }) ? '\u0005' : ''}<button class="sp" ${o.fr ? `data-a="fsp" data-v="${i}" aria-label="${tt(x)}, ${esc(x.author)}"` : tid(x)} style="--t:${k.ink};--i:${Math.min(n++, 26)};width:${t}px;height:${h}px;padding-top:${k.pt}px;background:${rkCss(k, t, h)}"><b lang="${LG ? 'en' : 'de'}" style="font:${k.w} ${k.fs.toFixed(1)}px/${k.lh} '${k.f}','Hanken Grotesk',sans-serif;letter-spacing:0;white-space:nowrap${/[\u2e80-\u9fff\uac00-\ud7ff\uff00-\uffef]/.test(k.z.join('')) ? '' : ';text-orientation:sideways'}">${k.z.map(esc).join('<br>')}</b></button>`,
      );
    });
    if (l.length === (o.all ?? l.length)) deko(l.length);
    return `<div class="wood h${w}${big > 1 ? ' gr' : ''}">${rows
      .map((r, i) => {
        const s = jp[i] ? schilder(jp[i], ein - 3, ein + W + 10) : [];
        return `<div class="hr">${r.join('').replace(/\u0005/g, () => s.shift())}</div>`;
      })
      .join('')}</div>`;
  }
  /* Stapel (ab Update 74): dieselben Rücken wie im Regal, nur liegend. liegt zeichnet einen Rücken, L ist die Länge, t die Dicke. */
  const zufall = (x, a, b, s = '') => a + ((hash((x.title || '') + s) % 1000) / 1000) * (b - a),
    BRETT = { A: 'A', B: 'D', C: 'E', D: 'D', E: 'E', F: 'A' },
    brett = () => BRETT[holz()];
  let liegVor = -1;
  function liegt(x, L, t) {
    const k = ruecken(x, t, L, liegVor);
    liegVor = k.nr;
    return `<span class="lyr" style="width:${L}px;height:${t}px"><span style="width:${t}px;height:${L}px;transform:rotate(-90deg) translateX(${-t}px);color:${k.ink};padding-top:${k.pt}px;background:${rkCss(k, t, L)}">${t < 11 ? '' : `<b lang="${LG ? 'en' : 'de'}" style="font:${k.w} ${k.fs.toFixed(1)}px/${k.lh} '${k.f}','Hanken Grotesk',sans-serif;white-space:nowrap${/[\u2e80-\u9fff\uac00-\ud7ff\uff00-\uffef]/.test(k.z.join('')) ? '' : ';text-orientation:sideways'}">${k.z.map(esc).join('<br>')}</b>`}</span></span>`;
  }
  const breit = () => Math.min(420, Math.max(260, app.clientWidth - 2 * parseFloat(getComputedStyle(app).paddingLeft))),
    dick = (x, f, a, b) => Math.round(clamp(a, (pgs(x) || 300) * f, b)),
    /* Höhe in echt: 0,06 mm je Seite */
    cmZ = (l) => l.reduce((a, x) => a + pgs(x), 0) * 0.006;
  function stapelView(l, all) {
    rkLoad();
    liegVor = -1;
    const W = breit(),
      z = Math.round(cmZ(all));
    return `<div class="stk0"><p class="num">${z ? `<b>${nf(z)}</b> cm` : ''}</p><p class="mut">${all.length === 1 ? '1 Buch liegt bereit' : `${nf(all.length)} Bücher liegen bereit`}</p></div><div class="wood h${brett()} stp"><div class="hr">${l
      .map((x, i) => {
        const L = Math.round(zufall(x, W * 0.7, W * 0.88)),
          t = dick(x, 0.085, 24, 46),
          auf = S.zi === x.id;
        return `<button class="ly${auf ? ' auf' : ''}" data-a="zieh" data-v="${x.id}" aria-expanded="${auf}" aria-label="${tt(x)}, ${esc(x.author)}" style="--h:${t}px;--v:${Math.round(zufall(x, -10, 10, 'v'))}px;--i:${Math.max(0, 15 - i)}"><i>${liegt(x, L, t)}</i></button>${auf ? ziehKarte(x, true) : ''}`;
      })
      .join('')}</div></div>`;
  }
  const ziehKarte = (x, auf) =>
    `<div class="zik${auf ? ' auf' : ''}"><div><div class="zikb">${cover(x)}<div><b>${tt(x)}</b><p class="mut num">${esc(x.author || '')}${pgs(x) ? `${x.author ? ', ' : ''}${nf(pgs(x))} Seiten` : ''}</p><p class="zikk"><button class="btn" data-a="zlies" data-v="${x.id}">Jetzt lesen</button><button class="btn s" data-a="go" data-v="t-${x.id}">Ansehen</button></p></div></div></div></div>`;
  /* Jahresstapel in der Statistik: unten das erste Buch des Jahres, oben das neueste. Alle Bücher stehen immer in der Seite,
     der Regler legt sie nur weg oder dazu (Klasse weg). */
  const STN = 80;
  function stBuch() {
    const all = S.year === 'all',
      l = list()
        .filter((x) => x.type === 'book' && x.status === 'done' && (all || x.finished?.startsWith(S.year)))
        .sort((a, b) => (b.finished || '').localeCompare(a.finished || '') || (a.id < b.id ? 1 : -1));
    const mx = all ? 0 : S.year === String(GY()) ? new Date().getMonth() + 1 : 12,
      m = S.stm?.y === S.year ? Math.min(mx, S.stm.m) : mx;
    return { l, mx, m, da: (x) => !mx || +(x.finished || '').slice(5, 7) <= m };
  }
  const bisM = (m) => (LG ? 'to ' : 'bis ') + MON[m - 1];
  const stSatz = (l) => `${l.length === 1 ? '1 Buch' : `${nf(l.length)} Bücher`}, ${nf(l.reduce((a, x) => a + pgs(x), 0))} Seiten`;
  /* Neues Jahr, noch nichts beendet: mit einem Tipp zum letzten Jahr */
  const altJ = () => {
    const j = String(S.year - 1);
    return S.year === String(GY()) && list().some((x) => x.type === 'book' && x.status === 'done' && x.finished?.startsWith(j)) ? `<br><button class="btn s" data-a="year" data-v="${j}">${j} ansehen</button>` : '';
  };
  function stView() {
    rkLoad();
    liegVor = -1;
    const { l, mx, m, da } = stBuch(),
      drin = l.filter(da),
      z = cmZ(l),
      W = breit() - 36,
      f = clamp(3, 440 / Math.max(z, 1), 7.6),
      zeig = l.slice(0, STN),
      mehr = l.length - zeig.length,
      n = Math.min(zeig.length, STN);
    if (!l.length)
      return `<div class="empty">${S.year === 'all' ? 'Dein Stapel ist noch leer.' : `Dein Stapel ${S.year} ist noch leer.`}<br><button class="btn" data-a="newt">Buch hinzufügen</button>${altJ()}</div>`;
    let ms = '';
    if (!mehr) for (let c = 0; c <= z + 4; c += 5) if (f > 4 || !(c % 10)) ms += `<i class="${c % (f > 4 ? 10 : 20) ? '' : 'zehn'}" style="bottom:${(c * f).toFixed(1)}px"></i>${c % (f > 4 ? 10 : 20) || !c ? '' : `<em style="bottom:${(c * f).toFixed(1)}px">${c}</em>`}`;
    const s = Math.min(70, 800 / n);
    return `<div aria-live="polite"><p style="font-size:18px;font-weight:600">${S.year === 'all' ? 'Dein Stapel' : `Dein Stapel ${S.year}`}</p><p class="figz"><span class="fig num" id="stz" data-n="${Math.round(cmZ(drin))}" data-k="0">${nf(Math.round(cmZ(drin)))}</span><small>cm</small></p><p class="mut num" id="sts" style="margin-top:8px">${stSatz(drin)}</p></div>
  ${mx > 1 ? `<label class="regl"><b id="stb">${LG ? KEEP(bisM(m)) : bisM(m)}</b><input id="stm" type="range" min="1" max="${mx}" value="${m}" style="--p:${((m - 1) / (mx - 1)) * 100}%" aria-label="Bis zu welchem Monat"></label>` : ''}
  <div class="stj${mehr ? ' lang' : ''}" style="min-height:${Math.round(Math.min(z * f, 640) + 74)}px"><div class="wood h${brett()} stp"><div class="hr">${DKO ? `<span class="dk katz${drin.length && !stKatze ? '' : ' aus'}" style="--d:${Math.round(n * s + 330)}ms" aria-hidden="true">${dkSvg('katze', 1.05, 'z')}</span>` : ''}${zeig
      .map((x, i) => {
        const t = +clamp(3, pgs(x) ? pgs(x) * 0.006 * f : 1.6 * f, 90).toFixed(1);
        return `<button class="ly${da(x) ? '' : ' weg'}" ${tid(x)} data-m="${+(x.finished || '').slice(5, 7)}" style="--h:${t}px;--v:${Math.round(zufall(x, -8, 8, 'v'))}px;--d:${Math.round((n - 1 - i) * s)}ms"><i>${liegt(x, Math.round(zufall(x, W * 0.74, W * 0.92)), t)}</i></button>`;
      })
      .join('')}${ms ? `<div class="mess" aria-hidden="true">${ms}</div>` : ''}</div></div></div>${mehr ? `<p class="mut num" style="text-align:center;margin-top:20px">Darunter liegen noch ${nf(mehr)} Bücher</p>` : ''}`;
  }
  /* Die Katze geht vom Stapel, solange sich etwas bewegt, und springt erst wieder hinauf, wenn alles liegt.
     stKatze läuft, solange ihr Sprung aussteht. So lange zeichnet der Hintergrund nicht neu (quiet), sonst säße sie ohne Sprung da.
     Danach kennt drawn die Seite mit dem neuen Monat (stVor ist der Stand davor), sonst würde jede Ergänzung im Hintergrund
     den ganzen Stapel neu zeichnen und ihre Bewegungen von vorn beginnen lassen. */
  let stKatze = 0,
    stVor = null;
  function stRegler(e) {
    const m = +e.value;
    if (!stKatze) stVor = S.stm;
    S.stm = { y: S.year, m };
    const { l, da } = stBuch(),
      drin = l.filter(da),
      k = $('.katz');
    e.style.setProperty('--p', ((m - 1) / Math.max(1, e.max - 1)) * 100 + '%');
    $('#stb').textContent = bisM(m);
    $('#sts').textContent = TX(stSatz(drin));
    $('#stz').textContent = nf(Math.round(cmZ(drin)));
    app.classList.remove('in');
    app.querySelectorAll('.stj .ly').forEach((b) => {
      const weg = +b.dataset.m > m;
      if (b.classList.contains('weg') === weg) return;
      b.classList.toggle('weg', weg);
      b.classList.toggle('neu', !weg);
    });
    k?.classList.remove('hopp');
    k?.classList.add('aus');
    clearTimeout(stKatze);
    quiet = performance.now() + 1100;
    stKatze = setTimeout(() => {
      stKatze = 0;
      if (route() !== 'statistik' || S.sk !== 'stapel') return;
      const neu = S.stm;
      S.stm = stVor;
      const gleich = drawn === V.statistik();
      S.stm = neu;
      if (gleich) drawn = V.statistik();
      const z = $('.katz');
      if (!z || !stBuch().l.some(stBuch().da)) return;
      z.classList.remove('aus');
      z.classList.add('hopp');
    }, 560);
  }
  /* Ausgelesen: Das Buch fällt auf den Stapel des Jahres. Fenster von unten über die ganze Höhe, Zurückwischen schließt es. */
  function fertig(x) {
    rkLoad();
    liegVor = -1;
    const y = String(GY()),
      l = list()
        .filter((q) => q.type === 'book' && q.status === 'done' && q.finished?.startsWith(y) && q.id !== x.id)
        .sort((a, b) => b.finished.localeCompare(a.finished) || (a.id < b.id ? 1 : -1)),
      vor = Math.round(cmZ(l)),
      nach = Math.round(cmZ([...l, x])),
      W = Math.min(330, innerWidth - 52),
      T = (q) => dick(q, 0.075, 22, 44),
      platz = innerHeight - 440,
      o = [];
    let h = 0;
    for (const q of l) {
      if (h > platz) break;
      h += T(q);
      o.push(q);
    }
    const ganz = o.length === l.length && h <= platz + 30,
      buch = (q, c = '') => `<span class="ly${c}" style="--h:${T(q)}px;--v:${Math.round(zufall(q, -8, 8, 'v'))}px"><i>${liegt(q, Math.round(zufall(q, W * 0.76, W * 0.92)), T(q))}</i></span>`,
      plus = pgs(x) * 0.006;
    sheet(
      `<h2>Dein Stapel ${y}</h2><p class="figz"><span class="fig num" id="fez">${nf(calm() ? nach : vor)}</span><small>cm</small></p><p class="pill num" id="fep">${plus >= 0.05 ? `+ ${nf(plus, 1)} cm mit „${tt(x)}“` : `„${tt(x)}“ liegt jetzt oben`}</p><div class="stf${ganz ? '' : ' lang'}"><div class="wood h${brett()} stp"><div class="hr">${buch(x, ' fall')}${o.map((q) => buch(q)).join('')}</div></div></div><div class="feu"><button class="btn s" data-a="zstapel">Ganzer Stapel</button><button class="btn" data-a="bewerten">Bewerten</button></div>`,
    );
    const e = $('#sheet');
    e.classList.add('voll');
    const da = () => {
      if (!e.isConnected) return;
      $('#fep').classList.add('da');
      e.querySelector('.hr').classList.add('stoss');
      const t0 = performance.now(),
        st = (t) => {
          const q = clamp(0, (t - t0) / 600, 1);
          $('#fez') && ($('#fez').textContent = nf(Math.round(vor + (nach - vor) * (1 - (1 - q) ** 3))));
          if (q < 1 && e.isConnected) requestAnimationFrame(st);
        };
      if (!calm()) requestAnimationFrame(st);
    };
    calm() ? da() : setTimeout(da, 860);
  }
  const cm = (l) => Math.round(l.reduce((a, x) => a + pgs(x), 0) * 0.006);
  const pile = (l, W = 350) =>
    `<div class="pile">${l
      .map((x, i) => {
        const k = hash(x.title + x.author),
          w = 66 + (k % 6) * 6,
          h = pgs(x) ? clamp(26, pgs(x) * 0.05, 62) : 30,
          av = (W * w) / 100 - 54,
          f = clamp(11, Math.min(h * 0.5, av / (tn(x).length * 0.56)), 21);
        return `<button class="bk" ${tid(x)} style="${vars(x)};--i:${Math.min(l.length - 1 - i, 18)};width:${w}%;height:${Math.round(h)}px;margin-left:${clamp(0, (100 - w) / 2 + ((k % 7) - 3) * 1.6, 100 - w).toFixed(1)}%"><b style="font-size:${f.toFixed(1)}px">${tt(x)}</b></button>`;
      })
      .join('')}</div>`;
  /* Liste: kleines Cover, Titel, Autor und Jahr, rechts die Sterne */
  const rowsOf = (l) =>
    `<div class="rows">${l
      .map(
        (x, i) =>
          `<button ${tid(x)} style="--i:${Math.min(i, 16)}">${cover(x)}<span><b>${tt(x)}</b><span class="mut sm num">${esc([x.author, x.year].filter(Boolean).join(', '))}</span></span>${rat(x) ? stars(x.rating) : x.status === 'now' && pct(x) ? `<span class="mut sm num">${pct(x)} %</span>` : gotOf(x) ? `<i class="got in" role="img" aria-label="Besitze ich">${ico('ok')}</i>` : '<span></span>'}</button>`,
      )
      .join('')}</div>`;
  const lookKey = () => (S.kind !== 'book' ? 'look2' : S.shelf === 'want' ? 'lookw' : 'look'),
    look = () => S[lookKey()];
  /* gelesene Bücher als Regal: nur dort stehen Dekostücke */
  const dkHere = () =>
    !!DKO && S.ready && !S.view && route() === 'regal' && S.kind === 'book' && S.shelf === 'done' && S.look === 'spine' && S.find == null;
  /* Häkchen auf Büchern vom Merkzettel, die man schon besitzt */
  const gotOf = (x) => x.type === 'book' && x.status === 'want' && !!x.got;
  /* beim Markieren für eine Liste zählt das Häkchen für die Liste, sonst für den Besitz */
  const mark = (x) => (gmOn() && S.gm !== true ? onList(x, S.gm) : gotOf(x));
  const shelfView = (l, all) =>
    look() === 'stapel' && !gmOn()
      ? stapelView(l, all)
      : look() === 'spine' && !gmOn()
      ? spines(l, {
          w: holz(),
          all: all.length,
          jahr: S.sort === 'date' && S.shelf === 'done',
          slots: dkHere() ? dkSlots(all.map((x) => x.id), dkP()) : null,
        })
      : look() === 'list' && !gmOn()
        ? rowsOf(l)
        : `<div class="grid" id="grid">${l.map((x, i) => `<button style="--i:${Math.min(i, 16)}" ${gmOn() ? `data-a="gotit" data-v="${x.id}" aria-pressed="${mark(x)}"` : `data-a="go" data-v="t-${x.id}"`} aria-label="${tt(x)}, ${esc(x.author)}${gotOf(x) && !gmOn() ? ', besitze ich' : ''}">${cover(x)}${mark(x) || gmOn() ? `<i class="got${mark(x) ? '' : ' no'}">${mark(x) ? ico('ok') : ''}</i>` : ''}${rat(x) ? stars(x.rating) : ''}</button>`).join('')}</div>`;
  /* Szenenbild von TMDB, sonst eine gezeichnete Kulisse */
  function scene(x) {
    if (okUrl(x.back)) return `<div class="scn real" style="--a:${tone(x)}" aria-hidden="true">${image(x.back)}</div>`;
    const c = tone(x),
      h = hash(x.title),
      mix = (p, k) => `color-mix(in srgb,${c} ${p}%,${k})`,
      g = x.genre,
      q = 's' + (h % 997),
      f = (v) => `style="fill:${v}"`;
    const sky = (a, b) =>
      `<defs><linearGradient id="${q}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${a}"/><stop offset="1" style="stop-color:${b}"/></linearGradient></defs><rect width="400" height="260" fill="url(#${q})"/>`;
    const hill = (y, a, k, v) => {
      let d = `M-20 260V${y}`;
      for (let i = -20; i <= 420; i += 20)
        d += `L${i} ${(y + Math.sin(i / a + k) * 14 + Math.sin(i / (a * 0.37) + k * 2) * 5).toFixed(1)}`;
      return `<path d="${d}V260Z" ${f(v)}/>`;
    };
    let b;
    if (g === 'Science-Fiction' || g === 'Fantasy')
      b =
        sky('#05060f', mix(75, '#0a0a18')) +
        Array.from(
          { length: 46 },
          (_, i) =>
            `<circle cx="${(i * 97 + h) % 400}" cy="${(i * 53 + (h % 60)) % 150}" r="${0.5 + (i % 4) * 0.35}" fill="#fff" opacity="${0.35 + (i % 5) * 0.13}"/>`,
        ).join('') +
        `<g class="m1"><circle cx="${250 + (h % 60)}" cy="92" r="52" ${f(mix(55, '#fff'))}/><path d="M${198 + (h % 60)} 92a52 52 0 0 0 104 0a70 34 0 0 1-104 0z" ${f(mix(70, '#000'))} opacity=".55"/><ellipse cx="${250 + (h % 60)}" cy="92" rx="86" ry="13" fill="none" style="stroke:${mix(35, '#fff')}" stroke-width="3" transform="rotate(-14 ${250 + (h % 60)} 92)"/></g><g class="m2">${hill(172, 44, h % 6, mix(45, '#000'))}</g>${hill(200, 60, h % 5, '#06060c')}`;
    else if (/Thriller|Krimi|Action|Horror|Musik|Komödie/.test(g))
      b =
        sky(mix(80, '#000'), mix(70, '#fff')) +
        `<circle class="m1" cx="${90 + (h % 220)}" cy="78" r="32" ${f(mix(18, '#fff'))}/>` +
        [
          [17, 120, mix(60, '#000'), 'm2'],
          [26, 155, '#0b0b0e', ''],
        ]
          .map(
            ([w, y, v, k], j) =>
              `<g class="${k}">${Array.from({ length: Math.ceil(440 / w) }, (_, i) => {
                const t = y + ((h >>> (i % 12)) % 7) * 9 - 20;
                return `<rect x="${i * w - 20}" y="${t}" width="${w - 1}" height="${260 - t}" ${f(v)}/>${j ? Array.from({ length: 6 }, (_, n) => ((h + i * 7 + n * 5) % 4 ? '' : `<rect x="${i * w - 20 + 5 + (n % 3) * 6}" y="${t + 9 + n * 7}" width="3" height="4" ${f(mix(30, '#ffe9a8'))}/>`)).join('') : ''}`;
              }).join('')}</g>`,
          )
          .join('');
    else
      b =
        sky(mix(55, '#fff'), mix(20, '#fff')) +
        `<circle class="m1" cx="${110 + (h % 190)}" cy="96" r="38" ${f(mix(100, '#fff'))}/><g class="m2">${hill(140, 52, h % 6, mix(75, '#fff'))}</g>${hill(168, 40, h % 4, mix(80, '#000'))}${hill(198, 64, h % 5, mix(45, '#000'))}`;
    return `<div class="scn" aria-hidden="true"><svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMin slice">${b}</svg></div>`;
  }

  /* viele Bücher im Regal: zu einem Jahr springen */
  const jahre = (l) => {
    S.jix = {};
    if (S.kind !== 'book' || S.shelf !== 'done' || look() !== 'spine' || S.sort !== 'date' || l.length < 80) return '';
    l.forEach((x, i) => {
      const y = /^\d{4}/.exec(x.finished || '')?.[0];
      if (y && !(y in S.jix)) S.jix[y] = i;
    });
    const k = Object.keys(S.jix).sort((a, b) => b - a);
    return k.length > 1
      ? `<div class="chips jc" id="jc" role="group" aria-label="Zu einem Jahr springen">${k.map((y) => `<button class="chip s num" data-a="jahr" data-v="${y}">${y}</button>`).join('')}</div>`
      : '';
  };
  /* Plus am Ende von „Lese ich gerade“ (ab Update 88), auch wenn gerade nichts läuft. Für Filme gibt es den Stand nicht. */
  const nowPlus = (leer) =>
    `<button class="nown${leer ? ' leer' : ''}" data-a="nowadd"${leer ? '' : ` aria-label="${nowFrage()}"`}><span class="nowk">${ico('plus')}</span>${leer ? `<span class="mut">${nowFrage()}</span>` : ''}</button>`;
  const nowFrage = () => (S.kind === 'book' ? 'Was liest du gerade?' : 'Was schaust du gerade?');
  const wantNeu = () =>
    list()
      .filter((x) => x.type === S.kind && x.status === 'want')
      .sort((a, b) => (b.added || '').localeCompare(a.added || ''));
  /* Ansichten */
  const V = {};
  V.regal = () => {
    const all = list().filter((x) => x.type === S.kind),
      n = (s) => all.filter((x) => x.status === s).length,
      now = all.filter((x) => x.status === 'now');
    let sh = all.filter((x) => x.status === S.shelf);
    const dk = (x) => x.finished || x.quit || x.added || '',
      k = {
        date: (a, b) => dk(b).localeCompare(dk(a)),
        rating: (a, b) => rat(b) - rat(a),
        title: (a, b) => tn(a).localeCompare(tn(b), LG ? 'en' : 'de'),
        author: (a, b) => (a.author || '').localeCompare(b.author || '', 'de'),
      }[S.sort];
    sh.sort((a, b) => k(a, b) || dk(b).localeCompare(dk(a)) || (a.id < b.id ? -1 : 1));
    const W = !sh.length ? null : gmOn() ? markView(sh) : wfOn() ? wfilter(sh) : gfOn() ? gfilter(sh) : null;
    if (W) sh = W.list;
    /* Empfehlungen von Freunden stehen beim Merkzettel, dann bleiben die Knöpfe dafür */
    const beg = !all.length && S.find == null && !recGroups(S.kind).length;
    return `<h1 class="nur">Regal</h1><div class="top">${kindTabs()}<span style="flex:1"></span><div class="tkb"><button class="ic" data-a="find" aria-label="Suchen" aria-expanded="${S.find != null}">${ico(S.find != null ? 'x' : 'find')}</button><button class="ic${fbNew() ? ' dot' : ''}" data-a="go" data-v="mehr" aria-label="Mehr${fbNew() ? ', neues Feedback' : ''}">${ico('more')}</button></div></div>${offNote()}${
      S.find != null
        ? `<form id="ff" role="search"><input id="find" type="search" enterkeyhint="search" autocomplete="off" placeholder="${{ book: 'Titel, Autor oder ISBN', film: 'Filmtitel', series: 'Serientitel' }[S.kind]}" aria-label="Suchen" value="${esc(S.find)}"></form><div id="fres">${findRes()}</div>`
        : `
  ${
    now.length || (S.kind !== 'film' && !beg && all.length)
      ? `<section class="nowl"><h2>${S.kind === 'book' ? 'Lese ich gerade' : 'Schaue ich gerade'}</h2><div class="nowb h${brett()}"><div class="nowr">${now
          .map(
            (x) =>
              `<button class="now" data-a="go" data-v="t-${x.id}" aria-label="${tt(x)}, ${posText(x)}">${cover(x)}<span class="bar"><i style="width:${pct(x)}%;background:${KD[x.type].c}"></i></span></button>`,
          )
          .join('')}${nowPlus(!now.length)}</div></div></section>`
      : ''
  }${goalLine(S.kind)}
  ${beg ? '' : `<div class="chz"><div class="chips">${ST[S.kind]
    .filter((s) => s[0] !== 'now' && (s[0] !== 'quit' || n('quit') || S.shelf === 'quit'))
    .map(
      ([s, l]) =>
        `<button class="chip" data-a="shelf" data-v="${s}" aria-pressed="${S.shelf === s}">${l}<span class="num">${n(s)}</span></button>`,
    )
    .join(
      '',
    )}</div>${dkHere() && sh.length ? `<button class="chip pl" data-a="dkopen" aria-label="Deine Sammlung" title="Deine Sammlung" aria-pressed="${!!S.dkt}">${ico('plant')}</button>` : ''}</div>`}
  ${S.shelf === 'want' ? recView(S.kind) : ''}
  ${W ? W.bar : ''}
  ${
    sh.length
      ? `<div class="look"><label>${{ date: 'Neueste zuerst', rating: 'Beste zuerst', title: 'Nach Titel', author: 'Nach ' + KD[S.kind].by }[S.sort]} <span class="mut">▾</span><select id="sort" aria-label="Sortieren">${[
          ['date', 'Neueste zuerst'],
          ['rating', 'Beste zuerst'],
          ['title', 'Nach Titel'],
          ['author', 'Nach ' + KD[S.kind].by],
        ]
          .map(([v, l]) => `<option value="${v}"${S.sort === v ? ' selected' : ''}>${l}</option>`)
          .join('')}</select></label>${(S.kind === 'book'
          ? [
              S.shelf === 'want' ? ['stapel', 'Als Stapel'] : ['spine', 'Als Regal'],
              ['cover', 'Als Cover'],
              ['list', 'Als Liste'],
            ]
          : [
              ['cover', 'Als Plakate'],
              ['list', 'Als Liste'],
            ]
        )
          .map(
            ([v, l]) =>
              `<button class="ic" data-a="look" data-v="${v}" aria-label="${l}" title="${l}" aria-pressed="${look() === v}">${ico(v)}</button>`,
          )
          .join('')}</div>${jahre(sh)}`
      : ''
  }
  ${sh.length ? `${shelfView(sh.slice(0, S.limit), sh)}${sh.length > S.limit ? `<p style="margin-top:26px"><button class="btn s w" data-a="limit">Mehr anzeigen</button></p>` : ''}${W ? W.note : ''}` : W ? W.empty : beg ? startBox(S.kind) : `<div class="empty">${S.shelf === 'want' ? 'Hier landet, was du dir für später merkst.' : 'Hier ist noch nichts.'}<br>${S.shelf === 'want' ? '<button class="btn" data-a="go" data-v="entdecken">Vorschläge ansehen</button>' : '<button class="btn" data-a="newt">Titel hinzufügen</button>'}</div>`}`
    }`;
  };

  const stOf = (x) => ST[x.type];
  const label = (x) => (stOf(x).find((s) => s[0] === x.status) || [])[1] || '';
  const item = (x, i, src, rk) => {
    const h = has(x);
    return `<button class="li${rk ? ' rk' : ''}${rk && i > 98 ? ' r3' : ''}" style="--i:${i}" data-a="open" data-v="${src}:${i}">${rk ? `<span class="num">${i + 1}</span>` : ''}${cover(h || x)}<span><strong>${tt(x)}</strong>${tn2(x) ? `<span class="mut sm" style="display:block;line-height:1.3">${tt2(x)}</span>` : ''}<span class="mut sm">${esc([src === 'per' ? '' : x.author, x.year].filter(Boolean).join(', '))}</span>${x.imdb ? `<p class="sm num" style="font-weight:600">IMDb ${nf(x.imdb, 1)}</p>` : x.score ? `<p style="margin-top:4px">${crowdStars(x.score / 2)} <span class="mut sm">TMDB</span></p>` : x.stars ? `<p style="margin-top:4px">${crowdStars(x.stars)}${x.count ? ` <span class="mut sm num">${nf(x.count)}</span>` : ''}</p>` : ''}${x.reason ? `<p>${esc(TX(x.reason))}</p>` : ''}${h && src !== 'res' ? `<p class="sm" style="font-weight:600">${label(h)}${rat(h) ? ', ' + nf(h.rating, 2) + ' Sterne' : ''}</p>` : ''}</span></button>`;
  };
  /* Jahresziel */
  const GY = () => new Date().getFullYear(),
    goal = (y, k) => S.goals[y]?.[k] || 0,
    inYear = (y, k) =>
      k === 'pages'
        ? list().reduce((a, x) => a + (x.type === 'book' && x.status === 'done' && x.finished?.startsWith(String(y)) ? pgs(x) : 0), 0)
        : list().filter((x) => x.type === k && x.status === 'done' && x.finished?.startsWith(String(y))).length,
    /* Das Ziel fürs Lesen zählt Bücher (book) oder Seiten (pages), nie beides. Freunde sehen nur das Ziel in Büchern. */
    GKS = ['book', 'pages', 'film', 'series'];
  const kn = (k, n) => (n === 1 ? KD[k].one : KD[k].many),
    knd = (k) => (k === 'pages' ? 'Seiten' : KD[k].dat);
  /* Balken in Grün (im Plan) oder Gelb (etwas hinterher), der Strich zeigt, wo man heute sein müsste */
  /* Im laufenden Jahr lässt sich schon das Ziel fürs nächste setzen */
  /* „Gesamt“ zeigt das Ziel des laufenden Jahres (ab Update 87) */
  const zielJ = () => (S.year === 'all' ? String(GY()) : S.year),
    goalYear = () => (zielJ() === String(GY()) && S.gn === String(GY() + 1) ? S.gn : zielJ());
  const goalHead = (y) =>
    `<h2>Jahresziel ${zielJ() === String(GY()) ? `<select id="gy" aria-label="Jahr des Ziels">${[GY(), GY() + 1].map((n) => `<option${String(n) === y ? ' selected' : ''}>${n}</option>`).join('')}</select>` : y}</h2>`;
  const goalBar = (y, k) => {
    const g = goal(y, k),
      n = inYear(y, k),
      [t, c, m] = plan(y, n, g, k === 'pages' ? 300 : 1);
    return `<span><span>${nf(n)} von ${nf(g)} ${knd(k)}</span><span class="pl">${t}</span></span><span class="bar ${c}"><i style="width:${Math.min(100, (n / g) * 100)}%${c ? '' : `;background:${KD[k === 'pages' ? 'book' : k].c}`}"></i>${m == null ? '' : `<u style="left:${m.toFixed(1)}%"></u>`}</span>`;
  };
  /* Einordnung nach dem Stand im Jahr. Weniger als ein ganzer Titel Rückstand gilt als im Plan, bei Seiten u = 300 dafür. */
  const plan = (y, n, g, u = 1, at = new Date()) => {
    if (+y > at.getFullYear()) return ['Startet an Neujahr', ''];
    if (n >= g) return ['Geschafft', 'ok'];
    if (+y !== at.getFullYear()) return [`${nf(g - n)} zu wenig`, ''];
    const from = new Date(+y, 0, 1),
      to = new Date(+y + 1, 0, 1),
      part = (at - from) / (to - from),
      d = n - g * part,
      c = d > -u ? 'ok' : 'go';
    return [
      (to - at) / 864e5 <= 14 ? 'Endspurt' : c === 'go' ? 'Etwas mehr Tempo' : d >= Math.max(2 * u, g / 8) ? 'Gut voraus' : 'Läuft nach Plan',
      c,
      Math.max(0.6, Math.min(99.4, part * 100)),
    ];
  };
  const goalLine = (k) => {
    if (k === 'book' && goal(GY(), 'pages')) k = 'pages';
    return goal(GY(), k) ? `<button class="goal num" data-a="go" data-v="statistik">${goalBar(GY(), k)}</button>` : '';
  };
  /* Reihen */
  const nextParts = (k) => {
    const seen = new Set(),
      o = [];
    for (const x of list()) {
      if (x.type !== k || x.status !== 'done' || !x.saga?.parts) continue;
      if (seen.has(x.saga.name)) continue;
      const ps = x.saga.parts,
        last = Math.max(...ps.map((p, i) => (has({ type: k, ...p })?.status === 'done' ? i : -1))),
        p = ps[last + 1];
      seen.add(x.saga.name);
      if (!p) continue;
      const h = has({ type: k, ...p });
      if (h && /now|quit/.test(h.status)) continue;
      o.push({
        type: k,
        tmdb: p.tmdb,
        img: p.img,
        back: p.back,
        title: p.title,
        titleEn: p.titleEn || '',
        year: p.year,
        author: x.author,
        genre: x.genre,
        saga: x.saga,
        reason: `Teil ${p.n} von ${KEEP(x.saga.name)}`,
      });
    }
    return o;
  };
  /* Neu für dich: neue Bücher und Filme von Leuten, die du gut bewertest, und neue Staffeln deiner Serien.
     Die Funde liegen als meta-neu im Abgleich, je Autor, Regisseur oder Serie ein Eintrag. */
  const liked = (k) => {
    if (k === 'series')
      return list()
        .filter((x) => x.type === k && (x.status === 'now' || (x.status === 'done' && (!x.rating || x.rating >= 3.5))))
        .sort((a, b) => (b.status === 'now') - (a.status === 'now') || (b.rating || 0) - (a.rating || 0))
        .slice(0, 40)
        .map((x) => ({ key: 's:' + x.id, x }));
    const by = {};
    for (const x of list()) {
      const n = String(x.author || '')
        .split(',')[0]
        .trim();
      if (x.type !== k || x.status !== 'done' || !(x.rating > 0) || n.split(' ').length < 2) continue;
      const e = (by[kt(n)] ??= { key: k[0] + ':' + kt(n), name: n, x, top: 0, n: 0 });
      e.n++;
      if (x.rating > e.top) [e.top, e.x] = [x.rating, x];
      if (/Comic/.test(x.genre)) e.comics = true;
    }
    return Object.values(by)
      .filter((e) => e.top >= 4)
      .sort((a, b) => b.top + b.n / 4 - a.top - a.n / 4)
      .slice(0, k === 'book' ? 30 : 20);
  };
  /* Lieblingsgenres: gute Bewertungen zählen dafür, schlechte dagegen */
  const favs = (k) => {
    const by = {};
    for (const x of list()) if (x.type === k && x.status === 'done' && x.rating > 0 && x.genre) by[x.genre] = (by[x.genre] || 0) + x.rating - 2.75;
    return Object.keys(by)
      /* für Klassiker, Comics und Lyrik gibt es keine Neuerscheinungen, sie sollen keinen Platz wegnehmen */
      .filter((g) => by[g] > 1 && (k !== 'book' || Api.newsFor(g)))
      .sort((a, b) => by[b] - by[a])
      .slice(0, 3)
      .map((g) => ({ key: `g:${k}:${g}`, genre: g }));
  };
  const newsAll = () => Store.meta('neu') || {};
  const newsDue = (k) => {
    const m = newsAll();
    /* v: Fassung der Prüfung. Bücher aus früheren Fassungen werden neu geholt. */
    const l = liked(k);
    /* das erste Genre früh, die übrigen nach den Autoren: Ein Genre dauert bei Büchern einige Minuten */
    const [g0, ...g1] = favs(k);
    if (g0) l.splice(3, 0, g0);
    l.push(...g1);
    return l.filter((e) => (k === 'book' && m[e.key]?.v !== 3) || !(Date.now() - (m[e.key]?.at || 0) < 6 * 864e5));
  };
  /* Erscheinen: dm heißt nur der Monat ist bekannt, dj nur das Jahr */
  const wann = (y) => {
    const d = y.date || '',
      t = today();
    if (y.dj) return d.slice(0, 4) > t.slice(0, 4) ? (LG ? 'announced for ' : 'angekündigt für ') + d.slice(0, 4) : (LG ? 'published in ' : 'erschienen ') + d.slice(0, 4);
    if (!y.dm) return (d > t ? 'ab ' : 'seit ') + dd(d);
    const w = MON[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4),
      a = d.slice(0, 7),
      b = t.slice(0, 7);
    return LG ? (a > b ? 'from ' : a < b ? 'since ' : 'in ') + w : (a > b ? 'ab ' : a < b ? 'seit ' : 'im ') + w;
  };
  /* dasselbe kurz, für die kleinen Kacheln: „13. Dez.“, „ab 8. Jan.“, „ab März“ */
  const wannK = (y) => {
    const d = y.date || '',
      t = today(),
      j = +d.slice(0, 4) - +t.slice(0, 4),
      fern = Math.abs(new Date(d) - new Date(t)) > 300 * 864e5;
    if (y.dj) return d.slice(0, 4);
    const s = new Date((y.dm ? d.slice(0, 7) + '-01' : d) + 'T12:00').toLocaleDateString(LG ? 'en-GB' : 'de-DE', { ...(y.dm ? {} : { day: 'numeric' }), month: 'short', ...(j && fern ? { year: 'numeric' } : {}) });
    return ((y.dm ? d.slice(0, 7) > t.slice(0, 7) : d > t) ? (LG ? 'from ' : 'ab ') : '') + s;
  };
  /* Titel ohne Cover stehen unter „Neu für dich“ ganz hinten (ab Update 87). Seit Update 93 stehen auch die weiter hinten, bei denen
     noch niemand nachgesehen hat (1), sonst stünden beim ersten Öffnen Lücken vorn. Die Reihenfolge bleibt, solange man hinsieht:
     Neu entschieden wird nur beim Öffnen von „Entdecken“ und beim Blättern für das, was noch nicht zu sehen war. */
  const nwOhne = new Map(),
    nwKey = (k, y) => k + ':' + kt(y.title),
    ohneBild = (y) => {
      const u = Api.picKey(y);
      /* gesucht und nichts gefunden, auch wenn eine Quelle gerade nicht antwortet */
      return u ? (Api.picNow(u) ? 0 : Api.picNow(u) === '' || picNo.has(u) ? 2 : 1) : picOf(y) ? 0 : 2;
    },
    nwSort = (k, l) => l.forEach((y) => nwOhne.set(nwKey(k, y), ohneBild(y)));
  function news(k) {
    const m = newsAll(),
      from = Api.inDays(-210),
      when = (d) => wann({ date: d }),
      own = k === 'book' ? list().flatMap((x) => (x.type === k ? [x.title] : [])) : [],
      out = [];
    for (const e of liked(k))
      for (const y of m[e.key]?.l || []) {
        if (!(y.date > from) || (k === 'book' && (Api.foreign(y.title) || Api.bundle(y.title, own)))) continue;
        if (k !== 'series') {
          if (!has(y) && !neinHat(y) && !Api.study(y)) out.push({ ...y, kurz: wannK(y), reason: KEEP(y.author) + ', ' + wann(y) });
          continue;
        }
        const x = e.x,
          before = (x.eps || []).slice(0, Math.max(0, y.n - 2)).reduce((a, b) => a + b, 0),
          known = x.eps?.length ? x.eps.slice(0, y.n - 1).reduce((a, b) => a + b, 0) : 0;
        /* schon gesehen oder noch weit davon entfernt */
        if (
          x.status === 'done' ? (x.finished || x.added || '') >= y.date : (x.pos || 0) < before || (known && (x.pos || 0) > known)
        )
          continue;
        out.push({ ...x, date: y.date, kurz: `${LG ? 'S' : 'St. '}${y.n}, ${wannK({ date: y.date })}`, reason: `Staffel ${y.n}, ${when(y.date)}` });
      }
    const gap = (y) => Math.abs(new Date(y.date) - Date.now()),
      seen = new Set(),
      /* danach Neues aus den Lieblingsgenres, reihum. Wen man nicht mochte, der fehlt. */
      nie = new Set(list().flatMap((x) => (x.type === k && x.rating > 0 && x.rating < 2.5 && x.author ? [kt(x.author.split(',')[0])] : []))),
      gs = favs(k).map((g) =>
        (m[g.key]?.l || []).filter(
          (y) => y.date > Api.inDays(-150) && !has(y) && !(y.author && nie.has(kt(y.author))) && !(k === 'book' && Api.bundle(y.title, own)),
        ),
      ),
      mehr = [];
    for (let i = 0; i < 14; i++)
      for (const g of gs) if (g[i]) mehr.push({ ...g[i], kurz: wannK(g[i]), reason: KEEP(g[i].author || TX(g[i].genre)) + ', ' + wann(g[i]) });
    const alle = [...out.sort((a, b) => gap(a) - gap(b)).slice(0, 15), ...mehr].filter((y) => {
        const q = kt(y.title);
        return !seen.has(q) && seen.add(q);
      }),
      hinten = (y) => {
        const q = nwKey(k, y);
        if (!nwOhne.has(q)) nwOhne.set(q, ohneBild(y));
        return nwOhne.get(q);
      };
    return alle.map((y, i) => [hinten(y), i, y]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((e) => e[2]);
  }
  /* Suche im Regal: oben die eigenen Titel, darunter alles Neue. Das Plus legt einen Titel direkt auf den Merkzettel. */
  const mineOf = (q) =>
    list()
      .filter(
        (x) =>
          x.type === S.kind &&
          !S.wa[x.id] &&
          [x.title, x.titleEn, x.author, x.genre, x.saga?.name].join(' ').toLowerCase().includes(q.toLowerCase()),
      )
      .sort((a, b) => (b.finished || b.added || '').localeCompare(a.finished || a.added || ''));
  const findRes = () => {
    const q = S.find.trim(),
      k = S.kind,
      src = `<p class="mut sm src" style="margin-top:22px">${k === 'book' ? (self.STAPEL_OHNE_SHOP ? 'Buchdaten von der Deutschen Nationalbibliothek, Cover von ' : 'Buchdaten von der Deutschen Nationalbibliothek und Apple Books, Cover von ') + '<a href="https://books.google.de" target="_blank" rel="noopener">Google Books</a> und <a href="https://openlibrary.org" target="_blank" rel="noopener">Open Library</a>.' : tmdbNote}</p>`,
      own = '<p style="margin-top:18px"><button class="btn s w" data-a="manual">Selbst eintragen</button></p>';
    if (!q)
      return `<p class="mut" style="margin:18px 0 0">${S.fnow ? nowFrage() + ' ' : ''}Findet Titel in deinem Regal und alles, was du neu eintragen willst.</p>${own}${S.fnow ? '' : k === 'book' ? '<p style="margin-top:10px"><button class="btn s w" data-a="gr">Goodreads-Liste mitnehmen</button></p>' : k === 'film' ? '<p style="margin-top:10px"><button class="btn s w" data-a="go" data-v="m-letterboxd">Letterboxd-Liste mitnehmen</button></p>' : ''}${src}`;
    const m = mineOf(q),
      /* was schon im Regal steht, steht oben. Gerade Gemerktes bleibt an seinem Platz und bekommt ein Häkchen. */
      l = (S.res || []).map((x, i) => ({ x, i, h: has(x) })).filter((e) => !e.h || S.wa[e.h.id]),
      ul = 'min-height:44px;text-align:left;text-decoration:underline;text-underline-offset:3px';
    return `${
      m.length
        ? `<section class="fs"><h2>In deinem Regal</h2><div class="rows">${m
            .slice(0, S.fall ? 200 : 4)
            .map(
              (x) =>
                `<button ${S.fnow && x.status === 'want' ? `data-a="nowset" data-v="${x.id}"` : tid(x)}>${cover(x)}<span><b>${tt(x)}</b><span class="mut sm num">${esc([x.author, x.year].filter(Boolean).join(', '))}</span></span>${rat(x) ? stars(x.rating) : `<span class="mut sm">${label(x)}</span>`}</button>`,
            )
            .join('')}</div>${m.length > 4 && !S.fall ? `<p style="margin-top:12px"><button class="btn s w" data-a="fmine">Alle ${m.length} anzeigen</button></p>` : ''}</section>`
        : ''
    }<section class="fs"><h2>${S.fnow ? 'Neu eintragen' : 'Zum Merkzettel hinzufügen'}</h2><div aria-live="polite">${
      S.err.add
        ? `<p class="note" style="margin:12px 0 0">${esc(TX(S.err.add))}</p>`
        : S.res
          ? (S.fix
              ? `<p style="margin:10px 0 0">Ergebnisse für „${esc(S.fix)}“</p><button class="mut sm" data-a="rawq" style="${ul}">Stattdessen nach „${esc(S.asked)}“ suchen</button>`
              : S.tip
                ? `<button class="mut sm" data-a="tipq" style="${ul}">Meintest du „${esc(S.tip)}“?</button>`
                : '') +
            (l.length
              ? `<p class="mut sm" style="margin-top:4px">${S.fnow ? (k === 'book' ? 'Das Plus legt das Buch zu „Lese ich gerade“.' : 'Das Plus legt die Serie zu „Schaue ich gerade“.') : (k === 'book' ? 'Schon gelesen?' : 'Schon gesehen?') + ' Dann tippe auf den Titel.'}</p>${l.map(({ x, i, h }) => `<div class="fx">${item(x, i, 'res')}<button class="plus${h ? ' ok' : ''}" data-a="want" data-v="${i}" aria-label="${tt(x)}${h ? ', auf dem Merkzettel' : ' auf den Merkzettel'}">${h ? ico('ok') : '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'}</button></div>`).join('')}`
              : `<p class="mut" style="margin-top:12px">${S.res.length ? 'Alles Passende steht schon in deinem Regal.' : 'Dazu habe ich nichts Sicheres gefunden.'}</p>`)
          : S.busy.add || S.pend
            ? '<p class="load">Suche läuft</p>'
            : `<p style="margin-top:12px"><button class="btn s w" data-a="ask">Nach „${esc(q)}“ suchen</button></p>`
    }</div></section>${own}${src}`;
  };
  /* Nach dem Eintragen: Suche zu, oben im Regal, das neue Cover im Bild */
  function nowDa(id) {
    S.find = null;
    S.fnow = false;
    findStop();
    toTop = true;
    render();
    const e = $(`.now[data-v="t-${id}"]`),
      r = e?.closest('.nowr');
    if (r) r.scrollLeft = e.offsetLeft + e.offsetWidth + 100 - r.clientWidth;
  }
  /* nur die Treffer austauschen. Das Eingabefeld bleibt stehen, sonst klappt das iPhone die Tastatur zu. */
  function findPaint() {
    const b = $('#fres'),
      e = $('#find');
    if (!b || !e || S.find == null || cur !== 'regal' || route() !== 'regal' || S.view) return false;
    if (e.value.trim() !== S.find.trim()) e.value = S.find;
    swap(findRes(), b);
    marks();
    return true;
  }
  /* Beim Tippen sucht die App nach einer kurzen Pause von selbst, ab drei Zeichen. Mit „Suchen“ auf der Tastatur sofort. */
  let findT = 0;
  function findStop() {
    clearTimeout(findT);
    S.run = null;
    ctl.add = null;
    delete S.busy.add;
    S.res = null;
    S.wa = {};
    S.pend = S.fall = false;
    S.fix = S.tip = S.err.add = '';
  }
  function findType() {
    findStop();
    if (S.find != null && S.find.trim().length > 2) {
      S.pend = true;
      findT = setTimeout(() => {
        if (S.find == null || route() !== 'regal') return void (S.pend = false);
        S.q = S.find;
        search();
      }, 900);
    }
  }
  const tmdbNote =
    'Daten und Bilder von <a href="https://www.themoviedb.org" target="_blank" rel="noopener">TMDB</a>. Diese App nutzt die TMDB-Schnittstelle, wird von TMDB aber weder unterstützt noch geprüft.';

  const CH = {
    book: [['pop', 'Gerade beliebt'], ['neu', 'Neu und gefragt'], ['sp', 'SPIEGEL']],
    film: [['top', 'Top 250']],
    series: [['tops', 'Top 250']],
  };
  const cdef = () => CH[S.kind].find((e) => e[0] === S.ch[S.kind]) || CH[S.kind][0],
    ckey = () => cdef()[0] + (S.kind !== 'book' && S.cg ? '|' + S.cg : '');
  const chart = () => S.charts[ckey()];
  const srcs = (a) =>
    (a || [])
      .filter((o) => /^https:\/\//.test(o?.url || ''))
      .slice(0, 3)
      .map((o) => {
        let h = '';
        try {
          h = new URL(o.url).hostname.replace(/^www\./, '');
        } catch {
          return '';
        }
        return `<a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(h)}</a>`;
      })
      .filter(Boolean)
      .join(', ');
  const chartView = () => {
    const c = chart(),
      k = S.kind;
    return `${k === 'book' ? `<div class="chips">${CH.book.map(([v, l]) => `<button class="chip" data-a="ch" data-v="${v}" aria-pressed="${cdef()[0] === v}">${l}</button>`).join('')}</div>` : `<h2 style="margin-bottom:14px">${(c?.list?.length || 0) < 250 && c ? 'Beste' : 'Top 250'} ${KD[k].many}</h2><label class="lab" for="cg">Genre</label><select id="cg"><option value="">Alle Genres</option>${(k === 'series' ? G.series.filter((g) => Api.tvGenres.includes(g)) : G.film).map((g) => `<option${S.cg === g ? ' selected' : ''}>${g}</option>`).join('')}</select>`}
  ${
    cdef()[0] === 'sp'
      ? `<p style="margin:22px 0 16px">Der SPIEGEL bietet seine Bestsellerliste nicht zum kostenlosen Einbinden an. Du findest sie jede Woche hier und kannst Titel danach über die Lupe im Regal hinzufügen.</p><p class="fl" style="gap:10px"><a class="btn s w" href="https://www.bestsellerliste.de/spiegel-bestseller/" target="_blank" rel="noopener">SPIEGEL-Bestseller öffnen</a></p>`
      : c?.list?.length
        ? `${c.stand ? `<p class="mut sm" style="margin-top:16px">Stand ${esc(/^\d{4}-/.test(c.stand) ? dd(c.stand.slice(0, 10)) : c.stand)}</p>` : ''}<div>${c.list
            .slice(0, c.n || 50)
            .map((x, i) => item(x, i, 'ch', 1))
            .join(
              '',
            )}</div>${c.list.length > (c.n || 50) ? '<p style="margin-top:18px"><button class="btn s w" data-a="cmore">Mehr anzeigen</button></p>' : ''}<p class="mut sm src" style="margin-top:14px">${c.src || ''}</p>`
        : ''
  }
  <div aria-live="polite">${S.busy.cha ? '<p class="load">Die Liste wird geladen</p>' : S.err.cha ? `<p class="note" style="margin:20px 0 0">${esc(TX(S.err.cha))}</p>` : ''}</div>`;
  };
  const recList = () => S.recs[S.kind],
    NW = 10; // so viele Neuheiten stehen auf einmal da
  V.entdecken = () => {
    const r = recList(),
      k = S.kind,
      me = S.disc === 'me',
      nx = me ? nextParts(k) : [],
      nw = me ? news(k) : [],
      na = (S.nwp[k] || 0) < nw.length ? S.nwp[k] || 0 : 0,
      _vor = nw.length && (S.vor = vorSeite(nw, na)),
      _top = me && k !== 'book' && setTimeout(topAhead, 1200),
      /* ohne eine einzige Bewertung gibt es nichts zu vergleichen */
      raw0 = !r?.list?.length && !S.busy.rec && !saat(k).some((e) => e.w > 0);
    if (me) setTimeout(recAuto);
    return `<div class="top">${kindTabs()}</div><div class="seg" role="group" aria-label="Ansicht" style="margin-bottom:26px;font-size:15px">${[
      ['me', 'Für dich'],
      ['ch', 'Bestenliste'],
    ]
      .map(([v, l]) => `<button data-a="disc" data-v="${v}" aria-pressed="${S.disc === v}">${l}</button>`)
      .join('')}</div>
  ${
    me
      ? `${nw.length ? `<section style="margin-bottom:30px"><div class="nwh"><h2>Neu für dich</h2>${nw.length > NW ? '<button data-a="nwmore">Andere zeigen</button>' : ''}</div><div class="row kl" id="nwr">${nw
          .slice(na, na + NW)
          .map((y, i) => klein(y, 'news:' + (na + i)))
          .join('')}</div></section>` : ''}${nx.length ? `<section style="margin-bottom:30px"><h2 style="margin-bottom:14px">Weiter in der Reihe</h2><div class="row">${nx.map((y, i) => small(y, 'next:' + i)).join('')}</div></section>` : ''}
  ${raw0 ? '' : `<form id="rf"><button class="btn w"${S.busy.rec ? ' disabled' : ''}>${r ? 'Neue Vorschläge' : 'Vorschläge holen'}</button></form>`}
  <div aria-live="polite">${S.busy.rec ? `<p class="load">Ich gehe deine Bewertungen durch</p>` : S.err.rec ? `<p class="note" style="margin:20px 0 0">${esc(TX(S.err.rec))}</p>` : ''}</div>
  ${r?.list?.length ? `<div style="margin-top:14px">${recRows(r.list)}${neinL().some((e) => e.type === k) ? `<p style="margin-top:18px"><button class="mut sm vneinl" data-a="vliste">Abgelehnte Titel</button></p>` : ''}</div>` : S.busy.rec ? '' : raw0 ? `<div class="beg"><h2>Noch keine Vorschläge</h2><p class="mut">Bewerte ein paar ${KD[k].many}, dann findet Stapel hier, was dazu passt.</p>${firstBtn.replace('Ersten Titel suchen', 'Titel hinzufügen')}<button class="btn s w" data-a="tobest">In der Bestenliste stöbern</button></div>` : '<p class="empty">Die Vorschläge richten sich nach dem, was du gut und schlecht bewertet hast.</p>'}`
      : chartView()
  }`;
  };
  const klein = (y, v) =>
    `<button data-a="open" data-v="${v}" aria-label="${tt(y)}, ${esc(TX(y.reason || ''))}">${cover(has(y) || y)}<strong>${tt(y)}</strong><span class="mut">${esc(KEEP(y.kurz || ''))}</span></button>`;
  const small = (y, v) =>
    `<button data-a="open" data-v="${v}">${cover(has(y) || y)}<strong>${tt(y)}</strong><span class="mut sm" style="display:block;line-height:1.35">${esc(y.reason ? TX(y.reason) : y.author)}</span></button>`;

  /* kein Inhaltstext, nur ein kurzer Lexikonsatz oder nur Englisch. Selbst geschriebene Texte haben keine Quelle. */
  const foreign = (x) => !!x.summary && !!x.sumSrc && !/^Wikipedia/.test(x.sumSrc.name) && !Api.german(x.summary);
  const thin = (x) => x.type === 'book' && (!x.summary || foreign(x) || /^Wikipedia/.test(x.sumSrc?.name));
  const txt = (t) =>
    `<div class="txt">${String(t || '')
      .split(/\n+/)
      /* manche Kataloge hängen nur die Adresse ihrer Quelle an */
      .filter((p) => p.trim() && !/^\s*(source|quelle):?\s*https?:\S+\s*$/i.test(p))
      .map((p) => `<p>${esc(p)}</p>`)
      .join('')}</div>`;
  const segs = (a, opts, cur, l, c = '') =>
    `<div class="seg ${c}" role="group" aria-label="${l}">${opts.map(([s, t]) => `<button data-a="${a}" data-v="${s}" aria-pressed="${cur === s}">${t}</button>`).join('')}</div>`;
  const dfield = (f, l, x, a = '') =>
    `<div><label class="lab" for="d-${f}">${l}</label><input id="d-${f}" data-f="${f}" type="date" value="${esc(x[f])}" ${a}></div>`;
  /* Filme und Serien: nur das Jahr. Gespeichert wird weiter ein ganzes Datum, damit Reihenfolge und Statistik stimmen. */
  const yfield = (f, l, x) => {
    const y = (x[f] || '').slice(0, 4),
      from = Math.min(GY() - 60, +y || 9999);
    return `<div><label class="lab" for="d-${f}">${l}</label><select id="d-${f}" data-y="${f}"><option value=""${y ? '' : ' selected'}>Weiß ich nicht</option>${Array.from(
      { length: GY() - from + 1 },
      (_, i) => GY() - i,
    )
      .map((n) => `<option${String(n) === y ? ' selected' : ''}>${n}</option>`)
      .join('')}</select></div>`;
  };
  /* Sprache, in der man den Titel gelesen oder gesehen hat */
  const SPR = [
    ['de', 'Deutsch'],
    ['en', 'Englisch'],
    ['fr', 'Französisch'],
    ['es', 'Spanisch'],
    ['it', 'Italienisch'],
    ['nl', 'Niederländisch'],
    ['pt', 'Portugiesisch'],
    ['pl', 'Polnisch'],
    ['tr', 'Türkisch'],
    ['sv', 'Schwedisch'],
    ['ru', 'Russisch'],
    ['ja', 'Japanisch'],
    ['xx', 'Andere Sprache'],
  ];
  /* Autoren, Regisseure und Serienschöpfer: Antippen zeigt ihre anderen Titel */
  const makers = (x) =>
    String(x.author || '')
      .split(/,\s+/)
      .filter(Boolean)
      .map((n) => `<button class="mk" data-a="person" data-v="${esc(n)}">${esc(n)}</button>`)
      .join(', ');
  const pkey = (r) => {
    try {
      const q = decodeURIComponent(r),
        c = /^p-cast-(\d+)-(.+)$/.exec(q);
      if (c) return { type: 'cast', id: +c[1], name: c[2] };
      const m = /^p-(book|screen)-(.+)$/.exec(q);
      return m && { type: m[1], name: m[2] };
    } catch {}
  };
  function personView(r) {
    const k = pkey(r),
      p = S.per[r] || {},
      l = p.list;
    if (!k) return null;
    const own = list().filter(
            (x) =>
              (x.type === 'book') === (k.type === 'book') &&
              (k.type === 'cast'
                ? x.cast?.some((c) => c.id === k.id) || l?.some((y) => y.type === x.type && y.tmdb === x.tmdb)
                : String(x.author)
                    .split(/,\s+/)
                    .some((n) => kt(n) === kt(k.name))),
          ),
      seen = own.filter((x) => x.status === 'done'),
      rt = seen.filter((x) => x.rating),
      av = rt.length && rt.reduce((n, x) => n + x.rating, 0) / rt.length;
    const part = (type, h) => {
      const e = (l || []).map((x, i) => ({ x, i })).filter((v) => v.x.type === type),
        n = p['n' + type] || 20;
      return e.length
        ? `<section style="margin-top:26px">${h ? `<h2>${h}</h2>` : ''}${e
            .slice(0, n)
            .map((v) => item(v.x, v.i, 'per'))
            .join(
              '',
            )}${e.length > n ? `<p style="margin-top:18px"><button class="btn s w" data-a="permore" data-v="${type}">Mehr anzeigen</button></p>` : ''}</section>`
        : '';
    };
    const both = l?.some((x) => x.type === 'film') && l.some((x) => x.type === 'series'),
      kinds = p.x?.type === 'series' ? ['series', 'film'] : ['film', 'series'];
    return `<div class="top"><button class="ic" data-a="back" aria-label="Zurück">${ico('back')}</button><h1 style="overflow-wrap:anywhere">${esc(k.name)}</h1></div>${seen.length ? `<p style="font-weight:600">${nf(seen.length)} ${k.type === 'book' ? 'gelesen' : 'gesehen'}${av ? `, im Schnitt ${nf(av, 1)} Sterne` : ''}</p>` : ''}<p class="mut sm">Die beliebtesten zuerst</p>
  ${l ? (l.length ? (k.type === 'book' ? part('book') : kinds.map((t) => part(t, both || t === 'series' ? KD[t].many : '')).join('')) : '<p class="empty">Dazu habe ich nichts gefunden.</p>') : ''}${S.busy['per' + r] ? '<p class="load">Titel werden gesucht</p>' : S.err['per' + r] ? `<p class="note" style="margin-top:20px">${esc(TX(S.err['per' + r]))}</p><button class="btn s" data-a="perload">Noch einmal versuchen</button>` : ''}`;
  }
  function perLoad(r) {
    const k = pkey(r),
      p = (S.per[r] ??= {});
    if (!k || p.list || S.busy['per' + r]) return;
    load(
      'per' + r,
      'x',
      () => (k.type === 'cast' ? Api.byActor(k.id) : Api.by(k.type === 'book' ? 'book' : 'film', k.name, p.x)),
      (l) => (S.per[r].list = l),
    );
  }
  /* Hauptdarsteller als Reihe, Antippen zeigt ihre anderen Titel. Ohne Foto bleiben die Anfangsbuchstaben stehen. */
  const castView = (x) =>
    x.cast?.length
      ? `<section class="sec"><h2>Besetzung</h2><div class="row cast" id="castr">${x.cast
          .map(
            (c) =>
              `<button data-a="actor" data-v="${esc(c.id)}"><i>${esc(
                String(c.n)
                  .split(/\s+/)
                  .map((w) => w[0])
                  .filter((w, i, l) => !i || i === l.length - 1)
                  .join(''),
              )}${/^\/[\w-]+\.\w+$/.test(c.p || '') ? `<img src="https://image.tmdb.org/t/p/w185${c.p}" alt="" loading="lazy">` : ''}</i><strong>${esc(c.n)}</strong>${c.r ? `<span class="mut">${esc(role(c.r))}</span>` : ''}</button>`,
          )
          .join('')}</div></section>`
      : '';
  const role = (r) => (LG ? r : r.replace(/\((voice|voice role)\)/gi, '(Stimme)'));
  function detail(x, id, draft) {
    const film = x.type !== 'book',
      ser = x.type === 'series',
      own = !draft,
      now = x.status === 'now',
      ended = x.status === 'done' || x.status === 'quit',
      a = tone(x);
    if (S.edit === id) return editForm(x, id, draft);
    const sim = S.part['sim' + id] || x.similar,
      ss = 'sum' + id,
      sg = x.saga?.parts,
      me = sg ? sg.findIndex((p) => same({ type: x.type, ...p }, x)) : -1;
    const days =
      !film && x.started && x.finished && x.status === 'done'
        ? Math.round((new Date(x.finished) - new Date(x.started)) / 864e5) + 1
        : 0;
    return `<div class="${film ? 'film' : 'buch'}"><div class="top${film ? ' ov' : ''}"><button class="ic" data-a="back" aria-label="Zurück">${ico('back')}</button><span style="flex:1"></span><button class="ic" data-a="edit" aria-label="Angaben bearbeiten">${ico('edit')}</button></div>${film ? scene(x) : ''}
  <div class="det" style="--a:${a}"><div class="hero">${cover(x, true)}${own ? `${coverBox(x, id)}` : coverBy(x) ? `<div class="covb">${coverBy(x)}</div>` : ''}</div><div>
  <h1 lang="${LG ? 'en' : 'de'}" style="hyphens:auto;overflow-wrap:anywhere">${tt(x)}</h1>${tn2(x) ? `<p class="en" lang="${LG ? 'de' : 'en'}">${tt2(x)}</p>` : ''}<p style="font-size:18px;margin-top:8px">${makers(x)}</p><p class="meta num">${info(x)}${own && !film && !pgs(x) && x.status !== 'want' && x.title ? ` ${info(x) ? '· ' : ''}<button class="lk2" data-a="seiten">Seitenzahl eintragen</button>` : ''}</p>${crowdLine(x, id)}${whoRow(x)}
  ${x.reason ? `<p style="margin:-6px 0 22px;font-weight:550">${esc(TX(x.reason))}</p>` : ''}
  ${draft ? recNote(x) : ''}${draft ? '<span class="lab">In dein Regal legen als</span>' : ''}${segs('status', stOf(x), x.status, 'Status', x.type === 'film' ? 'k' : 'q')}
  ${own && !film && x.status === 'want' ? `<label class="tog gott"><span>Besitze ich schon</span><input type="checkbox" id="got" role="switch"${x.got ? ' checked' : ''}></label>` : ''}
  ${own && x.status === 'want' ? `<div class="lst"><span class="lab" id="lstl">Listen</span><div role="group" aria-labelledby="lstl">${lists(x.type).map((l) => `<button class="chip" data-a="lst" data-v="${l.id}" aria-pressed="${onList(x, l.id)}">${esc(l.n)}</button>`).join('')}<button class="chip${lists(x.type).length ? ' pl" aria-label="Neue Liste' : ''}" data-a="lsneu" data-v="t">${lists(x.type).length ? ico('plus') : 'Neue Liste'}</button></div></div>` : ''}
  ${own && !now && x.status !== 'want' ? `<div class="rate"><span class="st" id="rate" role="slider" tabindex="0" aria-label="Bewertung" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${x.rating || 0}" aria-valuetext="${nf(x.rating, 2)} von 5 Sternen" style="--r:${(x.rating || 0) * 20}%"></span><output class="num">${x.rating ? nf(x.rating, 2) : ''}</output></div>${x.rating ? `<div class="fine"><button data-a="rless" aria-label="Viertelstern weniger"${x.rating <= 0.25 ? ' disabled' : ''}>−</button><span class="mut sm">Viertelstern</span><button data-a="rplus" aria-label="Viertelstern mehr"${x.rating >= 5 ? ' disabled' : ''}>+</button><button class="mut sm txt" data-a="unrate">Entfernen</button></div>` : ''}` : ''}
  ${own ? rvEdit(x, id) : ''}
  ${own && now ? `<div style="margin:22px 0"><label class="lab num" for="pos" id="posl">${posText(x)}</label><div class="prow"><input id="pos" type="range" min="0" max="${total(x) || 100}" value="${x.pos || 0}" style="--p:${pct(x)}%">${ser ? '' : `<input id="posn" class="num" type="text" inputmode="numeric" enterkeyhint="done" autocomplete="off" maxlength="5" value="${posIn(x)}" aria-label="${inPct(x) ? 'Prozent eintippen' : 'Seite eintippen'}">${inPct(x) ? '<span class="mut">%</span>' : ''}`}</div>${ser ? '' : `<button class="btn w" data-a="finish" style="margin-top:10px">Ausgelesen</button>`}</div>` : ''}
  ${own && !film ? mjView(x, id) : ''}
  ${
    own && x.status !== 'want'
      ? `<div class="two" style="margin-top:18px">${film ? (ended ? yfield(x.status === 'quit' ? 'quit' : 'finished', x.status === 'quit' ? 'Abgebrochen' : 'Gesehen', x) : '') : dfield('started', 'Begonnen am', x, `max="${x.finished || today()}"`) + (x.status === 'done' ? dfield('finished', 'Beendet am', x, `max="${today()}"`) : x.status === 'quit' ? dfield('quit', 'Abgebrochen am', x, `max="${today()}"`) : '<div></div>')}
</div><div class="two lgx" style="margin-top:14px"><div><label class="lab" for="lang">Sprache</label><select id="lang"><option value="">Offen</option>${SPR.map(([k, l]) => `<option value="${k}"${x.lang === k ? ' selected' : ''}>${l}</option>`).join('')}</select></div>${S.recIn && x.title ? '<button class="btn s" data-a="reco">Empfehlen</button>' : '<span></span>'}</div>${days > 0 ? `<p class="mut sm" style="margin-top:12px">${days === 1 ? 'An einem Tag' : `In ${nf(days)} Tagen`} ${ser ? 'geschaut' : 'gelesen'}</p>` : ''}`
      : ''
  }
  ${x.rec?.length ? `<p class="rby">${x.rec.map((r) => `<span>Empfohlen von <b>${esc(r.n)}</b>${r.t ? `: ${zit(r.t)}` : ''}</span>`).join('')}</p>` : ''}
  ${S.recIn && x.title && !(own && x.status !== 'want') ? '<p style="margin-top:24px"><button class="btn s w" data-a="reco">Empfehlen</button></p>' : ''}
  ${rvView(x, id)}
  <section class="sec"><h2>Inhalt</h2>${LG && x.sumEn?.t ? txt(x.sumEn.t) + `<p class="mut sm src" style="margin-top:10px">Quelle: ${okUrl(x.sumEn.url) ? `<a href="${esc(x.sumEn.url)}" target="_blank" rel="noopener">${esc(x.sumEn.name)}</a>` : esc(x.sumEn.name)}</p>` : x.summary && !foreign(x) ? (LG && x.sumSrc ? `<p class="mut sm" style="margin-bottom:10px">${x.sumEn ? 'Diesen Text gibt es nur auf Deutsch.' : 'Der englische Text wird gesucht.'}</p>` : '') + txt(x.summary) + (x.sumSrc ? `<p class="mut sm src" style="margin-top:10px">Quelle: ${okUrl(x.sumSrc.url) ? `<a href="${esc(x.sumSrc.url)}" target="_blank" rel="noopener">${esc(x.sumSrc.name)}</a>` : esc(x.sumSrc.name)}</p>` : '') : S.busy[ss] || x.blurb ? '' : S.txt === id ? '<p class="load">Der Text wird gesucht</p>' : '<p class="mut">Dazu gibt es noch keinen Text. Über den Stift oben kannst du selbst einen eintragen.</p>'}${x.blurb && okUrl(x.blurb) && thin(x) && !(LG && x.sumEn?.t) ? `<p style="margin-top:14px"><a class="btn s" href="${esc(x.blurb)}" target="_blank" rel="noopener">Klappentext lesen</a></p><p class="mut sm" style="margin-top:8px">Öffnet die Seite der Deutschen Nationalbibliothek.</p>` : ''}${S.busy[ss] ? '<p class="load">Angaben werden geladen</p>' : S.err[ss] ? `<p class="mut sm" style="margin:8px 0 12px">${esc(TX(S.err[ss]))}</p><button class="btn s" data-a="sum">Noch einmal versuchen</button>` : ''}</section>
  ${film ? watchView(x, id) + castView(x) : ''}
  ${
    sg?.length > 1
      ? `<section class="sec"><h2>Reihe: ${esc(x.saga.name)}</h2>${sg
          .map((p, i) => {
            const h = i === me ? null : has({ type: x.type, ...p });
            return `<button class="part" data-a="part" data-v="${i}"${i === me ? ' aria-current="true"' : ''}><span class="num mut">${esc(p.n)}</span><span><strong style="${i === me ? `text-decoration:underline;text-decoration-color:${a};text-decoration-thickness:3px;text-underline-offset:4px` : ''}">${tt(p)}</strong>${tn2(p) ? `<br><em>${tt2(p)}</em>` : ''}</span><em class="num">${h ? label(h) : i === me ? 'Dieser Teil' : esc(p.year || '')}</em></button>`;
          })
          .join('')}</section>`
      : ''
  }
  ${own && !film && x.status !== 'want' ? `<label class="tog"><span>Als Hörbuch gehört${Store.cloud ? `<small>${ico('lock')}Nur für dich</small>` : ''}</span><input type="checkbox" id="aud" role="switch"${x.format === 'audio' ? ' checked' : ''}></label>` : ''}
  ${own && Store.cloud ? `<label class="tog"><span>Vor Freunden verbergen</span><input type="checkbox" id="hid" role="switch"${x.hidden ? ' checked' : ''}></label>` : ''}
  ${
    own
      ? `<section class="sec"><h2>Zitate</h2>${(x.quotes || []).map((q, i) => quote(q, `<button data-a="zteil" data-v="${id}:${i}">Teilen</button><button data-a="zdel" data-v="${i}">Löschen</button>`)).join('')}${S.zq === id ? `<form id="zf" class="fl" style="gap:12px"><textarea id="zt" aria-label="Zitat" placeholder="Zitat">${esc(S.zt)}</textarea>${film ? '' : `<input id="zp" type="number" inputmode="numeric" min="1" aria-label="Seite" placeholder="Seite" value="${esc(S.zp)}">`}<div class="two"><button class="btn">Sichern</button><button type="button" class="btn s" data-a="zadd">Abbrechen</button></div></form>` : '<button class="btn s" data-a="zadd">Zitat hinzufügen</button>'}</section>
  <section class="sec"><h2>Deine Notiz</h2><textarea id="note" aria-label="Deine Notiz" placeholder="Was willst du dir merken?">${esc(x.note)}</textarea>${S.rvs ? '<p class="mut sm" style="margin-top:8px">Nur für dich</p>' : ''}</section>`
      : ''
  }
  <section class="sec"><h2>Ähnliche ${KD[x.type].many}</h2>${sim?.length ? `<div class="row" id="simr">${sim.map((y, i) => small(y, 'sim:' + i)).join('')}</div>` : ''}${S.busy['sim' + id] ? '<p class="load">Ähnliche Titel werden geladen</p>' : `<button class="btn s" data-a="sim"${sim?.length ? ' style="margin-top:12px"' : ''}>${sim?.length ? 'Andere zeigen' : `Ähnliche ${KD[x.type].many} finden`}</button>`}${S.err['sim' + id] ? `<p class="mut sm" style="margin-top:8px">${esc(TX(S.err['sim' + id]))}</p>` : ''}</section>
  ${own ? `<p class="sec">${S.del === id ? `<span class="lab">${tt(x)} mit Bewertung, Zitaten und Notiz löschen?</span><span class="two"><button class="btn" data-a="del2">Löschen</button><button class="btn s" data-a="del0">Behalten</button></span>` : '<button class="mut" data-a="del" style="min-height:44px;text-decoration:underline;text-underline-offset:3px">Aus dem Regal löschen</button>'}</p>` : ''}
  </div></div></div>`;
  }
  /* Streamingdienste, benannt nach der Anbieterliste von TMDB für Deutschland. Tarife desselben Dienstes sind zusammengefasst.
     Kanäle, die man extra bucht („… Amazon Channel“, „… Apple TV Channel“), gehören zu keinem Dienst. */
  const DIENSTE = [
      ['netflix', 'Netflix', /^netflix( standard| basic)?( with ads| mit werbung)?$|^netflix kids$/],
      ['prime', 'Prime Video', /^amazon prime video( free)?( with ads)?$/],
      ['disney', 'Disney+', /^disney ?(plus|\+)/],
      ['wow', 'WOW', /^wow$/],
      ['rtl', 'RTL+', /^rtl ?(\+|plus)( max| premium)?$/],
      ['joyn', 'Joyn', /^joyn$/],
      ['appletv', 'Apple TV', /^apple tv( ?\+| plus)?$/],
      ['paramount', 'Paramount+', /^paramount ?(\+|plus)( premium| basic| standard)?( with ads)?$/],
      ['hbo', 'HBO Max', /^(hbo )?max$|^hbo max/],
      ['ard', 'ARD', /^ard mediathek$/],
      ['zdf', 'ZDF', /^zdf$/],
      ['arte', 'ARTE', /^arte$/],
      ['crunchyroll', 'Crunchyroll', /^crunchyroll$/],
      ['magenta', 'MagentaTV', /^magenta ?tv ?\+?$/],
      ['skygo', 'Sky Go', /^sky go$/],
      ['joynplus', 'Joyn PLUS+', /^joyn plus/],
      ['ardplus', 'ARD Plus', /^ard plus$/],
      ['discovery', 'Discovery+', /^discovery ?(\+|plus)$/],
      ['mubi', 'MUBI', /^mubi$/],
      ['pluto', 'Pluto TV', /^pluto tv$/],
      ['dreisat', '3sat', /^3sat$/],
      ['funk', 'funk', /^funk$/],
      ['kika', 'KiKA', /^kika$/],
      ['toggo', 'TOGGO', /^toggo$/],
      ['tele5', 'TELE 5', /^tele 5$/],
      ['servus', 'ServusTV On', /^servustv/],
      ['youtube', 'YouTube', /^youtube( free)?$/],
      ['ytpremium', 'YouTube Premium', /^youtube premium$/],
      ['rakuten', 'Rakuten TV', /^rakuten tv$/],
      ['plex', 'Plex', /^plex$/],
      ['netzkino', 'Netzkino', /^netzkino$/],
      ['filmfriend', 'filmfriend', /^filmfriend$/],
      ['arthaus', 'Arthaus+', /^arthaus ?(\+|plus)$/],
      ['sooner', 'Sooner', /^sooner$/],
      ['adn', 'ADN', /^animation digital network$/],
      ['hayu', 'hayu', /^hayu$/],
      ['curiosity', 'Curiosity Stream', /^curiosity ?stream$/],
      ['jwtv', 'JustWatch TV', /^justwatch tv( free)?$/],
    ],
    DN = Object.fromEntries(DIENSTE.map((d) => [d[0], d[1]])),
    dkey = {};
  const dienst = (name) => {
    const n = String(name).trim().toLowerCase();
    if (!(n in dkey)) dkey[n] = /channel$/.test(n) ? '' : DIENSTE.find((d) => d[2].test(n))?.[0] || '';
    return dkey[n];
  };
  /* eigene Auswahl, gehört zum Konto. Freunde sehen Einträge mit „meta-“ nie. */
  const mine = () => {
    const m = Store.meta('dienste') || {};
    return DIENSTE.map((d) => d[0]).filter((k) => m[k]);
  };
  /* im Abo enthalten oder kostenlos, Leihen und Kaufen zählt nicht */
  const runs = (x) => new Set([...(x.watch?.flat || []), ...(x.watch?.free || [])].map(dienst).filter(Boolean));
  const diensteView = () => {
    const my = mine(),
      all = S.dall || my.some((k) => DIENSTE.findIndex((d) => d[0] === k) > 13);
    return `<section id="dienste"><p style="margin:0 0 16px">Wähle deine Streamingdienste, dann kannst du deinen Merkzettel danach filtern. Nur du siehst diese Auswahl.</p><div class="dv">${DIENSTE.slice(
      0,
      all ? 99 : 14,
    )
      .map(([k, l]) => `<button class="chip" data-a="dienst" data-v="${k}" aria-pressed="${my.includes(k)}">${l}</button>`)
      .join('')}${all ? '' : '<button class="chip mehr" data-a="dall">Weitere</button>'}</div></section>`;
  };
  /* Filter im Merkzettel: alle, alle eigenen Dienste, und jeder Dienst, bei dem gerade etwas läuft */
  const wfOn = () => S.kind !== 'book' && S.shelf === 'want' && S.find == null;
  function wfilter(l) {
    const my = mine(),
      n = {};
    for (const x of l) for (const k of runs(x)) if (my.includes(k)) n[k] = (n[k] || 0) + 1;
    const any = l.filter((x) => [...runs(x)].some((k) => my.includes(k))),
      keys = my.filter((k) => n[k]).sort((a, b) => n[b] - n[a]),
      lc = lsCur(),
      cur = lc ? '' : S.wf === 'all' || S.wf === 'mine' || keys.includes(S.wf) ? S.wf : 'mine',
      open = l.filter((x) => !x.watch).length;
    const chip = (v, t, c) =>
      `<button class="chip s" data-a="wf" data-v="${v}" aria-pressed="${cur === v}">${t}${c == null ? '' : `<span class="num">${c}</span>`}</button>`;
    const bar = `<div class="chips wf" role="group" aria-label="Merkzettel filtern">${chip('all', 'Alle')}${lsChips(l)}${chip('mine', 'Bei mir verfügbar', my.length ? any.length : null)}${keys.map((k) => chip(k, DN[k], n[k])).join('')}</div>`;
    if (lc) return { bar, ...lsView(l, lc) };
    const list = cur === 'all' ? l : cur === 'mine' ? any : l.filter((x) => runs(x).has(cur));
    const wait = open ? ` Bei ${open === 1 ? '1 Titel' : open + ' Titeln'} werden die Angaben noch geladen.` : '';
    const empty =
      cur === 'mine' && !my.length
        ? '<div class="empty">Sag Stapel zuerst, welche Streamingdienste du hast.<br><button class="btn" data-a="todienste">Streamingdienste wählen</button></div>'
        : `<div class="empty">Von deinem Merkzettel läuft gerade nichts bei deinen Diensten.${wait}</div>`;
    return {
      bar,
      list,
      empty,
      note: cur !== 'all' && list.length && open ? `<p class="mut sm" style="margin-top:22px">${wait.trim()}</p>` : '',
    };
  }
  /* Bücher auf dem Merkzettel: nach Besitz filtern oder mehrere auf einmal markieren */
  const gfOn = () => S.kind === 'book' && S.shelf === 'want' && S.find == null,
    gmOn = () => !!S.gm && S.shelf === 'want' && S.find == null && route() === 'regal' && (S.gm === true ? S.kind === 'book' : !!lsBy(S.gm));
  /* Eigene Listen auf dem Merkzettel. Die Namen stehen in meta-listen (Kennung: n Name, k Art), am Titel in li nur die Kennungen.
     Beides sehen Freunde nie. Die Kennung beginnt mit der Zeit, danach richtet sich die Reihenfolge. */
  const lists = (k) =>
      Object.entries(Store.meta('listen') || {})
        .filter(([id, l]) => /^l[a-z0-9]+$/.test(id) && l?.n && l.k === k)
        .map(([id, l]) => ({ id, k, n: String(l.n).slice(0, 30) }))
        .sort((a, b) => (a.id < b.id ? -1 : 1)),
    lsBy = (id, k = S.kind) => lists(k).find((l) => l.id === id),
    lsCur = () => (S.ls ? lsBy(S.ls) : undefined),
    onList = (x, id) => Array.isArray(x.li) && x.li.includes(id),
    lsSet = (x, id, on) => {
      const l = [...new Set(Array.isArray(x.li) ? x.li : [])].filter((i) => i !== id && lsBy(i, x.type));
      if (on) l.push(id);
      return l.length ? l : undefined;
    };
  const lsChips = (l) => {
    const a = lists(S.kind);
    /* ab zwei Listen ein Auswahlfeld, sonst würde die Reihe zu lang */
    if (a.length > 1)
      return `<select id="lsd" aria-label="Liste wählen"${S.ls && lsCur() ? ' class="an"' : ''}><option value="">Listen</option>${a.map((e) => `<option value="${e.id}"${S.ls === e.id ? ' selected' : ''}>${esc(e.n)} (${l.filter((x) => onList(x, e.id)).length})</option>`).join('')}<option value="neu">Neue Liste</option></select>`;
    return a.length
      ? `${a.map((e) => `<button class="chip s" data-a="ls" data-v="${e.id}" aria-pressed="${S.ls === e.id}">${esc(e.n)}<span class="num">${l.filter((x) => onList(x, e.id)).length}</span></button>`).join('')}<button class="chip s lsp" data-a="lsneu" aria-label="Neue Liste" title="Neue Liste">${ico('plus')}</button>`
      : '<button class="chip s" data-a="lsneu">Neue Liste</button>';
  };
  const lsView = (l, c) => ({
    list: l.filter((x) => onList(x, c.id)),
    empty: `<div class="empty">Auf dieser Liste ist noch nichts.<br><button class="btn" data-a="lsauf">Titel auswählen</button><br><button class="mut lse" data-a="lsed">Liste bearbeiten</button></div>`,
    note: '<div class="stb"><button class="btn s" data-a="lsauf">Auswählen</button><button class="btn s" data-a="lsed">Bearbeiten</button></div>',
  });
  const markView = (l) => ({
    bar: '',
    list: l,
    empty: '',
    note: `<div class="gmb"><p>${S.gm === true ? 'Tippe alle Bücher an, die du schon besitzt.' : `Tippe alles an, was auf „${esc(lsBy(S.gm).n)}“ soll.`}</p><button class="btn" data-a="gm">Fertig</button></div>`,
  });
  /* l: Liste zum Bearbeiten, id: Titel, der auf die neue Liste kommt */
  function lsSheet(l, id) {
    S.lsf = { id: l?.id, k: l?.k || lib()[id]?.type || S.kind, x: id };
    sheet(
      `<h2>${l ? 'Liste bearbeiten' : 'Neue Liste'}</h2><form id="lsf" style="margin-top:16px"><label class="lab" for="lsn">Name</label><input id="lsn" maxlength="30" autocomplete="off" enterkeyhint="done" placeholder="Zum Beispiel Urlaub" value="${l ? esc(l.n) : ''}"><p class="sm" id="lserr" role="alert"></p><button class="btn w">${l ? 'Speichern' : 'Anlegen'}</button></form>${l ? '<div id="lsw"><button class="mut lse" data-a="lsweg">Liste löschen</button></div>' : ''}`,
    );
    if (!l) $('#lsn').focus();
  }
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'lsf') return;
    e.preventDefault();
    const f = S.lsf,
      n = $('#lsn').value.replace(/\s+/g, ' ').trim(),
      no = (t) => {
        $('#lserr').textContent = TX(t);
        $('#lsn').focus();
      };
    if (!n) return no('Gib der Liste einen Namen.');
    if (lists(f.k).some((l) => l.id !== f.id && l.n.toLowerCase() === n.toLowerCase())) return no('Diese Liste gibt es schon.');
    if (!f.id && lists(f.k).length >= 30) return no('Mehr als 30 Listen gehen nicht.');
    const id = f.id || 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    Store.setMeta('listen', { ...Store.meta('listen'), [id]: { n, k: f.k } });
    unsheet();
    if (f.x) {
      const x = lib()[f.x];
      if (x) save(f.x, strip({ ...x, li: lsSet(x, id, true) }));
    } else if (!f.id) {
      S.ls = S.gm = id;
      S.limit = 120;
    }
    render();
  });
  function gfilter(l) {
    const have = l.filter((x) => x.got),
      lc = lsCur(),
      cur = lc ? '' : S.gf,
      chip = (v, t, c) =>
        `<button class="chip s" data-a="gf" data-v="${v}" aria-pressed="${cur === v}">${t}${c == null ? '' : `<span class="num">${c}</span>`}</button>`;
    const bar = `<div class="chips wf" role="group" aria-label="Merkzettel filtern">${chip('all', 'Alle')}${lsChips(l)}${chip('yes', 'Besitze ich', have.length)}${chip('no', 'Noch nicht', l.length - have.length)}<button class="chip s" data-a="gm">Markieren</button></div>`;
    if (lc) return { bar, ...lsView(l, lc) };
    return {
      bar,
      list: cur === 'yes' ? have : cur === 'no' ? l.filter((x) => !x.got) : l,
      empty: `<div class="empty">${cur === 'yes' ? 'Noch kein Buch markiert.<br><button class="btn" data-a="gm">Bücher markieren</button>' : 'Du besitzt alle Bücher auf deinem Merkzettel.'}</div>`,
      note: '',
    };
  }
  /* Läden, bei denen man leiht oder kauft */
  /* Startseite je Dienst. Bewusst nicht der Titel: Solche Links fehlen oft oder sind veraltet (bis Update 30 aus Wikidata).
     Am iPhone entscheidet die Adresse, ob die App aufgeht. Welche das sind, steht je Dienst unter
     app-site-association.cdn-apple.com/a/v1/ADRESSE. Die Seite muss auch ohne App etwas Sinnvolles zeigen. */
  const HOME = {
    netflix: 'www.netflix.com/browse/',
    prime: 'www.primevideo.com/',
    disney: 'www.disneyplus.com/',
    wow: 'www.wowtv.de/watch/home',
    rtl: 'plus.rtl.de/',
    joyn: 'www.joyn.de/mediatheken/',
    joynplus: 'www.joyn.de/mediatheken/',
    appletv: 'tv.apple.com/de',
    paramount: 'www.paramountplus.com/',
    hbo: 'play.hbomax.com/movies',
    ard: 'www.ardmediathek.de/',
    ardplus: 'www.ardplus.de/',
    zdf: 'www.zdf.de/filme-serien',
    arte: 'www.arte.tv/de',
    dreisat: 'www.3sat.de/',
    funk: 'www.funk.net/',
    kika: 'www.kika.de/',
    crunchyroll: 'www.crunchyroll.com/de/',
    magenta: 'www.magenta.tv/',
    skygo: 'skygo.sky.de/',
    discovery: 'play.discoveryplus.com/home',
    mubi: 'mubi.com/de/de/showing',
    pluto: 'pluto.tv/de/search/',
    toggo: 'www.toggo.de/',
    tele5: 'tele5.de/',
    servus: 'www.servustv.com/',
    youtube: 'www.youtube.com/',
    ytpremium: 'www.youtube.com/',
    rakuten: 'www.rakuten.tv/de',
    plex: 'watch.plex.tv/',
    netzkino: 'www.netzkino.de/',
    filmfriend: 'www.filmfriend.de/',
    sooner: 'sooner.de/',
    adn: 'animationdigitalnetwork.com/de/',
    hayu: 'www.hayu.com/home',
  };
  /* Zusatzkanäle laufen in der App des Anbieters, bei dem man sie bucht */
  const homeOf = (p) => {
    const k = /^apple tv|apple tv channel$/i.test(p)
      ? 'appletv'
      : /^amazon|amazon channel$/i.test(p)
        ? 'prime'
        : /^rakuten/i.test(p)
          ? 'rakuten'
          : /^magenta/i.test(p)
            ? 'magenta'
            : dienst(p);
    return HOME[k] ? 'https://' + HOME[k] : '';
  };
  /* Kopieren, bevor die Seite wechselt. Der alte Weg arbeitet sofort, der neue erst kurz danach. */
  const copyNow = (t) => {
    const f = document.createElement('textarea');
    f.value = t;
    f.readOnly = true;
    f.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.append(f);
    f.select();
    f.setSelectionRange(0, t.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {}
    f.remove();
    return ok ? Promise.resolve() : Promise.resolve().then(() => navigator.clipboard.writeText(t));
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-copy]');
    if (a)
      copyNow(a.dataset.copy).then(
        () => toast('Titel kopiert'),
        () => {},
      );
  });
  const watchView = (x) => {
    const w = x.watch;
    if (!w) return '';
    const G3 = [
      ['flat', 'Im Abo'],
      ['free', 'Kostenlos'],
      ['rent', 'Leihen oder kaufen'],
    ];
    const my = mine();
    /* gleiche Dienste nur einmal nennen, die eigenen zuerst */
    const names = (f) => {
      const m = new Map();
      for (const p of w[f]) {
        const k = f === 'rent' ? '' : dienst(p),
          n = k ? DN[k] : p;
        m.set(n, { n, me: !!k && my.includes(k), go: homeOf(p) });
      }
      return [...m.values()].sort((a, b) => b.me - a.me);
    };
    const pill = (p) => {
      const c = p.me ? ' class="me"' : '';
      return p.go
        ? `<a${c} href="${p.go}" target="_blank" rel="noopener" data-copy="${esc(x.title)}" aria-label="${esc(p.n)} öffnen, Titel wird kopiert">${esc(p.n)}${ico('out')}</a>`
        : `<span${c}>${esc(p.n)}</span>`;
    };
    const some = G3.some(([f]) => w[f]?.some(homeOf));
    return `<section class="sec"><h2>Wo läuft das?</h2>${
      G3.filter(([f]) => w[f]?.length)
        .map(([f, l]) => `<span class="lab">${l}</span><div class="pv">${names(f).map(pill).join('')}</div>`)
        .join('') || '<p style="margin-bottom:12px">Zurzeit bei keinem bekannten Anbieter in Deutschland.</p>'
    }${some ? `<p class="mut sm" style="margin:-4px 0 6px">Tippe auf einen Dienst, um ihn zu öffnen. Stapel kopiert dabei den Titel, du fügst ihn dort in die Suche ein.</p>` : ''}<p class="mut sm src">Stand ${dd(w.at)}, Deutschland. Quelle: <a href="${esc(okUrl(w.src?.[0]?.url) ? w.src[0].url : 'https://www.justwatch.com/de')}" target="_blank" rel="noopener">JustWatch</a></p></section>`;
  };
  /* Woher das Cover kommt. Google verlangt je Buch einen sichtbaren Link, Open Library wünscht ihn sich. */
  const coverBy = (x) => {
    const u = x.type === 'book' ? picOf(x) : '',
      l = Api.isGoogle(u)
        ? ['Google Books', 'https://books.google.de/books?vid=ISBN' + Api.isbnIn(u)]
        : /^https:\/\/covers\.openlibrary\.org\//.test(u) && /^\/works\/OL\d+W$/.test(x.ol || '')
          ? ['Open Library', 'https://openlibrary.org' + x.ol]
          : null;
    return l ? `<a href="${esc(l[1])}" target="_blank" rel="noopener" aria-label="Dieses Buch bei ${l[0]} ansehen">${l[0]}</a>` : '';
  };
  /* Cover aussuchen: gefundene zur Auswahl, dazu ein eigenes Bild */
  const coverBox = (x, id) => {
    const own = `<label>${S.busy.cov ? 'Wird hochgeladen' : 'Eigenes Bild'}<input id="cov" type="file" accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0"></label>`;
    if (x.type !== 'book')
      return `<div class="covb">${own.replace('Eigenes Bild', picOf(x) ? 'Anderes Cover' : 'Cover hinzufügen')}${x.cover ? '<button data-a="nocov">Zurücksetzen</button>' : ''}</div>`;
    if (S.cv?.id !== id)
      return `<div class="covb"><button data-a="covs">${rawPic(x) || picOf(x) ? 'Anderes Cover' : 'Cover hinzufügen'}</button>${coverBy(x)}</div>`;
    const l = S.cv.l;
    return `<div class="covs">${l ? (l.length ? `<div class="cvr">${l.map((u, i) => `<button data-a="cset" data-v="${i}" aria-label="Cover ${i + 1}" aria-pressed="${picOf(x) === u}"><img src="${esc(u)}" alt=""${cors(u)}></button>`).join('')}</div>` : '<p>Keine weiteren Cover gefunden.</p>') : '<p class="load">Cover werden gesucht</p>'}</div><div class="covb">${own}${x.cover ? '<button data-a="nocov">Zurücksetzen</button>' : ''}<button data-a="covs">Schließen</button></div>`;
  };
  /* Zitat in Anführungszeichen. Hat jemand selbst welche um das Ganze gesetzt, werden sie ersetzt statt verdoppelt. */
  const zitat = (t) => {
    let s = String(t ?? '').trim();
    const m = /^["„“”»«‚‘']([^"„“”»«]*)["“”«»‘’']$/.exec(s);
    if (m) s = m[1].trim();
    return LG ? `“${s}”` : `„${s}“`;
  };
  const zit = (t) => esc(zitat(t));
  const quote = (q, b = '') =>
    `<blockquote>${zit(q.t)}<footer><span>${q.p ? 'Seite ' + nf(q.p) : ''}</span><span>${b}</span></footer></blockquote>`;
  /* Freunde */
  /* In der App aus dem App Store ist STAPEL_WEB die Adresse der Webseite, im Browser gibt es das nicht */
  const NATIV = !!self.STAPEL_WEB,
    inviteUrl = (c) => (self.STAPEL_WEB || location.href.split('#')[0]) + '#einladung-' + c;
  const fcard = (x, i, src) =>
    `<button data-a="open" data-v="${src}:${i}" aria-label="${tt(x)}${rvMark(x) ? ', mit Kurzrezension' : ''}">${cover(x)}${x.status === 'now' ? `<strong>${tt(x)}</strong><span class="mut sm num" style="display:block;line-height:1.35">${posText(x)}</span>` : x.rating || rvMark(x) ? `<span class="rvq">${x.rating ? stars(x.rating) : ''}${rvMark(x)}</span>` : ''}</button>`;
  /* zählt nur das laufende Kalenderjahr, die Datenbank beginnt am 1. Januar von selbst neu */
  const yearLine = (f) => {
    const l = KS.filter((k) => f.year?.[k] || f.goals?.[k]).map((k) =>
      f.goals?.[k] ? `${f.year?.[k] || 0} von ${f.goals[k]} ${knd(k)}` : `${f.year[k]} ${kn(k, f.year[k])}`,
    );
    const y = S.frJ || GY();
    return l.length ? `${l.join(', ')} in ${y}` : `${y} noch nichts beendet`;
  };
  /* Avatar: farbiger Kreis mit Anfangsbuchstabe, die Farbe ergibt sich aus dem Namen */
  const AVC = ['#a9d3ff', '#ffc4d2', '#aee6bd', '#ffe9a3', '#ffc9a8', '#a5e5df', '#d8c8ff', '#c3d0ff', '#f7c6ea', '#d3e6a4'];
  /* Profilbild (ab Update 93). S.pic: je Person { v, at, u }, 'me' ist man selbst, null heißt SQL fehlt. v ist ein Andenken mit Farbe
     („deko:katze:3“) oder ein kleines Foto als Text, u dessen Adresse im Arbeitsspeicher. Ohne Bild bleibt der Buchstabe. */
  const PICD = /^deko:([a-z]{2,12}\d{0,2}):(\d)$/,
    PICF = /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/;
  let picNr = 0;
  const picDeko = (k, f) => {
    const a = DKO && dkArt(k);
    if (!a) return '';
    const [w, h] = a,
      z = (w > h ? 74 : 66) / Math.max(w, h);
    return `<svg viewBox="0 0 100 100" style="background:${AVC[f % AVC.length]}"><g transform="translate(${(50 - (w * z) / 2).toFixed(1)} ${((w > h ? 78 : 83) - h * z).toFixed(1)}) scale(${z.toFixed(3)})">${a[2].replaceAll('§', 'p' + ++picNr + k).replace('{J}', k.slice(-2))}</g></svg>`;
  };
  /* id: Kennung der Person oder 'me' */
  const avatar = (n, c = '', id = '') => {
    const p = id && S.pic?.[id],
      m = p && PICD.exec(p.v),
      b = m ? picDeko(m[1], +m[2]) : p?.u ? `<img src="${p.u}" alt="">` : '';
    if (b) return `<span class="av bild ${c}" aria-hidden="true">${b}</span>`;
    const k = AVC[hash(kt(n)) % AVC.length];
    return `<span class="av ${c}" style="background:${k};color:${fgOf(k)}" aria-hidden="true">${esc(([...String(n || '').trim()][0] || '?').toUpperCase())}</span>`;
  };
  /* wo nur der Name bekannt ist: das Bild, wenn genau ein Freund so heißt */
  const picName = (n) => {
    const l = (S.friends || []).filter((f) => f.name === n);
    return l.length === 1 ? l[0].id : '';
  };
  /* Kurzrezensionen: eigener Text am Titel (rev: t Text, s Spoiler, d Tag), getrennt von der privaten Notiz.
     Die Texte der Freunde liegen nur im Arbeitsspeicher und kommen immer frisch aus der Datenbank. */
  /* so viele Zeichen lässt die Datenbank zu: 300, mit dem SQL zu Update 29 sind es 1000 */
  let RVMAX = 300;
  const rvDrafts = (v) => {
    const k = 'stapel-rv:' + (Store.user?.id || '');
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k)) || {};
      if (v && Object.keys(v).length) localStorage.setItem(k, JSON.stringify(v));
      else localStorage.removeItem(k);
    } catch {}
    return v || {};
  };
  const rvDraft = (id, v) => {
    const all = rvDrafts();
    if (v === undefined) return all[id];
    if (v) all[id] = v;
    else delete all[id];
    rvDrafts(all);
  };
  const rvClean = (t) =>
    String(t || '')
      .replace(/\r/g, '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  const rvOwn = (v) => (typeof v?.t === 'string' && rvClean(v.t) ? strip2({ t: rvClean(v.t).slice(0, 1000), s: v.s ? 1 : undefined, d: v.d }) : undefined);
  const rvCount = (n) => (n >= RVMAX - (RVMAX > 300 ? 100 : 50) ? `${n} von ${RVMAX}` : '');
  const rvEdit = (x, id) => {
    if (!S.rvs || !/^(done|quit)$/.test(x.status)) return '';
    const d = rvDraft(id),
      v = x.rev?.t ? x.rev : null,
      who = x.hidden ? 'Der Titel ist vor Freunden verborgen, die Kurzrezension auch' : 'Für deine Freunde sichtbar';
    if (v && !d)
      return `<div class="rv"><span class="lab">Deine Kurzrezension</span><p class="rvt">${esc(v.t)}</p><p class="mut sm">${who}${v.s ? ', als Spoiler verdeckt' : ''}</p><p class="rvb"><button data-a="rvedit">Bearbeiten</button><button data-a="rvdel">${S.rvd === id ? 'Wirklich löschen?' : 'Löschen'}</button></p></div>`;
    const t = d?.t || '';
    return `<form id="rvf" class="rv${t || v ? ' on' : ''}"><label class="lab" for="rvt">Deine Kurzrezension</label><textarea id="rvt" rows="2" placeholder="Ein paar Sätze für deine Freunde" aria-describedby="rvw">${esc(t)}</textarea><p class="mut sm rvl"><span id="rvw">${who}</span><span class="num${t.length > RVMAX ? ' over' : ''}" id="rvn" aria-live="polite">${rvCount(t.length)}</span></p>${x.note?.trim() ? `<button type="button" class="rvc" data-a="rvnote">Aus Notiz übernehmen</button>` : ''}<div class="rvm"><label class="tog"><span>Enthält Spoiler</span><input type="checkbox" id="rvs" role="switch"${d?.s ? ' checked' : ''}></label><div class="two"><button class="btn">Speichern</button><button type="button" class="btn s" data-a="rvx">Verwerfen</button></div></div></form>`;
  };
  /* Dasselbe Buch bei Freunden: gleiche Kennung, sonst gleicher Titel (deutsch oder englisch) und gleicher Nachname.
     Fehlt eine Angabe oder ist etwas unklar, gehört die Rezension nicht dazu. Filme und Serien nur über TMDB. */
  const rvIsbn = (v) => {
    const t = String(v || '').replace(/[^\dX]/gi, '');
    return t.length === 13 ? t.slice(3, 12) : t.length === 10 ? t.slice(0, 9) : '';
  };
  const rvTitle = (t) =>
    kt(
      String(t || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ß/g, 'ss')
        .replace(/\s*[:.(\-–—]\s*(ein |kriminal|historischer |psycho|a )?(roman|novel|thriller|krimi|erzählung|erzahlung|novelle)\)?\s*$/i, ''),
    );
  const rvVol = (x) => /#\s*([\d.]+)/.exec(x.series || '')?.[1] || '';
  const RVFACT = /sachbuch|wissenschaft|biogra|geschichte|philosoph|politik|wirtschaft|psycholog|gesellschaft|ratgeber|natur|reise|religion/i;
  const rvFits = (a, b) => {
    if (a.type !== b.type) return false;
    if (a.type !== 'book') return !!a.tmdb && +a.tmdb === +b.tmdb;
    if (rvVol(a) && rvVol(b) && rvVol(a) !== rvVol(b)) return false;
    if (a.ol && a.ol === b.ol) return true;
    if (rvIsbn(a.isbn) && rvIsbn(a.isbn) === rvIsbn(b.isbn)) return true;
    if (!Api.sameWho(a.author, b.author)) return false;
    const T = (x) => [x.title, x.titleEn].filter(Boolean),
      A = T(a).map(rvTitle).filter(Boolean);
    if (T(b).some((t) => rvTitle(t) && A.includes(rvTitle(t)))) return true;
    /* Einer hat den Untertitel dabei, der andere nicht. Nur bei Sachbüchern: Bei Romanen steht dort oft der Band einer Reihe. */
    if (!RVFACT.test(a.genre || '') && !RVFACT.test(b.genre || '')) return false;
    const head = (t) => rvTitle(t.split(/[:?!.(]\s|\s[-–—]\s/)[0]),
      short = (x, y) => T(x).some((t) => head(t) === rvTitle(t) && head(t).length > 3 && T(y).some((v) => head(v) === head(t)));
    return short(a, b) || short(b, a);
  };
  /* je Freund höchstens ein Eintrag, der neueste. Wer von der Seite eines Freundes kommt, sieht dessen Text zuerst. */
  function rvFor(x) {
    const from = S.rvx?.at === route() ? S.rvx.r : null,
      l = (S.rvs || []).filter((r) => rvFits(x, r) || (from && r.k === from && /^d-/.test(route()))),
      seen = new Set();
    return l
      .sort((a, b) => (b.k === from) - (a.k === from) || (b.at || '').localeCompare(a.at || ''))
      .filter((r) => !seen.has(r.from) && seen.add(r.from));
  }
  const rvView = (x, id) => {
    const l = x.title ? rvFor(x) : [];
    if (!l.length) return '';
    const n = S.rva === id ? l.length : 3;
    return `<section class="sec rvs"><h2>Das sagen deine Freunde</h2><ul>${l
      .slice(0, n)
      .map(
        (r) =>
          `<li>${avatar(r.name, '', r.from)}<div><p class="rvh"><strong>${esc(r.name)}</strong>${r.rating ? stars(r.rating) : r.status === 'quit' ? '<span class="mut sm">Abgebrochen</span>' : ''}${S.bl ? `<button class="rvd" data-a="meld" data-v="${esc(r.from)}|${esc(r.k)}" aria-label="${esc(r.name)}: Melden oder blockieren">${ico('dots')}</button>` : ''}</p>${r.s && !S.rvo[r.k] ? `<button class="rvz" data-a="rvopen" data-v="${esc(r.k)}">Enthält Spoiler, zum Lesen antippen</button>` : `<p class="rvt${r.t.length > 340 && !S.rvo['m' + r.k] ? ' cut' : ''}" tabindex="-1" id="rv-${esc(r.k)}">${esc(r.t)}</p>${r.t.length > 340 && !S.rvo['m' + r.k] ? `<button class="rvz" data-a="rvmore" data-v="${esc(r.k)}">Weiterlesen</button>` : ''}`}${S.re ? `<button class="rvz" data-a="antwr" data-v="${esc(r.k)}">Antworten</button>` : ''}</div></li>`,
      )
      .join('')}</ul>${l.length > n ? '<button class="btn s" data-a="rvall" style="margin-top:14px">Alle anzeigen</button>' : ''}</section>`;
  };
  /* Zusammen lesen (ab SQL zu Update 57): Freunde, bei denen dasselbe Buch läuft oder die etwas dazu geschrieben haben. Stellen im Buch
     sind Anteile von 0 bis 1, damit verschiedene Ausgaben zusammenpassen. Der Text fehlt, solange man noch nicht so weit ist: Das
     entscheidet die Datenbank nach dem Stand, der dort liegt. */
  const mitAt = (x) => (x.status === 'done' ? 1 : pct(x) / 100),
    mitS = (x, p) => (p >= 0.99999 ? 'Ende' : inPct(x) || !total(x) ? `${nf(Math.ceil(p * 100 - 0.01))} %` : `Seite ${nf(Math.ceil(p * total(x) - 0.02))}`),
    mitKey = () => 'stapel-mit:' + (Store.user?.id || ''),
    mitSeen = () => {
      try {
        return new Set(JSON.parse(localStorage.getItem(mitKey()) || '[]'));
      } catch {
        return new Set();
      }
    };
  const mitOf = (x, id) => {
    const seen = new Set();
    return ((!x.hidden && x.title && S.mit?.[id]?.l) || [])
      .filter((f) => rvFits(x, f))
      .sort((a, b) => b.now - a.now || b.n.length - a.n.length || a.name.localeCompare(b.name))
      .filter((f) => !seen.has(f.from) && seen.add(f.from));
  };
  /* gelesen hat man nur, was offen war */
  const mitNew = (l, da = []) => {
    const g = mitSeen();
    return l.some((f) => f.n.some((n) => n.t && !g.has(n.id) && !da.includes(n.id)));
  };
  const mitMark = (l) => {
    const g = mitSeen(),
      n = g.size;
    for (const q of l) if (q.t && !q.me) g.add(q.id);
    if (g.size > n)
      try {
        localStorage.setItem(mitKey(), JSON.stringify([...g].slice(-600)));
      } catch {}
  };
  /* alle Bemerkungen zu einem Buch: auf = lesbar, die hinterste zuerst, zu = noch verdeckt, die nächste zuerst */
  const mitAll = (x, id) => {
    const l = [...mitOf(x, id).flatMap((f) => f.n.map((n) => ({ ...n, name: f.name, from: f.from }))), ...(S.mit?.[id]?.me || []).map((n) => ({ ...n, me: 1 }))];
    return { auf: l.filter((n) => n.t).sort((a, b) => b.p - a.p || b.at.localeCompare(a.at)), zu: l.filter((n) => !n.t).sort((a, b) => a.p - b.p) };
  };
  const mitAct = (n, offen) =>
    offen ? `<p class="rpa">${n.me ? `<button data-a="midel" data-v="${esc(n.id)}">Löschen</button>` : `<button data-a="mimeld" data-v="${esc(n.id)}">Melden oder blockieren</button>`}</p>` : '';
  const mitNames = (l) => (l.length > 2 ? `${esc(l[0].name)} und ${l.length - 1} weitere` : l.map((f) => esc(f.name)).join(' und '));
  const mitRow = (x, id, nur) => {
    if (!/^(now|done)$/.test(x.status) || S.mit?.[id]?.hold === route()) return '';
    const l = mitOf(x, id),
      a = l.filter((f) => f.now),
      b = l.filter((f) => f.n.length),
      w = nur || (x.status === 'now' && a.length) ? a : b;
    if (!w.length) return '';
    return `<button class="mit" data-a="mit" data-v="${esc(id)}"><span class="mia">${w.slice(0, 3).map((f) => avatar(f.name, '', f.from)).join('')}</span><span>${w === a ? `${mitNames(w)} ${w.length > 1 ? 'lesen' : 'liest'} mit` : `Bemerkungen von ${mitNames(w)}`}</span>${mitNew(l, nur) ? '<i role="img" aria-label="Neue Bemerkungen"></i>' : ''}${ico('next')}</button>`;
  };
  /* Bemerkungen direkt unter dem Lesestand (ab Update 91): Feld, die drei hintersten und was noch verdeckt ist. Den Rest und wer wie weit
     ist zeigt das Fenster. Nur bei laufenden Büchern und nur, wenn es Freunde gibt, die es lesen könnten. */
  const MJN = 3;
  const mjWann = (x) => {
    const p = mitAt(x);
    return p >= 0.99999
      ? 'Freunde lesen es, sobald sie auch am Ende sind.'
      : !p
        ? 'Freunde, die das Buch lesen, sehen es gleich.'
        : `Freunde lesen es, sobald sie auch ${inPct(x) || !total(x) ? 'bei' : 'auf'} ${mitS(x, p)} sind.`;
  };
  const mjList = (x, id) => {
    if (S.mit?.[id]?.hold === route()) return '';
    const { auf, zu } = mitAll(x, id),
      l = auf.slice(0, MJN),
      z = zu.length,
      ab = z && (zu[0].p >= 0.99999 ? 'am Ende' : `ab ${mitS(x, zu[0].p)}`);
    return `${l
      .map(
        (n) =>
          `<div class="mjk">${avatar(n.me ? S.name || 'Du' : n.name, '', n.me ? 'me' : n.from)}<div><p class="mjh"><b>${n.me ? 'Du' : esc(n.name)}</b><span class="mut num">${mitS(x, n.p)}</span>${n.me || S.bl ? `<button class="rvd" data-a="mjo" data-v="${esc(n.id)}" aria-expanded="${S.mjo === n.id}" aria-label="Mehr zur Bemerkung">${ico('dots')}</button>` : ''}</p><p class="rpt">${esc(n.t)}</p>${mitAct(n, S.mjo === n.id)}</div></div>`,
      )
      .join('')}${z ? `<p class="mut mjz">${ico('lock')}<span>${l.length ? (z > 1 ? `${nf(z)} weitere ${ab}` : `Eine weitere ${ab}`) : z > 1 ? `${nf(z)} Bemerkungen ${ab}` : `Eine Bemerkung ${ab}`}</span></p>` : ''}${auf.length > MJN ? `<button class="btn s w mja" data-a="mit" data-v="${esc(id)}">Alle Bemerkungen</button>` : ''}${mitRow(x, id, l.map((n) => n.id))}`;
  };
  const mjView = (x, id) =>
    x.status !== 'now' || !S.mit || !Store.user || !S.friends?.length || x.hidden || !x.title
      ? mitRow(x, id)
      : `<section class="mj" id="mj"><h2>Was denkst du gerade?</h2><p class="mut sm" id="mjw">${mjWann(x)}</p><form id="mjf" class="ein"><textarea id="mjt" rows="1" maxlength="500" placeholder="Theorie, Lieblingssatz, Ärger …" aria-label="Deine Bemerkung" aria-describedby="mjw">${esc(S.mjt[id] || '')}</textarea><button class="rund sw" aria-label="Senden">${ico('send')}</button></form><div id="mjl" aria-live="polite">${mjList(x, id)}</div></section>`;
  /* nur diesen Abschnitt erneuern, das Feld bleibt unberührt */
  function mjPaint() {
    const { x, id } = curItem();
    if (!$('#mj') || !x) return;
    $('#mjw').textContent = TX(mjWann(x));
    $('#mjl').innerHTML = HTML(mjList(x, id));
    mjNach();
  }
  function mjNach() {
    const { x, id } = curItem();
    if (!$('#mj') || !x) return;
    grown($('#mjt'));
    if (S.mit?.[id]?.hold !== route()) mitMark(mitAll(x, id).auf.slice(0, MJN));
  }
  async function mjSend() {
    const { x, id } = curItem(),
      f = $('#mjt'),
      t = rvClean(f.value);
    if (!x || !t || S.busy.mj) return;
    S.busy.mj = 1;
    const p = +mitAt(x).toFixed(5);
    $('#mjf .sw').disabled = true;
    try {
      await Store.settle();
      mitTake(await Store.sendRemark(id, p, t), '');
      delete S.mjt[id];
      if (route() === 't-' + id && $('#mjt')) {
        $('#mjt').value = '';
        mjPaint();
      }
    } catch (e) {
      toast(miErr(e));
    }
    delete S.busy.mj;
    if ($('#mjf')) $('#mjf .sw').disabled = false;
  }
  const miErr = (e) => (/zu viele/.test(e?.message) ? 'Heute hast du schon viel geschrieben. Versuche es morgen noch einmal.' : /nicht sichtbar/.test(e?.message) ? 'Dieses Buch ist noch nicht gesichert. Versuche es gleich noch einmal.' : netErr(e));
  const mitNote = (n) => ({ id: String(n?.id || ''), p: Math.max(0, Math.min(1, +n?.pos || 0)), t: typeof n?.text === 'string' ? rvClean(n.text).slice(0, 500) : '', at: String(n?.at || '') });
  const mitTake = (q, hold) => {
    for (const e of Array.isArray(q) ? q : []) {
      if (!e?.book) continue;
      S.mit[e.book] = {
        at: Date.now(),
        hold,
        me: (e.mine || []).map(mitNote).filter((n) => n.id),
        l: (e.with || [])
          .filter((f) => f?.from)
          .map((f) => ({ from: String(f.from), name: String(f.name || 'Ohne Namen').slice(0, 40), p: Math.max(0, Math.min(1, +f.pos || 0)), now: f.now === true, type: 'book', title: String(f.title || ''), titleEn: String(f.titleEn || ''), author: String(f.author || ''), series: String(f.series || ''), genre: String(f.genre || ''), ol: f.ol || '', isbn: f.isbn || '', n: (f.notes || []).map(mitNote).filter((n) => n.id) })),
      };
    }
  };
  async function mitLoad(ids, hold = '') {
    if (!Store.cloud || !Store.user || !S.mit || !ids.length || navigator.onLine === false) return false;
    const u = Store.user.id;
    for (const i of ids) S.mit[i] = { l: [], me: [], ...S.mit[i], at: Date.now() };
    const t0 = performance.now(),
      q = await Store.readAlong(ids);
    if (Store.user?.id !== u) return false;
    if (!q) {
      S.mit = null;
      return false;
    }
    /* kommt es spät oder ist schon gescrollt, erscheint die Zeile erst beim nächsten Öffnen, damit nichts springt */
    mitTake(q, hold && !(performance.now() - t0 < 900 && scrollY < 40) ? hold : '');
    return true;
  }
  /* laufende Bücher kurz nach dem Start, damit die Zeile beim Öffnen schon steht */
  const mitAhead = () =>
    S.friends?.length === 0
      ? null
      : mitLoad(
          list()
            .filter((x) => x.type === 'book' && x.status === 'now' && !x.hidden)
            .slice(0, 30)
            .map((x) => x.id),
        )
          .then((ok) => ok && scrollY < 40 && /^t-/.test(route()) && soft())
          .catch(() => {});
  async function autoMit() {
    const { x, id } = curItem() || {},
      r = route();
    if (!S.mit || !Store.user || S.friends?.length === 0 || !/^t-/.test(r) || x?.type !== 'book' || !/^(now|done)$/.test(x.status) || x.hidden || S.edit) return;
    const e = S.mit[id];
    if (e && Date.now() - e.at < 12e4) return;
    try {
      if ((await mitLoad([id], e?.l.length ? '' : r)) && route() === r) soft();
    } catch {}
  }
  /* neuer Stand: erst senden, dann nachsehen, was sich dadurch öffnet */
  let mitT = 0;
  function mitPos(id) {
    if (!S.mit?.[id]?.l.length) return;
    clearTimeout(mitT);
    mitT = setTimeout(async () => {
      try {
        await Store.settle();
        if (await mitLoad([id])) soft();
        if (S.mi?.id === id) miPaint();
        if (curItem().id === id) mjPaint();
      } catch {}
    }, 1500);
  }
  /* Fenster dazu. S.mi: id des Buchs, o offene Zeile */
  async function mitOpen(id) {
    const x = lib()[id];
    if (!x || !S.mit) return;
    const p = mitAt(x);
    S.mi = { id, o: '' };
    sheet(
      `<h2>Zusammen lesen</h2><div id="mil" aria-live="polite"></div><form id="mif" class="ein"><textarea id="mit" rows="1" maxlength="500" placeholder="${p >= 0.99999 ? 'Zum ganzen Buch schreiben' : p ? `Zu ${mitS(x, p)} schreiben` : 'Zum Anfang schreiben'}" aria-label="Deine Bemerkung"></textarea><button class="rund sw" aria-label="Senden">${ico('send')}</button></form>`,
      () => {
        S.mi = null;
        if (route() === 't-' + id) render();
      },
    );
    miPaint();
    try {
      if (Store.pending) await Store.settle();
      if (await mitLoad([id])) miPaint();
    } catch (e) {
      if (S.mi) toast(netErr(e));
    }
  }
  function miPaint(neu) {
    const e = $('#mil'),
      o = S.mi,
      x = o && lib()[o.id];
    if (!e || !x) return;
    const l = mitOf(x, o.id),
      me = mitAt(x),
      /* Köpfe dürfen sich nicht verdecken: von links nach rechts mit Mindestabstand, dann vom rechten Rand zurück */
      k = [{ name: S.name || 'Du', p: me, me: 1 }, ...l].slice(0, 7).sort((a, b) => a.p - b.p),
      D = 12,
      at = k.map((f) => f.p * 100);
    for (let i = 1; i < at.length; i++) at[i] = Math.max(at[i], at[i - 1] + D);
    if (at.at(-1) > 100) at[at.length - 1] = 100;
    for (let i = at.length - 2; i >= 0; i--) at[i] = Math.min(at[i], at[i + 1] - D);
    const { auf, zu } = mitAll(x, o.id);
    e.innerHTML = HTML(
      `<div class="mis" role="group" aria-label="Wer wie weit ist"><i style="width:${(me * 100).toFixed(1)}%"></i>${k.map((f, i) => `<span style="left:${at[i].toFixed(1)}%" role="img" aria-label="${f.me ? 'Du' : esc(f.name)}, ${mitS(x, f.p)}">${avatar(f.name, '', f.me ? 'me' : f.from)}<small class="num">${mitS(x, f.p).replace('Seite ', '')}</small></span>`).join('')}</div>${
        [...auf, ...zu]
          .map(
            (n) =>
              `<div class="mik"><p>${avatar(n.me ? S.name || 'Du' : n.name, '', n.me ? 'me' : n.from)}<b>${n.me ? 'Du' : esc(n.name)}</b><span class="mut num">${mitS(x, n.p)}</span>${n.t && (n.me || S.bl) ? `<button class="rvd" data-a="mio" data-v="${esc(n.id)}" aria-expanded="${o.o === n.id}" aria-label="Mehr zur Bemerkung">${ico('dots')}</button>` : ''}</p>${n.t ? `<p class="rpt">${esc(n.t)}</p>` : `<p class="mut miz">${ico('lock')}<span>Öffnet sich ${n.p >= 0.99999 ? 'am Ende' : `${inPct(x) || !total(x) ? 'bei' : 'auf'} ${mitS(x, n.p)}`}</span></p>`}${mitAct(n, o.o === n.id)}</div>`,
          )
          .join('') || '<p class="mut" style="padding:6px 0 4px">Noch keine Bemerkungen. Was du schreibst, können Freunde erst lesen, wenn sie im Buch so weit sind.</p>'
      }`,
    );
    if (neu) $('#sheet .sbox').scrollTop = 0;
    mitMark(auf);
  }
  async function miSend() {
    const o = S.mi,
      f = $('#mit'),
      b = $('#mif .sw'),
      t = rvClean(f.value),
      x = o && lib()[o.id];
    if (!x || !t || b.disabled) return;
    b.disabled = true;
    try {
      await Store.settle();
      const q = await Store.sendRemark(o.id, +mitAt(x).toFixed(5), t);
      mitTake(q, '');
      if (S.mi !== o) return;
      f.value = '';
      grown(f);
      miPaint(true);
    } catch (e) {
      toast(miErr(e));
    }
    b.disabled = false;
  }
  /* Freunde, die den Titel beendet haben (ab SQL zu Update 51), die mit den meisten Sternen zuerst. S.wr merkt sich das je Titel zehn Minuten.
     Kommt die Antwort spät oder ist schon gescrollt, erscheint die Reihe erst beim nächsten Öffnen (hold), damit nichts springt. */
  const whoKey = (x) => (x.type !== 'book' && x.tmdb ? x.type + x.tmdb : x.type + kt(x.title) + '|' + kt(x.author || ''));
  const whoRow = (x) => {
    const e = x.title && S.wr[whoKey(x)];
    if (!e?.l?.length || e.hold === route()) return '';
    return `<section class="who"><h2>${x.type === 'book' ? 'Schon gelesen' : 'Schon gesehen'}</h2><div class="fro" role="group" aria-label="Freunde, die den Titel kennen">${e.l.map((f) => `<button data-a="chfr" data-v="${esc(f.from)}">${avatar(f.name, '', f.from)}<span class="n">${esc(f.name)}</span>${f.rating ? `<span class="mut num" aria-label="${nf(f.rating, 2)} von 5 Sternen">★ ${nf(f.rating, 2)}</span>` : ''}</button>`).join('')}</div></section>`;
  };
  async function autoWho() {
    const { x } = curItem(),
      r = route();
    if (!Store.user || S.friends?.length === 0 || S.rwo || !/^[td]-/.test(r) || !x?.title || S.edit) return;
    const k = whoKey(x),
      old = S.wr[k],
      t0 = performance.now(),
      u = Store.user?.id;
    if (old && (old.run || Date.now() - old.at < 6e5)) return;
    S.wr[k] = { ...old, run: 1 };
    try {
      const q = await Store.titleFriends(x.type, [x.title, x.titleEn].filter(Boolean), x.tmdb, x.ol, rvIsbn(x.isbn)),
        seen = new Set(),
        l = q
          .filter((f) => f?.from && f.type === x.type)
          .map((f) => ({ from: String(f.from), name: String(f.name || 'Ohne Namen').slice(0, 40), rating: Math.max(0, Math.min(5, +f.rating || 0)), type: f.type, title: String(f.title || ''), titleEn: String(f.titleEn || ''), author: String(f.author || ''), series: String(f.series || ''), genre: String(f.genre || ''), tmdb: +f.tmdb || undefined, ol: f.ol || '', isbn: f.isbn || '' }))
          .filter((f) => rvFits(x, f))
          .sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name))
          .filter((f) => !seen.has(f.from) && seen.add(f.from))
          .map(({ from, name, rating }) => ({ from, name, rating }));
      if (Store.user?.id !== u) return;
      S.re = true;
      S.wr[k] = { at: Date.now(), l, hold: old?.l || (performance.now() - t0 < 900 && scrollY < 40) ? '' : r };
      if (route() === r) soft();
    } catch (e) {
      if (e.code === 'PGRST202' || e.code === '42883') S.rwo = true;
      S.wr[k] = { at: Date.now() - 5e5, l: old?.l || [], hold: '' };
    }
  }
  /* kleines Zeichen auf der Seite eines Freundes */
  const rvMark = (x) => {
    const r = S.rvs?.find((r) => r.from === S.fr && rvFits(x, r));
    return r ? `<span class="rvk" role="img" aria-label="Mit Kurzrezension">${ico('chat')}</span>` : '';
  };
  /* Empfehlungen: kommen von Freunden, also nur bekannte Felder in der erwarteten Form übernehmen */
  const PICS =
    /^https:\/\/(covers\.openlibrary\.org|image\.tmdb\.org|is\d-ssl\.mzstatic\.com|books\.google\.com|[\w-]+\.supabase\.co)\//;
  const safeCard = (c) => {
    const o = { type: KD[c?.type] ? c.type : 'book' };
    for (const k of ['title', 'titleEn', 'author', 'genre']) o[k] = typeof c?.[k] === 'string' ? c[k].slice(0, 300) : '';
    for (const k of ['year', 'pages', 'minutes', 'seasons', 'episodes', 'tmdb']) if (+c?.[k] > 0) o[k] = Math.round(+c[k]);
    for (const k of ['img', 'back']) if (PICS.test(c?.[k] || '')) o[k] = c[k];
    if (/^#[0-9a-f]{6}$/i.test(c?.tone || '')) o.tone = c.tone;
    if (RK.test(c?.rk || '')) o.rk = c.rk;
    if (/^\/works\/OL\d+W$/.test(c?.ol || '')) o.ol = c.ol;
    return o;
  };
  /* mehrere Freunde, derselbe Titel: ein Eintrag */
  function recGroups(kind) {
    const g = [];
    for (const r of S.recIn || []) {
      if (kind && r.card.type !== kind) continue;
      const e = g.find((q) => same(q.x, r.card));
      if (e) e.by.push(r);
      else g.push({ x: r.card, by: [r] });
    }
    return g;
  }
  /* Zeile je Person, die empfohlen hat, mit Sprechblase zum Antworten im Gespräch (ab Update 82).
     S.chats ist null, wenn die Datenbank keine Nachrichten kennt. */
  const recBy = (r, v) =>
    `<span class="rcb"><span class="sm">${v} <b>${esc(r.name)}</b>${r.note ? `: ${zit(r.note)}` : ''}</span>${S.chats === null || !r.from ? '' : `<button data-a="rcto" data-v="${esc(r.id)}" aria-label="Im Chat antworten">${ico('talk')}</button>`}</span>`;
  const recCard = (g) => {
    const h = has(g.x),
      v = g.by[0].id;
    return `<div class="rc"><button data-a="rcopen" data-v="${v}" aria-label="${tt(g.x)} ansehen">${cover(h || g.x)}</button><div><button class="rt" data-a="rcopen" data-v="${v}"><strong>${tt(g.x)}</strong>${g.x.author ? `<span class="mut sm">${esc(g.x.author)}</span>` : ''}</button>${g.by.map((r) => recBy(r, 'von')).join('')}${h ? `<span class="mut sm">Steht schon bei dir: ${esc(TX(label(h)))}</span>` : ''}<span class="rb">${h ? `<button class="btn s" data-a="recyes" data-v="${v}">Alles klar</button>` : `<button class="btn" data-a="recyes" data-v="${v}">Merken</button><button class="btn s" data-a="recno" data-v="${v}">Nein danke</button>`}</span></div></div>`;
  };
  /* dieselbe Empfehlung auf der Seite des Titels */
  const recNote = (x) => {
    const g = recGroups().find((q) => same(q.x, x));
    return g
      ? `<div class="rc one"><div>${g.by.map((r) => recBy(r, 'Empfohlen von')).join('')}<span class="rb"><button class="btn" data-a="recyes" data-v="${g.by[0].id}">Merken</button><button class="btn s" data-a="recno" data-v="${g.by[0].id}">Nein danke</button></span></div></div>`
      : '';
  };
  const recView = (kind) => {
    const g = recGroups(kind);
    return g.length
      ? `<section class="recs${g.length > 1 ? ' more' : ''}"><h2>Für dich empfohlen</h2><div class="rcs" id="rcs">${g.map(recCard).join('')}</div></section>`
      : '';
  };
  /* alle beendeten Titel eines Freundes, erst beim Antippen geladen */
  function friendAll(f) {
    const { kind, sort } = S.fa,
      k = 'fa' + f.id + kind,
      l = S.fl[f.id + kind]?.list,
      n = S.fa.n || 100,
      v = l && [...l].map((x, i) => ({ x, i }));
    if (v && sort === 'best') v.sort((a, b) => (b.x.rating || 0) - (a.x.rating || 0) || a.i - b.i);
    return `<div class="top"><button class="ic" data-a="fallx" aria-label="Zurück">${ico('back')}</button>${avatar(f.name, 'l', f.id)}<h1>${KD[kind].many}</h1></div>
  ${v?.length ? `<div class="look"><label>${sort === 'best' ? 'Beste zuerst' : 'Neueste zuerst'} <span class="mut">▾</span><select id="fs" aria-label="Sortieren"><option value="new"${sort === 'new' ? ' selected' : ''}>Neueste zuerst</option><option value="best"${sort === 'best' ? ' selected' : ''}>Beste zuerst</option></select></label><span class="mut sm num">${nf(l.length)} ${kn(kind, l.length)}</span></div>` : ''}
  ${
    S.busy[k] || (!l && !S.err[k])
      ? '<p class="load">Wird geladen</p>'
      : S.err[k]
        ? `<p class="note">${esc(TX(S.err[k]))}</p><button class="btn s" data-a="fall" data-v="${kind}">Noch einmal versuchen</button>`
        : v.length
          ? `<div class="rows">${v
              .slice(0, n)
              .map(
                ({ x, i }) =>
                  `<button data-a="open" data-v="fall:${i}">${cover(x)}<span><b>${tt(x)}</b><span class="mut sm num">${esc([x.author, x.year].filter(Boolean).join(', '))}</span></span><span class="rvq">${rvMark(x)}${x.rating ? stars(x.rating) : ''}</span></button>`,
              )
              .join(
                '',
              )}</div>${v.length > n ? '<p style="margin-top:22px"><button class="btn s w" data-a="fmore">Mehr anzeigen</button></p>' : ''}`
          : '<p class="empty">Hier ist noch nichts zu sehen.</p>'
  }`;
  }
  const meldLink = (id, c = 'mut sm') => (S.bl ? `<button class="ml ${c}" data-a="meld" data-v="${esc(id)}">Melden oder blockieren</button>` : '');
  /* Anfragen von Freunden meiner Freunde */
  const names = (l) => l.map((n) => esc(n)).join(', ');
  const reqView = () =>
    S.rq?.length
      ? `<section class="recs"><h2>${S.rq.length > 1 ? 'Freundschaftsanfragen' : 'Freundschaftsanfrage'}</h2>${S.rq
          .map(
            (r) =>
              `<div class="rc rq">${avatar(r.name, '', r.id)}<div><strong>${esc(r.name)}</strong>${r.via.length ? `<span class="mut sm">Befreundet mit ${names(r.via.slice(0, 3))}</span>` : ''}<span class="rb"><button class="btn" data-a="fyes" data-v="${esc(r.id)}">Annehmen</button><button class="btn s" data-a="fno" data-v="${esc(r.id)}">Ablehnen</button></span>${meldLink(r.id)}</div></div>`,
          )
          .join('')}</section>`
      : '';
  /* Zeile auf der Seite eines Freundes und die Liste dahinter. Man selbst steht vorn und zählt mit, die Datenbank liefert nur die anderen. */
  const fofAll = (f) => {
    const l = S.fof[f.id]?.list;
    return l && [{ me: 1, name: S.name || 'Du' }, ...l];
  };
  const fofRow = (f) => {
    const l = fofAll(f);
    return l
      ? `<button class="fofr" data-a="fof"><span class="avs">${l
          .slice(0, 3)
          .map((p) => avatar(p.name, '', p.me ? 'me' : p.id))
          .join('')}</span><span>${l.length === 1 ? '1 Freund' : `${nf(l.length)} Freunde`}</span><span class="mut" aria-hidden="true">›</span></button>`
      : '';
  };
  /* Gerade dabei auf der Freundesseite: je Kategorie eine kurze Liste mit Fortschritt */
  const NOWMAX = 4;
  const nowList = (f, k) => {
    const l = f.now.map((x, i) => ({ x, i })).filter((e) => e.x.type === k),
      all = S.fnx === f.id + k || l.length <= NOWMAX + 1;
    return l.length
      ? `<h3 class="lab">${KD[k].many}</h3>${(all ? l : l.slice(0, NOWMAX))
          .map(
            ({ x, i }) =>
              `<button class="fnw" data-a="open" data-v="fnow:${i}">${cover(x)}<span><strong>${tt(x)}</strong><span class="mut sm num">${posText(x)}</span><span class="bar"><i style="width:${pct(x)}%;background:${KD[k].c}"></i></span></span></button>`,
          )
          .join('')}${all ? '' : `<button class="btn s w" data-a="fnall" data-v="${k}" style="margin:6px 0 10px">Alle ${l.length} anzeigen</button>`}`
      : '';
  };
  const FST = {
    '': (v) => `<button class="btn" data-a="fask" data-v="${v}">Anfragen</button>`,
    angefragt: (v) => `<button class="btn s" data-a="funask" data-v="${v}" aria-label="Anfrage zurückziehen">Angefragt</button>`,
    offen: (v) => `<button class="btn" data-a="fyes" data-v="${v}">Annehmen</button>`,
    freund: () => '<span class="mut sm">Befreundet</span>',
  };
  const fofView = (f) =>
    `<div class="top"><button class="ic" data-a="fofx" aria-label="Zurück">${ico('back')}</button>${avatar(f.name, 'l', f.id)}<h1>Freunde von ${esc(f.name)}</h1></div>${(fofAll(f) || []).map((p) => `<div class="fr fof">${avatar(p.name, '', p.me ? 'me' : p.id)}<strong>${esc(p.name)}</strong>${p.me ? '<span class="mut sm">Du</span>' : (FST[p.state] || FST[''])(esc(p.id))}</div>`).join('') || '<p class="empty">Hier ist noch nichts zu sehen.</p>'}<p class="mut sm" style="margin-top:18px">Eure Titel seht ihr gegenseitig erst, wenn die Anfrage angenommen ist. Wer sich nicht zeigen möchte, fehlt in dieser Liste.</p>`;
  /* Neues von Freunden: wer was beendet, bewertet oder rezensiert hat. S.feed ist null, solange das SQL zu Update 39 fehlt,
     dann bleibt die Seite wie vorher. Die Texte liegen nur im Arbeitsspeicher. */
  const DONE = { book: 'hat zu Ende gelesen', film: 'hat gesehen', series: 'hat zu Ende geschaut' };
  const feedDid = (e) =>
    e.kind === 'many'
      ? `hat ${e.n} Titel eingetragen`
      : e.kind === 'rev'
        ? 'hat eine Kurzrezension geschrieben'
        : e.kind === 'rate'
          ? 'hat bewertet'
          : DONE[e.x.type];
  const feedWhen = (t) => {
    const d = new Date(t),
      day = (q) => new Date(q.getFullYear(), q.getMonth(), q.getDate()),
      ago = Math.round((day(new Date()) - day(d)) / 864e5),
      m = Math.max(0, Math.floor((Date.now() - d) / 6e4)),
      loc = LG ? 'en-GB' : 'de-DE';
    if (ago <= 0) return ['Heute', m < 5 ? 'Gerade eben' : m < 60 ? `vor ${m} Minuten` : m < 120 ? 'vor 1 Stunde' : `vor ${Math.floor(m / 60)} Stunden`];
    if (ago === 1) return ['Gestern', ''];
    if (ago < 7) return ['Diese Woche', KEEP(d.toLocaleDateString(loc, { weekday: 'long' }))];
    return ['Früher', KEEP(d.toLocaleDateString(loc, { day: 'numeric', month: 'long' }))];
  };
  /* Herzen: bei Freunden zum Antippen mit Zahl, bei eigenen Einträgen steht, von wem sie kommen */
  const heartId = (e) => e.from + '|' + e.key;
  const heartBtn = (e, pop) =>
    `<button class="hrt${pop ? ' pop' : ''}" data-a="heart" data-v="${esc(heartId(e))}" aria-pressed="${e.liked}" aria-label="${e.liked ? 'Herz zurücknehmen' : 'Herz geben'}">${ico('heart')}<span class="num">${e.likes || ''}</span></button>`;
  const heartBy = (e) => {
    const [a, b, c] = e.by.map((n) => esc(n)),
      n = e.by.length;
    return `<span class="fdl"><span class="avs">${e.by.slice(0, 3).map((x) => avatar(x, '', picName(x))).join('')}</span><span>${n > 3 ? `${a}, ${b} und ${n - 2} weiteren gefällt das` : n > 2 ? `${a}, ${b} und ${c} gefällt das` : n > 1 ? `${a} und ${b} gefällt das` : `${a} gefällt das`}</span></span>`;
  };
  /* neue Herzen: Zeitpunkt des jüngsten, gemerkt je Konto und Gerät. Auf der Freundesseite gelten sie als gesehen. */
  const heartKey = () => 'stapel-herz:' + (Store.user?.id || '');
  const heartAt = () => (S.feed || []).reduce((m, e) => (e.me && e.hat > m ? e.hat : m), '');
  const heartNew = () => {
    try {
      return heartAt() > (localStorage.getItem(heartKey()) || '');
    } catch {
      return false;
    }
  };
  /* neue Antworten: auf eigene Einträge und dort, wo man selbst geschrieben hat */
  const replyKey = () => 'stapel-antwort:' + (Store.user?.id || '');
  const replyAt = () => (S.feed || []).reduce((m, e) => (e.rat > m ? e.rat : m), '');
  const replyNew = () => {
    try {
      return replyAt() > (localStorage.getItem(replyKey()) || '');
    } catch {
      return false;
    }
  };
  const heartSeen = () => {
    try {
      if (heartNew()) localStorage.setItem(heartKey(), heartAt());
      if (replyNew()) localStorage.setItem(replyKey(), replyAt());
    } catch {}
  };
  /* Schickt immer den letzten Stand. Klappt es nicht, springt das Herz auf den zuletzt gespeicherten zurück. */
  const heartQ = {};
  async function heartSend(e) {
    const v = heartId(e);
    if (heartQ[v]) return;
    heartQ[v] = 1;
    let sure = !e.liked;
    try {
      while (sure !== e.liked) {
        const on = e.liked;
        if (!(await Store.like(e.from, e.key, on))) throw new Error('abgelehnt');
        sure = on;
      }
    } catch (x) {
      console.warn('heart', x);
      if (e.liked !== sure) {
        e.likes = Math.max(0, e.likes + (sure ? 1 : -1));
        e.liked = sure;
        heartPaint(e);
      }
      toast('Das Herz ließ sich gerade nicht speichern.');
    }
    delete heartQ[v];
  }
  function heartPaint(e, pop) {
    const b = document.querySelector(`[data-a="heart"][data-v="${CSS.escape(heartId(e))}"]`);
    if (!b) return;
    const f = document.activeElement === b;
    b.outerHTML = HTML(heartBtn(e, pop));
    if (f) document.querySelector(`[data-a="heart"][data-v="${CSS.escape(heartId(e))}"]`)?.focus({ preventScroll: true });
  }
  /* Antworten (ab SQL zu Update 51): Sprechblase mit Zahl neben dem Herz, darunter die neueste. Beides öffnet das Fenster. */
  const replyRow = (e) => {
    const v = esc(heartId(e));
    return `<div class="rei">${e.me ? '' : heartBtn(e)}<button class="hrt" data-a="antw" data-v="${v}" aria-label="${e.rn ? `Antworten, ${e.rn}` : 'Antworten'}">${ico('talk')}<span class="num">${e.rn || ''}</span></button></div>${e.last ? `<button class="vor" data-a="antw" data-v="${v}">${avatar(e.last.me ? S.name || e.last.name : e.last.name, '', e.last.me ? 'me' : picName(e.last.name))}<span><b>${e.last.me ? 'Du' : esc(e.last.name)}</b> ${esc(e.last.t)}</span></button>` : ''}`;
  };
  /* Platzhalter in der Form der Seite, damit beim Laden nichts springt */
  const skel = () => `<div class="sk" role="status"><span class="nur">Wird geladen</span>${'<p><i></i><span></span><b></b></p>'.repeat(4)}</div>`;
  /* Block „hat 9 Titel eingetragen“: Ein Tipp öffnet darunter eine Reihe zum Wischen (ab Update 82). S.fz merkt sich, was offen ist,
     je Person und Stunde, bis zum nächsten Start. Mehr als 20 Titel liefert die Datenbank nicht, der Rest steht auf der Seite der Person. */
  const fzKey = (e) => e.from + '|' + e.at.slice(0, 13);
  const feedRow = (e, i) =>
    `<div class="fdr" id="fdr${i}" role="group" aria-label="${e.n} Titel">${e.xs
      .map(({ x, r, k }, j) => `<button data-a="${k && S.items[k] ? 'go' : 'open'}" data-v="${k && S.items[k] ? 't-' + esc(k) : `feed:${i}:${j}`}" aria-label="${tt(x)}">${cover(x)}${r ? stars(r) : ''}</button>`)
      .join('')}${e.n > e.xs.length ? `<button class="fdm" data-a="${e.me ? 'go' : 'friend'}" data-v="${e.me ? 'regal' : esc(e.from)}" aria-label="Alle ansehen"><span class="num">+${e.n - e.xs.length}</span></button>` : ''}</div>`;
  /* Kurzrezension im Feed: Die Datenbank schickt höchstens 300 Zeichen mit, der ganze Text steht bei den eigenen Titeln oder in S.rvs.
     Der Knopf „Weiterlesen“ ist versteckt, bis fdMess sieht, dass mehr als drei Zeilen da sind (ab Update 89). */
  const fdVoll = (e) => {
    const t = e.me ? S.items[e.key]?.rev?.t : S.rvs?.find((r) => r.from === e.from && r.key === String(e.key) && !r.s)?.t;
    return t || (e.t.length > 298 ? e.t.trim() + '…' : e.t);
  };
  function fdMess(box) {
    for (const b of (box || app).querySelectorAll('.fdv[hidden]')) {
      const q = b.parentElement.querySelector('.fdq');
      if (q && q.scrollHeight > q.clientHeight + 2) b.hidden = false;
    }
  }
  addEventListener('resize', () => fdMess());
  document.fonts?.ready.then(() => fdMess());
  /* Mitteilungen (ab Update 90): nur in der iPhone-App, dort stellt nativ.js self.STAPEL_PUSH bereit. S.push ist null, solange es
     die App oder das SQL nicht gibt. stand: prompt (noch nicht gefragt), granted, denied. */
  const PUSH = [
    ['msg', 'Nachrichten', 'Wenn dir jemand schreibt oder einen Titel schickt'],
    ['rec', 'Empfehlungen', 'Wenn dir jemand einen Titel empfiehlt'],
    ['rep', 'Antworten auf Neuigkeiten', 'Auf deine Einträge und dort, wo du selbst geantwortet hast'],
    ['hrt', 'Herzen', 'Kommen ohne Ton'],
    ['anf', 'Freundschaftsanfragen', ''],
  ];
  async function pushLoad() {
    const P = self.STAPEL_PUSH;
    if (!P || !Store.cloud || !Store.user || !S.ready) return;
    const u = Store.user.id;
    try {
      const [stand, set] = await Promise.all([P.stand(), Store.pushSettings()]);
      if (Store.user?.id !== u) return;
      S.push = set && stand ? { stand, set } : null;
      if (S.push?.stand === 'granted') await P.an();
      pushMeld();
      if (/^(mehr|m-mitteilungen|freunde)$/.test(route())) soft();
    } catch (e) {
      console.warn('push', e);
    }
  }
  /* Kennung des Geräts an das Konto hängen, einmal je Start und Konto */
  let pushWer = '';
  async function pushMeld() {
    const P = self.STAPEL_PUSH,
      w = Store.user && P?.token ? Store.user.id + P.token + LG : '';
    if (!w || w === pushWer || S.push?.stand !== 'granted') return;
    pushWer = w;
    try {
      if (!(await Store.pushRegister(P.token, LG ? 'en' : 'de'))) pushWer = '';
    } catch {
      pushWer = '';
    }
  }
  addEventListener('stapel-push', pushMeld);
  /* Mitteilung angetippt: wohin? Die App kann dafür gerade erst gestartet sein. */
  async function pushZiel() {
    const P = self.STAPEL_PUSH,
      z = P?.ziel;
    if (!z || !S.ready || S.view) return;
    P.ziel = '';
    unsheet();
    const c = /^chat-[\w-]{8,60}$/.test(z),
      t = /^t-(.+)$/.exec(z)?.[1],
      e = /^empfehlung-(book|film|series)$/.exec(z)?.[1],
      a = /^antwort-(.+\|.+)$/.exec(z)?.[1];
    if (c) return go(z);
    if (t && S.items[t]) return go(z);
    if (e) {
      S.kind = e;
      S.shelf = 'want';
      S.find = null;
      toTop = true;
      loadRecs?.();
      if (route() === 'regal') render();
      return go('regal');
    }
    S.fr = null;
    go('freunde');
    if (!a) return;
    await loadFeed();
    for (let i = 0; i < 20 && route() === 'freunde'; i++) {
      if (S.feed?.some((x) => x.key && heartId(x) === a)) return A.antw(a);
      await new Promise((ok) => setTimeout(ok, 250));
    }
  }
  addEventListener('stapel-ziel', pushZiel);
  const pushNein = () => {
    try {
      return localStorage.getItem('stapel-push-nein') === '1';
    } catch {
      return false;
    }
  };
  const pushKarte = () =>
    S.push?.stand === 'prompt' && !pushNein()
      ? `<section class="pkarte"><i>${ico('bell')}</i><div><strong>Mitteilungen einschalten?</strong><p class="mut sm">Dann erfährst du gleich, wenn dir jemand schreibt, etwas empfiehlt oder antwortet.</p><div class="two"><button class="btn" data-a="pushan">Einschalten</button><button class="btn s" data-a="pushnein">Nicht jetzt</button></div></div></section>`
      : '';
  const pushView = () => {
    const p = S.push;
    if (!p) return '<p class="mut">Mitteilungen gibt es nur in der iPhone-App.</p>';
    if (p.stand !== 'granted')
      return `<p style="margin:4px 0 18px">${p.stand === 'denied' ? 'Mitteilungen sind in den Einstellungen deines iPhones ausgeschaltet.' : 'Stapel meldet sich, wenn dir jemand schreibt, etwas empfiehlt oder antwortet.'}</p><button class="btn w" data-a="${p.stand === 'denied' ? 'pushein' : 'pushan'}">${p.stand === 'denied' ? 'Einstellungen öffnen' : 'Einschalten'}</button>`;
    const z = (k, t, x) => `<label class="tog"><span>${t}${x ? `<small>${x}</small>` : ''}</span><input type="checkbox" data-push="${k}" role="switch"${p.set[k] ? ' checked' : ''}></label>`;
    return `<div class="ptog">${PUSH.map((e) => z(...e)).join('')}</div><h2 style="margin:34px 0 0">Vorschau</h2><div class="ptog">${z('txt', 'Text zeigen', 'Sonst steht dort nur, von wem etwas kommt und worum es geht')}</div><p class="mut sm" style="margin-top:16px">Mitteilungen laufen über Apple. Ohne Textvorschau verlässt der Wortlaut deiner Nachrichten die Datenbank dafür nicht.</p>`;
  };
  const feedView = () => {
    const l = S.feed;
    if (!l) return S.err.feed ? `<p class="note">${esc(TX(S.err.feed))}</p>` : skel();
    if (!l.length)
      return `<p class="empty" style="padding:24px 0">Noch nichts Neues. Sobald deine Freunde etwas beenden, bewerten oder rezensieren, steht es hier.</p>`;
    let g = '';
    /* i bleibt die Stelle in S.feed, daran hängt das Öffnen */
    const m = l.map((e, i) => [e, i]).filter(([e]) => !S.fk || e.x?.type === S.fk);
    return `<div class="chips fdk" role="group" aria-label="Neuigkeiten filtern">${[['', 'Alles'], ['book', 'Bücher'], ['film', 'Filme'], ['series', 'Serien']].map(([k, t]) => `<button class="chip" data-a="fk" data-v="${k}" aria-pressed="${S.fk === k}">${t}</button>`).join('')}</div>${m.length ? '' : `<p class="empty" style="padding:24px 0">${{ book: 'Gerade gibt es nichts Neues zu Büchern.', film: 'Gerade gibt es nichts Neues zu Filmen.', series: 'Gerade gibt es nichts Neues zu Serien.' }[S.fk]}</p>`}${m
      .slice(0, S.fdn || 20)
      .map(([e, i]) => {
        const [h, w] = feedWhen(e.at),
          t = e.x && tt(e.x),
          re = e.x && e.rn != null,
          hs = !e.me && e.x && e.likes != null && !re,
          own = e.me && e.x && S.items[e.key],
          bl = e.xs?.length ? fzKey(e) : '',
          auf = bl && S.fz[bl],
          lt = e.t && !e.spoiler && !hs,
          weit = lt && S.fq[heartId(e)],
          fuss = `${w || hs ? `<span class="mut sm fdw">${w}</span>` : ''}${e.by?.length ? heartBy(e) : ''}`;
        return `${h !== g ? `<h2 class="fdh">${(g = h)}</h2>` : ''}<div class="fd${hs ? ' hs' : ''}${re ? ' re' : ''}">${e.me ? `<span>${avatar(S.name || e.name, '', 'me')}</span>` : `<button data-a="friend" data-v="${esc(e.from)}" aria-label="${esc(e.name)}">${avatar(e.name, '', e.from)}</button>`}<button class="fdb${bl ? ' fdz' : ''}"${bl ? ` aria-expanded="${!!auf}"` : ''} data-a="${bl ? 'fdz' : own || (e.me && !e.x) ? 'go' : e.x ? 'open' : 'friend'}" data-v="${bl ? esc(bl) : own ? 't-' + esc(e.key) : e.me && !e.x ? 'regal' : e.x ? 'feed:' + i : esc(e.from)}"><span><span class="fdt"><b>${e.me ? 'Du' : esc(e.name)}</b> ${e.me ? feedDid(e).replace(/^hat /, 'hast ') : feedDid(e)}</span>${t ? `<strong>${t}</strong>` : ''}${e.rating ? stars(e.rating) : ''}${e.spoiler ? '<span class="mut sm fdq">Enthält Spoiler</span>' : e.t ? `<span class="mut sm fdq${weit ? ' weit' : ''}">${zit(weit ? fdVoll(e) : e.t)}</span>` : ''}${lt ? '' : fuss}</span>${e.x ? cover(own || e.x) : bl ? ico('next') : ''}</button>${lt ? `<button class="fdv" data-a="fdv" data-v="${esc(heartId(e))}" aria-expanded="${!!weit}"${weit ? '' : ' hidden'}>${weit ? 'Weniger' : 'Weiterlesen'}</button>${fuss ? `<div class="fdu">${fuss}</div>` : ''}` : ''}${auf ? feedRow(e, i) : ''}${hs ? heartBtn(e) : ''}${re ? replyRow(e) : ''}</div>`;
      })
      .join('')}${m.length > (S.fdn || 20) ? '<p style="margin-top:20px"><button class="btn s w" data-a="fdmore">Mehr anzeigen</button></p>' : ''}`;
  };
  /* Zeitpunkt in Worten, kurz */
  const agoT = (t) => {
    const d = new Date(t),
      m = Math.floor((Date.now() - d) / 6e4);
    return m < 2 ? 'Gerade eben' : m < 60 ? `vor ${m} Min.` : m < 1440 ? `vor ${Math.floor(m / 60)} Std.` : KEEP(d.toLocaleDateString(LG ? 'en-GB' : 'de-DE', { day: 'numeric', month: 'short' }));
  };
  /* Fenster mit allen Antworten zu einem Eintrag. S.aw: from Person, key Titel, name, x, t Kurzrezension, l Antworten, o offene Zeile */
  function antwOpen(o) {
    S.aw = { l: null, o: '', ...o };
    sheet(
      `<h2>Antworten</h2><div class="awk">${cover(o.x)}<div><strong>${tt(o.x)}</strong><span class="mut">${o.me ? 'Dein Eintrag' : o.t ? `Kurzrezension von ${esc(o.name)}` : `Von ${esc(o.name)}`}</span></div></div>${o.t ? `<p class="mut awq">${zit(o.t)}</p>` : ''}<div id="awl" aria-live="polite"></div><form id="awf" class="ein"><textarea id="awt" rows="1" maxlength="500" placeholder="Antworten" aria-label="Deine Antwort"></textarea><button class="rund sw" aria-label="Senden">${ico('send')}</button></form>`,
      () => (S.aw = null),
    );
    awPaint();
    awLoad();
  }
  const awSet = (l) =>
    (Array.isArray(l) ? l : [])
      .filter((r) => r?.id && r.text)
      .map((r) => ({ id: String(r.id), from: String(r.from), name: String(r.name || 'Ohne Namen').slice(0, 40), t: rvClean(String(r.text)), at: String(r.at), me: r.me === true, del: r.del === true }));
  function awPaint(end) {
    const a = S.aw,
      e = $('#awl');
    if (!a || !e) return;
    e.innerHTML = HTML(
      !a.l
        ? `<p class="${a.err ? 'note' : 'load'}">${a.err ? esc(TX(a.err)) : 'Wird geladen'}</p>`
        : a.l
            .map(
              (r) =>
                `<div class="rp">${avatar(r.me ? S.name || r.name : r.name, '', r.me ? 'me' : r.from)}<div><p><b>${r.me ? 'Du' : esc(r.name)}</b> <span class="mut sm">${agoT(r.at)}</span></p><p class="rpt">${esc(r.t)}</p>${a.o === r.id ? `<p class="rpa">${r.del ? `<button data-a="awdel" data-v="${esc(r.id)}">Löschen</button>` : ''}${r.me || !S.bl ? '' : `<button data-a="awmeld" data-v="${esc(r.id)}">Melden oder blockieren</button>`}</p>` : ''}</div>${r.del || S.bl ? `<button class="rvd" data-a="awo" data-v="${esc(r.id)}" aria-expanded="${a.o === r.id}" aria-label="Mehr zur Antwort von ${esc(r.name)}">${ico('dots')}</button>` : ''}</div>`,
            )
            .join('') || '<p class="mut" style="padding:16px 0 4px">Noch keine Antworten.</p>',
    );
    if (end) e.lastElementChild?.scrollIntoView({ block: 'nearest' });
  }
  async function awLoad() {
    const a = S.aw;
    try {
      const l = await Store.replies(a.from, a.key);
      if (S.aw !== a) return;
      if (!l) a.err = 'Dieser Eintrag ist nicht mehr zu sehen.';
      else awTake(l);
    } catch (e) {
      if (S.aw !== a) return;
      if (!a.l) a.err = netErr(e);
    }
    awPaint();
  }
  /* neue Liste übernehmen und die Zeile in den Neuigkeiten nachziehen */
  function awTake(l) {
    const a = S.aw,
      e = S.feed?.find((e) => e.key === a.key && e.from === a.from);
    a.l = awSet(l);
    if (!e || e.rn == null) return;
    const z = a.l.at(-1);
    e.rn = a.l.length;
    e.last = z ? { me: z.me, name: z.name, t: z.t.slice(0, 160) } : null;
    if (route() === 'freunde') soft();
  }
  async function awSend() {
    const a = S.aw,
      f = $('#awt'),
      b = $('#awf .sw'),
      t = rvClean(f.value);
    if (!a || !t || b.disabled) return;
    b.disabled = true;
    try {
      const l = await Store.reply(a.from, a.key, t);
      if (S.aw !== a) return;
      f.value = '';
      grown(f);
      awTake(l);
      awPaint(true);
    } catch (e) {
      toast(/zu viele/.test(e?.message) ? 'Heute hast du schon viel geschrieben. Versuche es morgen noch einmal.' : /nicht sichtbar/.test(e?.message) ? 'Dieser Eintrag ist nicht mehr zu sehen.' : netErr(e));
    }
    b.disabled = false;
  }
  /* Textfeld wächst mit, bis zu etwa fünf Zeilen */
  function grown(f) {
    f.style.height = 'auto';
    f.style.height = Math.min(f.scrollHeight, 132) + 'px';
  }

  /* Nachrichten zu zweit */
  const chatNew = () => (S.chats || []).reduce((n, c) => n + c.n, 0),
    chatId = () => (/^chat-([\w-]{8,60})$/.exec(route()) || [])[1] || '',
    chatName = (id) => S.friends?.find((f) => f.id === id)?.name || S.chats?.find((c) => c.id === id)?.name || '',
    chatBtn = () =>
      S.chats && S.friends?.length
        ? `<button class="ic nk" data-a="go" data-v="nachrichten" aria-label="${chatNew() ? `Nachrichten, ${chatNew()} neue` : 'Nachrichten'}">${ico('talk')}${chatNew() ? `<u class="num">${Math.min(99, chatNew())}</u>` : ''}</button>`
        : '';
  let chatsAt = 0;
  async function loadChats() {
    if (!Store.cloud || !Store.user || !S.ready) return;
    chatsAt = Date.now();
    const u = Store.user.id;
    try {
      const l = await Store.chats(),
        n =
          l &&
          l
            .filter((c) => c?.id)
            .map((c) => ({ id: String(c.id), name: String(c.name || 'Ohne Namen').slice(0, 40), t: rvClean(String(c.text || '')).replace(/\s+/g, ' '), x: String(c.title || ''), me: c.me === true, at: String(c.at), n: c.id === chatId() && !document.hidden ? 0 : Math.max(0, +c.new || 0) }));
      if (Store.user?.id !== u) return;
      delete S.err.chats;
      if (S.chats !== undefined && JSON.stringify(n) === JSON.stringify(S.chats)) return;
      S.chats = n;
    } catch (e) {
      if (S.chats) return;
      S.err.chats = netErr(e);
    }
    navDot();
    if (/^(freunde|nachrichten|[td]-.*)$/.test(route())) soft();
  }
  const chatWhen = (t) => {
    const [h, w] = feedWhen(t),
      d = new Date(t);
    return h === 'Heute' ? KEEP(d.toLocaleTimeString(LG ? 'en-GB' : 'de-DE', { hour: '2-digit', minute: '2-digit' })) : h === 'Gestern' ? h : h === 'Diese Woche' ? w : KEEP(d.toLocaleDateString(LG ? 'en-GB' : 'de-DE', { day: 'numeric', month: 'short' }));
  };
  V.nachrichten = () => {
    if (S.chats === null) return null;
    const l = S.chats;
    return `<div class="top"><button class="ic" data-a="up" data-v="freunde" aria-label="Zurück">${ico('back')}</button><h1>Nachrichten</h1>${S.friends?.length ? `<button class="ic nk" data-a="chneu" aria-label="Neue Nachricht">${ico('plus')}</button>` : ''}</div>${
      !l
        ? S.err.chats
          ? `<p class="note">${esc(TX(S.err.chats))}</p>`
          : '<p class="load">Wird geladen</p>'
        : l.length
          ? `<div class="zes">${l.map((c) => `<button class="ze${c.n ? ' neu' : ''}" data-a="go" data-v="chat-${esc(c.id)}">${avatar(c.name, '', c.id)}<span class="zet"><strong>${esc(c.name)}</strong><span>${c.me ? 'Du: ' : ''}${c.t ? esc(c.t) : `${zit(c.x)}`}</span></span><span class="zew mut">${chatWhen(c.at)}${c.n ? `<i role="img" aria-label="${c.n} neue"></i>` : ''}</span></button>`).join('')}</div>`
          : `<p class="empty" style="padding:24px 0">Noch keine Nachrichten. Schreib einem Freund oder schick ihm ein Buch, einen Film oder eine Serie.</p>${S.friends?.length ? '<button class="btn w" data-a="chneu">Neue Nachricht</button>' : ''}`
    }`;
  };
  /* Ein Gespräch füllt den Bildschirm. Die Hülle bleibt beim Neuzeichnen stehen, nur die Liste wird getauscht (chPaint),
     sonst schlösse sich am iPhone beim Schreiben die Tastatur. */
  const chatView = (id) => {
    const n = chatName(id);
    if (S.chats === null || (S.friends && S.chats && !n)) return null;
    return `<div class="cha" id="cha"><div class="chk"><button class="ic" data-a="back" aria-label="Zurück">${ico('back')}</button>${n ? `<button class="chp" data-a="chfr" data-v="${esc(id)}" aria-label="Seite von ${esc(n)}">${avatar(n, '', id)}<h1>${esc(n)}</h1></button>` : ''}</div><div class="chl" id="chl" role="log" aria-label="Nachrichten"></div><div id="chr"></div><form id="chf" class="ein"><button type="button" class="rund" data-a="chtit" aria-label="Titel schicken">${ico('plus')}</button><textarea id="cht" rows="1" maxlength="2000" placeholder="Nachricht" aria-label="Nachricht"></textarea><button class="rund sw" aria-label="Senden">${ico('send')}</button></form></div>`;
  };
  /* angehängter Titel über dem Eingabefeld. Er wird einzeln gezeichnet, damit die Hülle gleich bleibt und die Tastatur offen. */
  function chAn() {
    const e = $('#chr'),
      x = S.ca[chatId()];
    if (!e) return;
    e.innerHTML = x ? HTML(`<div class="chr">${cover(x)}<span><span class="mut sm">Antwort auf die Empfehlung</span><strong>${tt(x)}</strong></span><button data-a="chrx" aria-label="Titel entfernen">${ico('x')}</button></div>`) : '';
    chFit();
  }
  const chGet = (id) => (S.tk[id] ??= { list: null, more: false, stamp: '', out: [] });
  /* lk: Hat die Nachricht ein Herz vom anderen? undefined heißt: Das SQL zu Update 75 fehlt, dann gibt es keine Herzen. */
  const chMsg = (m) => ({ lk: 'like' in m ? m.like === true : undefined, id: String(m.id), me: m.me === true, t: rvClean(String(m.text || '')), at: String(m.at), x: m.card?.title ? { ...safeCard(m.card), rating: Math.max(0, Math.min(5, +m.card.rating || 0)) } : null });
  async function chLoad(old) {
    const id = chatId(),
      c = id && chGet(id);
    if (!c || c.busy || c.hzl || !Store.user || !S.ready || S.view || (!old && c.out.some((m) => !m.err))) return;
    c.busy = 1;
    const u = Store.user.id,
      hz = c.hzn;
    try {
      const q = await Store.chat(id, old ? c.list[0].at : null, old ? null : c.stamp || null);
      /* währenddessen ein Herz gegeben: Diese Antwort ist schon überholt */
      if (Store.user?.id !== u || S.tk[id] !== c || c.hzn !== hz) return;
      delete c.err;
      if (!q) {
        delete c.busy;
        S.tk[id] = undefined;
        if (chatId() === id) {
          toast('Dieses Gespräch gibt es nicht mehr.');
          statt('nachrichten');
          loadChats();
        }
        return;
      }
      if (q.list) {
        const l = q.list.filter((m) => m?.id).map(chMsg);
        if (old) {
          c.list = [...l, ...c.list];
          c.more = q.more === true;
        } else {
          const t0 = l.length ? +new Date(l[0].at) : 0,
            /* Ältere behalten, aber nur ohne Lücke zu den neu geladenen */
            fr = q.more && (c.list || []).some((m) => m.id === l[0]?.id) ? c.list.filter((m) => +new Date(m.at) < t0) : [];
          c.list = [...fr, ...l];
          if (!fr.length) c.more = q.more === true;
          c.stamp = q.stamp;
        }
      }
      const e = !old && S.chats?.find((e) => e.id === id);
      if (e?.n) {
        e.n = 0;
        navDot();
      }
    } catch (e) {
      if (!c.list) c.err = netErr(e);
    } finally {
      delete c.busy;
    }
    if (chatId() === id) chPaint(old ? 'alt' : '');
  }
  /* how: ende springt nach unten, alt hält die Stelle, wenn oben Älteres dazukommt */
  function chPaint(how) {
    const id = chatId(),
      e = $('#chl'),
      c = id && chGet(id);
    if (!e || !c) return;
    /* solange ein Finger auf einer Nachricht liegt, nicht neu zeichnen, sonst reißt das Wischen ab */
    if (chHalt && Date.now() - chHalt < 3000) return void setTimeout(() => chatId() === id && chPaint(how), 500);
    let last = 0,
      day = '';
    const h = !c.list
      ? c.err
        ? `<p class="note">${esc(TX(c.err))}</p>`
        : '<p class="load">Wird geladen</p>'
      : `${c.more ? '<button class="btn s chm" data-a="chalt">Frühere anzeigen</button>' : ''}${
          [...c.list, ...c.out]
            .map((m) => {
              const d = new Date(m.at),
                dd = d.toDateString(),
                z = KEEP(d.toLocaleTimeString(LG ? 'en-GB' : 'de-DE', { hour: '2-digit', minute: '2-digit' })),
                [g, w] = feedWhen(m.at),
                tag = dd !== day || d - last > 36e5 ? `<span class="cht">${g === 'Heute' || g === 'Gestern' ? g : g === 'Diese Woche' ? w : KEEP(d.toLocaleDateString(LG ? 'en-GB' : 'de-DE', { day: 'numeric', month: 'long' }))}, ${z}</span>` : '';
              day = dd;
              last = d;
              const v = esc(m.id),
                y = m.x && has(m.x),
                /* nach links wischen: eigene löschen, fremde melden. Der Kreis bestätigt. */
                geht = !m.out && !m.err && (m.me || S.bl),
                wm = geht ? ` data-w="${v}"` : '',
                zu = geht && c.w === m.id ? ' auf' : '',
                wk = geht ? `<button class="wk" data-a="${m.me ? 'chdel' : 'chmeld'}" data-v="${v}" aria-label="${m.me ? 'Nachricht löschen' : 'Melden oder blockieren'}">${m.me ? ico('x') : '!'}</button>` : '';
              const hz = m.lk ? `<span class="hz${c.pop === m.id ? ' pop' : ''}" role="img" aria-label="${m.me ? `${esc(chatName(id))} gefällt das` : 'Gefällt dir'}">${ico('heart')}</span>` : '';
              return `${tag}${m.x ? `<div class="chx${m.me ? ' ich' : ''}${zu}${hz && !m.t ? ' mhz' : ''}"${wm}><button class="awk" data-a="chop" data-v="${v}">${cover(m.x)}<span><strong>${tt(m.x)}</strong><span class="mut">${m.x.author ? esc(m.x.author) : KD[m.x.type].one}</span>${m.x.rating ? stars(m.x.rating) : ''}</span></button>${m.me ? '' : y ? `<p class="mut sm">${y.status === 'want' ? 'Auf deinem Merkzettel' : 'In deinem Regal'}</p>` : `<button class="btn w" data-a="chadd" data-v="${v}">Auf den Merkzettel</button>`}${m.t ? '' : hz}${wk}</div>` : ''}${m.t ? `<div class="chy${m.me ? ' ich' : ''}${zu}${hz ? ' mhz' : ''}"${wm}><button class="chb${m.me ? ' ich' : ''}${m.out && !m.err ? ' weg' : ''}" data-a="cho" data-v="${v}">${esc(m.t)}</button>${hz}${m.x ? '' : wk}</div>` : ''}${m.err ? `<p class="che"><span>Nicht gesendet.</span> <button data-a="chre" data-v="${v}">Noch einmal</button> <button data-a="chdel" data-v="${v}">Löschen</button></p>` : c.o === m.id ? `<p class="che${m.me ? '' : ' lks'}">${!m.me && m.lk !== undefined ? `<button data-a="chlike" data-v="${v}">${m.lk ? 'Herz zurücknehmen' : 'Herz geben'}</button>` : ''}${m.t ? `<button data-a="chcopy" data-v="${v}">Kopieren</button>` : ''}${m.me ? `<button data-a="chdel" data-v="${v}">Löschen</button>` : S.bl ? `<button data-a="chmeld" data-v="${v}">Melden oder blockieren</button>` : ''}</p>` : ''}`;
            })
            .join('') || `<p class="empty">Schreib die erste Nachricht oder schick mit dem Plus einen Titel.</p>`
        }`;
    if (e._h === h) return;
    const unten = how === 'ende' || !e._h || e.scrollHeight - e.scrollTop - e.clientHeight < 90,
      rest = e.scrollHeight - e.scrollTop;
    swap((e._h = h), e);
    if (how === 'alt') e.scrollTop = e.scrollHeight - rest;
    else if (unten) e.scrollTop = e.scrollHeight;
  }
  /* sofort anzeigen, dann senden. Ohne Netz bleibt sie mit „Noch einmal“ stehen. */
  let chN = 0;
  async function chSend(id, m) {
    const c = chGet(id);
    if (!c.out.includes(m)) c.out.push(m);
    delete m.err;
    if (chatId() === id) chPaint('ende');
    try {
      const q = await Store.say(id, m.t, m.card);
      c.out = c.out.filter((e) => e !== m);
      c.stamp = '';
      if (q?.id) c.list = [...(c.list || []).filter((e) => e.id !== q.id), chMsg(q)];
      const e = S.chats?.find((e) => e.id === id),
        n = { id, name: chatName(id), t: m.t.replace(/\s+/g, ' '), x: m.x?.title || '', me: true, at: q?.at || m.at, n: 0 };
      if (S.chats) S.chats = [{ ...e, ...n }, ...S.chats.filter((e) => e.id !== id)];
    } catch (e) {
      if (/nicht sichtbar/.test(e?.message)) {
        c.out = c.out.filter((e) => e !== m);
        toast('Ihr seid nicht mehr befreundet.');
      } else {
        m.err = 1;
        if (/zu viele/.test(e?.message)) toast('Heute hast du schon viel geschrieben. Versuche es morgen noch einmal.');
        if (/Wortwahl/.test(e?.message)) toast(WORT);
      }
    }
    if (chatId() === id) chPaint();
  }
  const chNeu = (t, x, card) => ({ id: 'neu' + ++chN, out: 1, me: true, t, x: x || null, card: card || null, at: new Date().toISOString() });
  function chWrite() {
    const id = chatId(),
      f = $('#cht'),
      t = rvClean(f?.value || '');
    if (!id || !t) return;
    f.value = '';
    delete S.cd[id];
    grown(f);
    const x = S.ca[id];
    delete S.ca[id];
    if (!x) return chSend(id, chNeu(t));
    chAn();
    const c = cardOf(x);
    chSend(id, chNeu(t, { ...safeCard(c), rating: 0 }, c));
  }
  /* Titel aus dem eigenen Regal schicken */
  const cardOf = (x) => {
    const card = { type: x.type, img: [picOf(x), rawPic(x)].find((u) => u.startsWith('https://')) };
    for (const k of ['title', 'titleEn', 'author', 'year', 'genre', 'pages', 'minutes', 'seasons', 'episodes', 'back', 'tone', 'tmdb', 'ol']) if (x[k]) card[k] = x[k];
    return card;
  };
  function chTitles() {
    const l = list()
        .filter((x) => x.title)
        .sort((a, b) => (b.finished || b.added || '').localeCompare(a.finished || a.added || '')),
      arten = [['', 'Alle'], ['book', 'Bücher'], ['film', 'Filme'], ['series', 'Serien']];
    let art = '';
    const zeig = () => {
        const q = kt($('#chq').value),
          m = l.filter((x) => (!art || x.type === art) && (!q || kt(x.title + ' ' + (x.titleEn || '') + ' ' + (x.author || '')).includes(q))).slice(0, 40);
        $('#chtl').innerHTML = HTML(m.map((x) => `<button data-a="chcard" data-v="${esc(x.id)}">${cover(x)}<span><strong>${tt(x)}</strong><span class="mut sm">${x.author ? esc(x.author) : KD[x.type].one}</span></span></button>`).join('') || '<p class="mut" style="padding:14px 0">Nichts gefunden.</p>');
        $('#chtl').scrollTop = 0;
      };
    sheet(`<h2>Titel schicken</h2><input id="chq" type="search" autocomplete="off" placeholder="In deinen Titeln suchen" aria-label="In deinen Titeln suchen" style="margin:14px 0 8px"><div id="cha0" class="chips" role="group" aria-label="Nach Art filtern">${arten.map(([k, t]) => `<button class="chip" data-k="${k}" aria-pressed="${!k}">${t}</button>`).join('')}</div><div id="chtl" class="chtl"></div>`);
    zeig();
    $('#chq').addEventListener('input', zeig);
    $('#cha0').addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      art = b.dataset.k;
      for (const c of $('#cha0').children) c.setAttribute('aria-pressed', c === b);
      zeig();
    });
  }
  /* Nachricht nach links wischen: Sie rückt zur Seite, daneben erscheint der Kreis zum Bestätigen.
     Ein Tipp daneben oder Wischen nach rechts schließt ihn. Während des Wischens bleibt der Baum unverändert, sonst bricht iOS ab. */
  let chHalt = 0;
  {
    let w = null;
    const zeig = (id) => {
        const c = chatId() && chGet(chatId());
        if (!c || c.w === id) return;
        c.w = id;
        for (const e of $('#chl')?.querySelectorAll('[data-w]') || []) e.classList.toggle('auf', e.dataset.w === id);
        /* Vergleichsstand vergessen, damit das nächste Zeichnen die offene Nachricht kennt */
        if ($('#chl')) $('#chl')._h = '';
      },
      los = (e) => {
        e.style.transition = e.style.transform = '';
        e.classList.remove('zieh');
      },
      an = (x, y, t) => {
        const e = t.closest?.('#chl [data-w]');
        if (w?.on) los(w.e);
        w = null;
        const c = chatId() && chGet(chatId());
        if (c?.w && !t.closest?.('.wk')) {
          zeig('');
          /* neben den Kreis getippt: nur schließen */
          halt();
        }
        if (e && !t.closest('.wk')) {
          w = { e, x, y, on: false, d: 0 };
          chHalt = Date.now();
        }
      },
      /* der Tipp, der nur schließt oder das Wischen beendet, öffnet nichts */
      halt = () => {
        const h = (ev) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        addEventListener('click', h, { capture: true, once: true });
        setTimeout(() => removeEventListener('click', h, { capture: true }), 420);
      },
      zieh = (x, y) => {
        if (!w) return;
        const dx = x - w.x,
          dy = y - w.y;
        if (!w.on) {
          if (Math.abs(dy) > 12 || dx > 12) return (w = null);
          if (dx > -10 || -dx < 1.5 * Math.abs(dy)) return;
          w.on = true;
          w.e.classList.add('zieh');
        }
        w.d = Math.min(0, dx);
        w.e.style.transition = 'none';
        w.e.style.transform = `translateX(${Math.max(-56, w.d) + Math.min(0, w.d + 56) * 0.2}px)`;
      },
      ab = () => {
        chHalt = 0;
        if (!w) return;
        const { e, on, d } = w;
        w = null;
        if (!on) return;
        los(e);
        halt();
        if (d < -34) {
          zeig(e.dataset.w);
          navigator.vibrate?.(8);
        }
      };
    document.addEventListener('touchstart', (ev) => (ev.touches.length > 1 ? (w = null) : an(ev.touches[0].clientX, ev.touches[0].clientY, ev.target)), { passive: true });
    document.addEventListener('touchmove', (ev) => zieh(ev.touches[0].clientX, ev.touches[0].clientY), { passive: true });
    document.addEventListener('touchend', ab, { passive: true });
    document.addEventListener('touchcancel', () => {
      if (w) los(w.e);
      w = null;
      chHalt = 0;
    }, { passive: true });
  }
  /* Zweimal auf eine Nachricht des anderen tippen gibt ihr ein Herz oder nimmt es zurück. Ein einzelner Tipp wartet deshalb
     dort einen Moment, bevor er etwas öffnet. Eigene Nachrichten und Knöpfe in der Karte reagieren sofort. */
  {
    let vor = '',
      um = 0,
      warte = 0;
    document.addEventListener(
      'click',
      (e) => {
        const n = e.target.closest?.('#chl [data-w]'),
          id = n?.dataset.w,
          c = id && chGet(chatId()),
          m = c?.list?.find((m) => m.id === id);
        if (!m || m.me || m.lk === undefined || !e.detail || e.target.closest('.wk,.btn')) return;
        const b = e.target.closest('[data-a]'),
          t = performance.now(),
          zwei = vor === id && t - um < 340;
        clearTimeout(warte);
        vor = zwei ? '' : id;
        um = t;
        e.stopPropagation();
        if (zwei) return A.chlike(id);
        if (!b) return;
        const ort = chatId();
        warte = setTimeout(() => chatId() === ort && A[b.dataset.a]?.(b.dataset.v, b), 340);
      },
      true,
    );
  }
  /* Tastatur offen: Das Gespräch nimmt genau den sichtbaren Bereich ein */
  function chFit() {
    const e = $('#cha'),
      v = window.visualViewport;
    if (!e || !v) return;
    const zu = innerHeight - v.height > 120,
      l = $('#chl'),
      rest = l.scrollHeight - l.scrollTop - l.clientHeight;
    e.classList.toggle('kb', zu);
    e.style.top = zu ? v.offsetTop + 'px' : '';
    e.style.height = zu ? v.height + 'px' : '';
    if (rest < 90 || zu !== chFit.zu) l.scrollTop = l.scrollHeight;
    chFit.zu = zu;
  }
  for (const t of ['resize', 'scroll']) window.visualViewport?.addEventListener(t, chFit);
  document.addEventListener(
    'submit',
    (e) => {
      if (!/^(chf|awf|mif|mjf)$/.test(e.target.id)) return;
      e.preventDefault();
      e.stopPropagation();
      e.target.id === 'chf' ? chWrite() : e.target.id === 'mif' ? miSend() : e.target.id === 'mjf' ? mjSend() : awSend();
    },
    true,
  );
  document.addEventListener('input', (e) => {
    if (!/^(cht|awt|mit|mjt)$/.test(e.target.id)) return;
    grown(e.target);
    if (e.target.id === 'cht') S.cd[chatId()] = e.target.value;
    if (e.target.id === 'mjt') S.mjt[curItem().id] = e.target.value;
  });
  /* Senden darf die Tastatur nicht schließen. Am Rechner sendet Enter, mit Umschalttaste gibt es eine neue Zeile. */
  document.addEventListener('pointerdown', (e) => e.target.closest('.ein .sw') && e.preventDefault());
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing || !/^(cht|awt|mit|mjt)$/.test(e.target.id) || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    e.preventDefault();
    e.target.form.requestSubmit();
  });
  setInterval(() => {
    if (document.hidden) return;
    if (chatId()) chLoad();
    if (Date.now() - chatsAt > (route() === 'nachrichten' ? 6e3 : 3e4) && S.chats !== null && !S.view) loadChats();
  }, 4000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    chLoad();
    if (Date.now() - chatsAt > 5e3 && S.chats !== null) loadChats();
  });

  let feedAt = 0;
  async function loadFeed() {
    if (!Store.cloud || !Store.user || !S.ready) return;
    feedAt = Date.now();
    const u = Store.user.id;
    try {
      const l = await Store.feed(),
        n =
          l &&
          l
            .filter((r) => r?.from && !isNaN(new Date(r.at)) && (r.kind === 'many' || r.card?.title))
            .map((r) => ({
              kind: ['many', 'rev', 'rate'].includes(r.kind) ? r.kind : 'done',
              n: +r.n || 0,
              from: String(r.from),
              name: String(r.name || 'Ohne Namen').slice(0, 40),
              at: String(r.at),
              me: r.me === true,
              ...(r.key && Number.isInteger(r.likes)
                ? {
                    key: String(r.key),
                    likes: Math.max(0, r.likes),
                    liked: r.liked === true,
                    by: r.me === true && Array.isArray(r.by) ? r.by.map((n) => String(n || 'Ohne Namen').slice(0, 40)) : [],
                    hat: r.me === true ? String(r.like_at || '') : '',
                    ...(Number.isInteger(r.replies)
                      ? {
                          rn: Math.max(0, r.replies),
                          last: r.last?.text ? { me: r.last.me === true, name: String(r.last.name || 'Ohne Namen').slice(0, 40), t: rvClean(String(r.last.text)) } : null,
                          rat: String(r.reply_at || ''),
                        }
                      : {}),
                  }
                : {}),
              ...(r.kind === 'many'
                ? {
                    /* Titel des Blocks (ab SQL zu Update 82): x Karte, r Sterne, k Kennung bei eigenen */
                    ...(Array.isArray(r.items) && r.items.length
                      ? {
                          xs: r.items
                            .filter((c) => c?.title)
                            .slice(0, 20)
                            .map((c) => ({
                              x: strip2({ ...safeCard(c), isbn: /^[\dX]{10,13}$/.test(c.isbn || '') ? c.isbn : undefined }),
                              r: Math.max(0, Math.min(5, +c.rating || 0)),
                              ...(r.me === true && c.key ? { k: String(c.key) } : {}),
                            })),
                        }
                      : {}),
                  }
                : {
                    x: strip2({ ...safeCard(r.card), isbn: /^[\dX]{10,13}$/.test(r.card.isbn || '') ? r.card.isbn : undefined }),
                    rating: Math.max(0, Math.min(5, +r.card.rating || 0)),
                    t: typeof r.text === 'string' ? rvClean(r.text).slice(0, 300) : '',
                    spoiler: r.spoiler === true,
                  }),
            }));
      if (Store.user?.id !== u) return;
      delete S.err.feed;
      /* gerade wird ein Herz gespeichert: Diese Antwort kennt es vielleicht noch nicht */
      if (Object.keys(heartQ).length) {
        feedAt = 0;
        return;
      }
      if (S.feed !== undefined && JSON.stringify(n) === JSON.stringify(S.feed)) return;
      S.feed = n;
      if (n?.some((e) => e.rn != null)) S.re = true;
      frSave();
    } catch (e) {
      if (S.feed) return;
      S.err.feed = netErr(e);
    }
    route() === 'freunde' ? soft() : navDot();
  }
  /* Freunde nebeneinander, vorn das Plus zum Einladen */
  const friendRow = () =>
    `<div class="fro" role="group" aria-label="Deine Freunde"><button data-a="go" data-v="freundesliste"><span class="pl">${ico('plus')}</span><span class="n mut">Einladen</span></button>${S.friends.map((f) => `<button data-a="friend" data-v="${esc(f.id)}">${avatar(f.name, '', f.id)}<span class="n">${esc(f.name)}</span></button>`).join('')}</div>`;
  /* einladen und Einladung einlösen, auf der eigenen Seite steht die erste Überschrift schon oben */
  const inviteBlock = (page) =>
    `<section${page ? '' : ' class="sec"'}>${page ? '' : '<h2>Freunde einladen</h2>'}<p style="margin:8px 0 16px">Wer den Link öffnet und sich anmeldet, ist mit dir befreundet. Der Link gilt 14 Tage, auch für mehrere Personen. Deine Notizen, Zitate und verborgenen Titel sieht niemand.</p>${S.inv ? `<input id="invl" readonly value="${esc(inviteUrl(S.inv))}" aria-label="Einladungslink"><div class="two" style="margin-top:12px"><button class="btn" data-a="share">Link teilen</button><button class="btn s" data-a="inv">Neuer Link</button></div>` : `<button class="btn w" data-a="inv"${S.busy.inv ? ' disabled' : ''}>Einladungslink erstellen</button>`}</section>
  <section class="sec"><h2>Einladung einlösen</h2><p style="margin:8px 0 16px">Du hast einen Link bekommen, aber ihr seht euch hier nicht? Füge ihn ein, dann seid ihr verbunden.</p><form id="af"><input id="a-link" autocomplete="off" autocapitalize="off" placeholder="Einladungslink" aria-label="Einladungslink"><button class="btn s w" style="margin-top:12px">Einlösen</button></form></section>${S.friends?.length && S.showfr !== null ? `<p class="mut sm" style="margin-top:34px">${S.showfr ? 'Freunde deiner Freunde sehen deinen Namen und können dich anfragen.' : 'Freunde deiner Freunde sehen dich nicht.'} <button data-a="go" data-v="m-konto" style="min-height:32px;text-decoration:underline;text-underline-offset:3px">Ändern</button></p>` : ''}`;
  V.freunde = () => {
    const fs = S.friends,
      f = S.fr && fs?.find((f) => f.id === S.fr);
    if (f && S.fa) return friendAll(f);
    if (f && S.ff) return fofView(f);
    if (f)
      return `<div class="top"><button class="ic" data-a="fback" aria-label="Zurück">${ico('back')}</button>${avatar(f.name, 'l', f.id)}<h1>${esc(f.name)}</h1>${S.chats ? `<button class="ic nk" data-a="go" data-v="chat-${esc(f.id)}" aria-label="Nachricht an ${esc(f.name)}">${ico('talk')}</button>` : ''}</div><p class="num" style="font-weight:600;margin-bottom:26px">${yearLine(f)}</p>${fofRow(f)}
  ${f.now.length ? `<section><h2>Gerade dabei</h2>${KS.map((k) => nowList(f, k)).join('')}</section>` : ''}
  ${
    KS.map((k) => {
      if (k === 'book') return friendShelf(f);
      const l = f.done.map((x, i) => ({ x, i })).filter((e) => e.x.type === k);
      return l.length
        ? `<section class="sec"><h2>Zuletzt ${k === 'film' ? 'gesehene Filme' : 'gesehene Serien'}</h2><div class="grid" style="margin-top:0">${l
            .slice(0, 12)
            .map((e) => fcard(e.x, e.i, 'fdone'))
            .join(
              '',
            )}</div>${f.count ? `<p style="margin-top:20px"><button class="btn s w" data-a="fall" data-v="${k}">Alle anzeigen</button></p>` : ''}</section>`
        : '';
    }).join('') || (f.now.length ? '' : '<p class="empty">Hier ist noch nichts zu sehen.</p>')
  }
  <p class="sec">${S.del === 'freund' ? `<span class="lab">${esc(f.name)} entfernen? Ihr seht euch dann gegenseitig nicht mehr.${S.chats ? ' Eure Nachrichten werden gelöscht.' : ''}</span><span class="two"><button class="btn" data-a="unf">Entfernen</button><button class="btn s" data-a="del0">Behalten</button></span>` : '<button class="mut" data-a="askunf" style="min-height:44px;text-decoration:underline;text-underline-offset:3px">Aus deinen Freunden entfernen</button>'}</p>${S.del === 'freund' || !S.bl ? '' : `<p>${meldLink(f.id, 'mut')}</p>`}`;
    return `<div class="top"><h1>Freunde</h1>${chatBtn()}</div>${fs?.length ? friendRow() : ''}
  ${fs?.length ? pushKarte() : ''}${reqView()}${recView()}${
    fs?.length
      ? S.feed === null
        ? inviteBlock()
        : feedView()
      : Store.cloud && !fs && !S.err.fr
        ? `<div class="fro sko" aria-hidden="true">${'<span></span>'.repeat(5)}</div>${skel()}`
        : (S.err.fr
            ? `<p class="note">${esc(TX(S.err.fr))}</p>`
            : '<p class="empty" style="padding:24px 0">Noch ist niemand dabei. Verschicke einen Einladungslink, dann seht ihr gegenseitig euren Fortschritt.</p>') + inviteBlock()
  }`;
  };
  V.freundesliste = () =>
    `<div class="top"><button class="ic" data-a="up" data-v="freunde" aria-label="Zurück">${ico('back')}</button><h1>Freunde einladen</h1></div>${inviteBlock(1)}`;
  /* Hinweis für Safari am iPhone und iPad: So kommt Stapel auf den Home-Bildschirm */
  const UA = navigator.userAgent,
    ios = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1),
    safari = /Version\/\d.*Safari\//.test(UA) && !/CriOS|FxiOS|EdgiOS|OPT\/|OPiOS|GSA\/|DuckDuckGo/.test(UA),
    android = /Android/.test(UA),
    canHome = () => !NATIV && (ios || android) && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches;
  /* Anleitung für beide Systeme. Vorgewählt ist das eigene, umschalten tauscht nur die Schritte aus. */
  const osNow = () => S.os || (android ? 'and' : 'ios');
  const homeSteps = () => {
    const o = osNow();
    return `<div class="hs">${segs(
      'os',
      [
        ['ios', 'iPhone'],
        ['and', 'Android'],
      ],
      o,
      'System',
      'k',
    )}${
      o === 'and'
        ? `${S.bip ? '<button class="btn w" data-a="install">Stapel jetzt installieren</button><p class="mut sm" style="margin:16px 0 0">Oder von Hand:</p>' : ''}${android && !/Chrome\//.test(UA) ? '<p>Öffne diese Seite zuerst in Chrome.</p>' : ''}<ol class="steps"><li>Tippe in Chrome oben rechts auf <b>⋮</b>.</li><li>Tippe ganz unten im Menü auf <b>Installieren</b>. Bei älteren Versionen heißt es <b>Zum Startbildschirm hinzufügen</b>.</li><li>Wähle die obere Möglichkeit, <b>Diese App installieren</b>, nicht „Verknüpfung erstellen“. Danach öffnest du Stapel über das neue Symbol.</li></ol>`
        : `${ios && !safari ? '<p>Öffne diese Seite zuerst in Safari.</p>' : ''}<ol class="steps"><li>Tippe in Safari auf ${ico('share')} <b>Teilen</b>. Siehst du das Symbol nicht, tippe erst auf <b>•••</b>.</li><li>Wähle <b>Zum Home-Bildschirm</b>. Steht es nicht da, scrolle nach unten oder tippe auf <b>Mehr</b>.</li><li>Tippe auf <b>Hinzufügen</b>, öffne Stapel über das neue Symbol und melde dich dort einmal an.</li></ol>`
    }</div>`;
  };
  /* Chrome auf Android bietet die Installation selbst an, dann reicht ein Knopf */
  addEventListener('beforeinstallprompt', (e) => {
    if (!android) return;
    e.preventDefault();
    S.bip = e;
    document.querySelectorAll('.hs').forEach((h) => (h.outerHTML = HTML(homeSteps())));
  });
  addEventListener('appinstalled', () => {
    S.bip = null;
    S.homeOff = true;
    homeBar();
  });
  const homeLogin = () =>
    !canHome() || (S.auth === 'up' && !pendingInvite)
      ? ''
      : `<aside class="home in"><strong>Stapel als App nutzen</strong>${pendingInvite ? '<p>Leg zuerst hier dein Konto an oder melde dich an, damit die Einladung zählt. Danach zeigen wir dir, wie Stapel auf den Home-Bildschirm kommt.</p>' : homeSteps()}</aside>`;
  function homeBar() {
    let off = S.homeOff;
    try {
      off ||= localStorage.getItem('stapel-home') === 'aus';
    } catch {}
    const show = S.ready && !S.view && canHome() && !off && /^(regal|entdecken|freunde|statistik)$/.test(route()),
      e = $('#home');
    document.body.classList.toggle('hb', show);
    if (!show) return e?.remove();
    if (e && e.dataset.o === String(!!S.homeOpen)) return;
    e?.remove();
    document.body.insertAdjacentHTML(
      'beforeend',
      HTML(
        `<aside id="home" class="home" data-o="${!!S.homeOpen}"><div class="hh"><img src="icons/logo-180.png" alt=""><span><strong>Stapel als App</strong><span class="sm">Leg dir Stapel auf den Home-Bildschirm.</span></span><button class="ic" data-a="homex" aria-label="Hinweis schließen">${ico('x')}</button></div>${S.homeOpen ? homeSteps() : '<button class="btn w" data-a="homeo">So geht’s</button>'}</aside>`,
      ),
    );
  }
  /* Direkt nach dem Anlegen des Kontos: So wird Stapel zur App. Bleibt stehen, bis man weitertippt, auch nach dem Bestätigen der E-Mail. */
  const isNew = () => {
    try {
      return canHome() && localStorage.getItem('stapel-neu') === '1';
    } catch {}
    return false;
  };
  const startView = () =>
    `<div class="login start"><img src="icons/logo-180.png" alt="" width="76" height="76"><h2>Mach Stapel zur App</h2><p class="lgt">Dein Konto ist angelegt. Leg dir Stapel jetzt auf den Home-Bildschirm, dann öffnet es sich wie jede andere App.</p>${homeSteps()}<button class="btn s w" data-a="startok">Später, weiter zu Stapel</button></div>`;
  /* Anmeldung */
  const uline = (a, t, m = 6) =>
    `<p style="margin-top:${m}px;text-align:center"><button type="button" data-a="${a}" style="min-height:44px;text-decoration:underline;text-underline-offset:3px">${t}</button></p>`;
  const langLine = () => uline('lang2', KEEP(LG ? 'Deutsch' : 'English'), 0);
  /* Hinweis hinter einem kleinen i. Aufgeklappt wird ohne Neuzeichnen, damit Getipptes stehen bleibt. */
  const labI = (f, l, name) =>
    `<div class="labi"><label class="lab" for="${f}">${l}</label><button type="button" data-a="labi" aria-expanded="false" aria-controls="${f}-i" aria-label="${name}">${ico('info')}</button></div>`;
  const labT = (f, t) => `<p class="labt mut" id="${f}-i" hidden>${t}</p>`;
  const apfel = () =>
    /iPhone|iPad|Macintosh/.test(navigator.userAgent)
      ? ' Hast du deine Mail beim Anlegen verborgen, steht die Adresse in den Einstellungen von iPhone oder Mac unter deinem Namen, „iCloud“, „E-Mail-Adresse verbergen“.'
      : '';
  const pwView = () => {
    const err = S.err.auth ? `<p class="note" style="margin:0">${esc(TX(S.err.auth))}</p>` : '',
      btn = (t) => `<button class="btn w"${S.busy.auth ? ' disabled' : ''}>${S.busy.auth ? 'Einen Moment' : t}</button>`,
      neu =
        '<div><label class="lab" for="p-pw">Neues Passwort</label><input id="p-pw" type="password" minlength="8" autocomplete="new-password" required></div>',
      m = esc(S.pwm || '');
    if (S.auth === 'link')
      return `<div class="login"><h1>Neues Passwort</h1><p class="lgt">Leg fest, womit du dich ab jetzt anmeldest.</p><form id="lnk" class="fl" style="gap:14px">${neu}${err}${btn('Passwort sichern')}</form>${uline('pwlater', 'Später', 14)}</div>`;
    if (S.auth === 'code')
      return `<div class="login"><h1>Code eingeben</h1><p class="lgt">Gibt es zu <b>${m}</b> ein Konto, ist dort gleich ein Code. Sieh auch im Spam-Ordner nach.</p><form id="cf" class="fl" style="gap:14px"><input type="email" autocomplete="username" value="${m}" hidden><div>${labI('p-code', 'Code aus der Mail', 'Kein Code angekommen?')}<input id="p-code" inputmode="numeric" autocomplete="one-time-code" maxlength="12" required>${labT('p-code', `Kein Code da? Dann läuft dein Konto vielleicht über eine andere Adresse.${apfel()} <button type="button" data-a="pwmail">Andere Adresse probieren</button>`)}</div>${neu}${err}${btn('Passwort sichern')}</form>${uline('pwmail', 'Neuen Code anfordern', 14)}${uline('pwback', 'Zurück zur Anmeldung', 0)}</div>`;
    return `<div class="login"><h1>Passwort vergessen</h1><p class="lgt">Du bekommst einen Code per Mail und legst damit ein neues Passwort fest.</p><form id="pf" class="fl" style="gap:14px"><div>${labI('p-mail', 'E-Mail', 'Welche Adresse?')}<input id="p-mail" type="email" autocomplete="username" value="${m}" required>${labT('p-mail', `Nimm die Adresse, mit der du dein Konto angelegt hast.${apfel()}`)}</div>${err}${btn('Code anfordern')}</form>${uline('pwback', 'Zurück zur Anmeldung', 14)}</div>`;
  };
  const loginView = () => {
    if (S.auth === 'info')
      return `<div class="top"><button class="ic" data-a="infoback" aria-label="Zurück">${ico('back')}</button><h1>${S.info === 'rg' ? 'Regeln' : 'Kontakt und Datenschutz'}</h1></div><div style="max-width:600px">${dsView(S.info)}</div>`;
    if (/^(pw|code|link)$/.test(S.auth)) return pwView();
    const up = S.auth === 'up';
    return `<div class="login"><h1>Stapel</h1><p class="lgt">${pendingInvite ? 'Du bist eingeladen. Leg ein Konto an oder melde dich an, dann seid ihr verbunden.' : 'Deine Bücher, Filme und Serien an einem Ort.'}</p>
  <form id="lf" class="fl" style="gap:14px">${up ? '<div><label class="lab" for="l-name">Dein Name</label><input id="l-name" autocomplete="name" maxlength="40" value="' + esc(S.lfv?.n) + '" required></div>' : ''}<div><label class="lab" for="l-mail">E-Mail</label><input id="l-mail" type="email" autocomplete="username" value="${esc(S.lfv?.m)}" required></div><div><label class="lab" for="l-pw">Passwort</label><input id="l-pw" type="password" minlength="8" autocomplete="${up ? 'new-password' : 'current-password'}" required></div>${S.err.auth ? `<p class="note" style="margin:0">${esc(TX(S.err.auth))}</p>` : ''}<button class="btn w"${S.busy.auth ? ' disabled' : ''}>${S.busy.auth ? 'Einen Moment' : up ? 'Konto anlegen' : 'Anmelden'}</button></form>${up ? uline('info', 'Mit deinem Konto stimmst du den Regeln zu', 12).replace('data-a="info"', 'data-a="info" data-v="rg"').replace('<button', '<button class="mut sm"') : uline('pwmail', 'Passwort vergessen?', 14)}<p style="margin-top:0;text-align:center"><button data-a="authsw" style="min-height:44px;text-decoration:underline;text-underline-offset:3px">${up ? 'Ich habe schon ein Konto' : 'Neues Konto anlegen'}</button></p>${langLine()}${uline('info', 'Kontakt und Datenschutz', 0)}${homeLogin()}</div>`;
  };
  V.zitate = () => {
    const l = list().filter((x) => x.quotes?.length);
    return `<div class="top"><button class="ic" data-a="up" data-v="mehr" aria-label="Zurück">${ico('back')}</button><h1>Zitate</h1></div>${
      l.length
        ? l
            .map(
              (x) =>
                `<section class="sec" style="--a:${tone(x)}"><button data-a="go" data-v="t-${x.id}" style="margin-bottom:12px;min-height:44px"><h2>${tt(x)}</h2><span class="mut sm">${esc(x.author)}</span></button>${x.quotes
                  .map((q, i) => {
                    const me = x.id + ':' + i;
                    return `<blockquote><button class="qt" data-a="go" data-v="t-${x.id}">${zit(q.t)}</button><footer><span>${q.p ? 'Seite ' + nf(q.p) : ''}</span><span>${S.qx === me ? '' : `<button data-a="zteil" data-v="${me}">Teilen</button>`}<button data-a="qdel" data-v="${me}">${S.qx === me ? 'Wirklich löschen?' : 'Löschen'}</button></span></footer></blockquote>`;
                  })
                  .join('')}</section>`,
            )
            .join('')
        : '<p class="empty">Zitate fügst du auf der Seite eines Titels hinzu. Hier findest du sie alle wieder.</p>'
    }`;
  };
  function editForm(x, id, draft) {
    const f = { ...x, ...(S.form || {}) },
      film = x.type !== 'book',
      ser = x.type === 'series';
    const inp = (k, l, a = '') =>
        `<div><label class="lab" for="e-${k}">${l}</label><input id="e-${k}" name="${k}" value="${esc(f[k] || '')}" ${a}></div>`,
      n = 'type="number" inputmode="numeric" min="0"';
    return `<div class="top"><button class="ic" data-a="noedit" aria-label="Abbrechen">${ico('x')}</button><h2>${draft && !x.title ? { book: 'Neues Buch', film: 'Neuer Film', series: 'Neue Serie' }[x.type] : 'Bearbeiten'}</h2></div>
  <form id="ef" class="fl" style="max-width:560px">${inp('title', 'Deutscher Titel', 'required')}${inp('titleEn', 'Englischer Titel')}${inp('author', KD[x.type].by)}
  <div class="two">${inp('year', 'Jahr', n + ' max="2100"')}<div><label class="lab" for="e-genre">Genre</label><select id="e-genre" name="genre"><option value="">Offen</option>${[...new Set([...G[x.type], f.genre].filter(Boolean))].map((g) => `<option value="${esc(g)}"${g === f.genre ? ' selected' : ''}>${esc(TX(g))}</option>`).join('')}</select></div></div>
  <div class="two">${film ? '' : inp('pages', 'Seiten', n)}${ser ? inp('seasons', 'Staffeln', n) + inp('episodes', 'Folgen insgesamt', n) : ''}${film ? inp('minutes', ser ? 'Minuten pro Folge' : 'Länge in Minuten', n) : ''}</div>
  <div><label class="lab" for="e-summary">Inhalt</label><textarea id="e-summary" name="summary">${esc(foreign(f) ? '' : f.summary)}</textarea></div>
  <button class="btn w">${draft ? 'Weiter' : 'Speichern'}</button></form>`;
  }

  /* Statistik */
  const METR = {
    pages: ['Seiten', (x) => (x.type === 'book' ? pgs(x) : 0)],
    books: ['Bücher', (x) => (x.type === 'book' ? 1 : 0)],
    films: ['Filme', (x) => (x.type === 'film' ? 1 : 0)],
    series: ['Serien', (x) => (x.type === 'series' ? 1 : 0)],
  };
  /* Pastellfarben nach Rang über alle Jahre, damit ein Genre seine Farbe behält. Der Name steht immer daneben. */
  const genreTop = (kind) => {
    const m = {};
    for (const x of list()) if (x.type === kind && x.status === 'done' && x.genre) m[x.genre] = (m[x.genre] || 0) + 1;
    return Object.keys(m)
      .sort((a, b) => m[b] - m[a] || a.localeCompare(b))
      .slice(0, 8);
  };
  const pas = (top, g) => `var(--p${top.indexOf(g) + 1})`;
  V.statistik = () => {
    const done = list().filter((x) => x.status === 'done'),
      Y = new Date().getFullYear(),
      years = [...new Set([String(Y), ...done.map((x) => x.finished?.slice(0, 4)).filter(Boolean)])].sort().reverse();
    const all = S.year === 'all',
      P = all ? done : done.filter((x) => x.finished?.startsWith(S.year)),
      [lab, fn] = METR[S.metric],
      sum = (a, f) => a.reduce((s, x) => s + f(x), 0),
      /* bei Filmen und Serien ist nur das Jahr bekannt, also Balken je Jahr statt je Monat */
      screen = S.metric === 'films' || S.metric === 'series',
      byY = all || screen;
    let keys, names, key;
    if (byY) {
      const ys = years.slice(0, 12).reverse();
      keys = ys;
      names = ys.map((y) => "'" + y.slice(2));
      key = (x) => x.finished?.slice(0, 4);
    } else {
      keys = MON.map((_, i) => pad(i + 1));
      names = MON.map((m) => m[0]);
      key = (x) => x.finished.slice(5, 7);
    }
    const vals = keys.map((k) =>
        sum(
          (byY ? done : P).filter((x) => key(x) === k),
          fn,
        ),
      ),
      mx = Math.max(...vals, 1),
      tot = sum(P, fn),
      b = byY && !all ? null : S.bar != null && S.bar < keys.length ? S.bar : null,
      on = byY && !all ? keys.indexOf(S.year) : b;
    let sub = '';
    if (b != null) sub = all ? keys[b] : MON[b] + ' ' + S.year;
    else if (screen && !all) sub = 'im Jahr ' + S.year;
    else if (!all) {
      const py = String(S.year - 1),
        cut = +S.year === Y ? today().slice(5) : '12-31',
        pv = sum(
          done.filter((x) => x.finished?.startsWith(py) && x.finished.slice(5) <= cut),
          fn,
        ),
        df = tot - pv;
      sub = pv
        ? `${df >= 0 ? '+' : '−'}${nf(Math.abs(df))} gegenüber ${py}${+S.year === Y ? ' zur gleichen Zeit' : ''}`
        : 'im Jahr ' + S.year;
    } else sub = 'insgesamt';
    const bk = P.filter((x) => x.type === 'book'),
      fm = P.filter((x) => x.type === 'film'),
      sr = P.filter((x) => x.type === 'series'),
      au = bk.filter((x) => x.format === 'audio'),
      rd = bk.filter((x) => x.format !== 'audio'),
      avg = (a) => {
        a = a.filter((x) => x.rating);
        return a.length ? sum(a, (x) => x.rating) / a.length : 0;
      };
    const days =
        +S.year === Y
          ? Math.max(1, Math.floor((Date.now() - new Date(Y, 0, 1)) / 864e5) + 1)
          : new Date(S.year, 1, 29).getMonth() === 1
            ? 366
            : 365,
      pages = sum(bk, pgs),
      long = [...bk].sort((a, c) => pgs(c) - pgs(a))[0],
      best = [...P]
        .filter((x) => x.rating)
        .sort((a, c) => c.rating - a.rating || (c.finished || '').localeCompare(a.finished || ''))[0];
    const qn = list().filter((x) => x.status === 'quit' && (all || x.quit?.startsWith(S.year))).length,
      spr = SPR.map(([k, l]) => [l, P.filter((x) => x.lang === k).length])
        .filter((e) => e[1])
        .sort((a, b) => b[1] - a[1]),
      gy = goalYear(),
      has2 = GKS.some((k) => goal(gy, k)),
      sz = !!goal(gy, 'pages');
    const kv = (l, v) => `<div class="kv"><span class="mut">${l}</span><b class="num">${v}</b></div>`,
      kl = (l, x, v) =>
        `<button class="kv" data-a="go" data-v="t-${x.id}"><span class="mut">${l}</span><b>${tt(x)}${v ? `<span class="mut num" style="font-weight:400">, ${v}</span>` : ''}</b></button>`;
    const gp = { book: bk, film: fm, series: sr }[S.gk],
      grp = (f) => {
        const m = {};
        for (const x of gp) {
          const g = f(x);
          if (g) (m[g] ??= []).push(x);
        }
        return Object.entries(m)
          .map(([g, a]) => ({ g, n: a.length, r: avg(a), rn: a.filter((x) => x.rating).length }))
          .sort((a, c) => c.n - a.n || c.r - a.r);
      };
    const gs = grp((x) => x.genre),
      as = grp((x) => x.author).slice(0, 5),
      gb = [...gs].filter((g) => g.rn > 1).sort((a, c) => c.r - a.r)[0],
      gm = gs[0]?.n || 1;
    /* Balken in halben Schritten, mit Viertelsternen doppelt so fein */
    const st = gp.some((x) => (x.rating * 2) % 1) ? 4 : 2,
      rs = Array.from({ length: 5 * st }, (_, i) => gp.filter((x) => Math.round(x.rating * st) === i + 1).length),
      rm = Math.max(...rs, 1),
      no = done.filter((x) => !x.finished).length,
      np = bk.filter((x) => !pgs(x)).length,
      ng = gp.filter((x) => !x.genre).length;
    const hint = [
      !all && no && `${no} Titel ohne Datum zählen nur unter Gesamt.`,
      np && `${np === 1 ? 'Bei 1 Buch fehlt' : `Bei ${np} Büchern fehlt`} die Seitenzahl.`,
    ]
      .filter(Boolean)
      .join(' ');
    const one = { books: 'Buch', films: 'Film', series: 'Serie' }[S.metric],
      hv = b != null ? vals[b] : tot,
      hl = (hv === 1 && one) || lab;
    const gl = genreTop(S.gk);
    const zg =
      S.ge
        ? `<section class="sec">${goalHead(gy)}<form id="gf" class="fl" style="gap:14px"><div><span class="lab" id="gzl">Beim Lesen zählen</span><div class="seg" role="group" aria-labelledby="gzl">${[['book', 'Bücher'], ['pages', 'Seiten']].map(([k, t]) => `<button type="button" data-a="gz" data-v="${k}" aria-pressed="${(k === 'pages') === sz}">${t}</button>`).join('')}</div></div><div class="two" style="grid-template-columns:repeat(3,minmax(0,1fr))">${GKS.map((k) => `<div${k === (sz ? 'book' : 'pages') ? ' hidden' : ''}><label class="lab" for="g-${k}">${k === 'pages' ? 'Seiten' : KD[k].many}</label><input id="g-${k}" type="number" inputmode="numeric" min="0" max="${k === 'pages' ? 99999 : 999}" value="${goal(gy, k) || ''}"></div>`).join('')}</div><p class="mut sm" id="gzh"${sz ? '' : ' hidden'}>Es zählen die Seiten der Bücher, die du beendet hast.</p><button class="btn w">Ziel sichern</button></form></section>`
        : has2
          ? `<section class="sec">${goalHead(gy)}${GKS.filter((k) => goal(gy, k))
              .map((k) => `<div class="goal num">${goalBar(gy, k)}</div>`)
              .join('')}${+gy === Y && GKS.some((k) => inYear(gy, k) < goal(gy, k)) ? '<p class="mut sm" style="margin:-4px 0 18px">Der Strich zeigt, wo du heute sein müsstest.</p>' : ''}<button class="btn s" data-a="ge">Ziel ändern</button></section>`
          : +gy >= Y
            ? `<section class="sec">${goalHead(gy)}<p class="mut" style="margin:-6px 0 14px">Wie viele Bücher, Filme und Serien nimmst du dir vor?</p><button class="btn s" data-a="ge">Ziel setzen</button></section>`
            : '';
    if (none())
      return `<div class="top" style="margin-bottom:18px"><h1>Statistik</h1></div><div class="beg"><h2>Noch keine Zahlen</h2><p class="mut">Sobald du etwas einträgst, siehst du hier dein Jahr: Seiten, Genres und Bewertungen.</p>${firstBtn}</div>${zg}`;
    const kopf = `<div class="top" style="margin-bottom:18px"><h1 class="hy"><span>Statistik</span> <select id="yr" aria-label="Jahr der Statistik">${['all', ...years].map((y) => `<option value="${y}"${S.year === String(y) ? ' selected' : ''}>${y === 'all' ? 'Gesamt' : y}</option>`).join('')}</select></h1></div><div class="seg skz" role="group" aria-label="Ansicht der Statistik">${[
      ['zahl', 'Zahlen'],
      ['stapel', LG ? KEEP('Stack') : 'Stapel'],
      ['kal', 'Kalender'],
    ]
      .map(([k, t]) => `<button data-a="sk" data-v="${k}" aria-pressed="${S.sk === k}">${t}</button>`)
      .join('')}</div>`;
    if (S.sk === 'kal') return kopf + kalView(years);
    if (S.sk === 'stapel') return kopf + stView();
    return `${kopf}
  <div aria-live="polite"><p style="font-size:18px;font-weight:600">${hl}</p><p class="fig num" data-n="${hv}" data-k="0">${nf(hv)}</p><p class="mut" style="margin-top:8px">${sub}</p></div>
  <div class="bars${on != null && on >= 0 ? ' on' : ''}">${vals
    .map(
      (v, i) =>
        `<button data-a="bar" data-v="${i}" aria-pressed="${on === i}" aria-label="${byY ? keys[i] : MON[i]}: ${nf(v, 2)} ${lab}"><span class="trk"><span class="stk${v ? '' : ' nil'}" style="height:${(v / mx) * 100}%"></span></span>${names[i]}</button>`,
    )
    .join('')}</div>
  <div class="seg" style="margin-top:20px;font-size:14px" role="group" aria-label="Messgröße">${Object.entries(METR)
    .map(
      ([k, [l]]) =>
        `<button data-a="metric" data-v="${k}" aria-pressed="${S.metric === k}">${l}</button>`,
    )
    .join('')}</div>
  ${hint ? `<p class="mut sm" style="margin-top:12px">${hint}</p>` : ''}
  ${((j) => (j ? `<button class="wrap" data-a="recap" data-v="${j}"><span>Dein Jahr ${j} im Rückblick</span>${ico('next')}</button>` : ''))(all ? (done.some((x) => x.finished?.startsWith(rueckJ())) ? rueckJ() : '') : +S.year === Y && rueckJ() !== S.year ? rueckJ() : !all && P.length ? S.year : '')}
  ${zg}
  <div class="cols"><section class="sec"><h2>Auf einen Blick</h2><div class="tiles num">${[
    [bk, 'book'],
    [fm, 'film'],
    [sr, 'series'],
  ]
    .map(([a, k]) => `<p class="k-${k}"><b>${nf(a.length)}</b>${kn(k, a.length)}</p>`)
    .join(
      '',
    )}</div>${qn ? kv('Abgebrochen', nf(qn)) : ''}${spr.map(([l, n]) => kv(l === 'Andere Sprache' ? 'In anderen Sprachen' : 'Auf ' + l, nf(n))).join('')}${!all && pages ? kv('Seiten pro Tag', nf(pages / days, 1)) : ''}${pages ? kv('Seiten pro Buch', nf(pages / Math.max(1, bk.length - np))) : ''}${long && pgs(long) ? kl('Dickstes Buch', long, nf(pgs(long)) + ' Seiten') : ''}${best ? kl('Bestnote', best, nf(best.rating, 2)) : ''}</section>
  <section class="sec"><h2>Gelesen oder gehört</h2>${bk.length ? `<div class="split" role="img" aria-label="${rd.length} gelesen, ${au.length} gehört">${rd.length ? `<i style="flex:${rd.length}"></i>` : ''}${au.length ? `<i class="au" style="flex:${au.length}"></i>` : ''}</div><p style="display:flex;justify-content:space-between;margin-top:10px" class="num"><span><b>${rd.length}</b> gelesen</span><span><b>${au.length}</b> gehört</span></p>${Store.cloud ? `<p class="mut sm prv">${ico('lock')}Nur für dich</p>` : ''}` : '<p class="mut">Noch keine Bücher in diesem Zeitraum.</p>'}</section></div>
  <section class="sec"><div class="seg" role="group" aria-label="Auswertung für" style="max-width:360px;margin-bottom:24px">${KS.map(
    (k) => [k, KD[k].many],
  )
    .map(([k, l]) => `<button data-a="gk" data-v="${k}" aria-pressed="${S.gk === k}">${l}</button>`)
    .join('')}</div>
  <div class="cols"><div><h2>${gs.length ? `Am liebsten ${esc(TX(gs[0].g))}` : 'Genres'}</h2><p class="mut" style="margin:4px 0 18px">${gs.length ? (gb && gb.g !== gs[0].g ? `Beste Note im Schnitt: ${esc(TX(gb.g))} (${nf(gb.r, 1)})` : gb ? `Auch am besten bewertet, im Schnitt ${nf(gb.r, 1)}` : 'Mit mehr Bewertungen wird das genauer.') : 'Noch keine Genres in diesem Zeitraum.'}</p>
  ${gs
    .slice(0, 8)
    .map(
      (g) =>
        `<div class="g"><span>${esc(TX(g.g))}</span><span class="num"><b>${g.n}</b>${g.r ? ` <span class="mut sm">Ø ${nf(g.r, 1)}</span>` : ''}</span><span class="t"><i style="width:${(g.n / gm) * 100}%;background:${pas(gl, g.g)}"></i></span></div>`,
    )
    .join('')}</div>
  <div><h2>Deine Bewertungen</h2><p class="mut" style="margin:4px 0 18px">${avg(gp) ? `Im Schnitt ${nf(avg(gp), 1)} Sterne` : 'Noch nichts bewertet.'}</p><div class="hist num${st > 2 ? ' q' : ''}">${rs.map((n, i) => `<span role="img" aria-label="${nf((i + 1) / st, 2)} Sterne: ${n}">${n || ''}<i style="height:${(n / rm) * 55}%${n ? `;background:${KD[S.gk].c}` : ''}"></i><small>${(i + 1) % st ? (st === 2 ? '½' : '\u00a0') : (i + 1) / st}</small></span>`).join('')}</div>
  ${as.length ? `<h2 style="margin:34px 0 6px">${{ book: 'Meistgelesen', film: 'Regie', series: 'Von wem' }[S.gk]}</h2>${as.map((a) => kv(esc(a.g), `${a.n} ${a.n === 1 ? KD[S.gk].one : KD[S.gk].many}`)).join('')}` : ''}</div></div></section>`;
  };

  /* Lesekalender (ab Update 69), nur Bücher, denn Filme und Serien haben nur ein Jahr. Ohne Monat zeigt er das Jahr in Covern, unter
     „Gesamt“ die Jahre. Im Monat stehen Balken von „Begonnen“ bis „Beendet“, ohne Beginn nur das Cover am letzten Tag. */
  const DAY = 864e5,
    tagNr = (s) => Date.parse(s + 'T00:00:00Z') / DAY,
    ymOf = (y, m) => new Date(Date.UTC(y, m - 1, 1)).toISOString().slice(0, 7);
  const kalAll = () => {
    const t = today();
    return list()
      .filter((x) => x.type === 'book' && ((x.status === 'done' && x.finished) || (x.status === 'now' && x.started && x.started <= t)))
      .map((x) => {
        const fin = x.status === 'done',
          e = fin ? x.finished : t;
        return { x, fin, e, a: x.started && x.started <= e ? x.started : e };
      })
      .filter((o) => !isNaN(tagNr(o.e)) && !isNaN(tagNr(o.a)))
      .sort((p, q) => (p.e < q.e ? -1 : p.e > q.e ? 1 : p.a < q.a ? -1 : 1));
  };
  const kalFach = (l) => `<div class="f">${l.slice(-3).map((o) => cover(o.x)).join('')}</div>`;
  function kalView(years) {
    const l = kalAll();
    if (S.kam) return kalMonat(l);
    const fin = l.filter((o) => o.fin),
      jetzt = today().slice(0, 7);
    if (S.year === 'all') {
      const ys = years.filter((y) => fin.some((o) => o.e.startsWith(y)));
      return ys.length
        ? `<div class="kj">${ys
            .map((y) => {
              const m = fin.filter((o) => o.e.startsWith(y));
              return `<button class="km" data-a="kjahr" data-v="${y}" aria-label="${y}, ${m.length} ${kn('book', m.length)}">${kalFach(m)}<b>${y}<span class="num">${m.length}</span></b></button>`;
            })
            .join('')}</div>`
        : '<p class="empty">Sobald du ein Buch beendest, steht es hier.</p>';
    }
    const J = fin.filter((o) => o.e.startsWith(S.year)),
      ohne = list().filter((x) => x.type === 'book' && x.status === 'done' && !x.finished).length;
    return `<div class="kj">${MON.map((n, i) => {
      const ym = `${S.year}-${pad(i + 1)}`,
        m = J.filter((o) => o.e.startsWith(ym)),
        auf = m.length || l.some((o) => o.a.slice(0, 7) <= ym && o.e.slice(0, 7) >= ym),
        in_ = `${kalFach(m)}<b>${n.slice(0, 3)}<span class="num">${m.length || ''}</span></b>`,
        c = `km${ym === jetzt ? ' j' : ''}${ym > jetzt ? ' z' : ''}`;
      return auf
        ? `<button class="${c}" data-a="kmon" data-v="${ym}" aria-label="${n} ${S.year}, ${m.length} ${kn('book', m.length)}">${in_}</button>`
        : `<div class="${c}">${in_}</div>`;
    }).join('')}</div><p class="mut" style="margin-top:24px">${J.length ? `${J.length} ${kn('book', J.length)} beendet. Tippe auf einen Monat, um die Tage zu sehen.` : `${S.year} noch kein Buch beendet.`}</p>${J.length || !altJ() ? '' : `<p style="margin-top:14px">${altJ().replace('<br>', '')}</p>`}${ohne ? `<p class="mut sm" style="margin-top:8px">${ohne === 1 ? '1 Buch ohne Datum fehlt hier.' : `${ohne} Bücher ohne Datum fehlen hier.`}</p>` : ''}`;
  }
  function kalMonat(l) {
    const ym = S.kam,
      Y = +ym.slice(0, 4),
      M = +ym.slice(5),
      t0 = tagNr(ym + '-01'),
      n = new Date(Date.UTC(Y, M, 0)).getUTCDate(),
      off = (new Date(t0 * DAY).getUTCDay() + 6) % 7,
      hier = tagNr(today()) - t0 + 1,
      ev = l.map((o) => ({ ...o, i: tagNr(o.a) - t0 + 1, j: tagNr(o.e) - t0 + 1 })).filter((o) => o.i <= n && o.j >= 1),
      da = ev.filter((o) => o.fin && o.j <= n),
      noch = ev.filter((o) => !da.includes(o)),
      erst = l.reduce((a, o) => (o.a < a ? o.a : a), today()).slice(0, 7);
    const wo = [];
    for (let w = 0; w * 7 - off + 1 <= n; w++) {
      const d0 = w * 7 - off + 1,
        d1 = d0 + 6,
        bahn = [];
      let zuviel = 0;
      const teile = ev
        .filter((o) => o.i <= d1 && o.j >= d0)
        .map((o) => ({ o, s: Math.max(o.i, d0, 1) - d0, e: Math.min(o.j, d1, n) - d0, end: o.fin && o.j <= Math.min(d1, n) }))
        .sort((p, q) => p.s - q.s || q.e - p.e)
        .filter((p) => {
          let b = bahn.findIndex((z) => z.bis < p.s);
          if (b < 0) {
            if (bahn.length > 2) {
              zuviel++;
              return false;
            }
            b = bahn.push({ bis: -1, h: 30 }) - 1;
          }
          bahn[b].bis = p.e;
          if (p.end) bahn[b].h = 53;
          p.b = b;
          return true;
        });
      const top = (b) => 27 + bahn.slice(0, b).reduce((a, z) => a + z.h, 0);
      wo.push(
        `<div class="kwo" style="height:${top(bahn.length) + (zuviel ? 22 : 0) + (bahn.length ? 6 : 14)}px">${Array.from({ length: 7 }, (_, i) => (d0 + i > 0 && d0 + i <= n ? `<span class="num${d0 + i === hier ? ' h' : ''}"><i>${d0 + i}</i></span>` : '<span></span>')).join('')}${teile
          .map((p) => {
            const { o } = p,
              c = p.e - p.s + 1,
              k = ruecken(o.x, 40, 190),
              balken = o.i < o.j,
              H = bahn[p.b].h;
            return `<button class="kb" data-a="go" data-v="t-${o.x.id}" tabindex="-1" aria-hidden="true" style="left:${((p.s / 7) * 100).toFixed(3)}%;width:${((c / 7) * 100).toFixed(3)}%;top:${top(p.b)}px;height:${H}px">${balken ? `<i class="${o.i >= d0 && o.i > 0 ? 'l' : ''}${o.fin && p.end ? ' r' : ''}${k.art === 'plain' ? ' w' : ''}" style="background:${k.bg};color:${k.ink}${p.end ? `;padding-right:${(100 / c).toFixed(1)}%` : ''}">${c - (p.end ? 1 : 0) > 1 ? tt(o.x) : ''}</i>` : ''}${p.end ? `<em style="width:${(100 / c).toFixed(3)}%">${cover(o.x)}</em>` : ''}</button>`;
          })
          .join('')}${zuviel ? `<u>${`und ${zuviel} weitere${zuviel === 1 ? 's' : ''}`}</u>` : ''}</div>`,
      );
    }
    const zeile = (o, t) => `<button data-a="go" data-v="t-${o.x.id}">${cover(o.x)}<span><b>${tt(o.x)}</b><span class="mut sm num">${t}</span></span>${rat(o.x) ? stars(o.x.rating) : '<span></span>'}</button>`,
      s = da.reduce((a, o) => a + pgs(o.x), 0);
    return `<div class="kh"><h2>${MON[M - 1]} ${Y}</h2><button class="kz" data-a="kzu">Ganzes Jahr</button><button class="ic" data-a="kmon" data-v="${ymOf(Y, M - 1)}" aria-label="Monat davor"${ym <= erst ? ' disabled' : ''}>${ico('back')}</button><button class="ic" data-a="kmon" data-v="${ymOf(Y, M + 1)}" aria-label="Monat danach"${ym >= today().slice(0, 7) ? ' disabled' : ''}>${ico('next')}</button></div>
  <div class="kal"><div class="kwt" aria-hidden="true">${(LG ? 'Mo Tu We Th Fr Sa Su' : 'Mo Di Mi Do Fr Sa So')
    .split(' ')
    .map((v) => `<span>${KEEP(v)}</span>`)
    .join('')}</div>${wo.join('')}</div>
  ${da.length || !noch.length ? `<section class="sec"><h2>${da.length ? `${da.length} ${kn('book', da.length)} beendet` : 'Nichts beendet'}</h2>${s ? `<p class="mut" style="margin:-8px 0 12px">${nf(s)} ${s === 1 ? 'Seite' : 'Seiten'}</p>` : ''}${da.length ? `<div class="rows">${da.map((o) => zeile(o, dd(o.e))).join('')}</div>` : ''}${da.some((o) => !o.x.started) ? '<p class="mut sm" style="margin-top:12px">Balken gibt es, wenn ein Buch ein Startdatum hat. Eintragen kannst du es auf der Buchseite.</p>' : ''}</section>` : ''}${
    noch.length ? `<section class="sec"><h2>${da.length ? 'Auch gelesen' : 'In diesem Monat gelesen'}</h2><div class="rows">${noch.map((o) => zeile(o, `${o.a === o.e ? '' : TX('ab') + ' ' + dd(o.a)}`)).join('')}</div></section>` : ''
  }`;
  }

  /* Welches Jahr der Rückblick von selbst zeigt: im Januar das alte, danach das laufende, solange dort schon etwas steht */
  const rueckJ = () => {
    const y = GY(),
      hat = (j) => list().some((x) => x.status === 'done' && x.finished?.startsWith(String(j)));
    return String(hat(y - 1) && (new Date().getMonth() === 0 || !hat(y)) ? y - 1 : y);
  };
  const recap = (open) => {
    const y = S.ry || rueckJ(),
      P = list()
        .filter((x) => x.status === 'done' && x.finished?.startsWith(y) && !(open && x.hidden))
        .sort((a, b) => (b.rating || 0) - (a.rating || 0)),
      bk = P.filter((x) => x.type === 'book'),
      fm = P.filter((x) => x.type === 'film'),
      sr = P.filter((x) => x.type === 'series'),
      sum = (a, f) => a.reduce((s, x) => s + (f(x) || 0), 0);
    const top = (a, f) =>
      Object.entries(
        a.reduce((m, x) => {
          const g = f(x);
          if (g) m[g] = (m[g] || 0) + 1;
          return m;
        }, {}),
      ).sort((a, b) => b[1] - a[1])[0];
    const mo = top(bk, (x) => +x.finished.slice(5, 7));
    return {
      y,
      P,
      bk,
      fm,
      sr,
      bs: sr.find((x) => x.rating),
      pages: sum(bk, pgs),
      watch: sum(fm, (x) => x.minutes) + sum(sr, (x) => epi(x) * (x.minutes || 0)),
      mo,
      ge: top(P, (x) => x.genre),
      au: top(bk, (x) => x.author),
      bb: bk.find((x) => x.rating),
      bf: fm.find((x) => x.rating),
      q: P.flatMap((x) => (x.quotes || []).map((q) => ({ ...q, x }))).find((q) => q.t.length < 240),
    };
  };
  V.rueckblick = () => {
    const R = recap(),
      { y, P, bk, fm, sr } = R,
      pal = ['#a9d3ff', '#ffc9a8', '#aee6bd', '#ffc4d2', '#ffe9a3', '#d8c8ff', '#a5e5df'],
      o = [];
    let i = 0;
    const add = (c, h) => o.push(`<section style="--b:${c};--f:${fgOf(c)}">${h}</section>`),
      nxt = () => pal[i++ % pal.length],
      mos = (a) => `<div class="mos">${a.slice(0, 9).map(cover).join('')}</div>`;
    if (!P.length)
      add(
        '#111111',
        `<h2>${esc(y)}</h2><p class="hu">Noch leer</p><p>Trage ein, wann du etwas beendet hast, dann entsteht hier dein Rückblick.</p>`,
      );
    else {
      add(
        '#111111',
        `<h2>Dein Jahr</h2><p class="hu num">${esc(y)}</p><p>${[
          [bk, 'book'],
          [fm, 'film'],
          [sr, 'series'],
        ]
          .filter((e) => e[0].length)
          .map(([a, k]) => a.length + ' ' + kn(k, a.length))
          .join(', ')}</p>${mos(P)}`,
      );
      if (R.pages)
        add(
          nxt(),
          `<h2>So viele Seiten hast du gelesen</h2><p class="hu num">${nf(R.pages)}</p><p>Verteilt auf ${bk.length} ${kn('book', bk.length)}.</p>`,
        );
      if (bk.length > 2 && cm(bk))
        add(
          '#f6f3ee',
          `<h2>Dein Bücherstapel</h2><p class="hu num">${cm(bk)} cm</p><p>So hoch wäre er ungefähr.</p>${pile(bk.slice(0, 11), 320)}`,
        );
      if (R.mo) {
        const m = bk.filter((x) => +x.finished.slice(5, 7) === +R.mo[0]);
        add(
          nxt(),
          `<h2>Dein stärkster Lesemonat</h2><p class="hu">${MON[R.mo[0] - 1]}</p><p>${m.length} ${kn('book', m.length)} in einem Monat</p>${mos(m.slice(0, 3))}`,
        );
      }
      if (R.ge)
        add(
          nxt(),
          `<h2>Dein Genre</h2><p class="hu" lang="${LG ? 'en' : 'de'}">${esc(TX(R.ge[0]))}</p><p>${R.ge[1]} von ${P.length} Titeln</p>`,
        );
      if (R.au?.[1] > 1)
        add(
          nxt(),
          `<h2>Am meisten gelesen von</h2><p class="hu">${esc(R.au[0])}</p>${mos(bk.filter((x) => x.author === R.au[0]))}`,
        );
      for (const [x, l] of [
        [R.bb, 'Dein Buch des Jahres'],
        [R.bf, 'Dein Film des Jahres'],
        [R.bs, 'Deine Serie des Jahres'],
      ])
        if (x)
          add(
            nxt(),
            `<h2>${l}</h2><p class="hu" lang="${LG ? 'en' : 'de'}" style="font-size:clamp(36px,11vw,64px)">${tt(x)}</p><p>${esc(x.author)}, ${nf(x.rating, 2)} Sterne</p><div class="mos" style="grid-template-columns:minmax(0,190px)">${cover(x)}</div>`,
          );
      if (R.watch)
        add(
          nxt(),
          `<h2>So lange hast du geschaut</h2><p class="hu num">${nf(R.watch / 60)} Stunden</p><p>${[
            [fm, 'film'],
            [sr, 'series'],
          ]
            .filter((e) => e[0].length)
            .map(([a, k]) => a.length + ' ' + kn(k, a.length))
            .join(' und ')}</p>`,
        );
      if (R.q)
        add(
          nxt(),
          `<h2>Aus deinen Zitaten</h2><p style="font-size:clamp(25px,7vw,38px);line-height:1.2;font-weight:600;margin-block:16px;letter-spacing:-.02em;font-style:italic">${zit(R.q.t)}</p><p>${tt(R.q.x)}</p>`,
        );
      add(
        '#111111',
        `<h2>Dein ${esc(y)} auf einen Blick</h2><dl class="num">${facts(R)
          .map(([a, b]) => `<dt>${a}</dt><dd>${esc(TX(b))}</dd>`)
          .join(
            '',
          )}</dl>${1 ? '<button class="btn" data-a="card" style="background:#fff;color:#000">Als Bild teilen</button>' : ''}`,
      );
    }
    return `<div class="story" tabindex="-1">${o.join('')}</div><div class="sbar">${o.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}<button class="ic" data-a="up" data-v="${S.tab || 'statistik'}" aria-label="Schließen">${ico('x')}</button></div><div class="snav"><button class="ic" data-a="slide" data-v="-1" aria-label="Zurück">${ico('back')}</button><button class="ic" data-a="slide" data-v="1" aria-label="Weiter">${ico('next')}</button></div>`;
  };
  const facts = (R) =>
    [
      ['Bücher', nf(R.bk.length)],
      ['Seiten', nf(R.pages)],
      ['Filme', nf(R.fm.length)],
      R.sr.length && ['Serien', nf(R.sr.length)],
      R.ge && ['Genre', R.ge[0]],
      R.bb && ['Bestes Buch', KEEP(tn(R.bb))],
      R.bf && ['Bester Film', KEEP(tn(R.bf))],
      R.bs && ['Beste Serie', KEEP(tn(R.bs))],
      goal(R.y, 'pages')
        ? ['Ziel', `${nf(R.pages)} von ${nf(goal(R.y, 'pages'))} Seiten`]
        : goal(R.y, 'book') && ['Ziel', `${R.bk.length} von ${goal(R.y, 'book')} Büchern`],
    ].filter(Boolean);
  const marks = () => {
    const e = $('.story');
    if (!e) return;
    const n = Math.round(e.scrollLeft / e.clientWidth);
    document.querySelectorAll('.sbar i').forEach((m, i) => m.classList.toggle('on', i <= n));
    const c = e.children[n] && getComputedStyle(e.children[n]).color;
    for (const q of ['.sbar', '.snav']) if (c) $(q).style.color = c;
  };
  /* Menü: eine Zeile je Bereich, der Inhalt liegt auf einer eigenen Seite */
  /* Hell oder dunkel: gilt nur für dieses Gerät. Ohne eigene Wahl entscheidet das Handy. */
  const themes = [
      ['', 'Automatisch'],
      ['light', 'Hell'],
      ['dark', 'Dunkel'],
    ],
    theme = () => document.documentElement.dataset.theme || '';
  function setTheme(v) {
    if (v) document.documentElement.dataset.theme = v;
    else delete document.documentElement.dataset.theme;
    document.querySelectorAll('meta[name=theme-color]').forEach((m) => {
      m.content = (v || (/dark/.test(m.media) ? 'dark' : 'light')) === 'dark' ? '#17151f' : '#faf8f4';
    });
  }
  try {
    const v = localStorage.getItem('stapel-farbe');
    if (/^(light|dark)$/.test(v)) setTheme(v);
  } catch {}
  const mpage = (t, h) =>
    `<div class="top"><button class="ic" data-a="up" data-v="mehr" aria-label="Zurück">${ico('back')}</button><h1>${t}</h1></div><div style="max-width:600px">${h}</div>`;
  V.mehr = () => {
    S.fbok = false;
    const my = mine(),
      q = list().reduce((s, x) => s + (x.quotes?.length || 0), 0),
      row = (v, t, b = '', a = 'go') =>
        `<button class="kv mn" data-a="${a}" data-v="${v}"><span>${t}</span><b class="num">${b}</b>${ico('next')}</button>`;
    return `<div class="top"><button class="ic" data-a="up" data-v="${S.tab || 'regal'}" aria-label="Zurück">${ico('back')}</button><h1>Mehr</h1></div><div style="max-width:600px">
  <div class="mg">${row('', 'Jahresrückblick', rueckJ(), 'recap')}${row('zitate', 'Zitate', q || '')}</div>
  <div class="mg">${row('m-dienste', 'Meine Streamingdienste', my.length ? (my.length < 3 ? my.map((k) => DN[k]).join(', ') : my.length + ' gewählt') : 'Auswählen')}${miss().length ? row('m-cover', 'Cover und Angaben ergänzen', S.busy.gen ? 'Läuft' : miss().length + ' Titel') : ''}</div>
  <div class="mg">${row('m-goodreads', 'Goodreads importieren')}${row('m-letterboxd', 'Letterboxd importieren')}${row('m-liste', 'Liste einlesen', S.li?.run ? 'Läuft' : S.li?.l?.length ? S.li.l.length + ' Titel' : '')}${row('m-historie', 'Historie exportieren')}${row('m-sichern', 'Daten sichern')}${canHome() ? row('m-home', 'Auf den Home-Bildschirm') : ''}${symOld() ? row('m-symbol', 'Neues Symbol holen') : ''}</div>
  <div class="mg">${row('m-farbe', 'Erscheinungsbild', themes.find((t) => t[0] === theme())[1])}${S.push ? row('m-mitteilungen', 'Mitteilungen', S.push.stand === 'granted' ? 'An' : 'Aus') : ''}${row('m-sprache', 'Sprache', KEEP(LG ? 'English' : 'Deutsch'))}${row('m-konto', Store.cloud ? 'Dein Konto' : 'Nur auf diesem Gerät', esc(S.name || ''))}${row('regal', 'Rundgang', '', 'tour')}${row('m-neues', 'Was ist neu')}${S.fb ? row('m-feedback', 'Feedback senden') : ''}${S.fb?.owner ? row('m-eingang', 'Feedback lesen', fbOpen().length || '') : ''}${row('m-quellen', 'Quellen')}${row('m-regeln', 'Regeln')}${row('m-kontakt', 'Kontakt und Datenschutz')}</div>
  <p class="mut sm">Version ${VERSION}.${NATIV ? '' : ' Neue Versionen lädt die App von selbst.'}</p></div>`;
  };
  const newsList = (l) =>
    `<ul class="nws">${l
      .map(([i, t, x, f]) =>
        f === 'symbol'
          ? `<li><img src="icons/logo-180.png" alt=""><div><strong>${t}</strong><p>${symOld() ? 'Auf deinem iPhone wechselt es nicht von selbst.' : x}</p>${symOld() ? '<button class="lk" data-a="symgo">So holst du es dir</button>' : ''}</div></li>`
          : `<li><i>${ico(i)}</i><div><strong>${t}</strong><p>${x}</p></div></li>`,
      )
      .join('')}</ul>`;
  V['m-neues'] = () =>
    mpage(
      'Was ist neu',
      [...new Set(NEWS.map((u) => u.d))]
        .map((d) => `<section style="margin-bottom:34px"><h2>${dd(d)}</h2>${newsList(NEWS.filter((u) => u.d === d).flatMap((u) => u.l))}</section>`)
        .join(''),
    );
  /* Feedback: S.fb ist null, solange die Datenbank es nicht kann. Der Entwurf bleibt gespeichert, bis er gesendet ist. */
  const fbOpen = () => (S.fb?.list || []).filter((f) => !f.done);
  const fbNew = () => {
    try {
      const t = localStorage.getItem('stapel-fb-gesehen') || '';
      return fbOpen().some((f) => f.at > t);
    } catch {
      return false;
    }
  };
  const fbDraft = (t) => {
    try {
      if (t == null) return localStorage.getItem('stapel-fb') || '';
      if (t) localStorage.setItem('stapel-fb', t);
      else localStorage.removeItem('stapel-fb');
    } catch {}
    return t || '';
  };
  V['m-feedback'] = () =>
    mpage(
      'Feedback senden',
      S.fbok
        ? `<p style="margin:8px 0 18px">Danke, dein Feedback ist angekommen.</p><button class="btn s" data-a="fbmore">Noch etwas schreiben</button>`
        : `<form id="fbf" class="fl" style="gap:14px;margin-top:4px"><label class="lab" for="fbt" style="margin:0">Was können wir besser machen?</label><textarea id="fbt" rows="7" maxlength="2000" placeholder="Ideen, Wünsche oder etwas, das nicht klappt">${esc(fbDraft())}</textarea><button class="btn"${S.busy.fb ? ' disabled' : ''}>${S.busy.fb ? 'Einen Moment' : 'Senden'}</button></form><p class="mut sm" style="margin:14px 0 0">Mitgeschickt werden dein Name, die App-Version und die Art deines Geräts.</p>`,
    );
  V['m-eingang'] = () => {
    const l = S.fb?.list || [],
      one = (f) =>
        `<li class="fb${f.done ? ' off' : ''}"><p class="fbx">${esc(f.text)}</p><p class="mut sm">${esc(f.name)}, ${dd(new Date(f.at).toLocaleDateString('sv'))}${f.info ? ' · ' + KEEP(esc(f.info)) : ''}</p>${f.removed ? `<p class="mut sm">${/^Meldung: Profilbild\n/.test(f.text) ? 'Bild entfernt' : 'Text entfernt'}</p>` : ''}<button class="fbb" data-a="fbdone" data-v="${esc(f.id)}">${f.done ? 'Wieder öffnen' : 'Erledigt'}</button>${f.review ? `${/^Meldung: Profilbild\n/.test(f.text) ? `<button class="fbb" data-a="bildda" data-v="${esc(f.id)}" style="margin-left:24px">Ansehen</button>` : ''}<button class="fbb" data-a="fbrm" data-v="${esc(f.id)}" style="margin-left:24px">${S.fbr === f.id ? 'Wirklich entfernen?' : /^Meldung: Profilbild\n/.test(f.text) ? 'Bild entfernen' : 'Text entfernen'}</button>` : ''}</li>`,
      done = l.filter((f) => f.done);
    /* gesehen: der Punkt am Menü verschwindet */
    try {
      if (fbNew()) localStorage.setItem('stapel-fb-gesehen', fbOpen().map((f) => f.at).sort().pop());
    } catch {}
    return mpage(
      'Feedback lesen',
      `${fbOpen().length ? `<ul class="fbs">${fbOpen().map(one).join('')}</ul>` : `<p class="mut" style="margin-top:8px">${l.length ? 'Alles erledigt.' : 'Noch kein Feedback angekommen.'}</p>`}${done.length ? `<section class="sec"><h2>Erledigt</h2><ul class="fbs">${done.map(one).join('')}</ul></section>` : ''}`,
    );
  };
  V['m-dienste'] = () => mpage('Meine Streamingdienste', diensteView());
  V['m-farbe'] = () =>
    mpage(
      'Erscheinungsbild',
      `${segs('farbe', themes, theme(), 'Erscheinungsbild')}<p class="mut sm" style="margin:16px 0 0">„Automatisch“ richtet sich nach deinem Handy. Die Auswahl gilt nur für dieses Gerät.</p>${
        self.STAPEL_SYMBOL
          ? `<section class="sec"><h2>App-Symbol</h2><div style="margin-top:14px">${segs(
              'appsym',
              [
                ['', 'Automatisch'],
                ['hell', 'Hell'],
                ['dunkel', 'Dunkel'],
              ],
              self.STAPEL_SYMBOL.jetzt,
              'App-Symbol',
            )}</div><p class="mut sm" style="margin:16px 0 0">So sieht Stapel auf deinem Home-Bildschirm aus. iOS meldet jeden Wechsel kurz.</p></section>`
          : ''
      }`,
    );
  V['m-mitteilungen'] = () => mpage('Mitteilungen', pushView());
  V['m-sprache'] = () =>
    mpage(
      'Sprache',
      `${segs(
        'lang2',
        [
          ['de', KEEP('Deutsch')],
          ['en', KEEP('English')],
        ],
        LG ? 'en' : 'de',
        'Sprache',
        'k',
      )}<p class="mut sm" style="margin:16px 0 0">Die Auswahl gilt nur für dieses Gerät. Auf Englisch siehst du auch Titel und Inhaltstexte auf Englisch, wenn es sie gibt. Bestenliste und Streaminganbieter gelten weiter für Deutschland.</p>`,
    );
  V['m-historie'] = () => {
    const pdf = S.hf === 'pdf',
      P = pdf ? hist() : histAll(),
      ys = [
        ...new Set(
          list()
            .filter((x) => x.status === 'done' && (!S.hk || x.type === S.hk))
            .map((x) => x.finished?.slice(0, 4))
            .filter(Boolean),
        ),
      ]
        .sort()
        .reverse();
    return mpage(
      'Historie exportieren',
      `<p style="margin:0 0 18px">Deine Bücher, Filme und Serien als Datei, so wie bei Goodreads.</p>${segs(
        'hk',
        [['', 'Alles'], ...KS.map((k) => [k, KD[k].many])],
        S.hk || '',
        'Kategorie',
      )}<div class="chips" style="margin-top:18px;margin-bottom:18px">${['', ...ys].map((y) => `<button class="chip num" data-a="hy" data-v="${y}" aria-pressed="${(S.hy || '') === y}">${y || 'Gesamt'}</button>`).join('')}</div>${segs(
        'hf',
        [
          ['csv', 'Tabelle'],
          ['pdf', 'PDF'],
        ],
        pdf ? 'pdf' : 'csv',
        'Format',
      )}<p class="mut sm" style="margin:12px 0 22px">${
        pdf
          ? 'Zum Lesen, Drucken und Verschicken: alles Beendete nach Jahren sortiert, ohne deine Notizen.'
          : `CSV-Datei mit Bewertungen, Daten, Kurzrezensionen und deinen Notizen${S.hy ? '' : ', auch vom Merkzettel'}. Du kannst sie unter „Goodreads importieren“ wieder einlesen. Bücher nimmt auch Goodreads an, wähle dafür oben „Bücher“.`
      }</p>${
        P.length
            ? `<p style="margin:0 0 14px"><strong class="num">${histSum(P)}</strong></p><button class="btn w" data-a="hexp">Exportieren</button>`
            : '<p class="empty" style="padding:16px 0">In dieser Auswahl gibt es noch nichts.</p>'
      }`,
    );
  };
  V['m-home'] = () => mpage('Auf den Home-Bildschirm', homeSteps());
  V['m-symbol'] = () =>
    mpage(
      'Neues Symbol holen',
      `<div class="symv"><img src="icons/logo-180.png" alt="Das neue Symbol: ein bunter Stapel" width="76" height="76"><p>Das ist freiwillig. Stapel läuft mit dem alten Symbol genauso weiter, und deine Titel liegen in deinem Konto.</p></div>${
        S.offline ? '<p class="note">Du bist gerade offline. Verbinde dich zuerst, damit alle Änderungen übertragen werden.</p>' : ''
      }<ol class="steps"><li>Halte dein Passwort bereit, du meldest dich nachher einmal neu an. Hast du es vergessen, hilft „Passwort vergessen?“ auf der Anmeldeseite.</li><li>Kopiere die Adresse von Stapel.<button class="btn s w" data-a="symcopy" style="margin-top:10px">Adresse kopieren</button></li><li>Öffne Safari und füge sie oben ein. Warte ein paar Sekunden und lade die Seite einmal neu.</li><li>Tippe auf ${ico('share')} <b>Teilen</b>, dann auf <b>Zum Home-Bildschirm</b> und auf <b>Hinzufügen</b>. Siehst du „Teilen“ nicht, tippe erst auf <b>•••</b>.</li><li>Öffne Stapel über das neue Symbol und melde dich an.</li><li>Klappt alles, halte das alte Symbol gedrückt und lösche es.</li></ol><button class="btn s w" data-a="symhas" style="margin-top:26px">Ich habe das neue Symbol schon</button>`,
    );
  V['m-cover'] = () => {
    const m = miss(),
      l = m.length ? [] : leer();
    return mpage(
      'Cover und Angaben ergänzen',
      m.length
        ? `<p style="margin:0 0 18px">Bei ${m.length === 1 ? 'einem Titel' : m.length + ' Titeln'} fehlen Cover, Genre oder Seitenzahl. Die App sucht sie nacheinander heraus.</p><button class="btn w" data-a="fill"${S.busy.gen ? ' disabled' : ''}>${S.busy.gen || 'Jetzt ergänzen'}</button>`
        : l.length
          ? `<p style="margin:0 0 10px">Hier war nichts zu finden. Tipp auf einen Titel, dann kannst du es selbst eintragen.</p><div class="mg">${l.map((x) => `<button class="kv mn" data-a="go" data-v="t-${x.id}"><span>${tt(x)}</span><b>${lack(x).join(', ')}</b>${ico('next')}</button>`).join('')}</div>`
          : '<p>Alles vollständig. Bei keinem Titel fehlen Angaben.</p>',
    );
  };
  const impBox = (pick) => {
    const I = S.imp;
    return I?.run
      ? `<p class="load">${esc(TX(I.run))}</p>`
      : I
        ? `<p class="note">${esc(TX(I.text))}</p>${I.rows.length ? `<div class="two"><button class="btn" data-a="imp">Übernehmen</button><button class="btn s" data-a="impx">Abbrechen</button></div>` : `<button class="btn s" data-a="impx">Noch einmal versuchen</button>`}`
        : pick;
  };
  /* Liste einlesen (ab Update 79). S.li: t Text im Feld, l Funde, run läuft, zu Ziel, e Fehler. Nur im Arbeitsspeicher.
     Bilder liest nur die iPhone-App (self.STAPEL_TEXT, Erkennung auf dem Gerät), im Browser hilft das Kopieren aus „Fotos“. */
  const liRow = (e, i) => {
    const h = e.x && !e.neu && has(e.x),
      on = !!e.x && !h && !e.aus;
    return `<div class="lz"><button class="lzo" data-a="lialt" data-v="${i}" aria-label="${e.x ? tt(e.x) + ', anderes Buch wählen' : e.bild ? 'Cover nicht erkannt, Buch suchen' : esc(e.q) + ', Buch suchen'}">${e.x ? cover(e.x) : e.bild ? `<img class="lzq" src="${e.bild}" alt="">` : '<i class="lzq" aria-hidden="true">?</i>'}<span><b>${e.x ? tt(e.x) : e.bild ? 'Cover nicht erkannt' : zit(e.q)}</b><span class="mut sm">${
      e.x ? `${esc(e.x.author)}${h ? '<br><em>steht schon in deinem Regal</em>' : e.sure ? '' : '<br><em>Stimmt das? Sonst antippen</em>'}` : e.bild ? 'antippen und suchen' : 'nicht gefunden, antippen und suchen'
    }${e.rt && e.x && !h ? stars(e.rt) : ''}</span></span></button>${h || !e.x ? '<span></span>' : `<button class="plus${on ? ' ok' : ''}" data-a="lion" data-v="${i}" role="checkbox" aria-checked="${on}" aria-label="${tt(e.x)} übernehmen">${on ? ico('ok') : ''}</button>`}</div>`;
  };
  const liN = () => S.li.l.filter((e) => e.x && !e.aus && !has(e.x)).length;
  V['m-liste'] = () => {
    const L = (S.li ??= { t: '' });
    if (!L.l && !L.run)
      return mpage(
        'Liste einlesen',
        `<p style="margin:0 0 20px">Zum Beispiel aus READO, aus deinen Notizen oder aus einer Nachricht. Stapel erkennt Titel und Autor und sucht die Bücher.</p>${L.e ? `<p class="note">${esc(TX(L.e))}</p>` : ''}${
          self.STAPEL_TEXT
            ? `<label class="btn w" style="cursor:pointer">Bilder auswählen<input id="libild" type="file" multiple accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0"></label><p class="mut sm" style="margin:10px 0 28px">Zum Beispiel Bildschirmfotos deiner Bibliothek. Der Text wird auf deinem iPhone erkannt, die Bilder verlassen es nicht.</p>`
            : ''
        }<label class="lab" for="litext">${self.STAPEL_TEXT ? 'Oder Text einfügen' : 'Text einfügen'}</label><textarea id="litext" rows="8" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${KEEP(`Momo, Michael Ende&#10;Tschick ${LG ? 'by' : 'von'} Wolfgang Herrndorf&#10;…`)}">${esc(L.t)}</textarea><button class="btn w" data-a="liget" style="margin-top:12px">Bücher suchen</button>${
          self.STAPEL_TEXT
            ? ''
            : `<section class="sec"><h2>Aus einem Bildschirmfoto</h2><p style="margin:8px 0 0">${android ? 'Öffne das Bild in Google Fotos, tippe auf <b>Lens</b>, wähle den Text aus und kopiere ihn.' : 'Öffne das Bild in der App „Fotos“, halte den Finger auf den Text, tippe auf <b>Alles auswählen</b> und <b>Kopieren</b>.'} Füge ihn dann oben ein.</p></section>`
        }<p class="mut sm" style="margin:22px 0 0">Eine Zeile je Buch oder Titel und Autor untereinander, beides geht. Sterne und Daten kommen mit, wenn sie dabeistehen.</p>`,
      );
    const l = L.l || [],
      n = L.l ? liN() : 0,
      da = l.filter((e) => e.x),
      weg = l.filter((e) => !e.x),
      zu = [
        ['done', 'Gelesen'],
        ['want', 'Merkzettel'],
      ];
    return mpage(
      L.run ? 'Bücher werden gesucht' : da.length === 1 ? 'Ein Buch erkannt' : da.length + ' Bücher erkannt',
      `${L.run ? `<p class="load" aria-live="polite">${esc(TX(L.run))}</p>` : ''}${da.length ? segs('lizu', zu, L.zu || 'done', 'Übernehmen als', 'k') : ''}<div class="lzl">${l.map((e, i) => (e.x ? liRow(e, i) : '')).join('')}</div>${
        weg.length && !L.run ? `<section class="sec"><h2>Nicht gefunden</h2><p class="mut sm" style="margin:6px 0 4px">Was kein Buch ist, kannst du stehen lassen.</p><div class="lzl">${l.map((e, i) => (e.x ? '' : liRow(e, i))).join('')}</div></section>` : ''
      }${!da.length && !L.run ? '<p style="margin:0 0 18px">Darin war kein Buch zu erkennen. Am besten klappt es mit Titel und Autor in einer Zeile.</p>' : ''}<div class="lzf">${L.run ? '<button class="btn s w" data-a="lixx">Anhalten</button>' : `${n ? `<button class="btn w" data-a="liok">${n === 1 ? 'Ein Buch übernehmen' : n + ' Bücher übernehmen'}</button>` : ''}<button class="btn s w" data-a="lineu">${n ? 'Verwerfen' : 'Andere Liste'}</button>`}</div>`,
    );
  };
  async function liStart(blocks) {
    const nr = (S.li.nr = (S.li.nr || 0) + 1),
      L = S.li,
      hier = () => S.li === L && L.nr === nr;
    L.e = '';
    L.l = [];
    L.run = 'Es geht los';
    render();
    const zeig = (l) => {
      /* was schon abgewählt oder getauscht wurde, bleibt so */
      L.l = l.map((e) => {
        const o = L.l.find((v) => v.i === e.i && v.q === e.q);
        return o?.hand ? o : { ...e, aus: o?.aus };
      });
      if (route() === 'm-liste') soft();
    };
    try {
      const l = await Api.listBooks(blocks, {
        stop: () => !hier() || L.halt,
        eigene: list().filter((x) => x.type === 'book' && x.title && x.author),
        namen: [...new Set(list().filter((x) => x.type === 'book' && x.author).map((x) => x.author.split(',')[0]))],
        hit(l, n, a) {
          if (!hier()) return;
          L.run = `${blocks.some((b) => b.cover) ? 'Buch' : 'Zeile'} ${Math.min(n, a)} von ${a}`;
          zeig(l);
        },
      });
      if (!hier()) return;
      L.run = '';
      zeig(l);
    } catch {
      if (!hier()) return;
      L.run = '';
      if (!L.l.length) L.l = null;
      L.e = 'Die Buchkataloge antworten gerade nicht. Versuch es gleich noch einmal.';
    }
    L.halt = 0;
    if (route() === 'm-liste') render();
  }
  /* erkannter Text aus Bildern: Zeilen mit Lage (0 bis 1). Untereinander mit gleichem linken Rand gehört zusammen,
     so trennen sich auch die Spalten einer Kachelansicht. */
  const liBlocks = (z) => {
    const l = z.filter((e) => e.t?.trim()).sort((a, b) => a.y - b.y || a.x - b.x),
      b = [];
    for (const e of l) {
      const v = b.filter((q) => {
        const u = q.at(-1),
          m = Math.max(u.h, e.h);
        return e.y - (u.y + u.h) < m * 0.95 && e.y > u.y && (Math.abs(e.x - u.x) < 0.025 || Math.abs(e.x + e.w / 2 - u.x - u.w / 2) < 0.02);
      })[0];
      if (v) v.push(e);
      else b.push([e]);
    }
    return b.map((q) => q.map((e) => e.t));
  };
  /* Cover im Bild finden (ab Update 83): Der Hintergrund ist die häufigste Farbe. Leere Zeilen und Spalten teilen das Bild auf,
     übrig bleiben die Kacheln. Fehlt im Raster eine, etwa ein weißes Cover auf weißem Grund, wird sie ergänzt. Lagen von 0 bis 1. */
  function kacheln(d, W, H) {
    const z = new Map();
    for (let i = 0; i < d.length; i += 28) {
      const k = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3);
      z.set(k, (z.get(k) || 0) + 1);
    }
    const [k] = [...z].sort((a, b) => b[1] - a[1])[0],
      g = [((k >> 10) << 3) + 4, (((k >> 5) & 31) << 3) + 4, ((k & 31) << 3) + 4],
      voll = new Uint8Array(W * H);
    for (let i = 0, p = 0; p < voll.length; i += 4, p++) voll[p] = Math.abs(d[i] - g[0]) > 14 || Math.abs(d[i + 1] - g[1]) > 14 || Math.abs(d[i + 2] - g[2]) > 14 ? 1 : 0;
    /* Streifen zwischen leeren Zeilen (quer) oder Spalten */
    const teile = ([x0, y0, x1, y1], quer) => {
      const o = [],
        n = quer ? y1 - y0 : x1 - x0,
        m = quer ? x1 - x0 : y1 - y0;
      let an = -1,
        leer = 0;
      for (let i = 0; i <= n; i++) {
        let s = 0;
        if (i < n) for (let j = 0; j < m; j++) s += quer ? voll[(y0 + i) * W + x0 + j] : voll[(y0 + j) * W + x0 + i];
        const inhalt = i < n && s > m * 0.012;
        if (inhalt) {
          if (an < 0) an = i;
          leer = 0;
        } else if (an >= 0 && (++leer >= 3 || i === n)) {
          const e = i - leer + 1;
          o.push(quer ? [x0, y0 + an, x1, y0 + e] : [x0 + an, y0, x0 + e, y1]);
          an = -1;
          leer = 0;
        }
      }
      return o;
    };
    const blatt = [],
      geh = (q, t) => {
        const a = teile(q, true);
        for (const r of a) {
          const b = teile(r, false);
          if (t < 4 && (a.length > 1 || b.length > 1)) b.forEach((c) => geh(c, t + 1));
          else blatt.push(...b);
        }
      };
    geh([0, 0, W, H], 0);
    const breit = (q) => q[2] - q[0],
      hoch = (q) => q[3] - q[1],
      gut = blatt.filter((q) => breit(q) > W * 0.13 && breit(q) / hoch(q) > 0.55 && breit(q) / hoch(q) < 0.82);
    if (!gut.length) return [];
    const mitte = gut.map(breit).sort((a, b) => a - b)[gut.length >> 1],
      /* angeschnittene am Rand zählen, solange der größte Teil zu sehen ist */
      l = [...gut.filter((q) => Math.abs(breit(q) - mitte) < mitte * 0.2), ...blatt.filter((q) => !gut.includes(q) && Math.abs(breit(q) - mitte) < mitte * 0.06 && hoch(q) > mitte * 0.85 && hoch(q) < mitte * 1.9)],
      gruppe = (f, s) => {
        const o = [];
        for (const q of [...l].sort((a, b) => f(a) - f(b))) {
          const u = o.at(-1);
          if (u && Math.abs(f(u[0]) - f(q)) < s) u.push(q);
          else o.push([q]);
        }
        return o;
      };
    const sp = gruppe((q) => (q[0] + q[2]) / 2, mitte * 0.3),
      rh = gruppe((q) => (q[1] + q[3]) / 2, mitte * 0.35);
    if (l.length > 2)
      for (const r of rh)
        for (const c of sp) {
          const q = [Math.min(...c.map((e) => e[0])), Math.min(...r.map((e) => e[1])), Math.max(...c.map((e) => e[2])), Math.max(...r.map((e) => e[3]))];
          if (l.some((e) => Math.min(e[2], q[2]) - Math.max(e[0], q[0]) > mitte * 0.4 && Math.min(e[3], q[3]) - Math.max(e[1], q[1]) > mitte * 0.4)) continue;
          let s = 0;
          for (let y = q[1]; y < q[3]; y++) for (let x = q[0]; x < q[2]; x++) s += voll[y * W + x];
          if (s > breit(q) * hoch(q) * 0.03) l.push(q);
        }
    return l.sort((a, b) => (Math.abs(a[1] - b[1]) < mitte * 0.5 ? a[0] - b[0] : a[1] - b[1])).map((q) => [q[0] / W, q[1] / H, q[2] / W, q[3] / H]);
  }
  /* ein Bild lesen: Stehen Titel als Text neben oder unter den Covern, zählt der. Sonst wird jedes Cover ausgeschnitten, vergrößert und einzeln gelesen. */
  async function liBild(f, sag, stop) {
    const ganz = await self.STAPEL_TEXT(f);
    let im, l;
    try {
      const u = URL.createObjectURL(f);
      im = new Image();
      im.src = u;
      await im.decode();
      URL.revokeObjectURL(u);
      const c = document.createElement('canvas'),
        k = Math.min(1, 400 / im.width);
      c.width = Math.round(im.width * k);
      c.height = Math.round(im.height * k);
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(im, 0, 0, c.width, c.height);
      l = kacheln(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
    } catch {
      l = [];
    }
    if (!l.length) return liBlocks(ganz);
    const frei = ganz.filter((e) => !l.some((q) => e.x + e.w / 2 > q[0] && e.x + e.w / 2 < q[2] && e.y + e.h / 2 > q[1] && e.y + e.h / 2 < q[3])),
      /* Text direkt unter oder rechts neben einem Cover */
      text = (q) =>
        frei.filter((e) => {
          const x = e.x + e.w / 2,
            y = e.y + e.h / 2,
            b = q[2] - q[0],
            h = q[3] - q[1];
          return (x > q[0] && x < q[2] && y > q[3] && y < q[3] + h * 0.45) || (b < 0.34 && e.x > q[2] && y > q[1] - h * 0.05 && y < q[3] + h * 0.05 && !l.some((o) => o[0] > q[2] && o[1] < q[3] && o[3] > q[1]));
        });
    const o = [];
    for (const [n, q] of l.entries()) {
      if (stop()) break;
      sag(n + 1, l.length);
      const w = (q[2] - q[0]) * im.width,
        h = (q[3] - q[1]) * im.height,
        k = Math.min(3, Math.max(1, 1000 / w)),
        c = document.createElement('canvas');
      c.width = Math.round(w * k);
      c.height = Math.round(h * k);
      const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(im, q[0] * im.width, q[1] * im.height, w, h, 0, 0, c.width, c.height);
      const b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.92)),
        z = await self.STAPEL_TEXT(b).catch(() => []);
      /* zwei Durchgänge ergänzen sich: Was nur im ganzen Bild lesbar war, kommt dazu */
      const alt = ganz.filter((e) => e.x + e.w / 2 > q[0] && e.x + e.w / 2 < q[2] && e.y + e.h / 2 > q[1] && e.y + e.h / 2 < q[3]).map((e) => ({ ...e, y: (e.y - q[1]) / (q[3] - q[1]), h: e.h / (q[3] - q[1]) }));
      const zeilen = z.length ? z : alt;
            const da = text(q).sort((a, b) => a.y - b.y || a.x - b.x),
        gross = Math.max(0.05, ...zeilen.map((e) => e.h)),
        dazu = da.filter((e) => Api.zeile(e.t).s);
      const k2 = 138 / w,
        m = document.createElement('canvas');
      m.width = 138;
      m.height = Math.round(h * k2);
      const mx = m.getContext('2d');
      mx.imageSmoothingQuality = 'high';
      mx.drawImage(im, q[0] * im.width, q[1] * im.height, w, h, 0, 0, m.width, m.height);
      if (zeilen.length || dazu.length || l.length > 2) o.push({ bild: m.toDataURL('image/jpeg', 0.8), cover: [...zeilen.sort((a, b) => a.y - b.y || a.x - b.x).map((e) => ({ t: e.t, h: e.h })), ...dazu.map((e) => ({ t: Api.zeile(e.t).s, h: gross }))], text: da.map((e) => e.t) });
    }
    return o;
  }
  /* anderes Buch wählen oder selbst suchen */
  function liSheet(i) {
    const e = S.li?.l?.[i];
    if (!e) return;
    let l = e.alt || [],
      lauf = 0;
    sheet(
      `<h2>Welches Buch ist es?</h2>${e.bild ? `<img class="lzbig" src="${e.bild}" alt="Cover aus deinem Bild">` : `<p class="mut sm" style="margin:4px 0 14px">${zit(e.q)}</p>`}<form id="lif" role="search"><input id="lifq" type="search" enterkeyhint="search" autocomplete="off" aria-label="Titel oder Autor" placeholder="Titel oder Autor" value="${esc(e.x ? '' : e.q)}"></form><div id="lifl" class="rows" style="margin-top:12px"></div>`,
    );
    const box = $('#lifl'),
      zeig = (t = '') => {
        box.innerHTML = HTML(
          (t ? `<p class="load">${t}</p>` : '') +
            l.map((x, k) => `<button data-k="${k}">${cover(x)}<span><b>${tt(x)}</b><span class="mut sm num">${esc([x.author, x.year].filter(Boolean).join(', '))}</span></span><span></span></button>`).join('') +
            (!l.length && !t && lauf ? '<p>Nichts gefunden.</p>' : ''),
        );
      };
    zeig();
    box.addEventListener('click', (v) => {
      const k = v.target.closest('[data-k]')?.dataset.k;
      if (k === undefined) return;
      Object.assign(e, { x: l[k], alt: l, sure: true, aus: false, hand: 1 });
      unsheet();
      render();
    });
    $('#lif').addEventListener('submit', async (v) => {
      v.preventDefault();
      const q = $('#lifq').value.trim(),
        n = ++lauf;
      if (!q) return;
      l = [];
      zeig('Suche läuft');
      const da = (r, t) => {
        if (n !== lauf || !box.isConnected) return;
        l = r;
        zeig(t);
      };
      try {
        da(await Api.search('book', q, (r) => da(r, 'Suche läuft'), {}));
      } catch {
        da([], '');
      }
    });
  }
  V['m-letterboxd'] = () =>
    mpage(
      'Letterboxd importieren',
      `<p style="margin:0 0 4px">Letterboxd gibt dir alles in einer ZIP-Datei. Die Letterboxd-App kann das nicht, du brauchst die Webseite.</p><ol class="steps"><li>Öffne <a href="https://letterboxd.com/settings/data/" target="_blank" rel="noopener">die Dateneinstellungen von Letterboxd</a> und melde dich an.${ios && !canHome() ? ' Tippe dort auf das <b>Safari-Symbol</b> (Kompass), damit die Seite richtig in Safari aufgeht.' : ''}</li><li>Tippe auf <b>Export your data</b> und bestätige.</li><li>Lade die ZIP-Datei. ${ios ? 'Sie landet in der App „Dateien“ unter „Downloads“.' : 'Sie landet in deinen Downloads.'}</li><li>Wähle sie hier aus. Entpacken musst du sie nicht.</li></ol>
  ${impBox(`<label class="btn" style="cursor:pointer">Datei auswählen<input id="lbx" type="file" multiple${ios ? '' : ' accept=".zip,.csv,application/zip,text/csv"'} style="position:absolute;width:1px;height:1px;opacity:0"></label>`)}
  <p class="mut sm" style="margin:18px 0 0">Gesehene Filme, Sterne, Tagebuch, Rezensionen und Watchlist kommen mit. Cover und deutsche Titel sucht die App danach heraus.</p>`,
    );
  /* Die Goodreads-App fängt am Handy fast jeden Link zu goodreads.com ab, auch nach einer Weiterleitung (Links bis Update 31).
     In ihr lässt sich keine Datei laden. Eine Adresse, die man selbst in den Browser einfügt, bleibt dagegen dort. Deshalb hier kein Link.
     Wer schon angemeldet ist, landet mit /user/sign_in?returnurl= auf der Startseite, deshalb die Exportseite selbst. */
  const GRX = 'https://www.goodreads.com/review/import';
  V['m-goodreads'] = () => {
    const I = S.imp,
      pc = S.gw ? S.gw === 'pc' : !(ios || /Android/.test(UA));
    return mpage(
      'Goodreads importieren',
      `<p style="margin:0 0 16px">Goodreads gibt dir deine Bücher als CSV-Datei. ${pc ? 'Die Goodreads-App kann das nicht, du brauchst die Webseite.' : `<b>Das geht nur ${android ? 'im Browser' : 'in Safari'}, nicht in der Goodreads-App.</b>`}</p>${segs(
        'gw',
        [
          ['tel', 'Am Handy'],
          ['pc', 'Am Computer'],
        ],
        pc ? 'pc' : 'tel',
        'Weg',
        'k',
      )}${
        pc
          ? `<ol class="steps"><li>Öffne <a href="https://www.goodreads.com/review/import" target="_blank" rel="noopener">Import and export bei Goodreads</a> und melde dich an. Du findest die Seite auch über „My Books“, links unter „Tools“.</li><li>Klicke auf <b>Export Library</b>. Bei vielen Büchern dauert es ein paar Minuten.</li><li>Darunter erscheint ein Link mit Datum. Klicke darauf, dann lädt die CSV-Datei herunter.</li><li>Öffne Stapel am selben Computer und wähle die Datei hier aus. Die Bücher sind danach auch auf deinem Handy.</li></ol>`
          : `<ol class="steps"><li>Kopiere die Adresse der Exportseite.<button class="btn s w" data-a="grcopy" style="margin-top:10px">Adresse kopieren</button></li><li>${
              android
                ? 'Öffne deinen <b>Browser</b>, zum Beispiel Chrome, füge sie oben in die Adresszeile ein und melde dich an.'
                : 'Geh auf deinen Home-Bildschirm, öffne <b>Safari</b>, füge sie in die Adresszeile ein und melde dich an.'
            }</li><li>${android ? 'Fragt das Handy' : 'Fragt Safari'}, ob es Goodreads öffnen soll, tippe auf <b>Abbrechen</b>. Auch oben auf der Seite nicht auf „Öffnen“ tippen.</li><li>Nach dem Anmelden zeigt Goodreads nur seine Startseite oder einen Fehler. Das ist normal. <b>Füge die Adresse im selben Tab noch einmal ein</b>, dann kommt die Exportseite.</li><li>Tippe auf <b>Export Library</b> und warte, bis darunter <b>Your export from …</b> steht.</li><li>${
              android
                ? 'Tippe auf diesen Link. Die Datei landet in deinen Downloads.'
                : '<b>Tippe einfach auf diesen Link</b>, nicht gedrückt halten. Fragt Safari nach, wähle <b>Laden</b>. Die Datei landet in der App „Dateien“ unter „Downloads“.'
            }</li><li>Komm zurück und wähle sie hier aus.</li></ol>`
      }
  ${impBox(`<label class="btn" style="cursor:pointer">Datei auswählen<input id="csv" type="file"${ios ? '' : ' accept=".csv,.json,text/csv,application/json"'} style="position:absolute;width:1px;height:1px;opacity:0"></label>`)}
  ${I || pc ? '' : `<section class="sec"><h2>Datei lässt sich nicht sichern?</h2>${S.ptx ? `<p style="margin:8px 0 12px">Füge hier den ganzen Text der Datei ein.</p><textarea id="pcsv" rows="5" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Book Id,Title,Author …"></textarea><button class="btn w" data-a="pread" style="margin-top:12px">Einlesen</button>` : `<p style="margin:8px 0 14px">Öffne den Link, halte den Finger auf den Text, tippe auf <b>Alles auswählen</b> und <b>Kopieren</b>. Komm dann hierher zurück.</p><button class="btn s w" data-a="paste">Kopierten Text einfügen</button>`}</section>`}
  <p class="mut sm" style="margin:18px 0 0">Bewertungen, Lesedaten und deine Rezensionen kommen mit. Eine Sicherung (JSON) oder Historie (CSV) aus Stapel kannst du hier auch einlesen.</p>`,
    );
  };
  V['m-sichern'] = () => {
    const n = Object.keys(S.items).length;
    return mpage(
      'Daten sichern',
      `<p style="margin:8px 0 16px">${n ? `${nf(n)} Titel. ` : ''}Die JSON-Datei kannst du unter „Goodreads importieren“ wieder einlesen. Die CSV-Datei öffnet Excel.</p>${n ? `<div class="two"><button class="btn s" data-a="exp" data-v="json">JSON sichern</button><button class="btn s" data-a="exp" data-v="csv">CSV sichern</button></div>` : `<p class="mut sm">${n ? 'Hier gerade nicht verfügbar.' : 'Es gibt noch nichts zu sichern.'}</p>`}`,
    );
  };
  V['m-konto'] = () =>
    mpage(
      Store.cloud ? 'Dein Konto' : 'Nur auf diesem Gerät',
      Store.cloud
        ? `<p class="mut" style="margin:4px 0 14px">${esc(Store.user?.email)}</p>${S.pic ? `<button class="pko" data-a="go" data-v="m-bild">${avatar(S.name || 'Du', '', 'me')}<span>Profilbild${S.pic.me ? '' : ' wählen'}</span>${ico('next')}</button>` : ''}<form id="nf"><label class="lab" for="myname">So sehen dich Freunde</label><div style="display:flex;gap:10px"><input id="myname" maxlength="40" value="${esc(S.name)}"><button class="btn s">Sichern</button></div></form>${S.showfr === null ? '' : `<label class="tog" style="margin-top:20px"><span>Meine Freunde zeigen</span><input type="checkbox" id="showfr" role="switch"${S.showfr ? ' checked' : ''}></label><p class="mut sm" style="margin:10px 0 24px">Freunde deiner Freunde sehen dann deinen Namen und können dich anfragen, und deine Freunde sehen, mit wem du verbunden bist. Deine Titel sieht nur, wen du annimmst.</p>`}${S.bl?.length ? `<section class="blk"><span class="lab">Blockiert</span>${S.bl.map((p) => `<div class="fr fof">${avatar(p.name, '', p.me ? 'me' : p.id)}<strong>${esc(p.name)}</strong><button class="btn s" data-a="unblock" data-v="${esc(p.id)}">Freigeben</button></div>`).join('')}</section>` : ''}${S.pwo ? `<form id="pwf" style="margin-top:18px"><input type="email" autocomplete="username" value="${esc(Store.user?.email)}" hidden><label class="lab" for="my-pw">Neues Passwort</label><div style="display:flex;gap:10px"><input id="my-pw" type="password" minlength="8" autocomplete="new-password" required><button class="btn s">Sichern</button></div></form>` : '<p style="margin-top:14px"><button class="btn s w" data-a="pwopen">Passwort ändern</button></p>'}<p style="margin-top:14px"><button class="btn s w" data-a="out">Abmelden</button></p>${S.del === 'konto' ? `<div class="note" style="margin-top:16px"><p style="margin-bottom:12px">Dein Konto und alle Titel, Bewertungen, Notizen und Zitate werden endgültig gelöscht. Sichere sie vorher, wenn du sie behalten willst.</p><span class="two"><button class="btn" data-a="delacc" style="text-decoration:none">Endgültig löschen</button><button class="btn s" data-a="del0" style="text-decoration:none">Behalten</button></span></div>` : '<p style="margin-top:8px"><button class="mut" data-a="askacc" style="min-height:44px;text-decoration:underline;text-underline-offset:3px">Konto löschen</button></p>'}`
        : `<p style="margin-top:8px">Deine Daten liegen zurzeit nur in diesem Browser. Sobald in der Datei config.js deine Supabase-Zugänge stehen, kannst du dich anmelden, Geräte abgleichen und Freunde einladen.</p>`,
    );
  /* Kontakt und Datenschutz steht in datenschutz.html, damit es auch eine Adresse zum Verlinken gibt. Das Impressum erscheint, sobald dort eine Anschrift steht. */
  async function loadDs(k = 'ds') {
    if (S[k] || S.busy[k]) return;
    S.busy[k] = true;
    S.err[k] = '';
    try {
      const r = await fetch(k === 'rg' ? 'regeln.html' : 'datenschutz.html');
      if (!r.ok) throw 0;
      const d = new DOMParser().parseFromString(await r.text(), 'text/html'),
        a = d.querySelector('#stapel');
      if (k === 'rg') S.rg = a.outerHTML;
      else {
        const b = d.querySelector('#allgemein'),
          imp = a.querySelector('.imp');
        imp.hidden = !imp.querySelector('.adr').textContent.trim();
        b.open = false;
        S.ds = a.outerHTML + b.outerHTML;
      }
    } catch {
      S.err[k] = 1;
    }
    S.busy[k] = false;
    if (/^m-(kontakt|regeln)$/.test(route()) || S.auth === 'info') render();
  }
  const dsView = (k = 'ds') => {
    if (!S[k] && !S.err[k]) setTimeout(() => loadDs(k));
    return S[k]
      ? RAW(k)
      : S.err[k]
        ? `<p style="margin:8px 0 16px">Die Seite lässt sich gerade nicht laden.</p><button class="btn s" data-a="dsagain">Noch einmal versuchen</button><p style="margin-top:18px">${KEEP('<a href="mailto:stapel.app.mail@gmail.com" style="color:inherit">stapel.app.mail@gmail.com</a>')}</p>`
        : '<p class="load">Einen Moment</p>';
  };
  V['m-regeln'] = () => mpage('Regeln', dsView('rg'));
  V['m-kontakt'] = () => mpage('Kontakt und Datenschutz', dsView());
  V['m-quellen'] = () =>
    mpage(
      'Quellen',
      `<p class="src" style="margin-top:8px">Bücher: Deutsche Nationalbibliothek, ${self.STAPEL_OHNE_SHOP ? '' : '<a href="https://www.apple.com/de/apple-books/" target="_blank" rel="noopener">Apple Books</a>, '}<a href="https://openlibrary.org" target="_blank" rel="noopener">Open Library</a>, <a href="https://books.google.de" target="_blank" rel="noopener">Google Books</a>, Wikipedia (CC BY-SA) und Wikidata. ${tmdbNote} Streaminganbieter von JustWatch.</p><a href="https://www.themoviedb.org" target="_blank" rel="noopener" style="display:inline-block;margin-top:22px"><img src="tmdb.svg" alt="TMDB" width="84" height="36" onerror="this.parentNode.remove()"></a><p class="mut sm" style="margin-top:18px">Version ${VERSION}</p>`,
    );

  /* Nachricht vom Speicher: nicht neu zeichnen, solange getippt oder gedrückt wird */
  let down = 0,
    late = false,
    fx = 0;
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  let quiet = 0;
  /* Solange gescrollt wird, bleibt die Seite stehen: Neuzeichnen würde den Schwung abbrechen */
  let scrAt = -1e4,
    finger = 0,
    fingAt = 0;
  const moving = () => {
    const t = performance.now();
    return (finger && t - fingAt < 4000) || t - scrAt < 260;
  };
  for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel'])
    addEventListener(
      t,
      (e) => {
        finger = e.touches.length;
        fingAt = performance.now();
      },
      { passive: true, capture: true },
    );
  let dat = null;
  addEventListener('pointerdown', () => (dat = null), true);
  function soft() {
    if (D || dat) {
      late = true;
      return;
    }
    const wait = Math.max(quiet - performance.now(), moving() ? 260 : 0);
    if (wait > 0) {
      clearTimeout(soft.t);
      soft.t = setTimeout(soft, wait + 20);
      return;
    }
    const ae = document.activeElement;
    if (down || (cur === route() && ae && app.contains(ae) && /INPUT|TEXTAREA|SELECT/.test(ae.tagName) && ae.type !== 'range')) {
      if (!down && ae.id === 'find') findPaint();
      late = true;
      return;
    }
    render(true);
  }
  addEventListener(
    'pointerdown',
    () => {
      clearTimeout(down);
      down = 1;
    },
    true,
  );
  for (const t of ['pointerup', 'pointercancel'])
    addEventListener(
      t,
      () => {
        clearTimeout(down);
        down = setTimeout(() => {
          down = 0;
          if (late) soft();
        }, 300);
      },
      true,
    );
  function flush() {
    const n = $('#note'),
      id = cur?.slice(2);
    clearTimeout(nt);
    if (n?.dataset.d && lib()[id]) {
      delete n.dataset.d;
      save(id, strip({ ...lib()[id], note: n.value }));
    }
  }
  /* Feld wächst mit dem Text */
  function grow() {
    const e = $('#rvt');
    if (!e) return;
    e.style.height = 'auto';
    e.style.height = Math.min(e.scrollHeight + 2, 320) + 'px';
  }
  let nt;
  function count() {
    const e = $('.fig');
    if (!e || calm() || document.hidden || e.closest('.fest')) return;
    const v = +e.dataset.n,
      k = +e.dataset.k,
      t0 = performance.now();
    if (!(v > 0)) return;
    const p = e.parentNode;
    p.setAttribute('aria-busy', 'true');
    const st = (t) => {
      const q = Math.min(1, (t - t0) / 700);
      e.textContent = nf(v * (1 - (1 - q) ** 3), q < 1 && !k ? 0 : k);
      if (q < 1 && e.isConnected) requestAnimationFrame(st);
      else p.removeAttribute('aria-busy');
    };
    requestAnimationFrame(st);
  }
  function burst() {
    const e = $('#rate');
    if (!e || calm()) return;
    const b = e.getBoundingClientRect(),
      N = 64;
    for (let i = 0; i < N; i++) {
      const d = document.createElement('i'),
        a = -Math.PI / 2 + (Math.random() - 0.5) * 2.7,
        l = 80 + Math.random() * 220,
        x = Math.cos(a) * l,
        y = Math.sin(a) * l,
        t = Math.random() * 300 - 150;
      d.className = 'star';
      d.style.cssText = `left:${b.left + (b.width * (((i * 7) % N) + 0.5)) / N - 9}px;top:${b.top + b.height / 2 - 9}px;background:#f5b301;opacity:0`;
      document.body.append(d);
      d.animate(
        [
          { transform: 'scale(.2)', opacity: 0 },
          { opacity: 1, offset: 0.08 },
          {
            transform: `translate(${x}px,${y}px) rotate(${t}deg) scale(${0.6 + Math.random() * 1.3})`,
            opacity: 1,
            offset: 0.42,
            easing: 'cubic-bezier(.45,0,.75,.6)',
          },
          { transform: `translate(${x * 1.25}px,${y + 170}px) rotate(${t * 2}deg) scale(.6)`, opacity: 0 },
        ],
        { duration: 2300 + Math.random() * 700, delay: i * 13, easing: 'cubic-bezier(.15,.8,.35,1)' },
      )
        .finished.catch(() => {})
        .then(() => d.remove());
    }
  }
  /* Leiste mit Bücher, Filme und Serien: läuft beim Scrollen mit dem Finger mit, statt auf einmal zu verschwinden.
     barOff ist das Stück, um das sie nach oben geschoben ist. Bleibt sie halb stehen, gleitet sie zur näheren Seite. */
  let lastY = 0,
    barOff = 0,
    barEl = null,
    barH = 0,
    barT = 0,
    held = false;
  function barSet(v, glide) {
    if (barEl?.parentNode !== app) {
      barEl = app.querySelector(':scope > .top:has(.big)');
      /* ein Punkt mehr für die Trennlinie */
      barH = barEl ? barEl.offsetHeight + 1 : 0;
    }
    barOff = v;
    if (!barEl) return;
    barEl.classList.toggle('gl', !!glide);
    barEl.style.translate = v ? `0 ${-v}px` : '';
    barEl.style.setProperty('--p', barH ? Math.min(1, v / barH) : 0);
  }
  function barRest() {
    clearTimeout(barT);
    if (held || !barOff || barOff >= barH) return;
    barSet(barOff > barH / 2 && scrollY > barH ? barH : 0, true);
  }
  function bar(now) {
    /* über den Rand hinaus gezogen zählt nicht, sonst käme die Leiste am Seitenende beim Zurückfedern */
    const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight)),
      d = y - lastY;
    lastY = y;
    document.body.classList.toggle('scd', y > 24);
    clearTimeout(barT);
    if (now === true) return barSet(0);
    if (d) barSet(barEl?.querySelector(':focus-visible') ? 0 : Math.max(0, Math.min(barH || 200, y, barOff + d)));
    barT = setTimeout(barRest, 110);
  }
  addEventListener('touchstart', () => (held = true), { passive: true });
  for (const t of ['touchend', 'touchcancel'])
    addEventListener(
      t,
      (e) => {
        held = e.touches.length > 0;
        clearTimeout(barT);
        barT = setTimeout(barRest, 110);
      },
      { passive: true },
    );
  addEventListener('focusin', (e) => barOff && e.target.closest?.('.top') === barEl && e.target.matches(':focus-visible') && barSet(0, true));
  /* nur beim Drehen, nicht wenn der Browser seine Adresszeile ein- und ausklappt */
  let barW = innerWidth;
  addEventListener('resize', () => {
    if (barW === innerWidth) return;
    barW = innerWidth;
    barEl = null;
    bar(true);
  });
  addEventListener(
    'scroll',
    () => {
      scrAt = performance.now();
      bar();
    },
    { passive: true },
  );
  /* Ansicht austauschen, vorhandene Bilder dabei weiterverwenden, damit nichts flackert */
  /* `halt`: Umschalten innerhalb einer Seite. Was gleich bleibt, etwa „Lese ich gerade“ und das Jahresziel, wird dann nicht
     angefasst, sonst blendet es sich jedes Mal neu ein. Verglichen wird der Quelltext (`_q`), denn im Dokument ändern sich Klassen. */
  function swap(h, box = app, halt = false) {
    const t = document.createElement('template'),
      paar = new Map();
    t.innerHTML = HTML(h);
    for (const e of t.content.children) if (!e.querySelector('.wood,.grid')) e._q = e.outerHTML;
    if (halt) {
      const alt = [...box.children];
      let j = 0;
      for (const e of t.content.children) {
        if (!e._q) continue;
        const k = alt.findIndex((o, i) => i >= j && o._q === e._q);
        if (k < 0) continue;
        alt[k].classList.add('fest');
        paar.set(e, alt[k]);
        j = k + 1;
      }
    }
    const old = {},
      steht = new Set(paar.values()),
      bleibt = (i) => paar.size && [...steht].some((e) => e.contains(i));
    box.querySelectorAll('img').forEach((i) => bleibt(i) || (old[i.getAttribute('src')] ??= []).push(i));
    const ready = (i) => i.classList.contains('ok') || (i.complete && i.naturalWidth > 9);
    for (const k in old) old[k].sort((a, b) => ready(a) - ready(b));
    t.content.querySelectorAll('img').forEach((i) => {
      if (paar.size && [...paar.keys()].some((e) => e.contains(i))) return;
      const o = old[i.getAttribute('src')]?.pop();
      if (!o) return;
      /* auch halb geladene Bilder weiterverwenden, sonst fängt das Laden jedes Mal von vorn an */
      const k = ready(o);
      o.className = i.className;
      o.classList.toggle('ok', k);
      i.replaceWith(o);
    });
    if (!paar.size) return box.replaceChildren(t.content);
    for (const e of [...box.childNodes]) steht.has(e) || e.remove();
    let da = box.firstChild;
    for (const e of [...t.content.childNodes]) {
      if (paar.has(e)) da = paar.get(e).nextSibling;
      else box.insertBefore(e, da);
    }
  }
  /* Cover gleitet vom Regal auf die Titelseite. Zurück geht es sofort, ohne Bewegung. */
  function move() {
    /* Link geöffnet, während Stapel schon offen war */
    if (/^einladung-/.test(route())) {
      keepInvite(inviteIn(route()));
      S.auth = 'up';
      hier('regal');
      if (Store.user) takeInvite();
    }
    const r = route(),
      isD = (q) => /^[td]-/.test(q || ''),
      src = isD(r) && !isD(cur) ? S.src : null;
    S.src = null;
    if (!document.startViewTransition || calm() || !S.ready || !src?.isConnected || cur === r) {
      /* wer schnell zurückgeht, soll das Ende der Öffnen-Bewegung nicht mehr sehen */
      move.t?.skipTransition();
      render();
      return;
    }
    src.style.viewTransitionName = 'cov';
    const t = (move.t = document.startViewTransition(() => {
      render();
      const el = $('.hero .cv');
      if (el) el.style.viewTransitionName = 'cov';
    }));
    t.ready.catch(() => {});
    t.finished
      .catch(() => {})
      .then(() => {
        if (move.t === t) move.t = null;
        document.querySelectorAll('.cv,.sp,.bk').forEach((e) => (e.style.viewTransitionName = ''));
      });
  }
  /* zurück von einer Personenseite: Titelseite wieder an derselben Stelle zeigen, sonst beginnt sie oben */
  let drawn = '',
    toTop = false,
    again2 = '',
    castX = [];
  /* Punkt am Menüpunkt Freunde: neue Anfrage oder Empfehlung */
  function navDot() {
    if (route() === 'freunde' && !S.fr && !S.view && !document.hidden) heartSeen();
    const a = $('nav a[href="#freunde"]'),
      t = S.rq?.length ? ', neue Anfrage' : S.ready && recGroups().length ? ', neue Empfehlungen' : chatNew() ? ', neue Nachrichten' : replyNew() ? ', neue Antworten' : heartNew() ? ', neue Herzen' : '';
    if (!a || a.dataset.dot === t) return;
    a.dataset.dot = t;
    a.classList.toggle('dot', !!t);
    if (t) a.setAttribute('aria-label', TX('Freunde' + t));
    else a.removeAttribute('aria-label');
  }
  /* beim Wischen: die Nachbarseite, die schon auf dem Bildschirm steht ({ box, h, ende }) */
  let wisch = null,
    /* gerade im Verlauf zurückgegangen: Die Seite steht sofort da, ohne Einblenden und Hochzählen */
    zur = false;
  function render(bg) {
    if (D) {
      if (bg === true) {
        late = true;
        return;
      }
      D = null;
      $('#dktray')?.classList.remove('go', 'hit', 'tief');
    }
    const r = route(),
      ae = document.activeElement;
    late = false;
    flush();
    if ($('#tour')) S.view || !S.ready ? tourEnd() : requestAnimationFrame(tourPlace);
    if (cur !== r) {
      if (r === 'entdecken' && !zur && S.ready) for (const k of ['book', 'film', 'series']) nwSort(k, news(k));
      for (const e of Object.values(S.wr)) e.hold = '';
      S.dkt = false;
      if (cur) unsheet();
      if (cur) tourEnd();
      if (cur) scr[cur] = scrollY;
      if (cur) {
        S.edit = S.form = S.del = S.zq = S.qx = S.cv = S.rva = S.rvd = S.fbr = null;
        S.rvo = {};
        S.mjo = '';
        S.gm = false;
        if (!S.imp?.run) S.imp = null;
        S.zt = S.zp = '';
        S.ge = false;
      }
    }
    if (V[r] && !/^(mehr|m-\w+|zitate|rueckblick)$/.test(r)) S.tab = /^(freundesliste|nachrichten)$/.test(r) ? 'freunde' : r;
    navDot();
    homeBar();
    if (S.view) {
      S.dkt = false;
      tray();
    }
    if (S.view === 'login') {
      app.innerHTML = HTML(loginView());
      document.body.classList.add('out');
      cur = 'login';
      return;
    }
    if (!S.ready) {
      return;
    }
    if (S.view === 'start') {
      if (cur !== 'start') app.innerHTML = HTML(startView());
      document.body.classList.add('out');
      cur = 'start';
      return;
    }
    document.body.classList.remove('out');
    let h,
      id = r.slice(2);
    if (r.startsWith('t-')) {
      const x = lib()[id];
      h = x ? detail(x, id) : null;
    } else if (r.startsWith('d-')) {
      const x = S.drafts[id];
      if (x && S.edit == null && !x.title) S.edit = id;
      h = x ? detail(x, id, true) : null;
    } else if (r.startsWith('p-')) {
      if (!S.per[r]?.list && !S.err['per' + r]) setTimeout(() => perLoad(r));
      h = personView(r);
    } else if (/^chat-/.test(r)) {
      h = chatView(r.slice(5));
      S.tab = 'freunde';
    } else h = V[r]?.();
    if (!h) {
      statt(S.tab || 'regal');
      return;
    }
    document.body.classList.toggle('chan', /^chat-/.test(r));
    if (cur === r && /^chat-/.test(r) && h === drawn && $('#cha')) {
      wegStep();
      return chPaint();
    }
    if (/^[td]-/.test(r))
      setTimeout(() => {
        autoRv();
        autoCast();
        autoCrowd();
        autoWho();
        autoMit();
        autoEn();
        autoSim();
      });
    /* aus dem Hintergrund und nichts Neues zu sehen: nichts anfassen */
    if (bg === true && cur === r && !fx && h === drawn) return;
    const keep = cur === r ? (toTop ? 0 : scrollY) : scr[r] || 0,
      stx = cur === r && $('.story')?.scrollLeft,
      fid =
        cur === r &&
        ae &&
        app.contains(ae) &&
        (ae.id
          ? '#' + CSS.escape(ae.id)
          : ae.dataset?.a && `[data-a="${ae.dataset.a}"][data-v="${CSS.escape(ae.dataset.v || '')}"]`),
      rowx = cur === r ? [...app.querySelectorAll('.row,.chips,.rcs,.fro,.nowr,.fdr')].map((e) => [e.id, e.scrollLeft]) : [];
    const first = cur !== r;
    /* nach dem Wischen steht die Seite schon da: ihre Elemente übernehmen, ohne Einblenden und Hochzählen */
    /* War das Regal seit dem Start schon zu sehen, steht es beim Zurückkommen einfach da (ab Update 81) */
    const rg = r === 'regal' ? S.kind + S.shelf : '',
      steht = !!rg && regalDa.has(rg);
    if (rg) regalDa.add(rg);
    const da = first ? wisch : null,
      neu = first && !da && !zur && !steht;
    zur = false;
    app.classList.toggle('ruh', steht);
    app.classList.toggle('in', neu || !!fx);
    const mv = neu || fx,
      halt = !first && !!fx;
    fx = 0;
    if (da?.h === h) app.replaceChildren(...da.box.childNodes);
    else swap(h, app, halt);
    drawn = h;
    fdMess();
    tp = null;
    dkBind();
    toTop = false;
    cur = r;
    if (mv) {
      /* Der Jahresstapel fällt länger, zuletzt springt die Katze */
      quiet = performance.now() + (r === 'statistik' && S.sk === 'stapel' ? 1750 : 950);
      clearTimeout(render.t);
      render.t = setTimeout(() => app.classList.remove('in'), 1700);
      count();
    }
    navTo(S.tab);
    const goal0 = first && /^[td]-/.test(r) && again2 !== r ? 0 : keep;
    if (Math.abs(scrollY - goal0) > 1) scrollTo(0, goal0);
    if (first || goal0 < 90) bar(true);
    else barSet(barOff);
    lastY = scrollY;
    /* Reihen behalten ihre Position, nur neue ähnliche Titel beginnen links */
    app.querySelectorAll('.row,.chips,.rcs,.fro,.nowr,.fdr').forEach((e, i) => {
      if (rowx[i]?.[1] && rowx[i][0] === e.id && !(simNew && e.id === 'simr')) e.scrollLeft = rowx[i][1];
    });
    if (/^chat-/.test(r)) {
      if (!S.friends) loadFriends();
      if (S.chats === undefined) loadChats();
      $('#cht').value = S.cd[chatId()] || '';
      grown($('#cht'));
      chAn();
      chPaint('ende');
      chFit();
      chLoad();
    }
    da?.ende();
    if (first && again2 === r && castX[0] === r && $('#castr')) $('#castr').scrollLeft = castX[1];
    wegStep();
    if (first) again2 = '';
    if (simNew && $('#simr')) simNew = false;
    if (stx) $('.story').scrollLeft = stx;
    grow();
    mjNach();
    tray();
    marks();
    document.documentElement.style.overflow = r === 'rueckblick' ? 'hidden' : '';
    if (r === 'rueckblick' && first) $('.story').focus();
    if (first) {
      autoSum();
      if (/^t-/.test(r)) setTimeout(() => (titles(), faster()), 50);
      if (/^freunde/.test(r)) loadFriends();
      if (r === 'freunde') loadFeed();
      if (r === 'nachrichten') {
        if (!S.friends) loadFriends();
        loadChats();
      }
      if (r === 'entdecken' && S.disc === 'ch') loadChart();
    }
    if (fid)
      try {
        $(fid)?.focus({ preventScroll: true });
      } catch {}
  }

  /* Daten laden */
  const num = (v, m) => {
    v = Math.round(Number(v));
    return v > 0 && v < m ? v : undefined;
  };
  const strip2 = (y) => {
    for (const k in y) if (y[k] === undefined) delete y[k];
    return y;
  };
  const WORT = 'Darin steht ein Wort, das hier nicht erlaubt ist.';
  const netErr = (e) =>
    /Wortwahl/.test(e?.message)
      ? WORT
      : e?.code === 'no_sql'
      ? 'Diese Liste ist noch nicht eingerichtet.'
      : e?.code === 'no_key'
        ? 'Für Filme und Serien fehlt noch der TMDB-Schlüssel.'
        : e?.status === 401
          ? 'Der hinterlegte Schlüssel wird nicht angenommen.'
          : e?.status === 429
            ? 'Gerade sind es zu viele Anfragen. Versuche es in ein paar Minuten noch einmal.'
            : navigator.onLine === false
              ? 'Du bist offline.'
              : 'Das hat nicht geklappt. Versuche es noch einmal.';
  const ctl = {};
  async function load(key, label, fn, use, bg) {
    const me = (ctl[key] = Symbol());
    S.busy[key] = label;
    S.err[key] = '';
    bg ? soft() : render();
    try {
      const v = await fn();
      if (ctl[key] !== me) return;
      use(v);
    } catch (e) {
      if (ctl[key] !== me) return;
      console.warn(key, e);
      if (!bg) S.err[key] = netErr(e);
    }
    delete S.busy[key];
    const m = S.moved[key.slice(3)];
    if (m) delete S.busy[key.slice(0, 3) + m];
    soft();
  }
  const taste = (k) =>
    list()
      .filter((x) => x.type === k && rat(x))
      .sort((a, b) => b.rating - a.rating);
  function search(raw) {
    const k = S.kind,
      q = S.q.trim(),
      opt = { raw: !!raw };
    if (!q) return;
    clearTimeout(findT);
    S.res = null;
    S.wa = {};
    S.pend = false;
    S.fix = S.tip = '';
    S.asked = q;
    let first = 0;
    const key = (x) => kt(x.title) + '|' + kt(x.author),
      me = (S.run = {});
    /* Die ersten drei Sekunden darf sich die Reihenfolge noch bessern. Danach, oder sobald jemand scrollt,
       bleibt alles an seinem Platz und nur Cover und Angaben kommen dazu. */
    const put = (l) => {
      if (S.run !== me) return;
      S.fix = opt.fix || '';
      S.tip = opt.tip || '';
      if (first && S.res && (touched > first || Date.now() - first > 3000)) {
        const by = new Map(l.map((x) => [key(x), x])),
          have = new Set(S.res.map(key));
        S.res = S.res.map((x) => ({ ...x, ...by.get(key(x)) })).concat(l.filter((x) => !have.has(key(x))));
      } else S.res = l;
      if (l.length) first ||= Date.now();
      soft();
    };
    load(
      'add',
      'Suche läuft',
      () =>
        Api.search(k, q, put, opt).catch((e) => {
          if (S.run === me) S.err.add = netErr(e);
          throw e;
        }),
      put,
      true,
    );
    findPaint();
  }
  /* Vorschläge (neu ab Update 92): Alle eigenen Titel zählen, auch der Merkzettel, siehe saat und Api.mix. */
  /* gefundene ähnliche Titel am eigenen Titel merken, damit niemand zweimal darauf wartet. vr ist der Vorrat für die Vorschläge: die besten
     zwölf mit ihrer Güte vs. Anders als similar ändert „Andere zeigen“ ihn nicht. Filme und Serien haben keine eigene Güte, dort zählt der Platz. */
  const VR = 1,
    vrOk = (x) => x.vr?.v === VR,
    vorrat = (x, l) => ({
      v: VR,
      l: l
        .filter((y) => !same(y, x))
        .slice(0, 12)
        .map((y, i) => ({ ...strip(y), vs: Math.round(100 * (x.type === 'book' ? clamp(0.05, ((y.score || 0) - 1.3) / 4, 1) : 0.9 / (1 + i / 8))) / 100 })),
    });
  const keepSim = (x, l) => {
    const n = l.filter((y) => !same(y, x) && has(y)?.status !== 'done' && !neinHat(y)).slice(0, 8),
      c = S.items[x.id];
    if (!c || (sqOk(c) && vrOk(c))) return;
    patchId(x.id, false, { ...(sqOk(c) ? {} : { similar: n.length ? n.map(strip) : undefined, sq: sqNow(x) }), vr: vorrat(x, l) });
  };
  /* Abgelehntes: liegt als meta-nein im Abgleich, vq sind die eigenen Titel, von denen der Vorschlag kam */
  const neinL = () => Store.meta('nein')?.l || [],
    neinHat = (y) => neinL().some((e) => same(e, y)),
    neinSet = (l) => Store.setMeta('nein', { l: l.slice(-400) });
  /* eigene Titel mit Gewicht: Sterne im Vergleich zu drei Sternen und zum eigenen Schnitt, Merkzettel und Laufendes zählen halb */
  const saat = (k) => {
    const l = list().filter((x) => x.type === k && x.title),
      t = l.filter(rat),
      m = t.length ? t.reduce((a, x) => a + x.rating, 0) / t.length : 0;
    return l
      .map((x) => ({ x, w: rat(x) ? clamp(-1, (x.rating - 3) / 2 + (x.rating - m) * 0.25, 1.25) : { now: 0.5, want: 0.5, quit: -0.4 }[x.status] ?? 0.25 }))
      .filter((e) => e.w)
      .sort((a, b) => b.w - a.w || (b.x.finished || b.x.added || '').localeCompare(a.x.finished || a.x.added || ''));
  };
  /* in dieser Reihenfolge sucht die App Ähnliches: reihum je Autor, damit eine lange Reihe nicht alles aufhält, höchstens 70 je Art */
  const saatOffen = (k) => {
    const n = {};
    return saat(k)
      .map((e) => {
        const w = k === 'book' ? kt(String(e.x.author || '').split(',')[0]) : e.x.id;
        return { ...e, o: (e.w > 0 ? e.w : 0.1) / (n[w] = (n[w] || 0) + 1) };
      })
      .sort((a, b) => b.o - a.o)
      .slice(0, 70)
      .map((e) => e.x)
      .filter((x) => !vrOk(x));
  };
  const vList = (x) => (vrOk(x) ? x.vr.l : x.sq > 1 ? x.similar : null) || [];
  /* gleich: dieselbe Lage neu rechnen, ohne zuletzt Gezeigtes nach hinten zu stellen */
  function recs(gleich) {
    const k = S.kind,
      all = saat(k);
    if (!all.some((e) => e.w > 0)) {
      S.err.rec = `Bewerte zuerst ein paar ${KD[k].many}, dann kann die App etwas vorschlagen.`;
      render();
      return;
    }
    /* Fertiges liegt am Titel und kostet nichts. Den Rest sucht die App nebenbei, siehe unten. Nur wenn noch zu wenig fertig ist, wird hier gesucht. */
    const voll = all.filter((e) => e.w > 0 && vList(e.x).length).length,
      open = voll < 3 && !gleich ? saatOffen(k).slice(0, 3) : [],
      vor = S.recs[k]?.list || [];
    load(
      'rec',
      'x',
      async () => {
        const neu = new Map();
        if (open.length) {
          const one = async (g) => {
            const l = await simOf(g).catch((e) => {
              if (e.code === 'no_key') throw e;
              return null;
            });
            if (!l) return;
            neu.set(g.id, vorrat(g, l).l);
            keepSim(g, l);
            if (!l.length) throw new Error('leer');
          };
          /* Open Library lehnt gleichzeitige Abfragen ab, deshalb Bücher der Reihe nach. Der erste Fund reicht zum Zeigen,
             der Rest läuft nebenbei weiter und liegt beim nächsten Mal bereit. */
          let last = Promise.resolve();
          const run = open.map((g) => (k === 'book' ? (last = last.catch(() => {}).then(() => one(g))) : one(g)));
          const fertig = Promise.allSettled(run);
          await Promise.race([fertig, new Promise((ok) => setTimeout(ok, 10000))]);
          /* noch gar nichts da: auf den ersten Fund warten statt „nichts gefunden“ zu melden */
          if (![...neu.values()].some((l) => l.length)) await Promise.race([fertig, Promise.any(run).catch(() => {})]);
          if (!neu.size) {
            const bad = (await fertig).find((e) => e.reason?.code === 'no_key');
            if (bad) throw bad.reason;
          }
        }
        const seeds = saat(k).map(({ x, w }) => ({ ...x, w, l: neu.get(x.id) || vList(x) })),
          alt = gleich ? S.recs[k]?.alt || [] : [...vor.slice(0, 12).map((y) => y.tmdb || y.title), ...(S.recs[k]?.alt || [])].slice(0, 36);
        const l = Api.mix({ seeds, nein: neinL().filter((e) => e.type === k), alt, weg: has }).map((e) => {
          const [a, b] = e.g;
          return {
            ...strip(e.y),
            vq: e.g.slice(0, 3).map((x) => x.id),
            reason: b
              ? `Passt zu ${KEEP(tn(a))} und ${KEEP(tn(b))}`
              : rat(a) >= 3.5
                ? `Weil dir ${KEEP(tn(a))} gefallen hat`
                : a.status === 'want'
                  ? `Passt zu ${KEEP(tn(a))} auf deinem Merkzettel`
                  : `Passt zu ${KEEP(tn(a))}`,
          };
        });
        return { list: l, alt, n: seeds.filter((x) => x.l.length).length };
      },
      ({ list: l, alt, n }) => {
        if (!l.length) {
          S.err.rec = 'Gerade finde ich nichts Neues. Mehr Bewertungen helfen dabei.';
          return;
        }
        S.vx = {};
        S.recs[k] = { v: 2, n, alt, list: l, at: today() };
        Store.setMeta('recs', Object.fromEntries(KS.map((k) => [k, S.recs[k] || null])));
      },
    );
  }
  /* beim Öffnen von „Für dich“: alte Listen einmal neu rechnen, später wieder, wenn zehn weitere Titel ausgewertet sind. Ohne Suche im Netz. */
  function recAuto() {
    const k = S.kind,
      r = S.recs[k],
      n = saat(k).filter((e) => e.w > 0 && vList(e.x).length).length;
    if (S.busy.rec || Object.keys(S.vx).length || n < 3 || (r?.v === 2 && n < (r.n || 0) + 10)) return;
    recs(true);
  }
  /* Zeile eines Vorschlags mit den beiden Antworten. Beantwortetes bleibt als schmale Zeile stehen, unten rückt einer nach. */
  const vKey = (y) => String(y.tmdb || kt(y.title) + '|' + kt(y.author));
  const recRow = (x, i) => {
    const s = S.vx[vKey(x)] || '';
    if (s === 'nein' || s.startsWith('da:'))
      return `<div class="vsw"><span class="mut">${s === 'nein' ? `„${tt(x)}“ kommt nicht wieder` : `„${tt(x)}“ steht jetzt in deinem Regal`}</span><button data-a="vzur" data-v="${i}">Rückgängig</button></div>`;
    const h = has(x);
    return `<div class="vs">${item(x, i, 'rec')}${
      h
        ? ''
        : s === 'kenn'
          ? `<div class="vsk" role="group" aria-label="Deine Bewertung"><span class="sm">Wie fandest du ${x.type === 'book' ? 'es' : x.type === 'film' ? 'ihn' : 'sie'}?</span><span class="vst">${[1, 2, 3, 4, 5].map((n) => `<button data-a="vst" data-v="${i}:${n}" aria-label="${n} von 5 Sternen">★</button>`).join('')}</span><button class="mut sm" data-a="vst" data-v="${i}:0">Ohne Sterne</button></div>`
          : `<div class="vsb"><button data-a="vnein" data-v="${i}" aria-label="${tt(x)}: Nichts für mich">Nichts für mich</button><button data-a="vkenn" data-v="${i}" aria-label="${tt(x)}: Kenne ich schon">Kenne ich schon</button></div>`
    }</div>`;
  };
  const recRows = (l) => {
    let n = 0;
    return l
      .map((x, i) => (n > 11 ? '' : (/^(nein|da:)/.test(S.vx[vKey(x)] || '') || n++, recRow(x, i))))
      .join('');
  };
  /* „Gerade beliebt“ (ab Update 72): Die letzte Liste steht sofort da und wird im Hintergrund höchstens einmal am Tag erneuert, die
     neue erscheint beim nächsten Öffnen, damit sich unter dem Finger nichts umsortiert. Ohne gemerkte Liste kommt zuerst ein
     Teil. popAhead rechnet kurz nach dem Start vor. */
  const popKey = 'stapel-beliebt',
    popRead = () => {
      try {
        const m = JSON.parse(localStorage.getItem(popKey) || 'null');
        return m?.v === 1 && m.l?.length > 9 && Date.now() - new Date(m.d) < 21 * 864e5 ? m : null;
      } catch {
        return null;
      }
    },
    popSrc = 'Bücher, deren Artikel in der deutschen <a href="https://de.wikipedia.org/wiki/Portal:Literatur" target="_blank" rel="noopener">Wikipedia</a> in den letzten 30 Tagen oft gelesen wurden',
    popHits = new Set();
  let popLauf = null,
    popTeil = null,
    popNeu = null;
  const popHol = () =>
    (popLauf ??= Api.trendingBooks((l) => {
      popTeil = l;
      for (const f of popHits) f(l);
    })
      .then((l) => {
        try {
          if (l.length > 9) localStorage.setItem(popKey, JSON.stringify({ d: today(), v: 1, l }));
        } catch {}
        return l;
      })
      .finally(() => {
        popLauf = popTeil = null;
      }));
  function popAhead() {
    if (document.hidden || !S.ready || S.offline || navigator.connection?.saveData || popRead()?.d === today()) return;
    popHol()
      .then((l) => (popNeu = l))
      .catch(() => {});
  }
  setTimeout(popAhead, 9000);
  /* „Neu und gefragt“ (ab Update 77, Ersatz für „Meistgekauft“ von Apple). Seit Update 81 wie „Gerade beliebt“: Die letzte Liste
     steht sofort da (bis drei Wochen alt), im Hintergrund wird sie alle zwei Tage erneuert, die neue erscheint beim nächsten Öffnen. */
  const neuKey = 'stapel-gefragt',
    neuRead = () => {
      try {
        const m = JSON.parse(localStorage.getItem(neuKey) || 'null');
        return m?.l?.length > 9 && Date.now() - m.at < 21 * 864e5 ? m : null;
      } catch {
        return null;
      }
    },
    neuSrc = 'Neue und angekündigte Bücher viel gelesener Autorinnen und Autoren, keine Verkaufszahlen. Titel von der <a href="https://www.dnb.de" target="_blank" rel="noopener">Deutschen Nationalbibliothek</a>, Reihenfolge nach Aufrufen in der <a href="https://de.wikipedia.org" target="_blank" rel="noopener">Wikipedia</a>',
    mitZeit = (x) => ({ ...x, reason: wann(x) }),
    neuHits = new Set();
  let neuLauf = null,
    neuTeil = null;
  const neuHol = () =>
    (neuLauf ??= Api.newTop((l) => {
      neuTeil = l;
      for (const f of neuHits) f(l);
    })
      .then((l) => {
        try {
          if (l.length > 9) localStorage.setItem(neuKey, JSON.stringify({ at: Date.now(), l }));
        } catch {}
        return l;
      })
      .finally(() => {
        neuLauf = neuTeil = null;
      }));
  function neuAhead() {
    if (document.hidden || !S.ready || S.offline || navigator.connection?.saveData || Date.now() - (neuRead()?.at || 0) < 2 * 864e5) return;
    neuHol().catch(() => {});
  }
  setTimeout(neuAhead, 25000);
  function loadChart() {
    if (popNeu && S.kind === 'book') {
      const l = popNeu;
      popNeu = null;
      if (S.charts.pop?.list) S.charts.pop = { ...S.charts.pop, list: l, at: Date.now() };
      if (route() === 'entdecken' && S.disc === 'ch' && ckey() === 'pop') render();
    }
    if (S.kind === 'book' && ckey() === 'pop' && !S.charts.pop) {
      const m = popRead();
      if (m) {
        S.charts.pop = { list: m.l, src: popSrc, at: Date.now() };
        S.err.cha = '';
        ctl.cha = Symbol();
        delete S.busy.cha;
        if (m.d !== today()) setTimeout(popAhead, 1500);
        return render();
      }
    }
    if (S.kind === 'book' && ckey() === 'neu' && !S.charts.neu) {
      const m = neuRead();
      if (m) {
        S.charts.neu = { list: m.l.map(mitZeit), src: neuSrc, at: Date.now() };
        S.err.cha = '';
        ctl.cha = Symbol();
        delete S.busy.cha;
        setTimeout(neuAhead, 1500);
        return render();
      }
    }
    const k = S.kind,
      c = ckey(),
      d = cdef()[0],
      a = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
    S.err.cha = '';
    if (d === 'sp' || (S.charts[c] && Date.now() - S.charts[c].at < 36e5 * 6)) return;
    load(
      'cha',
      'x',
      async () => {
        if (d === 'neu') {
          const m = neuRead();
          if (m) {
            setTimeout(neuAhead, 1500);
            return { list: m.l.map(mitZeit), src: neuSrc };
          }
          const zeig = (l) => {
            S.charts.neu = { list: l.map(mitZeit), src: neuSrc, at: Date.now() };
            soft();
          };
          if (neuTeil) zeig(neuTeil);
          neuHits.add(zeig);
          try {
            return { list: (await neuHol()).map(mitZeit), src: neuSrc };
          } finally {
            neuHits.delete(zeig);
          }
        }
        if (d === 'pop') {
          /* noch nichts gemerkt: erst ein Teil, der Rest kommt darunter dazu */
          let teil = null;
          const zeig = (l) => {
            teil = l;
            S.charts.pop = { list: l, src: popSrc, at: Date.now() };
            soft();
          };
          if (popTeil) zeig(popTeil);
          popHits.add(zeig);
          let l;
          try {
            l = await popHol();
          } catch (e) {
            if (!teil) throw e;
            l = [];
          } finally {
            popHits.delete(zeig);
          }
          if (!teil) return { list: l, src: popSrc };
          const da = new Set(teil.map((x) => x.wd));
          return { list: [...teil, ...l.filter((x) => !da.has(x.wd))], src: popSrc };
        }
        return {
          list: await Api.best(k, { year: 'all', genre: S.cg }),
          src: 'Bewertungen von ' + a('https://www.themoviedb.org', 'TMDB'),
        };
      },
      (v) => {
        if (v.list.length) S.charts[c] = { ...v, at: Date.now() };
        else S.err.cha = 'Dazu gibt es gerade keine Liste.';
      },
    );
  }
  /* Top 250 schon holen, während „Für dich“ zu sehen ist */
  async function topAhead() {
    const k = S.kind,
      c = ckey();
    if (k === 'book' || S.cg || route() !== 'entdecken' || S.disc !== 'me' || topAhead.an || (S.charts[c] && Date.now() - S.charts[c].at < 36e5 * 6)) return;
    topAhead.an = true;
    try {
      const l = await Api.best(k, { year: 'all', genre: '' });
      if (l.length && !S.charts[c]) S.charts[c] = { list: l, src: 'Bewertungen von <a href="https://www.themoviedb.org" target="_blank" rel="noopener">TMDB</a>', at: Date.now() };
    } catch {}
    topAhead.an = false;
  }
  const kt = Api.kt;
  const same = (a, b) => {
    if (a.type !== b.type) return false;
    if (a.tmdb && b.tmdb) return a.tmdb === b.tmdb;
    if (a.ol && b.ol && a.ol === b.ol) return true;
    if (a.type !== 'book' && a.year && b.year && Math.abs(a.year - b.year) > 1) return false;
    const A = [kt(a.title), kt(a.titleEn)].filter(Boolean);
    return [kt(b.title), kt(b.titleEn)].some((t) => t && A.includes(t)) || (a.type === 'book' && nahe(a, b));
  };
  /* Dasselbe Buch, nur anders geschrieben: gleiche ISBN, „Pogacar“ und „Pogačar“ oder einer hat den Untertitel dabei.
     Bei Erzähltem ist der Untertitel oft der Band einer Reihe, dort zählt er nicht. */
  const kopf = new Map();
  const teil = (t) => {
    let k = kopf.get(t);
    if (!k) {
      if (kopf.size > 20000) kopf.clear();
      const u = /^(.*?)(?::\s|[?!.]\s|\s[-–—]\s|\s\()(.*)$/.exec(t);
      kopf.set(t, (k = { v: rvTitle(t), h: u && !/\b(band|bd|teil|buch|vol|volume|book|part)\b\.?\s*\d/i.test(u[2]) ? rvTitle(u[1]) : '' }));
    }
    return k;
  };
  const nahe = (a, b) => {
    const i = rvIsbn(a.isbn);
    if (i && i === rvIsbn(b.isbn)) return true;
    const T = (x) => [x.title, x.titleEn].filter(Boolean).map(teil),
      P = T(a),
      Q = T(b),
      ganz = P.some((p) => p.v && Q.some((q) => q.v === p.v)),
      kurz = !ganz && P.some((p) => Q.some((q) => (p.h.length > 3 && p.h === q.v) || (q.h.length > 3 && q.h === p.v)));
    if (!(ganz || kurz) || !Api.sameWho(a.author, b.author)) return false;
    return ganz || ![a, b].some((x) => x.series || (x.genre && !RVFACT.test(x.genre)));
  };
  const has = (x) => list().find((y) => same(x, y));
  /* Inhalt, Cover, Reihe, Anbieter und fehlende Angaben */
  function details(id, draft, x, bg) {
    load(
      'sum' + id,
      'x',
      () => Api.details(x),
      (p) => {
        const cur0 = draft && !S.moved[id] ? S.drafts[id] : lib()[S.moved[id] || id];
        if (!cur0) return;
        const q = { full: today() },
          good = cur0.type === 'book' && cur0.sumSrc && !thin(cur0) && !/^(Apple|Google)/.test(p.sumSrc?.name || '');
        for (const k in p) {
          if (good && (k === 'summary' || k === 'sumSrc')) continue;
          if (k === 'summary' && cur0.summary && !cur0.sumSrc) continue;
          if (k === 'sumSrc' && cur0.summary && !cur0.sumSrc) continue;
          q[k] = p[k];
        }
        /* Inhaltsangaben gibt es nur auf Deutsch, englische aus früheren Versionen fallen weg */
        if (foreign(cur0) && !p.summary) q.summary = q.sumSrc = undefined;
        patchId(id, draft, q);
        paint(S.moved[id] || id, draft && !S.moved[id]);
      },
      bg,
    );
  }
  /* Ähnliche Titel: einmal einen großen Vorrat holen, dann bei jedem Tippen die nächsten acht zeigen */
  const pool = {};
  let simNew = false;
  /* Vorschläge werden seit Update 16 anders ausgewählt. Titel mit älteren Vorschlägen bekommen beim Öffnen neue. */
  /* Merker sq: so wurden sie berechnet. Bücher seit Update 51 neu (3), mit geklärtem Genre und getrennt nach
     Sachbuch und Erzähltem, seit Update 65 (4) aus demselben Genre und nach Bekanntheit in Deutschland. */
  const sqNow = (x) => (x.type === 'book' ? 4 : 2),
    sqOk = (x) => x.sq === sqNow(x);
  /* Ohne Genre hielt die Suche jedes Buch für einen Roman. „Sachbuch“ heißt bei Open Library oft nur: keine Schlagworte. Beides klärt vorher Apple. */
  const gVague = (x) => x.type === 'book' && !x.gx && x.gn !== 2 && (!x.genre || x.genre === 'Sachbuch' || x.genre === 'Comic und Manga');
  async function simOf(x) {
    if (gVague(x) && x.author) {
      const g = await Api.genreFor(x).catch(() => null);
      if (g != null) {
        x = { ...x, genre: g || x.genre };
        if (S.items[x.id] && gVague(S.items[x.id])) patchId(x.id, false, { ...(g ? { genre: g } : {}), gn: 2 });
      }
    }
    return Api.similar(x);
  }
  function similar(id, draft, x, bg) {
    /* Vorschläge aus Apples Katalog haben keine Kennung, dort zählen Titel und Autor */
    const key = (y) => y.ol || y.tmdb || kt(y.title) + '|' + kt(y.author),
      p = (pool[id] ??= { l: null, shown: new Set(sqOk(x) ? (x.similar || []).map(key) : []) });
    const next = () => {
      const part = new Set((x.saga?.parts || []).map((q) => kt(q.title))),
        all = p.l.filter((y) => !same(y, x) && has(y)?.status !== 'done' && !neinHat(y) && !part.has(kt(y.title)));
      let n = all.filter((y) => !p.shown.has(key(y)));
      /* einmal durch: von vorn, aber nicht sofort dieselben */
      if (n.length < 4) {
        const now = new Set((curItem().x?.similar || x.similar || []).map(key));
        p.shown.clear();
        n = n.concat(all.filter((y) => !now.has(key(y)) && !n.includes(y)));
      }
      n = n.slice(0, 8);
      n.forEach((y) => p.shown.add(key(y)));
      if (n.length) {
        simNew = !bg;
        patchId(id, draft, { similar: n.map(strip), sq: sqNow(x) });
      } else if (bg) patchId(id, draft, { similar: undefined, sq: sqNow(x) });
      else S.err['sim' + id] = 'Dazu habe ich gerade nichts Neues gefunden.';
    };
    if (p.l) {
      S.err['sim' + id] = '';
      const left = () => p.l.filter((y) => !same(y, x) && has(y)?.status !== 'done' && !p.shown.has(key(y))).length;
      p.step ??= 0;
      /* Vorrat fast leer: bei Büchern weitere Jahrgänge aus Apples Katalog dazuholen, erst danach von vorn */
      if (x.type === 'book' && Api.apple && left() < 8 && p.step < Api.likeSteps) {
        load(
          'sim' + id,
          'x',
          async () => {
            for (let i = 0; i < 3 && left() < 8 && p.step < Api.likeSteps; i++) {
              const old = new Set(p.l.map((y) => kt(y.title)));
              p.l = p.l.concat((await Api.likeMore(x, p.step++).catch(() => [])).filter((y) => !old.has(kt(y.title))));
            }
          },
          next,
        );
        return;
      }
      next();
      render();
      return;
    }
    load(
      'sim' + id,
      'x',
      () => simOf({ id, ...x }),
      (l) => {
        p.l = l;
        if (!draft && l.length && S.items[id] && !vrOk(S.items[id])) patchId(id, false, { vr: vorrat(x, l) });
        next();
      },
      bg,
    );
  }
  /* Einmal pro Titel vollständig laden, Streaminganbieter nach einer Woche neu */
  function autoSum() {
    const { id, draft, x } = curItem();
    if (!/^[td]-/.test(route()) || !x?.title || S.edit || S.auto[id] || S.busy['sum' + id]) return;
    /* am iPhone gemerkte Bücher bekommen auf einem anderen Gerät noch das deutsche Cover */
    const old =
      x.type === 'book'
        ? Api.apple && !x.cover && (!x.img || x.enCover)
        : foreign(x) || !x.watch?.v || (Date.now() - new Date(x.watch.at)) / 864e5 > 7;
    if (x.full && !old) return;
    S.auto[id] = 1;
    details(id, draft, x);
  }
  /* Ähnliche Titel erst, wenn die Angaben geladen sind: Dann kennt die App Autor, Genre und Inhalt, und die Kataloge werden
     nicht doppelt gefragt */
  /* Englisch: Inhaltstext und englischen Titel einmal je Titel nachladen, gespeichert als sumEn */
  /* Titel von vor Update 22 kennen ihre Besetzung noch nicht */
  /* Bewertung der anderen beim Öffnen holen und nach 30 Tagen erneuern */
  function autoCrowd() {
    const { id, draft, x } = curItem();
    if (!/^[td]-/.test(route()) || !x?.title || !crowdOld(x) || S.edit || S.auto['p' + id]) return;
    if (x.type === 'book' ? !x.author : !Api.keys.tmdb || S.busy['sum' + id]) return;
    S.auto['p' + id] = 1;
    if (!x.pub) {
      S.busy['pub' + id] = 1;
      soft();
    }
    Api.crowd(x)
      .then((p) => patchId(id, draft, { pub: { ...p, d: today() } }))
      .catch(() => {})
      .then(() => {
        delete S.busy['pub' + id];
        soft();
      });
  }
  function autoCast() {
    const { id, draft, x } = curItem();
    if (!/^[td]-/.test(route()) || !x?.title || x.type === 'book' || x.cast || !x.full || !Api.keys.tmdb || S.edit) return;
    if (S.busy['sum' + id] || S.auto['c' + id]) return;
    S.auto['c' + id] = 1;
    Api.cast(x)
      .then((cast) => {
        patchId(id, draft, { cast });
        soft();
      })
      .catch(() => {});
  }
  function autoEn() {
    const { id, draft, x } = curItem();
    if (!LG || !/^[td]-/.test(route()) || !x?.title || x.sumEn || S.edit || S.auto['e' + id] || S.busy['sum' + id])
      return;
    if (x.type !== 'book' && !Api.keys.tmdb) return;
    S.auto['e' + id] = 1;
    Api.englishText(x)
      .then((p) => {
        const now = draft && !S.moved[id] ? S.drafts[id] : lib()[S.moved[id] || id];
        if (!now) return;
        if (now.titleEn) delete p.titleEn;
        patchId(id, draft, p);
        soft();
      })
      .catch(() => {});
  }
  function autoSim() {
    const { id, draft, x } = curItem();
    if (!/^[td]-/.test(route()) || !x?.title || S.edit || sqOk(x) || S.auto['s' + id]) return;
    if (S.busy['sum' + id] || S.busy['sim' + id] || (!x.full && !S.auto[id]) || (x.type !== 'book' && !Api.keys.tmdb)) return;
    S.auto['s' + id] = 1;
    similar(id, draft, x, true);
  }
  /* Farbe aus dem Cover ableiten */
  function toneFrom(im, buch) {
    const m = document.createElement('canvas');
    m.width = 20;
    m.height = 30;
    const g = m.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, 20, 30);
    const d = g.getImageData(0, 0, 20, 30).data,
      s = [0, 0, 0, 0],
      /* Orange eines kleinen Bestseller-Aufklebers, bei Büchern zählt es nicht */
      or = (i) => d[i] > 150 && d[i] - d[i + 2] > 95 && d[i + 1] < d[i] * 0.52 && d[i + 1] > d[i + 2];
    let n = 0;
    if (buch) for (let i = 0; i < d.length; i += 4) if (or(i)) n++;
    for (let i = 0; i < d.length; i += 4) {
      if (n && n < 80 && or(i)) continue;
      const w = (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) ** 2 + 30;
      for (let j = 0; j < 3; j++) s[j] += d[i + j] * w;
      s[3] += w;
    }
    return (
      '#' +
      s
        .slice(0, 3)
        .map((v) =>
          Math.round(v / s[3])
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  }
  /* Drei Farben für den Buchrücken: Grund, erste und zweite Farbe. Hat das Cover einen einfarbigen Rand (Diogenes zum Beispiel),
     ist er der Grund, sonst die größte zusammenhängende Fläche. Das Orange kleiner Bestseller-Aufkleber zählt nicht. */
  function spineTones(im) {
    const W = 80,
      H = 120,
      m = document.createElement('canvas');
    m.width = W;
    m.height = H;
    const g = m.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, W, H);
    const p = g.getImageData(0, 0, W, H).data,
      B = new Map(),
      rand = [];
    for (let i = 0; i < W * H; i++) {
      const c = [p[i * 4], p[i * 4 + 1], p[i * 4 + 2]],
        k = ((c[0] >> 4) << 8) | ((c[1] >> 4) << 4) | (c[2] >> 4),
        b = B.get(k) || [0, 0, 0, 0];
      for (let j = 0; j < 3; j++) b[j] += c[j];
      b[3]++;
      B.set(k, b);
      const x = i % W,
        y = (i / W) | 0;
      if (x > 1 && x < W - 2 && y > 1 && y < H - 2 && (x < 6 || x > W - 7 || y < 6 || y > H - 7)) rand.push(c);
    }
    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
      sat = (c) => (Math.max(...c) ? (Math.max(...c) - Math.min(...c)) / Math.max(...c) : 0),
      N = W * H;
    let l = [...B.values()].map((b) => ({ c: [b[0] / b[3], b[1] / b[3], b[2] / b[3]], n: b[3] }));
    const nah = (c, q) => l.reduce((a, e) => a + (far(e.c, c) < q ? e.n : 0), 0),
      auf = nah([232, 62, 16], 42),
      ton = ([a, b, c]) => {
        const m = Math.max(a, b, c),
          d = m - Math.min(a, b, c);
        return d && m === a ? (60 * (b - c)) / d : 180;
      };
    /* auch die Ränder des Aufklebers, dort mischt sich das Orange mit dem Bild */
    if (auf > N * 0.004 && auf < N * 0.09) l = l.filter((e) => sat(e.c) < 0.3 || ton(e.c) < 0 || ton(e.c) > 25);
    const mitte = [0, 1, 2].map((j) => rand.map((c) => c[j]).sort((a, b) => a - b)[rand.length >> 1]);
    const best = (q, f) => q.reduce((a, e) => ((e.w = f(e)) > (a?.w ?? -1) ? e : a), null);
    let bg = rand.filter((c) => far(c, mitte) < 34).length > rand.length * 0.72 ? mitte : best(l, (e) => nah(e.c, 55) + e.n * 0.3)?.c || mitte;
    const lu = lumOf(bg);
    const f1 = l.filter((e) => far(e.c, bg) > 78 && nah(e.c, 45) > N * 0.006),
      wert = (e) => sat(e.c) * (Math.max(...e.c) / 255) ** 0.6 * 1.5 + Math.min(nah(e.c, 45) / (N * 0.15), 0.7) + Math.min(conOf(lu, lumOf(e.c)), 5) * 0.06,
      c1 = best(f1, wert)?.c || bg.map((v) => (lu > 0.3 ? v * 0.55 : v + (255 - v) * 0.45)),
      c2 =
        best(
          f1.filter((e) => far(e.c, c1) > 75),
          wert,
        )?.c || c1.map((v, j) => (v + bg[j]) / 2);
    if (lu < 0.006) bg = bg.map((v) => v + 11);
    return [bg, c1, c2].map(hexOf).join('');
  }
  function paint(id, draft) {
    const x = draft ? S.drafts[id] : lib()[id],
      u = x && picOf(x);
    if (!u || (x.toneOf === u && (x.type !== 'book' || x.rk))) return;
    rkOffen++;
    pixels(u)
      .then((im) => {
        /* die bisherige Farbe bleibt, solange das Cover dasselbe ist */
        delete S.auto['tf' + id];
        if (x.type === 'book' && !x.rk) rkHalt.set(id, x.tone);
        patchId(id, draft, { ...(x.toneOf === u && x.tone ? {} : { tone: toneFrom(im, x.type === 'book') }), toneOf: u, ...(x.type === 'book' ? { rk: spineTones(im) } : {}) });
        soft();
      })
      .then(() => rkOffen--)
      .catch(() => {
        rkOffen--;
        /* bis zu dreimal versuchen, die Zwischenstelle kann gerade voll sein */
        const n = (S.auto['tf' + id] = (S.auto['tf' + id] || 0) + 1);
        if (n < 3) delete S.auto['t' + id];
        toneAt = Math.max(toneAt, Date.now() + 15000);
      });
  }
  const lack = (x) => [!rawPic(x) && 'Cover', !x.genre && !x.gx && 'Genre', x.type === 'book' && !x.pages && 'Seitenzahl'].filter(Boolean),
    /* noch nicht gesucht (miss) oder gesucht und nichts gefunden (leer). Merker nf: gesucht. */
    miss = () => list().filter((x) => !x.nf && (x.lb || lack(x).length)),
    leer = () => list().filter((x) => x.nf && !x.lb && lack(x).length);
  async function fill(list, tick) {
    let n = 0,
      i = 0;
    for (const x of list) {
      tick?.(i++);
      try {
        const f = await Api.find(x),
          y = lib()[x.id];
        if (!y) continue;
        /* Kennt die Suche kein Genre, fragt genreFor Apple und danach Open Library */
        let g = '',
          q = {};
        if (y.type === 'book' && !y.genre && !y.gx && !f?.genre) {
          g = await Api.genreFor({ ...x, ...y });
          q = { gn: 2 };
          if (Api.viaRelay) await new Promise((r) => setTimeout(r, 3200));
        }
        if (f || g) {
          const p = f ? Api.merge(y, f) : {};
          if (g) p.genre = g;
          /* Letterboxd nennt den internationalen Titel, groß steht bei uns der deutsche */
          if (y.lb) Object.assign(p, { title: f?.title || y.title, titleEn: !f || kt(f.title) === kt(y.title) ? '' : y.title, lb: undefined });
          if (Object.keys(p).length) {
            save(x.id, { ...y, ...p, ...q, nf: 1 });
            n++;
          } else save(x.id, { ...y, ...q, nf: 1 });
          paint(x.id);
        } else save(x.id, { ...y, ...q, nf: 1 });
      } catch (e) {
        if (e.code === 'no_key' || e.status === 401) continue;
        if (e.status === 429 || e.status === 503 || navigator.onLine === false) {
          fill.stop = 1;
          break;
        }
      }
      await new Promise((r) => setTimeout(r, x.type === 'book' ? 250 : 60));
    }
    return n;
  }
  /* Freunde sofort zeigen: Der letzte Stand von Freunden und Neuigkeiten liegt auf dem Gerät, höchstens sieben Tage alt.
     Beim Öffnen steht er gleich da, der neue kommt still nach. Beim Abmelden löscht reset() ihn. */
  const frKey = () => 'stapel-freunde:' + Store.user?.id;
  function frSave() {
    if (!S.ready || !Store.user || !S.friends || !S.feed) return;
    try {
      const t = JSON.stringify({ at: Date.now(), j: S.frJ, f: S.friends, n: S.feed });
      t.length < 4e5 ? localStorage.setItem(frKey(), t) : localStorage.removeItem(frKey());
    } catch {}
  }
  function frRead() {
    if (!Store.cloud || !Store.user || S.friends || S.feed !== undefined) return;
    try {
      const c = JSON.parse(localStorage.getItem(frKey()) || 'null');
      if (!c || !(Date.now() - c.at < 6048e5) || !Array.isArray(c.f) || !Array.isArray(c.n)) return;
      S.friends = c.f;
      S.frJ = c.j || new Date(c.at).getUTCFullYear();
      S.feed = c.n;
      if (c.n.some((e) => e.rn != null)) S.re = true;
      const g = JSON.parse(localStorage.getItem(frKey() + ':r') || 'null');
      if (g && Date.now() - g.at < 6048e5)
        for (const f of c.f) {
          const q = g.l?.[f.id];
          if (!Array.isArray(q?.l) || !q.d) continue;
          S.fl[f.id + 'book'] = { at: 0, t: q.t, list: q.l, teil: q.n };
          S.fs[f.id] = q.d;
        }
    } catch {}
  }
  /* Regale der Freunde fürs nächste Öffnen: je die ersten 60 Bücher, Holz und Deko, zusammen höchstens 300.000 Zeichen */
  function frRegale() {
    clearTimeout(frRegale.t);
    frRegale.t = setTimeout(() => {
      if (!S.ready || !Store.user || !S.friends) return;
      const l = {};
      let z = 0;
      for (const f of S.friends) {
        const c = S.fl[f.id + 'book'],
          d = S.fs[f.id];
        if (!c || !d) continue;
        const e = { t: c.at || c.t, n: c.teil || c.list.length, l: c.list.slice(0, 60).map(({ sum, sumEn, cast, ...x }) => x), d };
        z += JSON.stringify(e).length;
        if (z > 3e5) break;
        l[f.id] = e;
      }
      try {
        localStorage.setItem(frKey() + ':r', JSON.stringify({ at: Date.now(), l }));
      } catch {}
    }, 1500);
  }
  /* Regale nacheinander vorab holen, was jünger als sechs Stunden ist, reicht. Beim Antippen wird ohnehin nachgesehen. */
  async function frRegalAhead() {
    const u = Store.user?.id;
    for (const f of (S.friends || []).slice(0, 12)) {
      if (Store.user?.id !== u || document.hidden) return;
      const c = S.fl[f.id + 'book'];
      if (!c || Date.now() - (c.at || c.t || 0) > 216e5) await loadShelf(f.id);
      if (!S.fof[f.id]) await loadFof(f.id);
      await new Promise((r) => setTimeout(r, 120));
    }
  }
  /* kurz nach dem Start im Hintergrund, samt der ersten Cover, damit beim Öffnen nichts mehr nachkommt */
  async function frAhead() {
    if (!S.ready || S.view) return;
    if (route() === 'freunde') return void frRegalAhead();
    await Promise.all([loadFriends(), loadFeed()]);
    setTimeout(frRegalAhead, 400);
    mitAhead();
    const kind = S.fk;
    for (const e of (S.feed || []).filter((e) => e.x && (!kind || e.x.type === kind)).slice(0, 8)) {
      const u = picOf(e.x);
      if (!u || seen.has(u)) continue;
      const i = new Image();
      if (cors(u)) i.crossOrigin = 'anonymous';
      i.onload = () => i.naturalWidth > 9 && seen.add(u);
      i.src = u;
    }
  }
  addEventListener('pagehide', frSave);
  document.addEventListener('visibilitychange', () => document.hidden && frSave());
  async function loadFriends() {
    if (!Store.cloud || (S.busy.fr && !S.friends)) return;
    return load(
      'fr',
      'x',
      async () => {
        try {
          const [l, inv] = await Promise.all([Store.friends(), S.inv || Store.openInvite().catch(() => null)]);
          S.inv ||= inv;
          return l;
        } catch (e) {
          if (!S.friends) S.err.fr = netErr(e);
          throw e;
        }
      },
      (l) => {
        S.friends = l;
        S.frJ = new Date().getUTCFullYear();
        if (S.fr && !l.some((f) => f.id === S.fr)) S.fr = null;
        frSave();
      },
      !!S.friends || !/^freunde/.test(route()),
    );
  }
  /* offene Empfehlungen holen. S.recIn bleibt leer (null), solange die Datenbank das noch nicht kann. */
  let recAt = 0;
  async function loadRecs() {
    if (!Store.cloud || !Store.user || !S.ready) return;
    recAt = Date.now();
    if (S.chats === undefined) loadChats();
    loadReqs();
    loadRv();
    loadBl();
    loadPic();
    try {
      const l = await Store.recs(),
        n =
          l &&
          l
            .map((r) => ({
              id: r.id,
              from: String(r.from || ''),
              name: String(r.name || '').slice(0, 40),
              note: String(r.note || '').slice(0, 200),
              card: safeCard(r.card),
            }))
            .filter((r) => r.card.title);
      if (JSON.stringify(n) === JSON.stringify(S.recIn)) return;
      S.recIn = n;
      if (/^(regal|entdecken|statistik|freunde|[td]-)/.test(route())) soft();
    } catch {}
  }
  /* Profilbilder: Das Gerät merkt sich den letzten Stand und fragt nur nach Neuem, höchstens alle fünf Minuten */
  const picK = () => 'stapel-bild:' + Store.user?.id;
  let picAt = 0,
    picWer = '';
  const picU = (e) => {
    if (!PICF.test(e.v)) return e;
    const b = atob(e.v.slice(23)),
      a = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return { ...e, u: URL.createObjectURL(new Blob([a], { type: 'image/jpeg' })) };
  };
  function picSet(l) {
    const alt = S.pic || {};
    S.pic = l;
    for (const k in alt) if (alt[k].u && alt[k].u !== l[k]?.u) setTimeout(URL.revokeObjectURL, 9000, alt[k].u);
    try {
      localStorage.setItem(picK(), JSON.stringify(Object.fromEntries(Object.entries(l).map(([k, e]) => [k, { v: e.v, at: e.at, id: e.id }]))));
    } catch {}
  }
  /* gemerkter Stand, sofort beim Start */
  function picRead() {
    const u = Store.user?.id;
    if (!u || picWer === u) return;
    picWer = u;
    picAt = 0;
    try {
      const l = JSON.parse(localStorage.getItem(picK()) || 'null');
      if (l) S.pic = Object.fromEntries(Object.entries(l).filter(([, e]) => PICD.test(e?.v) || PICF.test(e?.v)).map(([k, e]) => [k, picU(e)]));
    } catch {}
  }
  async function loadPic(jetzt) {
    if (!Store.cloud || !Store.user || !S.ready) return;
    picRead();
    if (!jetzt && Date.now() - picAt < 3e5) return;
    picAt = Date.now();
    const u = Store.user.id,
      alt = S.pic || {};
    try {
      const l = await Store.pictures(Object.fromEntries(Object.values(alt).map((e) => [e.id, e.at])));
      if (Store.user?.id !== u) return;
      if (!l) {
        S.pic = null;
        return;
      }
      const neu = {};
      for (const e of l) {
        const k = e.me ? 'me' : String(e.id),
          v = typeof e.v === 'string' ? e.v : alt[k]?.at === e.at ? alt[k].v : '';
        if (alt[k]?.at === e.at && alt[k].v === v) neu[k] = alt[k];
        else if (PICD.test(v) || PICF.test(v)) neu[k] = picU({ v, at: String(e.at), id: String(e.id) });
      }
      const gleich = S.pic && Object.keys(neu).length === Object.keys(alt).length && Object.keys(neu).every((k) => alt[k] === neu[k]);
      if (gleich) return;
      picSet(neu);
      soft();
    } catch {}
  }
  /* neues eigenes Bild, leer heißt Buchstabe */
  async function picSave(v) {
    const alt = S.pic || {},
      { me, ...rest } = alt,
      u = Store.user.id;
    picSet(v ? { ...rest, me: picU({ v, at: '0', id: u }) } : rest);
    render();
    try {
      const at = await Store.setPicture(v);
      if (S.pic?.me?.v === v) picSet({ ...S.pic, me: { ...S.pic.me, at } });
      return true;
    } catch (e) {
      picSet(me ? { ...rest, me } : rest);
      render();
      toast(netErr(e));
    }
  }
  /* freigeschaltete Andenken, dazu das gewählte */
  const picHab = () => {
    const l = (DKO?.list || []).map((e) => e[0]).filter((k) => dkGot(k) && dkArt(k)),
      m = PICD.exec(S.pic?.me?.v || '');
    return m && !l.includes(m[1]) ? [m[1], ...l] : l;
  };
  V['m-bild'] = () => {
    const v = S.pic?.me?.v || '',
      m = PICD.exec(v),
      l = picHab();
    return `<div class="top"><button class="ic" data-a="up" data-v="m-konto" aria-label="Zurück">${ico('back')}</button><h1>Profilbild</h1></div><div style="max-width:600px">${
      S.pic
        ? `<div class="pgr">${avatar(S.name || 'Du', '', 'me')}</div><div class="two"><label class="btn" style="cursor:pointer">${m || !v ? 'Foto wählen' : 'Anderes Foto'}<input id="pfo" type="file" accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0"></label><button class="btn s" data-a="pweg"${v ? '' : ' disabled'}>Nur Buchstabe</button></div><p class="mut sm" id="pfs" role="status" style="margin-top:14px">Dein Bild sehen nur deine Freunde.</p>${
            m
              ? `<section class="sec"><h2>Farbe</h2><div class="pfa" role="group" aria-label="Farbe">${AVC.map((c, i) => `<button data-a="pfarb" data-v="${i}" style="--c:${c}" aria-pressed="${+m[2] === i}" aria-label="Farbe ${i + 1}"></button>`).join('')}</div></section>`
              : ''
          }<section class="sec"><h2>Deine Andenken</h2><p class="mut sm" style="margin-top:3px">${l.length ? 'Mit jedem freigeschalteten Stück kommt eins dazu.' : 'Mit dem ersten gelesenen Buch bekommst du die Tasse.'}</p>${
            l.length ? `<div class="pgi" role="group" aria-label="Andenken">${l.map((k, i) => `<button data-a="pdeko" data-v="${k}" aria-pressed="${m?.[1] === k}" aria-label="${esc(TX(dkDef(k)?.n || ''))}">${picDeko(k, m?.[1] === k ? +m[2] : (i * 3 + 1) % AVC.length)}</button>`).join('')}</div>` : ''
          }</section>`
        : '<p class="mut">Das geht gerade noch nicht.</p>'
    }</div>`;
  };
  /* Foto zuschneiden: schieben mit dem Finger, Größe mit dem Regler */
  let pz = null;
  const pfoSag = (t) => {
    const e = $('#pfs');
    if (e) e.textContent = TX(t);
  };
  async function picCut(f) {
    pfoSag('Foto wird geöffnet …');
    try {
      if (!f.size) throw 0;
      const u = URL.createObjectURL(f),
        im = new Image();
      im.src = u;
      await im.decode();
      const k = Math.min(1, 1024 / Math.min(im.width, im.height)),
        c = document.createElement('canvas');
      c.width = Math.round(im.width * k);
      c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      pz = { c, z: 1, x: c.width / 2, y: c.height / 2 };
      sheet(
        `<h2>Ausschnitt wählen</h2><p class="mut sm" style="margin:4px 0 16px">Schieb das Foto zurecht.</p><div class="pzu"><canvas id="pzc" width="560" height="560" aria-label="Ausschnitt"></canvas></div><label class="lab" for="pzz" style="margin-top:20px">Größe</label><input id="pzz" type="range" min="1" max="4" step="0.01" value="1" style="--p:0%"><button class="btn w" data-a="pzok" style="margin-top:20px">So übernehmen</button>`,
        () => (pz = null),
      );
      const e = $('#pzc');
      let t = null;
      e.addEventListener('pointerdown', (v) => {
        t = [v.clientX, v.clientY];
        e.setPointerCapture(v.pointerId);
      });
      e.addEventListener('pointermove', (v) => {
        if (!t || !pz) return;
        const q = picSeite() / e.clientWidth;
        pz.x -= (v.clientX - t[0]) * q;
        pz.y -= (v.clientY - t[1]) * q;
        t = [v.clientX, v.clientY];
        picMal();
      });
      for (const n of ['pointerup', 'pointercancel']) e.addEventListener(n, () => (t = null));
      $('#pzz').addEventListener('input', (v) => {
        pz.z = +v.target.value;
        v.target.style.setProperty('--p', ((pz.z - 1) / 3) * 100 + '%');
        picMal();
      });
      picMal();
      pfoSag('Dein Bild sehen nur deine Freunde.');
    } catch {
      pfoSag('Dieses Foto lässt sich nicht öffnen. Mach in der Fotos-App ein Bildschirmfoto davon und nimm das.');
    }
  }
  const picSeite = () => Math.min(pz.c.width, pz.c.height) / pz.z;
  function picMal(ziel = $('#pzc')) {
    const s = picSeite(),
      c = pz.c;
    pz.x = clamp(s / 2, pz.x, c.width - s / 2);
    pz.y = clamp(s / 2, pz.y, c.height - s / 2);
    const g = ziel.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, ziel.width, ziel.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, pz.x - s / 2, pz.y - s / 2, s, s, 0, 0, ziel.width, ziel.height);
  }
  /* Kurzrezensionen aller Freunde holen. S.rvs bleibt leer (null), solange die Datenbank das noch nicht kann. */
  let rvAt = 0;
  async function loadRv() {
    if (!Store.cloud || !Store.user || !S.ready) return;
    rvAt = Date.now();
    const u = Store.user.id;
    try {
      if (RVMAX < 1000) RVMAX = (await Store.reviewLimit().catch(() => 0)) || 300;
      const l = await Store.reviews(),
        num0 = (v) => (+v > 0 ? +v : undefined),
        str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
      if (Store.user?.id !== u) return;
      const n =
        l &&
        l
          .filter((r) => r && KD[r.type] && typeof r.text === 'string' && r.text.trim() && r.from)
          .map((r) => ({
            k: hash(r.from + '|' + r.key).toString(36) + '-' + String(r.key).replace(/[^\w-]/g, ''),
            key: String(r.key),
            from: String(r.from),
            name: str(r.name, 40) || 'Ohne Namen',
            type: r.type,
            title: str(r.title, 300),
            titleEn: str(r.titleEn, 300),
            author: str(r.author, 300),
            series: str(r.series, 200),
            genre: str(r.genre, 60),
            tmdb: num0(r.tmdb),
            ol: str(r.ol, 40),
            isbn: str(r.isbn, 20),
            status: r.status,
            rating: Math.min(5, num0(r.rating) || 0),
            t: rvClean(r.text).slice(0, 1000),
            s: r.spoiler === true,
            at: str(r.at, 10),
          }));
      if (JSON.stringify(n) === JSON.stringify(S.rvs)) return;
      S.rvs = n;
      try {
        n ? localStorage.setItem('stapel-kann-rv', u) : localStorage.removeItem('stapel-kann-rv');
      } catch {}
      if (/^([td]-|freunde$)/.test(route())) soft();
    } catch {}
  }
  function autoRv() {
    if (/^[td]-/.test(route()) && Date.now() - rvAt > 6e4) loadRv();
  }
  async function loadFb() {
    if (!Store.cloud || !Store.user || !S.ready) return;
    try {
      const n = await Store.inbox();
      if (JSON.stringify(n) === JSON.stringify(S.fb)) return;
      S.fb = n;
      if (/^(regal|mehr|m-eingang)$/.test(route())) soft();
    } catch {}
  }
  async function sendFb() {
    const t = $('#fbt').value.trim();
    if (S.busy.fb) return;
    if (t.length < 3) return toast('Schreib erst ein paar Worte.');
    fbDraft(t);
    S.busy.fb = 1;
    render();
    try {
      const UA = navigator.userAgent,
        ios = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1),
        dev = ios ? 'iPhone oder iPad' : /Android/.test(UA) ? 'Android' : 'Computer',
        home = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
      await Store.sendFeedback(t, `${dev}, ${home ? 'Home-Bildschirm' : 'Browser'}, Version ${VERSION}`);
      fbDraft('');
      S.fbok = true;
      loadFb();
    } catch (e) {
      toast(/zu viele/.test(e?.message) ? 'Heute hast du schon viel geschrieben. Versuche es morgen noch einmal.' : 'Das hat nicht geklappt. Dein Text bleibt hier stehen.');
    }
    delete S.busy.fb;
    if (route() === 'm-feedback') render();
  }
  function answerRec(id, yes) {
    const g = recGroups().find((q) => q.by.some((r) => r.id === id));
    if (!g) return;
    const ids = g.by.map((r) => r.id),
      h = has(g.x);
    if (yes) {
      const rec = g.by.map((r) => strip2({ n: r.name, t: r.note || undefined }));
      if (h) {
        if (h.status === 'want')
          save(h.id, strip({ ...lib()[h.id], rec: [...(h.rec || []).filter((a) => !rec.some((b) => b.n === a.n)), ...rec] }));
      } else
        save(nid(), strip({ ...g.x, status: 'want', added: today(), format: g.x.type === 'book' ? 'read' : undefined, rec }));
    }
    S.recIn = S.recIn.filter((r) => !ids.includes(r.id));
    render();
    Store.answerRec(ids, yes);
  }
  async function loadBl() {
    try {
      const l = await Store.blocks(),
        n = l && l.filter((p) => p?.id).map((p) => ({ id: String(p.id), name: String(p.name || '').slice(0, 40) }));
      if (JSON.stringify(n) === JSON.stringify(S.bl)) return;
      S.bl = n;
      if (/^([td]-|freunde$|m-konto$)/.test(route())) soft();
    } catch {}
  }
  /* Fenster zum Melden und Blockieren. S.ml: id und Name der Person, dazu die Kurzrezension, wenn es um eine geht. */
  const WHY = [
    ['hass', 'Beleidigung oder Hass'],
    ['spam', 'Spam oder Werbung'],
    ['fake', 'Falscher Name'],
    ['sonst', 'Etwas anderes'],
  ];
  const blockBox = () =>
    `<button class="btn s w" data-a="mblock" id="mbl">${esc(S.ml.name)} blockieren</button><p class="mut sm" style="margin-top:12px">Beim Blockieren endet eine Freundschaft, und ihr seht nichts mehr voneinander.${S.chats ? ' Eure Nachrichten werden gelöscht.' : ''} Stapel sagt der anderen Person nichts davon.</p>`;
  function meldSheet() {
    const m = S.ml;
    sheet(
      `<h2>Melden oder blockieren</h2><p class="mut" style="margin:4px 0 14px">${m.r ? `Kurzrezension von ${esc(m.name)}` : m.tx ? (m.tx.k === 'antwort' ? `Antwort von ${esc(m.name)}` : m.tx.k === 'bemerkung' ? `Bemerkung von ${esc(m.name)}` : `Nachricht von ${esc(m.name)}`) : esc(m.name)}</p><div class="rto why" role="group" aria-label="Grund auswählen">${(!m.r && !m.tx && S.pic?.[m.id]?.u ? [['bild', 'Profilbild'], ...WHY] : WHY).map(([k, t]) => `<button data-a="mwhy" data-v="${k}" aria-pressed="false"><span>${t}</span><i>${ico('ok')}</i></button>`).join('')}</div><label class="lab" for="mnote" style="margin-top:18px">Ein Satz dazu, wenn du magst</label><input id="mnote" maxlength="300" autocomplete="off"><p class="sm" id="rerr" role="alert"></p><button class="btn w" id="mgo" data-a="msend" style="margin-bottom:10px">Melden</button>${blockBox()}`,
    );
  }
  /* überall wegnehmen, wo die Person gerade steht */
  function dropPerson(id) {
    S.friends = S.friends && S.friends.filter((f) => f.id !== id);
    S.rvs = S.rvs && S.rvs.filter((r) => r.from !== id);
    S.feed = S.feed && S.feed.filter((r) => r.from !== id);
    S.chats = S.chats && S.chats.filter((c) => c.id !== id);
    for (const e of [...Object.values(S.wr), ...Object.values(S.mit || {})]) if (e.l) e.l = e.l.filter((f) => f.from !== id);
    delete S.tk[id];
    if (chatId() === id) statt('nachrichten');
    S.rq = S.rq && S.rq.filter((r) => r.id !== id);
    for (const e of Object.values(S.fof)) e.list = e.list.filter((p) => p.id !== id);
    delete S.fof[id];
    if (S.fr === id) S.fr = S.fa = S.ff = S.del = null;
  }
  async function loadReqs() {
    try {
      const l = await Store.friendReqs(),
        n =
          l &&
          l
            .filter((r) => r?.id)
            .map((r) => ({
              id: String(r.id),
              name: String(r.name || '').slice(0, 40),
              via: (Array.isArray(r.via) ? r.via : []).map((v) => String(v).slice(0, 40)),
            }));
      if (n && S.showfr === null) S.showfr = await Store.friendPrivacy();
      else if (JSON.stringify(n) === JSON.stringify(S.rq)) return;
      S.rq = n;
      if (/^(regal|freunde|m-konto)$/.test(route())) soft();
    } catch {}
  }
  async function loadFof(id) {
    if (!S.rq) return;
    try {
      const l = await Store.friendsOf(id);
      S.fof[id] = { list: l.filter((p) => p?.id && p.name) };
      if (S.fr === id && route() === 'freunde') soft();
    } catch {}
  }
  /* Stand einer Person überall ändern, wo sie gerade steht */
  const fofSet = (id, state) => {
    for (const e of Object.values(S.fof)) for (const p of e.list) if (p.id === id) p.state = state;
  };
  async function fofDo(b, id, fn) {
    b.disabled = true;
    try {
      await fn();
    } catch (e) {
      toast(
        /zu viele/.test(e?.message)
          ? 'Heute hast du schon viele angefragt. Versuche es morgen noch einmal.'
          : /nicht sichtbar/.test(e?.message)
            ? 'Diese Person lässt sich gerade nicht anfragen.'
            : netErr(e),
      );
    }
    render();
  }
  function befriended(id) {
    const n = S.rq?.find((r) => r.id === id)?.name || Object.values(S.fof).flatMap((e) => e.list).find((p) => p.id === id)?.name || '';
    S.rq = S.rq?.filter((r) => r.id !== id) || S.rq;
    fofSet(id, 'freund');
    toast(`Du bist jetzt mit ${KEEP(n)} befreundet.`);
    loadFriends();
  }
  async function recoSheet(x) {
    if (!x) return;
    S.rx = x;
    const body = () =>
      S.friends?.length
        ? `<h2>Empfehlen</h2><p class="mut" style="margin:4px 0 16px">${tt(x)}</p><div class="rto" role="group" aria-label="Freunde auswählen">${S.friends.map((f) => `<button data-a="rto" data-v="${esc(f.id)}" aria-pressed="false">${avatar(f.name, '', f.id)}<span>${esc(f.name)}</span><i>${ico('ok')}</i></button>`).join('')}</div><label class="lab" for="rnote" style="margin-top:18px">Ein Satz dazu, wenn du magst</label><input id="rnote" maxlength="140" autocomplete="off"><p class="sm" id="rerr" role="alert"></p><button class="btn w" id="rgo" data-a="rsend">Senden</button>`
        : S.friends
          ? '<h2>Empfehlen</h2><p style="margin:12px 0 20px">Dafür brauchst du erst jemanden hier. Lade einen Freund ein, dann könnt ihr euch Titel empfehlen.</p><button class="btn w" data-a="tofriends">Freunde einladen</button>'
          : '<h2>Empfehlen</h2><p class="load">Freunde werden geladen</p>';
    sheet(body());
    const mine = $('#sheet');
    try {
      const l = await Store.friends(),
        neu = JSON.stringify(l.map((f) => [f.id, f.name])) !== JSON.stringify(S.friends?.map((f) => [f.id, f.name]));
      S.friends = l;
      if (neu && mine.isConnected) sheet(body());
    } catch (e) {
      if (!S.friends && mine.isConnected) {
        unsheet();
        toast(netErr(e));
      }
    }
  }
  /* Einladungen bleiben gemerkt, bis sie eingelöst sind, auch über eine E-Mail-Bestätigung oder ein Funkloch hinweg */
  const inviteIn = (t) => (/einladung-([\w-]{10,80})/.exec(t) || /^\s*([\w-]{20,80})\s*$/.exec(t) || [])[1] || '';
  function keepInvite(c) {
    pendingInvite = c;
    try {
      c ? localStorage.setItem('stapel-inv', c) : localStorage.removeItem('stapel-inv');
    } catch {}
  }
  async function takeInvite() {
    const c = pendingInvite;
    if (!c || !Store.user || S.busy.acc) return;
    S.busy.acc = 1;
    try {
      const n = await Store.accept(c);
      keepInvite('');
      toast(`Du bist jetzt mit ${KEEP(n)} befreundet.`);
      S.friends = null;
      delete S.busy.acc;
      feedAt = 0;
      if (/^freunde/.test(route())) {
        if ($('#a-link')) $('#a-link').value = '';
        loadFriends();
        loadFeed();
      } else go('freunde');
    } catch (e) {
      const m = e.message || '',
        own = /eigene/.test(m),
        old = /ung(ue|ü)ltig/.test(m),
        blo = /blockiert/.test(m);
      if (own || old || blo) keepInvite('');
      toast(
        own
          ? 'Das ist dein eigener Link. Schick ihn an deine Freunde.'
          : old
            ? 'Dieser Einladungslink gilt nicht mehr. Lass dir einen neuen schicken.'
            : blo
              ? 'Du hast diese Person blockiert. Freigeben kannst du sie unter „Dein Konto“.'
              : 'Die Einladung hat noch nicht geklappt. Stapel versucht es beim nächsten Öffnen noch einmal.',
      );
    }
    delete S.busy.acc;
  }
  let itemOf = '';
  function curItem() {
    const r = itemOf || route(),
      id = r.slice(2),
      draft = r[0] === 'd';
    return { id, draft, x: draft ? S.drafts[id] : lib()[id] };
  }
  function patch(p) {
    const { id, draft, x } = curItem();
    if (!x) return;
    const y = strip({ ...x, ...p });
    if (draft) S.drafts[id] = { ...x, ...p };
    else {
      save(id, y);
      if ('pos' in p || p.status) mitPos(id);
    }
  }
  function patchId(id, draft, p) {
    if (draft && S.moved[id]) {
      draft = false;
      id = S.moved[id];
    }
    if (draft) {
      if (S.drafts[id]) Object.assign(S.drafts[id], p);
    } else if (lib()[id]) {
      save(id, strip({ ...lib()[id], ...p }));
      if ('pos' in p || p.status) mitPos(id);
    }
  }
  function open(x) {
    const h = has(x);
    if (h) {
      if (/^p-/.test(route())) S.from = route();
      go('t-' + h.id);
      return;
    }
    const id = String(++S.dn);
    S.drafts[id] = { ...x };
    S.from = route();
    go('d-' + id);
  }

  const mineFrom = (x) => {
    const y = { ...x };
    for (const k of ['status', 'rating', 'pos', 'finished', 'format']) delete y[k];
    return y;
  };
  const A = {
    go(v) {
      /* über das Symbol immer zur Übersicht, sonst übersieht man eine neue Anfrage */
      if (v === 'freunde') S.fr = S.fa = S.ff = S.del = null;
      if (v.startsWith('t-')) S.from = route();
      go(v);
    },
    kind(v) {
      const vor = $('.tka [aria-pressed=true]')?.getBoundingClientRect();
      toTop = true;
      S.kind = v;
      S.gm = false;
      S.limit = 120;
      findType();
      S.cg = '';
      S.err.cha = S.err.rec = '';
      fx = 1;
      render();
      const nun = $('.tka [aria-pressed=true]'),
        q = nun?.getBoundingClientRect(),
        mal = nun?.querySelector('i');
      if (vor?.width && q?.width && Math.abs(vor.left - q.left) > 1 && !calm())
        mal?.animate?.([{ left: vor.left - q.left + 'px', width: vor.width + 'px' }, { left: 0, width: q.width + 'px' }], { duration: 300, easing: 'cubic-bezier(.22,.7,.3,1)' });
      if (route() === 'entdecken' && S.disc === 'ch') loadChart();
    },
    shelf(v) {
      S.gm = false;
      S.shelf = v;
      S.limit = 120;
      fx = 1;
      render();
    },
    ls(v) {
      S.ls = v;
      S.limit = 120;
      render();
    },
    /* Auswahl aus dem ganzen Merkzettel. Vom Titel aus kommt er gleich mit auf die neue Liste. */
    lsneu(v) {
      lsSheet(null, v ? curItem().id : '');
    },
    lsauf() {
      S.gm = S.ls;
      S.limit = 120;
      toTop = true;
      render();
    },
    lsed() {
      const l = lsCur();
      if (l) lsSheet(l);
    },
    lsweg() {
      $('#lsw').innerHTML = HTML(
        '<p style="margin:22px 0 12px">Wirklich löschen? Die Titel bleiben auf deinem Merkzettel.</p><div class="stb" style="margin:0"><button class="btn" data-a="lsdel">Löschen</button><button class="btn s" data-a="unsheet">Behalten</button></div>',
      );
    },
    lsdel() {
      const { id } = S.lsf,
        m = { ...Store.meta('listen') };
      delete m[id];
      Store.setMeta('listen', m);
      for (const [k, x] of Object.entries(lib())) if (onList(x, id)) save(k, strip({ ...x, li: lsSet(x, id, false) }));
      S.ls = '';
      S.gm = false;
      unsheet();
      render();
    },
    lst(v) {
      const { x } = curItem();
      if (!x) return;
      patch({ li: lsSet(x, v, !onList(x, v)) });
      render();
    },
    fk(v) {
      S.fk = v;
      S.fdn = 0;
      try {
        v ? localStorage.setItem('stapel-news', v) : localStorage.removeItem('stapel-news');
      } catch {}
      render();
    },
    gf(v) {
      S.gf = v;
      S.ls = '';
      S.limit = 120;
      render();
    },
    gm() {
      S.gm = !S.gm;
      if (S.gm) {
        S.gf = 'all';
        S.ls = '';
      }
      render();
    },
    gotit(v) {
      const x = lib()[v];
      if (!x) return;
      save(v, strip(S.gm === true ? { ...x, got: x.got ? undefined : true } : { ...x, li: lsSet(x, S.gm, !onList(x, S.gm)) }));
      render();
    },
    wf(v) {
      S.wf = v;
      S.ls = '';
      S.limit = 120;
      render();
    },
    dienst(k) {
      const m = { ...Store.meta('dienste') };
      if (m[k]) delete m[k];
      else m[k] = 1;
      Store.setMeta('dienste', m);
      render();
    },
    dall() {
      S.dall = true;
      render();
    },
    gw(v) {
      S.gw = v;
      render();
    },
    todienste() {
      go('m-dienste');
    },
    limit() {
      S.limit += 120;
      render();
    },
    find() {
      S.find = S.find == null ? '' : null;
      S.fnow = false;
      findStop();
      toTop = true;
      render();
      $('#find')?.focus();
    },
    /* „Titel hinzufügen“ von irgendwo: die Suche im Regal öffnen */
    newt() {
      S.fnow = false;
      S.find = '';
      findStop();
      toTop = true;
      scr.regal = 0;
      if (route() === 'regal') render();
      else go('regal');
      $('#find')?.focus();
      setTimeout(() => $('#find')?.focus(), 80);
    },
    /* „Lese ich gerade“: erst der Merkzettel, sonst gleich die Suche */
    nowadd() {
      const l = wantNeu();
      if (!l.length) return A.nowfind();
      sheet(
        `<h2>${nowFrage()}</h2><button class="nowf" data-a="nowfind">${ico('find')}<span>${S.kind === 'book' ? 'Titel, Autor oder ISBN' : 'Serientitel'}</span></button><p class="mut sm nowm">Von deinem Merkzettel</p><div class="nowg">${l
          .slice(0, 12)
          .map((x) => `<button data-a="nowset" data-v="${x.id}" aria-label="${tt(x)}, ${esc(x.author)}">${cover(x)}</button>`)
          .join('')}</div>${l.length > 12 ? '<button class="btn s w" data-a="nowall" style="margin-top:18px">Ganzen Merkzettel ansehen</button>' : ''}`,
      );
    },
    nowall() {
      unsheet();
      S.shelf = 'want';
      render();
    },
    pweg() {
      picSave('');
    },
    pdeko(k) {
      const m = PICD.exec(S.pic?.me?.v || '');
      if (m?.[1] === k) return;
      picSave(`deko:${k}:${(picHab().indexOf(k) * 3 + 1) % AVC.length}`);
    },
    pfarb(i) {
      const m = PICD.exec(S.pic?.me?.v || '');
      if (m) picSave(`deko:${m[1]}:${i}`);
    },
    async pzok(v, b) {
      if (!pz) return;
      b.disabled = true;
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      picMal(c);
      let q = 0.86,
        u = c.toDataURL('image/jpeg', q);
      while (u.length > 45000 && q > 0.4) u = c.toDataURL('image/jpeg', (q -= 0.12));
      unsheet();
      if (await picSave(u)) toast('Profilbild gespeichert');
    },
    async bildda(v) {
      try {
        const u = await Store.reportedPicture(v);
        sheet(`<h2>Gemeldetes Profilbild</h2>${PICF.test(u || '') ? `<div class="pgr" style="margin-top:18px"><span class="av bild"><img src="${u}" alt=""></span></div>` : '<p style="margin-top:10px">Das Bild gibt es nicht mehr.</p>'}`);
      } catch (e) {
        toast(netErr(e));
      }
    },
    vnein(i) {
      const x = recList()?.list[i];
      if (!x) return;
      S.vx[vKey(x)] = 'nein';
      neinSet([...neinL().filter((e) => !same(e, x)), strip2({ type: x.type, title: x.title, titleEn: x.titleEn || undefined, author: x.author || undefined, genre: x.genre || undefined, year: x.year, tmdb: x.tmdb, ol: x.ol, img: x.img, q: x.vq, at: today() })]);
      render();
    },
    vkenn(i) {
      const x = recList()?.list[i];
      if (!x) return;
      S.vx[vKey(x)] = 'kenn';
      render();
    },
    vst(v) {
      const [i, n] = v.split(':').map(Number),
        x = recList()?.list[i];
      if (!x || has(x)) return;
      const id = nid();
      S.auto[id] = 1;
      save(id, strip({ ...x, format: x.type === 'book' ? 'read' : undefined, status: 'done', rating: n || undefined, finished: '', added: today() }));
      S.vx[vKey(x)] = 'da:' + id;
      render();
      details(id, false, S.items[id], true);
    },
    vzur(i) {
      const x = recList()?.list[i],
        s = x && S.vx[vKey(x)];
      if (!s) return;
      if (s === 'nein') neinSet(neinL().filter((e) => !same(e, x)));
      else if (S.items[s.slice(3)]) save(s.slice(3), null);
      delete S.vx[vKey(x)];
      render();
    },
    vliste() {
      const l = neinL().filter((e) => e.type === S.kind).reverse();
      sheet(
        `<h2>Abgelehnte Titel</h2><p class="mut sm" style="margin:4px 0 12px">Diese Titel schlägt Stapel nicht mehr vor.</p><div class="vnl">${l.map((e) => `<div>${cover(e)}<span><b>${tt(e)}</b><span class="mut sm">${esc(e.author || e.year || '')}</span></span><button class="btn s" data-a="vhol" data-v="${esc(vKey(e))}">Zurückholen</button></div>`).join('')}</div>`,
      );
    },
    vhol(v) {
      neinSet(neinL().filter((e) => vKey(e) !== v));
      delete S.vx[v];
      unsheet();
      render();
    },
    nowfind() {
      unsheet();
      A.newt();
      S.fnow = true;
      findPaint();
    },
    nowset(v) {
      const x = lib()[v];
      if (!x) return;
      unsheet();
      save(v, strip({ ...x, status: 'now', started: x.type === 'book' ? x.started || today() : x.started, pos: x.pos ?? 0, quit: undefined, finished: '' }));
      nowDa(v);
    },
    fmine() {
      S.fall = true;
      findPaint();
    },
    ask() {
      S.q = S.find;
      search();
    },
    want(i) {
      const x = S.res?.[i],
        h = x && has(x);
      if (!x) return;
      if (h) return go('t-' + h.id);
      const n = nid();
      if (S.fnow) {
        S.auto[n] = 1;
        save(n, strip({ ...x, format: x.type === 'book' ? 'read' : undefined, status: 'now', started: x.type === 'book' ? today() : '', pos: 0, finished: '', added: today() }));
        nowDa(n);
        return details(n, false, S.items[n], true);
      }
      S.wa[n] = 1;
      S.auto[n] = 1;
      save(n, strip({ ...x, format: x.type === 'book' ? 'read' : undefined, status: 'want', finished: '', added: today() }));
      findPaint();
      details(n, false, S.items[n], true);
    },
    person(n) {
      const { x } = curItem(),
        r = 'p-' + encodeURIComponent((x.type === 'book' ? 'book-' : 'screen-') + n);
      S.per[r] = { ...S.per[r], x: { type: x.type, tmdb: x.tmdb, ol: x.ol, author: x.author }, from: route() };
      delete S.err['per' + r];
      scr[r] = 0;
      go(r);
    },
    actor(v) {
      const { x } = curItem(),
        c = x.cast?.find((q) => q.id === +v);
      if (!c) return;
      castX = [route(), $('#castr')?.scrollLeft || 0];
      const r = 'p-' + encodeURIComponent(`cast-${c.id}-${c.n}`);
      S.per[r] = { ...S.per[r], x: { type: x.type }, from: route() };
      delete S.err['per' + r];
      scr[r] = 0;
      go(r);
    },
    permore(t) {
      const p = S.per[route()];
      p['n' + t] = (p['n' + t] || 20) + 20;
      render();
    },
    perload() {
      perLoad(route());
      render();
    },
    back() {
      let j = wegAt - 1;
      while (j >= 0 && weg[j]?.r === route()) j--;
      if (j >= 0 && weg[j]) wegGo(j - wegAt);
      else statt(S.tab || 'regal');
    },
    up(v) {
      up(v);
    },
    open(v) {
      const [s, i0, j0] = v.split(':'),
        i = j0 ?? i0,
        { x } = curItem();
      const l = {
        res: S.res,
        rec: recList()?.list,
        ch: chart()?.list,
        fnow: S.friends?.find((f) => f.id === S.fr)?.now,
        fdone: S.friends?.find((f) => f.id === S.fr)?.done,
        feed: j0 ? S.feed?.[i0]?.xs?.map((e) => e.x) : S.feed?.map((e) => e.x),
        fall: S.fa && S.fl[S.fr + S.fa.kind]?.list,
        fsh: s === 'fsh' ? friendBooks(S.friends.find((f) => f.id === S.fr)) : 0,
        next: s === 'next' ? nextParts(S.kind) : 0,
        news: s === 'news' ? news(S.kind).map(({ reason, date, kurz, ...y }) => y) : 0,
        sim: S.part['sim' + curItem().id] || x?.similar,
        per: S.per[route()]?.list,
      }[s];
      if (l?.[i]) {
        const who = s === 'feed' ? S.feed[i0].from : S.fr,
          r = s[0] === 'f' && S.rvs?.find((r) => r.from === who && rvFits(l[i], r))?.k;
        open(s[0] === 'f' ? mineFrom(l[i]) : l[i]);
        /* go() zeichnet erst mit dem Wechsel der Adresse, bis dahin steht hier schon, wessen Text zuerst kommt */
        S.rvx = r ? { at: location.hash.slice(1), r } : null;
      }
    },
    manual() {
      open2({ type: S.kind, title: '', author: '' });
    },
    edit() {
      S.edit = curItem().id;
      S.form = null;
      render();
      scrollTo(0, 0);
    },
    noedit() {
      const { x, draft } = curItem();
      S.edit = S.form = null;
      if (draft && !x.title) A.back();
      else render();
    },
    status(v) {
      const { id, draft, x } = curItem(),
        p = { status: v },
        t = today();
      if (!draft && x.status === v) return;
      if (v === 'done') {
        if (!x.finished) p.finished = t;
        p.quit = undefined;
      } else p.finished = '';
      if (v === 'quit') p.quit = t;
      if (v === 'now') {
        if (!x.started && x.type === 'book') p.started = t;
        if (x.pos == null) p.pos = 0;
        p.quit = undefined;
      }
      if (v === 'want') p.started = p.quit = undefined;
      if (!draft) {
        save(id, strip({ ...x, ...p }));
        render();
        return;
      }
      const n = nid(),
        y = strip({ format: x.type === 'book' ? 'read' : undefined, ...x, ...p, added: t });
      if (y.type !== 'book') delete y.format;
      if (y.type !== 'book') delete y.started;
      if (y.type === 'film') delete y.pos;
      S.moved[id] = n;
      if (S.auto['p' + id]) S.auto['p' + n] = 1;
      S.auto[n] = S.auto[id];
      for (const k of ['sum', 'sim'])
        if (S.busy[k + id]) {
          S.busy[k + n] = S.busy[k + id];
        }
      S.live[n] = S.live[id];
      save(n, y);
      delete S.drafts[id];
      if (v !== 'want') toast('Im Regal');
      /* dieselbe Seite unter neuer Adresse: Die Knöpfe bleiben unter dem Finger, nichts springt nach oben */
      const at = () => $('[data-a="status"]')?.getBoundingClientRect().top || 0,
        was = at();
      cur = 't-' + n;
      hier(cur);
      render();
      scrollBy(0, at() - was);
      paint(n);
    },
    seiten() {
      A.edit();
      const e = $('#e-pages');
      e?.focus({ preventScroll: true });
      e?.scrollIntoView({ block: 'center' });
    },
    disc(v) {
      S.disc = v;
      fx = 1;
      render();
      if (v === 'ch') loadChart();
    },
    ch(v) {
      S.ch[S.kind] = v;
      fx = 1;
      render();
      loadChart();
    },
    look(v) {
      const k = lookKey();
      S[k] = v;
      S.dkt = false;
      fx = 1;
      try {
        localStorage.setItem('regal-' + k, v);
      } catch {}
      render();
    },
    jahr(y) {
      const i = S.jix?.[y];
      if (i == null) return;
      if (S.limit < i + 60) {
        S.limit = Math.ceil((i + 60) / 120) * 120;
        render();
      }
      const e = app.querySelector(`.jp[data-y="${y}"]`)?.closest('.hr');
      if (e) scrollTo({ top: scrollY + e.getBoundingClientRect().top - 90, behavior: calm() ? 'auto' : 'smooth' });
    },
    nwmore() {
      const k = S.kind,
        l = news(k),
        n = (S.nwp[k] || 0) + NW;
      S.nwp[k] = n < l.length ? n : 0;
      nwSort(k, l.slice(S.nwp[k]));
      if (S.nwp[k]) l.slice(0, n).forEach((y, i) => nwOhne.set(nwKey(k, y), i - 1e4));
      render();
      if ($('#nwr')) $('#nwr').scrollLeft = 0;
    },
    holz(v) {
      Store.setMeta('deko', { ...dkm(), w: holzOf(v) });
      render();
    },
    /* Dekostücke */
    dkopen() {
      S.dkt = !S.dkt;
      S.dks = null;
      render();
      /* liegt das Regal unter der Sammlung, sähe man nicht, wohin man zieht: das erste Brett nach oben holen */
      const e = S.dkt && app.querySelector('.wood .hr'),
        q = e && e.getBoundingClientRect(),
        end = innerHeight - ($('#dktray')?.offsetHeight || 0); // fährt noch herein, deshalb nicht die gemessene Lage
      if (q && q.bottom > end - 24) scrollTo({ top: scrollY + Math.max(q.top - 84, q.bottom - end + 24), behavior: calm() ? 'auto' : 'smooth' });
    },
    dkx() {
      S.dkt = false;
      render();
    },
    dk(v) {
      if (performance.now() - dkAt < 450) return;
      const k = dkOf(v);
      S.dks = S.dkt && S.dks === k ? null : k;
      S.dkt = true;
      tray(true);
    },
    dkpick(v) {
      if (performance.now() - dkAt < 450) return;
      /* ein Glas antippen heißt: dieses steht im Regal */
      if (FISCH.includes(v) && dkGot(v) && !dkP().some((e) => e.k === v)) {
        S.dks = v;
        dkOn(v);
        return tray();
      }
      S.dks = S.dks === v ? null : v;
      tray();
    },
    dkput() {
      const k = S.dks;
      if (!k || !dkGot(k)) return;
      dkP().some((e) => dkOf(e.k) === k) ? dkOff(k) : dkOn(k);
    },
    dkneu(v) {
      const l = v.split(',');
      unsheet();
      S.kind = 'book';
      S.shelf = 'done';
      S.look = 'spine';
      if (route() !== 'regal') return go('regal');
      render();
      for (const k of l) if (!dkP().some((e) => dkFam(e.k) === dkFam(k)) || FISCH.includes(k)) dkOn(k);
    },
    /* Regal eines Freundes: Antippen zeigt, was es ist */
    dkt(v, b) {
      const d = dkDef(v);
      if (d) tip(b, `<b>${d.n}</b><small>${d.t}</small>`);
    },
    fsp(v, b) {
      const f = S.friends?.find((f) => f.id === S.fr),
        x = f && friendBooks(f)[v];
      if (x)
        tip(
          b,
          `<b>${tt(x)}</b><small>${esc(x.author)}</small>${x.rating ? stars(x.rating) : ''}${rvMark(x) ? '<small>Mit Kurzrezension</small>' : ''}<button data-a="open" data-v="fsh:${+v}">Zum Buch</button>`,
        );
    },
    flook(v) {
      S.flook = v;
      fx = 1;
      try {
        localStorage.setItem('regal-flook', v);
      } catch {}
      render();
    },
    fsmore() {
      S.fsn = (S.fsn || 60) + 120;
      render();
    },
    cmore() {
      const c = chart();
      c.n = (c.n || 50) + 50;
      render();
    },
    ge() {
      S.ge = true;
      render();
      $(goal(goalYear(), 'pages') ? '#g-pages' : '#g-book')?.focus();
    },
    /* nur umblenden, nicht neu zeichnen, sonst ginge Getipptes verloren */
    gz(v) {
      for (const b of document.querySelectorAll('[data-a=gz]')) b.setAttribute('aria-pressed', b.dataset.v === v);
      for (const k of ['book', 'pages']) $('#g-' + k).parentNode.hidden = k !== v;
      $('#gzh').hidden = v !== 'pages';
      $('#g-' + v).focus();
    },
    recap(v) {
      S.ry = v || (S.year !== 'all' && route() === 'statistik' ? S.year : rueckJ());
      go('rueckblick');
    },
    slide(v) {
      const e = $('.story');
      e.scrollBy({
        left: +v * e.clientWidth,
        behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
      });
    },
    part(i) {
      const { x } = curItem(),
        p = x.saga.parts[i];
      if (same({ type: x.type, ...p }, x)) return;
      open({
        type: x.type,
        tmdb: p.tmdb,
        img: p.img,
        back: p.back,
        title: p.title,
        titleEn: p.titleEn || '',
        year: p.year,
        author: x.author,
        genre: x.genre,
        saga: x.saga,
      });
    },
    zadd() {
      const { id } = curItem();
      S.zq = S.zq === id ? null : id;
      S.zt = S.zp = '';
      render();
      $('#zt')?.focus();
    },
    qdel(v) {
      if (S.qx !== v) {
        S.qx = v;
        render();
        return;
      }
      const k = v.lastIndexOf(':'),
        id = v.slice(0, k),
        x = lib()[id];
      S.qx = null;
      if (x?.quotes) patchId(id, false, { quotes: x.quotes.filter((_, j) => j !== +v.slice(k + 1)) });
      toast('Zitat gelöscht');
      render();
    },
    rvedit() {
      const { id, x } = curItem();
      rvDraft(id, { t: x.rev.t, s: x.rev.s });
      S.rvd = null;
      render();
      const e = $('#rvt');
      e?.focus({ preventScroll: true });
      e?.setSelectionRange(e.value.length, e.value.length);
    },
    rvx() {
      rvDraft(curItem().id, null);
      document.activeElement?.blur();
      render();
    },
    rvdel() {
      const { id } = curItem();
      if (S.rvd !== id) {
        S.rvd = id;
        render();
        return;
      }
      S.rvd = null;
      patch({ rev: undefined });
      toast('Kurzrezension gelöscht');
      render();
    },
    /* kopiert nur ins Feld. Sichtbar wird der Text erst mit „Speichern“. */
    rvnote() {
      flush();
      const { id, x } = curItem(),
        t = rvClean(x.note);
      rvDraft(id, { t, s: $('#rvs')?.checked ? 1 : undefined });
      render();
      grow();
      if (t.length > RVMAX) toast(`Die Notiz ist zu lang. Kürze sie auf ${RVMAX} Zeichen.`);
    },
    rvopen(v) {
      S.rvo[v] = 1;
      render();
      document.getElementById('rv-' + v)?.focus({ preventScroll: true });
    },
    fnall(v) {
      S.fnx = S.fr + v;
      render();
    },
    symgo() {
      unsheet();
      go('m-symbol');
    },
    symcopy() {
      const u = location.origin + location.pathname;
      copyNow(u).then(
        () => toast('Adresse kopiert'),
        () => toast(KEEP(u.replace('https://', ''))),
      );
    },
    symhas() {
      symSet('neu');
      go('mehr');
    },
    heart(v) {
      const e = S.feed?.find((e) => e.key && !e.me && heartId(e) === v);
      if (!e) return;
      e.liked = !e.liked;
      e.likes = Math.max(0, e.likes + (e.liked ? 1 : -1));
      heartPaint(e, e.liked);
      heartSend(e);
    },
    antw(v) {
      const e = S.feed?.find((e) => e.key && heartId(e) === v);
      if (e) antwOpen({ from: e.from, key: e.key, name: e.name, x: e.x, me: e.me, t: e.spoiler ? '' : e.t });
    },
    antwr(v) {
      const r = S.rvs?.find((r) => r.k === v);
      if (r) antwOpen({ from: r.from, key: r.key, name: r.name, x: curItem().x, t: r.s && !S.rvo[r.k] ? '' : r.t.length > 300 ? r.t.slice(0, 300) + '…' : r.t });
    },
    awo(v) {
      S.aw.o = S.aw.o === v ? '' : v;
      awPaint();
    },
    async awdel(v, b) {
      const a = S.aw;
      b.disabled = true;
      try {
        await Store.unreply(v);
        if (S.aw === a) awLoad();
      } catch (e) {
        b.disabled = false;
        toast(netErr(e));
      }
    },
    awmeld(v) {
      const r = S.aw?.l?.find((r) => r.id === v);
      if (!r) return;
      S.ml = { id: r.from, name: r.name, r: null, tx: { k: 'antwort', id: v } };
      meldSheet();
    },
    chneu() {
      sheet(`<h2>Neue Nachricht</h2><div class="rto chw" style="margin-top:12px">${S.friends.map((f) => `<button data-a="chzu" data-v="${esc(f.id)}">${avatar(f.name, '', f.id)}<span>${esc(f.name)}</span></button>`).join('')}</div>`);
    },
    chzu(v) {
      unsheet();
      go('chat-' + v);
    },
    chfr(v) {
      S.fr = v;
      S.fa = S.ff = S.del = null;
      loadFof(v);
      loadShelf(v);
      go('freunde');
    },
    chtit() {
      chTitles();
    },
    chcard(v) {
      const x = list().find((x) => x.id === v),
        id = chatId();
      unsheet();
      if (!x || !id) return;
      const c = { ...cardOf(x), ...(x.status === 'done' && rat(x) ? { rating: rat(x) } : {}) };
      chSend(id, chNeu('', { ...safeCard(c), rating: c.rating || 0 }, c));
    },
    cho(v) {
      const c = chGet(chatId());
      c.o = c.o === v ? '' : v;
      chPaint();
    },
    /* sofort zeigen, dann speichern. hzl: läuft gerade, hzn: zählt mit, damit eine ältere Antwort das Herz nicht überschreibt */
    async chlike(v) {
      const c = chGet(chatId()),
        m = c.list?.find((m) => m.id === v);
      if (!m || m.me || m.lk === undefined) return;
      const an = (m.lk = !m.lk);
      if (c.o === v) c.o = '';
      if (an) navigator.vibrate?.(8);
      c.pop = an ? v : '';
      c.hzn = (c.hzn || 0) + 1;
      c.hzl = (c.hzl || 0) + 1;
      chPaint();
      c.pop = '';
      const zuvor = c.hzq;
      c.hzq = (async () => {
        await zuvor;
        let ok = false,
          f;
        try {
          ok = await Store.likeMsg(v, an);
        } catch (e) {
          f = e;
        }
        c.hzl--;
        const q = c.list?.find((m) => m.id === v);
        if (!ok && q?.lk === an) {
          q.lk = !an;
          chPaint();
          if (f) toast(netErr(f));
        }
      })();
    },
    async chcopy(v) {
      const c = chGet(chatId()),
        m = c.list?.find((m) => m.id === v);
      c.o = '';
      chPaint();
      try {
        await navigator.clipboard.writeText(m.t);
        toast('Kopiert');
      } catch {
        toast('Kopieren hat nicht geklappt.');
      }
    },
    async chdel(v) {
      const id = chatId(),
        c = chGet(id);
      if (c.out.some((m) => m.id === v)) {
        c.out = c.out.filter((m) => m.id !== v);
        return chPaint();
      }
      const alt = c.list;
      c.list = c.list.filter((m) => m.id !== v);
      c.stamp = '';
      chPaint();
      try {
        await Store.unsay(v);
        loadChats();
      } catch (e) {
        c.list = alt;
        chPaint();
        toast(netErr(e));
      }
    },
    chre(v) {
      const id = chatId(),
        m = chGet(id).out.find((m) => m.id === v);
      if (m) chSend(id, m);
    },
    chmeld(v) {
      const id = chatId();
      S.ml = { id, name: chatName(id), r: null, tx: { k: 'nachricht', id: v } };
      meldSheet();
    },
    chalt() {
      chLoad(true);
    },
    chop(v) {
      const m = [...(chGet(chatId()).list || []), ...chGet(chatId()).out].find((m) => m.id === v);
      if (m?.x) open(mineFrom(m.x));
    },
    chadd(v) {
      const m = chGet(chatId()).list?.find((m) => m.id === v);
      if (!m?.x || has(m.x)) return;
      save(nid(), strip({ ...mineFrom(m.x), status: 'want', added: today(), format: m.x.type === 'book' ? 'read' : undefined, rec: [{ n: chatName(chatId()) }] }));
      chPaint();
    },
    async grcopy() {
      try {
        await navigator.clipboard.writeText(GRX);
        toast('Adresse kopiert');
      } catch {
        toast('goodreads.com/review/import');
      }
    },
    rvmore(v) {
      S.rvo['m' + v] = 1;
      render();
      document.getElementById('rv-' + v)?.focus({ preventScroll: true });
    },
    rvall() {
      S.rva = curItem().id;
      render();
    },
    zdel(i) {
      const { x } = curItem();
      patch({ quotes: x.quotes.filter((_, j) => j !== +i) });
      render();
    },
    mit(v) {
      mitOpen(v);
    },
    mio(v) {
      S.mi.o = S.mi.o === v ? '' : v;
      miPaint();
    },
    mjo(v) {
      S.mjo = S.mjo === v ? '' : v;
      mjPaint();
    },
    async midel(v, b) {
      const o = S.mi,
        e = S.mit?.[o ? o.id : curItem().id];
      if (!e) return;
      b.disabled = true;
      try {
        await Store.delRemark(v);
        e.me = e.me.filter((n) => n.id !== v);
        if (S.mi === o) miPaint();
        mjPaint();
      } catch (err) {
        b.disabled = false;
        toast(netErr(err));
      }
    },
    mimeld(v) {
      const f = S.mit?.[S.mi ? S.mi.id : curItem().id]?.l.find((f) => f.n.some((n) => n.id === v));
      if (!f) return;
      S.ml = { id: f.from, name: f.name, r: null, tx: { k: 'bemerkung', id: v } };
      meldSheet();
    },
    dkteil() {
      shelfShare();
    },
    rfarbe(v) {
      shelfShare(+v);
    },
    zteil(v) {
      const k = v.lastIndexOf(':');
      quoteShare(v.slice(0, k), +v.slice(k + 1));
    },
    zstil(v) {
      if (S.zb) quoteShare(S.zb[0], S.zb[1], +v);
    },
    async rteil(v) {
      const k = S.card;
      if (!k) return;
      if (v === 'weg' || !k.share) return download(k);
      try {
        await navigator.share({ files: [k.share] });
      } catch (e) {
        if (e?.name !== 'AbortError') toast('Das Teilen ging gerade nicht. Versuche es noch einmal.');
      }
    },
    async card() {
      const R = recap(true);
      if (!R.P.length) return toast('Alle Titel aus diesem Jahr sind vor Freunden verborgen.');
      if (S.busy.card) return;
      S.busy.card = 1;
      try {
        const c = await yearCard(R),
          data = await new Promise((r) => c.toBlob(r, 'image/png'));
        if (!data || route() !== 'rueckblick') return;
        S.card = { data, filename: `stapel-${R.y}.png`, url: URL.createObjectURL(data) };
        const f = new File([data], S.card.filename, { type: 'image/png' });
        S.card.share = (ios || /Android/.test(UA)) && navigator.canShare?.({ files: [f] }) ? f : null;
        sheet(
          `<h2>So sieht dein Bild aus</h2><img class="shot" src="${S.card.url}" alt="Dein Jahr ${esc(R.y)} als Bild"><button class="btn w" data-a="cardgo">${S.card.share ? 'Teilen' : 'Herunterladen'}</button>`,
          () => {
            URL.revokeObjectURL(S.card?.url);
            S.card = null;
          },
        );
      } catch (e) {
        console.warn('Bild', e);
        toast('Das Bild ließ sich nicht erstellen.');
      } finally {
        delete S.busy.card;
      }
    },
    async cardgo() {
      const k = S.card;
      if (!k) return;
      if (!k.share) {
        download(k);
        unsheet();
        return;
      }
      try {
        await navigator.share({ files: [k.share] });
        unsheet();
      } catch (e) {
        /* abgebrochen: Vorschau bleibt stehen, keine Meldung */
        if (e?.name !== 'AbortError') toast('Das Teilen ging gerade nicht. Versuche es noch einmal.');
      }
    },
    unsheet() {
      unsheet();
    },
    rless() {
      setR(Math.max(0.25, curItem().x.rating - 0.25));
    },
    rplus() {
      setR(Math.min(5, curItem().x.rating + 0.25));
    },
    unrate() {
      patch({ rating: 0 });
      render();
    },
    finish() {
      patch({ status: 'done', finished: today(), pos: undefined, quit: undefined });
      const { x, id, draft } = curItem();
      if (x?.type !== 'book' || draft) toast('Geschafft. Wie war es?');
      render();
      if (x?.type === 'book' && !draft) fertig({ ...x, id });
    },
    bewerten() {
      unsheet();
      const e = $('#rate');
      if (!e) return;
      e.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
      e.focus({ preventScroll: true });
    },
    zstapel() {
      unsheet();
      S.year = String(GY());
      S.stm = null;
      S.sk = 'stapel';
      S.kam = '';
      toTop = true;
      go('statistik');
    },
    /* Buch aus dem Stapel des Merkzettels ziehen, noch einmal tippen legt es zurück */
    zieh(v, b) {
      const alt = $('.stp .ly.auf'),
        k = $('.stp .zik');
      if (alt) {
        alt.classList.remove('auf');
        alt.setAttribute('aria-expanded', 'false');
      }
      if (k) {
        k.classList.remove('auf');
        setTimeout(() => k.remove(), calm() ? 0 : 320);
      }
      if (S.zi === v && alt) {
        S.zi = '';
        return;
      }
      const x = lib()[v] && { ...lib()[v], id: v }; // im Speicher steht die Kennung nicht am Titel
      if (!x) return;
      S.zi = v;
      b.classList.add('auf');
      b.setAttribute('aria-expanded', 'true');
      b.insertAdjacentHTML('afterend', HTML(ziehKarte(x)));
      const n = b.nextElementSibling;
      n.offsetHeight;
      n.classList.add('auf');
      setTimeout(() => {
        if (!n.isConnected) return;
        const q = n.getBoundingClientRect(),
          u = innerHeight - 110;
        if (q.bottom > u) scrollBy({ top: q.bottom - u, behavior: calm() ? 'auto' : 'smooth' });
      }, 330);
    },
    zlies(v) {
      const x = lib()[v],
        b = $('.stp .ly.auf'),
        k = $('.stp .zik.auf');
      if (!x || x.status !== 'want') return;
      S.zi = '';
      save(v, strip({ ...x, status: 'now', started: x.started || today(), pos: x.pos ?? 0, quit: undefined, finished: '' }));
      b?.classList.remove('auf');
      b?.classList.add('fort');
      k?.classList.remove('auf');
      setTimeout(() => b?.classList.add('weg'), 240);
      /* „Lese ich gerade“ wächst darüber: der Stapel soll trotzdem stehen bleiben */
      setTimeout(
        () => {
          const e = $('.stp'),
            y = e?.getBoundingClientRect().bottom;
          render();
          const n = $('.stp');
          if (e && n && route() === 'regal') scrollBy(0, n.getBoundingClientRect().bottom - y);
        },
        calm() ? 0 : 640,
      );
    },
    del() {
      S.del = curItem().id;
      render();
    },
    /* aus dem leeren Regal in die Bestenliste */
    tobest() {
      toTop = true;
      S.disc = 'ch';
      go('entdecken');
      loadChart();
    },
    del0() {
      S.del = null;
      render();
    },
    del2() {
      const { id } = curItem();
      save(id, null);
      S.del = null;
      toast('Gelöscht');
      A.back();
    },
    async covs() {
      const { id, x } = curItem();
      if (S.cv?.id === id) {
        S.cv = null;
        render();
        return;
      }
      const me = (S.cv = { id });
      render();
      const l = await Api.covers(x).catch(() => []);
      if (S.cv !== me) return;
      me.l = l;
      soft();
    },
    cset(i) {
      const { id } = curItem(),
        u = S.cv?.l?.[+i];
      if (!u) return;
      S.cv = null;
      patch({ cover: u, tone: undefined, toneOf: undefined, rk: undefined });
      paint(id);
      render();
    },
    /* Export einfügen statt Datei wählen. Safari fragt vor dem Lesen der Zwischenablage nach, ohne Erlaubnis bleibt das Textfeld. */
    async paste() {
      S.ptx = true;
      let t = '';
      const p = navigator.clipboard?.readText?.();
      render();
      try {
        t = (await p) || '';
      } catch {}
      if (!/Exclusive Shelf/.test(t)) return $('#pcsv')?.focus();
      takeText(t);
    },
    pread() {
      takeText($('#pcsv')?.value || '');
    },
    async install() {
      const p = S.bip;
      S.bip = null;
      try {
        await p?.prompt();
      } catch {}
      document.querySelectorAll('.hs').forEach((h) => (h.outerHTML = HTML(homeSteps())));
    },
    os(v) {
      S.os = v;
      document.querySelectorAll('.hs').forEach((e) => (e.outerHTML = HTML(homeSteps())));
      document.querySelector(`.hs [data-v="${v}"]`)?.focus({ preventScroll: true });
    },
    /* gibt es nur in der iPhone-App, siehe quelle/nativ.js im Repository stapel-ios */
    async appsym(v) {
      try {
        await self.STAPEL_SYMBOL.setz(v);
      } catch {
        toast('Das Symbol ließ sich gerade nicht wechseln.');
      }
      render();
    },
    farbe(v) {
      setTheme(v);
      try {
        v ? localStorage.setItem('stapel-farbe', v) : localStorage.removeItem('stapel-farbe');
      } catch {}
      render();
    },
    hk(v) {
      S.hk = v;
      S.hy = '';
      render();
    },
    hy(v) {
      S.hy = v;
      render();
    },
    hf(v) {
      S.hf = v;
      render();
    },
    async hexp() {
      const v = S.hf === 'pdf' ? 'pdf' : 'csv',
        n = ['stapel-historie', S.hk && KD[S.hk].many.toLowerCase().replace('ü', 'ue'), S.hy].filter(Boolean).join('-');
      try {
        await saveFile({
          filename: `${n}.${v}`,
          data: v === 'pdf' ? histPdf(hist()) : new Blob([histCsv(histAll())], { type: 'text/csv' }),
        });
      } catch (e) {
        console.warn('Historie', e);
        toast('Die Datei wurde nicht gespeichert.');
      }
    },
    fbmore() {
      S.fbok = false;
      render();
      $('#fbt')?.focus();
    },
    async fbdone(v) {
      const f = S.fb?.list?.find((q) => q.id === v);
      if (!f) return;
      f.done = !f.done;
      render();
      try {
        await Store.feedbackDone(v, f.done);
      } catch {
        f.done = !f.done;
        render();
        toast('Das hat nicht geklappt. Versuche es noch einmal.');
      }
    },
    /* gemeldete Kurzrezension beim Verfasser löschen */
    async fbrm(v, b) {
      if (S.fbr !== v) {
        S.fbr = v;
        render();
        return;
      }
      b.disabled = true;
      try {
        toast((await Store.removeReview(v)) ? 'Text entfernt' : 'Der Text wurde inzwischen geändert oder gelöscht.');
        S.fbr = null;
        await loadFb();
      } catch (e) {
        toast(netErr(e));
      }
      render();
    },
    tour() {
      S.find = null;
      if (route() !== 'regal') go('regal');
      else render();
      setTimeout(tour, 250);
    },
    tourgo() {
      tourAt >= tourList().length - 1 ? tourEnd() : tourStep(tourAt + 1);
    },
    tourx() {
      tourEnd();
    },
    startok() {
      try {
        localStorage.removeItem('stapel-neu');
      } catch {}
      S.view = null;
      S.homeOff = true;
      render();
      scrollTo(0, 0);
      firstTour();
    },
    homeo() {
      S.homeOpen = true;
      homeBar();
    },
    homex() {
      S.homeOff = true;
      try {
        localStorage.setItem('stapel-home', 'aus');
      } catch {}
      homeBar();
      toast('Die Anleitung findest du auch im Menü oben rechts.');
    },
    gr() {
      go('m-goodreads');
    },
    nocov() {
      S.cv = null;
      patch({ cover: undefined, tone: undefined, toneOf: undefined, rk: undefined });
      paint(curItem().id);
      render();
    },
    sum() {
      const { id, draft, x } = curItem();
      details(id, draft, x);
    },
    /* genau so suchen, wie es eingegeben wurde */
    rawq() {
      toTop = true;
      S.q = S.find = S.asked;
      search(true);
    },
    /* die angebotene Schreibweise nehmen */
    tipq() {
      toTop = true;
      S.q = S.find = S.tip;
      search(true);
    },
    sim() {
      const { id, draft, x } = curItem();
      similar(id, draft, x);
    },
    year(v) {
      fx = 1;
      S.year = v;
      S.bar = null;
      S.ge = false;
      S.kam = '';
      render();
    },
    sk(v) {
      if (S.sk === v && !S.kam) return;
      fx = 1;
      S.sk = v;
      S.kam = '';
      toTop = true;
      render();
    },
    kjahr(v) {
      A.year(v);
      scrollTo(0, 0);
    },
    kmon(v) {
      fx = 1;
      S.kam = v;
      S.year = v.slice(0, 4);
      toTop = true;
      render();
    },
    kzu() {
      fx = 1;
      S.kam = '';
      toTop = true;
      render();
    },
    metric(v) {
      fx = 1;
      S.metric = v;
      S.bar = null;
      S.gk = { films: 'film', series: 'series' }[v] || 'book';
      render();
    },
    bar(v) {
      if (S.year !== 'all' && /^(films|series)$/.test(S.metric)) {
        const l = [...document.querySelectorAll('.bars button')];
        S.year = l[+v].getAttribute('aria-label').slice(0, 4);
        S.bar = null;
      } else S.bar = S.bar === +v ? null : +v;
      render();
    },
    gk(v) {
      S.gk = v;
      render();
    },
    async fill() {
      const l = miss();
      fill.stop = 0;
      S.busy.gen = `0 von ${l.length} erledigt`;
      render();
      const n = await fill(l, (i) => {
        if (i % 3 === 0) {
          S.busy.gen = `${i} von ${l.length} erledigt`;
          if (/^m(ehr|-)/.test(route())) soft();
        }
      });
      delete S.busy.gen;
      toast(fill.stop ? 'Eine Quelle antwortet gerade nicht. Versuche es später noch einmal.' : n ? `${n} Titel ergänzt` : 'Nichts Neues gefunden');
      soft();
    },
    lang2(v) {
      v ||= LG ? 'de' : 'en';
      if ((v === 'en') === !!LG) return;
      try {
        localStorage.setItem('stapel-sprache', v);
      } catch {}
      location.reload();
    },
    pwmail() {
      S.pwm = $('#l-mail')?.value.trim() || S.pwm || '';
      S.auth = 'pw';
      S.err.auth = '';
      render();
    },
    pwback() {
      S.auth = 'in';
      S.err.auth = '';
      render();
    },
    pwlater() {
      Store.recovered();
      S.auth = 'in';
      S.view = null;
      S.err.auth = '';
      render();
      afterLogin();
    },
    pwopen() {
      S.pwo = !S.pwo;
      render();
      if (S.pwo) $('#my-pw')?.focus();
    },
    info(v) {
      S.lfv = { n: $('#l-name')?.value || '', m: $('#l-mail')?.value || '' };
      S.info = v === 'rg' ? 'rg' : 'ds';
      S.was = S.auth === 'up' ? 'up' : 'in';
      S.auth = 'info';
      render();
      scrollTo(0, 0);
    },
    infoback() {
      S.auth = S.was || 'in';
      render();
      scrollTo(0, 0);
    },
    dsagain() {
      S.err.ds = S.err.rg = '';
      render();
    },
    labi(v, b) {
      const e = document.getElementById(b.getAttribute('aria-controls'));
      e.hidden = !e.hidden;
      b.setAttribute('aria-expanded', !e.hidden);
    },
    authsw() {
      S.auth = S.auth === 'up' ? 'in' : 'up';
      S.err.auth = '';
      render();
    },
    /* Abmelden löscht die Kopie auf dem Gerät. Ist etwas noch nicht gesendet, etwa ohne Netz, wäre es weg: erst fragen. */
    async out(v, b) {
      if (v !== 'ja') {
        if (b) {
          b.disabled = true;
          b.textContent = TX('Einen Moment');
        }
        await Store.settle();
        if (b) {
          b.disabled = false;
          b.textContent = TX('Abmelden');
        }
        const n = Store.pending;
        if (n)
          return sheet(
            `<h2>Noch nicht alles gesendet</h2><p style="margin:8px 0 20px">${n === 1 ? 'Eine Änderung liegt' : `${n} Änderungen liegen`} nur auf diesem Gerät. Meldest du dich jetzt ab, geht das verloren. Mit Internet dauert es nur ein paar Sekunden.</p><button class="btn w" data-a="unsheet" style="margin-bottom:10px">Angemeldet bleiben</button><button class="btn s w" data-a="out" data-v="ja">Trotzdem abmelden</button>`,
          );
      }
      unsheet();
      await Store.signOut(true);
      leseBild.clear();
      localStorage.removeItem(LESE_K);
      reset();
      S.view = 'login';
      render();
    },
    askacc() {
      S.del = 'konto';
      render();
    },
    askunf() {
      S.del = 'freund';
      render();
    },
    async delacc() {
      try {
        await Store.deleteAccount();
        reset();
        S.view = 'login';
        render();
        toast('Dein Konto ist gelöscht.');
      } catch (e) {
        toast(netErr(e));
      }
    },
    friend(v) {
      if (!S.friends?.some((f) => f.id === v)) return;
      S.fr = v;
      S.ff = null;
      S.fsn = 0;
      loadFof(v);
      loadShelf(v);
      S.frs = scrollY;
      S.frx = $('.fro')?.scrollLeft || 0;
      scrollTo(0, 0);
      fx = 1;
      render();
    },
    async pushan(v, b) {
      b.disabled = true;
      try {
        S.push.stand = await self.STAPEL_PUSH.frag();
        if (S.push.stand === 'granted') await self.STAPEL_PUSH.an();
        pushMeld();
      } catch (e) {
        console.warn('push', e);
      }
      render();
    },
    pushnein() {
      try {
        localStorage.setItem('stapel-push-nein', '1');
      } catch {}
      render();
      toast('Später geht es unter „Mehr“, „Mitteilungen“.');
    },
    pushein() {
      self.STAPEL_PUSH?.einstellungen();
    },
    fdv(v) {
      const zu = S.fq[v];
      if (zu) delete S.fq[v];
      else S.fq[v] = 1;
      if (!zu && !S.rvs?.length) loadRv();
      render();
      const b = document.querySelector(`[data-a="fdv"][data-v="${CSS.escape(v)}"]`),
        y = b?.parentElement.getBoundingClientRect().top;
      b?.focus({ preventScroll: true });
      /* beim Zuklappen eines langen Textes wieder an seinen Anfang */
      if (zu && y < 90) scrollBy(0, y - 110);
    },
    fdz(v) {
      const auf = !S.fz[v],
        reihe = () => document.querySelector(`[data-a="fdz"][data-v="${CSS.escape(v)}"]`)?.parentElement.querySelector('.fdr'),
        gleit = (e, zu) => {
          const h = e.offsetHeight + 'px',
            a = { height: 0, marginTop: 0, opacity: 0 },
            b = { height: h, opacity: 1 };
          return e.animate(zu ? [b, a] : [a, b], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
        },
        ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
      if (auf) {
        S.fz[v] = 1;
        render();
        if (reihe() && !ruhig) gleit(reihe());
        return;
      }
      delete S.fz[v];
      const e = reihe();
      if (!e || ruhig) return render();
      e.previousElementSibling.setAttribute('aria-expanded', 'false');
      const g = gleit(e, true);
      g.onfinish = g.oncancel = () => render(true);
    },
    fdmore() {
      S.fdn = (S.fdn || 20) + 30;
      render();
    },
    fall(kind) {
      if (!S.fa) S.fy = scrollY;
      S.fa = { kind, sort: S.fa?.sort || 'new' };
      const id = S.fr,
        k = id + kind,
        old = S.fl[k];
      scrollTo(0, 0);
      fx = 1;
      if (old && Date.now() - old.at < 3e5) return render();
      load(
        'fa' + k,
        'x',
        () => Store.friendTitles(id, kind),
        (l) => (S.fl[k] = { at: Date.now(), list: l.filter((x) => x?.title) }),
      );
    },
    fmore() {
      S.fa.n = (S.fa.n || 100) + 100;
      render();
    },
    fallx() {
      S.fa = null;
      fx = 1;
      render();
      scrollTo(0, S.fy || 0);
    },
    /* erst ansehen, worum es geht, dann entscheiden */
    rcopen(v) {
      const g = recGroups().find((q) => q.by.some((r) => r.id === v));
      if (g) open({ ...g.x });
    },
    rcto(v) {
      const e = S.recIn?.find((r) => r.id === v);
      if (!e) return;
      S.ca[e.from] = e.card;
      go('chat-' + e.from);
    },
    chrx() {
      delete S.ca[chatId()];
      chAn();
      $('#cht')?.focus();
    },
    recyes(v) {
      /* auf der Seite des Titels: dort bleiben, der Titel kommt auf den Merkzettel */
      if (curItem().draft && /^d-/.test(route())) A.status('want');
      answerRec(v, true);
    },
    recno(v) {
      const page = /^d-/.test(route());
      answerRec(v, false);
      if (page) A.back();
    },
    reco() {
      recoSheet(curItem().x);
    },
    meld(v) {
      const [id, k] = v.split('|'),
        r = k && S.rvs?.find((r) => r.k === k),
        name = r?.name || S.friends?.find((f) => f.id === id)?.name || S.rq?.find((q) => q.id === id)?.name;
      if (!name) return;
      S.ml = { id, name, r: r || null };
      meldSheet();
    },
    mwhy(v) {
      document.querySelectorAll('#sheet [data-a="mwhy"]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
      $('#rerr').textContent = '';
    },
    async msend() {
      const w = document.querySelector('#sheet [data-a="mwhy"][aria-pressed="true"]')?.dataset.v,
        b = $('#mgo'),
        m = S.ml;
      if (!w) {
        $('#rerr').textContent = TX('Wähle zuerst einen Grund aus.');
        return;
      }
      b.disabled = true;
      b.textContent = TX('Wird gesendet');
      try {
        if (m.tx) await Store.reportText(m.tx.id, m.tx.k, w, $('#mnote').value.trim());
        else if (w === 'bild') await Store.reportPicture(m.id, $('#mnote').value.trim());
        else await Store.report(m.id, w, $('#mnote').value.trim(), m.r?.key);
        if (S.ml === m && b.isConnected)
          sheet(`<h2>Danke</h2><p style="margin:8px 0 20px">Deine Meldung ist angekommen und wird geprüft.</p><button class="btn w" data-a="unsheet" style="margin-bottom:10px">Fertig</button>${blockBox()}`);
        loadFb();
      } catch (e) {
        if (!b.isConnected) return;
        b.disabled = false;
        b.textContent = TX('Melden');
        $('#rerr').textContent = TX(
          /zu viele/.test(e?.message)
            ? 'Heute hast du schon viel geschrieben. Versuche es morgen noch einmal.'
            : /nicht sichtbar/.test(e?.message)
              ? 'Diese Person ist nicht mehr mit dir verbunden.'
              : netErr(e),
        );
      }
    },
    async mblock() {
      const b = $('#mbl'),
        m = S.ml;
      if (!b.dataset.ok) {
        b.dataset.ok = 1;
        b.textContent = TX('Wirklich blockieren?');
        return;
      }
      b.disabled = true;
      try {
        await Store.block(m.id);
        S.bl = [{ id: m.id, name: m.name }, ...(S.bl || []).filter((p) => p.id !== m.id)];
        dropPerson(m.id);
        unsheet();
        toast(`${KEEP(m.name)} ist blockiert`);
        render();
        loadRecs();
      } catch (e) {
        if (b.isConnected) b.disabled = false;
        toast(netErr(e));
      }
    },
    async unblock(id, b) {
      b.disabled = true;
      try {
        const n = S.bl.find((p) => p.id === id)?.name || '';
        await Store.unblock(id);
        S.bl = S.bl.filter((p) => p.id !== id);
        toast(`${KEEP(n)} ist wieder freigegeben`);
      } catch (e) {
        toast(netErr(e));
      }
      render();
    },
    rto(id) {
      const b = document.querySelector(`#sheet [data-v="${CSS.escape(id)}"]`);
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
      $('#rerr').textContent = '';
    },
    async rsend() {
      const to = [...document.querySelectorAll('#sheet [data-a="rto"][aria-pressed="true"]')].map((b) => b.dataset.v),
        x = S.rx,
        b = $('#rgo');
      if (!to.length) {
        $('#rerr').textContent = TX('Wähle zuerst jemanden aus.');
        return;
      }
      b.disabled = true;
      b.textContent = TX('Wird gesendet');
      const card = cardOf(x);
      const key = `${x.type}:${x.tmdb || x.ol || kt(x.title) + '|' + kt(String(x.author || '').split(',')[0])}`.slice(0, 200);
      try {
        await Store.recommend(to, key, card, $('#rnote').value.trim().slice(0, 140));
        const names = S.friends.filter((f) => to.includes(f.id)).map((f) => f.name);
        unsheet();
        toast(
          `Empfohlen an ${KEEP(names.length > 1 ? names.slice(0, -1).join(', ') + (LG ? ' and ' : ' und ') + names.at(-1) : names[0])}.`,
        );
      } catch (e) {
        if (!b.isConnected) return;
        b.disabled = false;
        b.textContent = TX('Senden');
        $('#rerr').textContent = TX(netErr(e));
      }
    },
    allnews() {
      unsheet();
      go('m-neues');
    },
    tofriends() {
      unsheet();
      go('freunde');
    },
    fof() {
      S.fy = scrollY;
      S.ff = true;
      scrollTo(0, 0);
      fx = 1;
      render();
    },
    fofx() {
      S.ff = null;
      fx = 1;
      render();
      scrollTo(0, S.fy || 0);
    },
    fask(v, b) {
      return fofDo(b, v, async () => {
        if ((await Store.askFriend(v)) === 'freund') befriended(v);
        else fofSet(v, 'angefragt');
      });
    },
    funask(v, b) {
      return fofDo(b, v, async () => {
        await Store.unaskFriend(v);
        fofSet(v, '');
        toast('Anfrage zurückgezogen');
      });
    },
    fyes(v, b) {
      return fofDo(b, v, async () => {
        if (await Store.answerFriend(v, true)) return befriended(v);
        S.rq = S.rq.filter((r) => r.id !== v);
        fofSet(v, '');
        toast('Diese Anfrage gibt es nicht mehr.');
      });
    },
    fno(v, b) {
      return fofDo(b, v, async () => {
        await Store.answerFriend(v, false);
        S.rq = S.rq.filter((r) => r.id !== v);
        fofSet(v, '');
      });
    },
    fback() {
      S.ff = null;
      S.fa = null;
      S.fr = null;
      S.del = null;
      fx = 1;
      render();
      if ($('.fro')) $('.fro').scrollLeft = S.frx || 0;
      scrollTo(0, S.frs || 0);
    },
    async unf() {
      try {
        await Store.unfriend(S.fr);
        S.friends = S.friends.filter((f) => f.id !== S.fr);
        S.rvs = S.rvs && S.rvs.filter((r) => r.from !== S.fr);
        S.feed = S.feed && S.feed.filter((r) => r.from !== S.fr);
        S.chats = S.chats && S.chats.filter((c) => c.id !== S.fr);
        delete S.tk[S.fr];
        S.wr = {};
        S.fr = S.del = null;
        render();
        loadRecs();
      } catch (e) {
        toast(netErr(e));
      }
    },
    async inv() {
      S.busy.inv = 1;
      render();
      try {
        S.inv = (!S.inv && (await Store.openInvite())) || (await Store.invite());
      } catch (e) {
        toast(netErr(e));
      }
      delete S.busy.inv;
      render();
    },
    async share() {
      const u = inviteUrl(S.inv);
      try {
        if (navigator.share)
          await navigator.share({
            title: 'Stapel',
            text: TX('Schau, was auf meinem Stapel liegt: Bücher, Filme und Serien'),
            url: u,
          });
        else {
          await navigator.clipboard.writeText(u);
          toast('Link kopiert');
        }
      } catch (e) {
        if (e.name !== 'AbortError') {
          $('#invl')?.select();
          toast('Markiere den Link und kopiere ihn.');
        }
      }
    },
    liget() {
      const t = $('#litext')?.value || '';
      if (!t.trim()) return $('#litext')?.focus();
      S.li.t = t;
      liStart(Api.listBlocks(t));
    },
    lizu(v) {
      S.li.zu = v;
      render();
    },
    lion(i) {
      const e = S.li.l[i];
      e.aus = !e.aus;
      render();
    },
    lialt: (i) => liSheet(i),
    lixx() {
      S.li.halt = 1;
      S.li.run = 'Einen Moment';
      render();
    },
    lineu() {
      S.li = { t: S.li.t };
      toTop = true;
      render();
    },
    liok() {
      const zu = S.li.zu || 'done',
        l = S.li.l.filter((e) => e.x && !e.aus && !has(e.x));
      let n = 0;
      for (const e of l) {
        if (has(e.x)) continue;
        save(nid(), strip({ ...e.x, format: 'read', status: zu, finished: zu === 'done' ? e.tag || '' : '', rating: zu === 'done' && e.rt ? e.rt : undefined, added: today() }));
        n++;
      }
      S.li = null;
      S.kind = 'book';
      S.shelf = zu;
      toast(n === 1 ? 'Ein Buch übernommen. Das Cover kommt gleich.' : `${n} Bücher übernommen. Cover werden im Hintergrund geladen.`);
      go('regal');
      if (!S.busy.gen) A.fill();
    },
    impx() {
      S.imp = null;
      render();
    },
    async imp() {
      const rows = S.imp.rows;
      let n = 0;
      const it = rows[Symbol.iterator]();
      const work = async () => {
        for (const [id, x] of it) {
          save(id, x);
          n++;
          if (n % 50 === 0) {
            await new Promise((r) => setTimeout(r));
            S.imp = { run: `${n} von ${rows.length} übernommen`, rows };
            if (/^m(ehr|-)/.test(route())) render();
          }
        }
      };
      S.imp = { run: 'Es geht los', rows };
      render();
      await work();
      S.imp = null;
      S.kind = rows.some((r) => r[1].type === 'book') ? 'book' : rows[0][1].type;
      S.shelf = 'done';
      toast(`${n} Titel übernommen. Cover werden im Hintergrund geladen.`);
      go('regal');
      if (!S.busy.gen) A.fill();
    },
    async exp(v) {
      const d = Object.entries(S.items).map(([id, x]) => ({ id, ...x }));
      let s;
      if (v === 'json') s = JSON.stringify({ app: 'regal', version: 1, items: d }, null, 1);
      else {
        const c = [
            'type',
            'title',
            'titleEn',
            'author',
            'year',
            'genre',
            'status',
            'format',
            'rating',
            'lang',
            'started',
            'finished',
            'pages',
            'seasons',
            'episodes',
            'minutes',
            'note',
            'review',
            'spoiler',
          ],
          q = (x) =>
            '"' +
            String(x ?? '')
              .replace(/"/g, '""')
              .replace(/^([=+@-])/, "'$1") +
            '"';
        s =
          '\ufeff' +
          [
            c.join(';'),
            ...d.map((x) =>
              c
                .map((k) =>
                  q(
                    k === 'rating' && x.rating
                      ? nf(x.rating, 2)
                      : k === 'finished' && x.type !== 'book'
                        ? x[k]?.slice(0, 4)
                        : k === 'review'
                          ? x.rev?.t
                          : k === 'spoiler'
                            ? x.rev?.s && 'yes'
                            : x[k],
                  ),
                )
                .join(';'),
            ),
          ].join('\r\n');
      }
      try {
        await saveFile({
          filename: `stapel-${today()}.${v}`,
          data: new Blob([s], { type: v === 'json' ? 'application/json' : 'text/csv' }),
        });
      } catch (e) {
        toast('Die Datei wurde nicht gespeichert.');
      }
    },
  };
  /* Historie: alles Beendete, neueste zuerst. Filme und Serien haben nur ein Jahr. */
  function hist() {
    return list()
      .filter((x) => x.status === 'done' && (!S.hk || x.type === S.hk) && (!S.hy || x.finished?.startsWith(S.hy)))
      .sort((a, b) => (b.finished || '').localeCompare(a.finished || '') || a.title.localeCompare(b.title, 'de'));
  }
  const histSum = (P) =>
      KS.map((k) => [k, P.filter((x) => x.type === k).length])
        .filter((e) => e[1])
        .map(([k, n]) => `${nf(n)} ${kn(k, n)}`)
        .join(', '),
    histDate = (x) => (!x.finished ? '' : x.type === 'book' ? x.finished.split('-').reverse().join('.') : x.finished.slice(0, 4));
  /* Aufbau wie der Export von Goodreads, dazu eigene Spalten für Filme, Serien und Viertelsterne. Stapel liest die Datei wieder ein. */
  const SHELF = { done: 'read', now: 'currently-reading', want: 'to-read', quit: 'did-not-finish' },
    BIND = { book: 'Book', film: 'Film', series: 'Series' };
  /* ohne Jahr mit Merkzettel, angefangenen und abgebrochenen Titeln, mit Jahr nur das in diesem Jahr Beendete */
  const histAll = () =>
    S.hy
      ? hist()
      : list()
          .filter((x) => !S.hk || x.type === S.hk)
          .sort((a, b) => (b.finished || b.added || '').localeCompare(a.finished || a.added || ''));
  function histCsv(P) {
    const q = (v) => {
        const t = String(v ?? '').replace(/^([=+@-])/, "'$1");
        return /[",\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
      },
      d = (v) => (v || '').replace(/-/g, '/'),
      isbn = (x, n) => (String(x.isbn || '').length === n ? x.isbn : ''),
      col = {
        'Book Id': (x) => (/^gr\d+$/.test(x.id) ? x.id.slice(2) : ''),
        Title: (x) => x.title + (/#/.test(x.series || '') ? ` (${x.series.replace(/[()]/g, '')})` : ''),
        Author: (x) => x.author,
        ISBN: (x) => isbn(x, 10),
        ISBN13: (x) => isbn(x, 13),
        'My Rating': (x) => (rat(x) ? Math.max(1, Math.round(x.rating)) : 0),
        Binding: (x) => (x.type === 'book' ? (x.format === 'audio' ? 'Audiobook' : '') : BIND[x.type]),
        'Number of Pages': (x) => (x.type === 'book' ? x.pages || '' : ''),
        'Original Publication Year': (x) => x.year || '',
        'Date Read': (x) => (x.status === 'done' ? d(x.finished) : ''),
        'Date Added': (x) => d(x.added) || d(x.finished) || d(today()),
        Bookshelves: (x) => SHELF[x.status],
        'Exclusive Shelf': (x) => SHELF[x.status],
        'My Review': (x) => x.note,
        'Read Count': (x) => (x.status === 'done' ? 1 : 0),
        'Owned Copies': (x) => (x.got ? 1 : 0),
        Type: (x) => BIND[x.type],
        'Stapel Rating': (x) => x.rating || '',
        'Original Title': (x) => x.titleEn,
        Genre: (x) => x.genre,
        Language: (x) => x.lang,
        'Date Started': (x) => d(x.started),
        'Date Stopped': (x) => (x.status === 'quit' ? d(x.quit) : ''),
        'TMDB Id': (x) => x.tmdb,
        Hidden: (x) => (x.hidden ? 'yes' : ''),
        /* für Freunde sichtbar, „My Review“ ist die private Notiz */
        'Short Review': (x) => x.rev?.t,
        'Short Review Spoiler': (x) => (x.rev?.s ? 'yes' : ''),
      };
    return (
      '\ufeff' +
      [Object.keys(col), ...P.map((x) => Object.values(col).map((f) => f(x)))].map((r) => r.map(q).join(',')).join('\r\n')
    );
  }
  /* PDF ohne fremde Bibliothek: A4, eingebaute Schrift Helvetica, Text bleibt durchsuchbar.
     Die Schrift kennt nur westeuropäische Zeichen, andere werden vereinfacht. */
  function histPdf(P) {
    const W = 595,
      H = 842,
      L = 50,
      R = W - 50,
      CP = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ',
      SPE = {
        ł: 'l',
        Ł: 'L',
        đ: 'd',
        Đ: 'D',
        ı: 'i',
        ħ: 'h',
        '\u2010': '-',
        '\u2011': '-',
        '\u2212': '-',
        '\u2009': ' ',
        '\u202f': ' ',
      },
      one = (c) => {
        const n = c.codePointAt(0);
        if ((n >= 32 && n < 127) || (n > 159 && n < 256)) return c;
        const i = CP.indexOf(c);
        return i >= 0 ? String.fromCharCode(128 + i) : null;
      },
      win = (t) =>
        [...String(t || '').normalize('NFC')]
          .map((c) => one(c) ?? SPE[c] ?? [...c.normalize('NFD')].map((d) => one(d) ?? '').join(''))
          .join('')
          .replace(/\s+/g, ' ')
          .trim(),
      /* Titel in anderer Schrift, zum Beispiel japanisch: dann der englische */
      name = (x) => win(tn(x)) || win(x.title) || win(x.titleEn) || win(TX('Titel nicht darstellbar')),
      cx = document.createElement('canvas').getContext('2d'),
      uni = (t) => [...t].map((c) => (c >= '\x80' && c <= '\x9f' ? CP[c.charCodeAt(0) - 128] : c)).join(''),
      wide = (t, s, b) => {
        cx.font = `${b ? 'bold ' : ''}${s}px Helvetica, Arial, "Liberation Sans", sans-serif`;
        return cx.measureText(uni(t)).width;
      },
      fit = (t, s, b, w) => {
        if (wide(t, s, b) <= w) return t;
        while (t && wide(t + '\x85', s, b) > w) t = t.slice(0, -1);
        return t.trimEnd() + '\x85';
      },
      n2 = (v) => +v.toFixed(2),
      pages = [];
    let o,
      y = 0;
    const text = (t, x, s, b, g = 0) =>
        o.push(`BT ${g} g /F${b ? 2 : 1} ${s} Tf ${n2(x)} ${n2(y)} Td (${t.replace(/[\\()]/g, '\\$&')}) Tj ET`),
      page = () => {
        pages.push((o = []));
        y = H - 62;
      },
      /* reicht der Platz nicht, beginnt eine neue Seite */
      need = (h) => {
        if (y - h < 54) page();
      },
      stars = (r, x) => {
        for (let i = 0; i < 5; i++) {
          const f = Math.max(0, Math.min(1, r - i)),
            a = n2(x + i * 11);
          o.push(`q 0.86 g 1 0 0 1 ${a} ${n2(y - 1)} cm /S Do Q`);
          if (f) o.push(`q ${a} ${n2(y - 2)} ${n2(10 * f)} 12 re W n 0 g 1 0 0 1 ${a} ${n2(y - 1)} cm /S Do Q`);
        }
      },
      TINT = { book: '0.75 0.87 1', film: '1 0.82 0.86', series: '0.76 0.93 0.8' };
    page();
    text(win(TX(S.name ? `Historie von ${KEEP(S.name)}` : 'Meine Historie')), L, 24, 1);
    y -= 20;
    text(win(`${S.hy ? S.hy + ': ' : ''}${TX(histSum(P))}`), L, 11, 0, 0.4);
    y -= 14;
    const by = {};
    for (const x of P) (by[x.finished?.slice(0, 4) || ''] ||= []).push(x);
    for (const yr of Object.keys(by).sort((a, b) => b.localeCompare(a))) {
      need(100);
      y -= 30;
      text(win(yr || TX('Ohne Datum')), L, 18, 1);
      y -= 8;
      for (const k of KS) {
        const l = by[yr].filter((x) => x.type === k);
        if (!l.length) continue;
        need(72);
        y -= 26;
        o.push(`${TINT[k]} rg ${L} ${n2(y - 7)} ${R - L} 21 re f`);
        text(win(TX(`${nf(l.length)} ${kn(k, l.length)}`)), L + 8, 11, 1);
        y -= 10;
        for (const x of l) {
          const book = k === 'book',
            tx = book ? L + 74 : L + 8,
            tw = R - 72 - tx,
            sub = win(x.author || '');
          need(34);
          y -= 18;
          if (book) text(win(TX(histDate(x))), L + 8, 9, 0, 0.4);
          if (x.rating) stars(x.rating, R - 54);
          text(fit(name(x), 11, 1, tw), tx, 11, 1);
          y -= 12;
          if (sub) text(fit(sub, 9, 0, tw), tx, 9, 0, 0.4);
          else y += 6;
          o.push(`0.9 G 0.5 w ${L} ${n2(y - 7)} m ${R} ${n2(y - 7)} l S`);
          y -= 5;
        }
      }
    }
    pages.forEach((p, i) => {
      o = p;
      y = 30;
      text('Stapel', L, 9, 0, 0.5);
      const t = TX(`Seite ${i + 1} von ${pages.length}`);
      text(t, R - wide(t, 9), 9, 0, 0.5);
    });
    /* Stern als wiederverwendbare Form, 10 x 10 Punkte */
    const star =
        Array.from({ length: 10 }, (_, i) => {
          const a = Math.PI / 2 + (i * Math.PI) / 5,
            r = i % 2 ? 2.2 : 5;
          return `${n2(5 + r * Math.cos(a))} ${n2(5 + r * Math.sin(a))} ${i ? 'l' : 'm'}`;
        }).join(' ') + ' h f',
      stream = (d, s) => `<< ${d}/Length ${s.length} >>\nstream\n${s}\nendstream`,
      hex = (t) =>
        '<FEFF' +
        [...Array(t.length)]
          .map((_, i) => t.charCodeAt(i).toString(16).padStart(4, '0'))
          .join('')
          .toUpperCase() +
        '>',
      first = 7,
      obj = [
        '<< /Type /Catalog /Pages 2 0 R /Lang (' + (LG ? 'en' : 'de-DE') + ') >>',
        `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${first + i * 2} 0 R`).join(' ')}] >>`,
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
        stream('/Type /XObject /Subtype /Form /BBox [0 0 10 10] ', star),
        `<< /Title ${hex(TX('Historie'))} /Creator ${hex('Stapel')} >>`,
      ];
    pages.forEach((p, i) => {
      obj.push(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /S 5 0 R >> >> /Contents ${first + 1 + i * 2} 0 R >>`,
        stream('', p.join('\n')),
      );
    });
    let s = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
    const at = obj.map((b, i) => {
        const p = s.length;
        s += `${i + 1} 0 obj\n${b}\nendobj\n`;
        return p;
      }),
      xref = s.length;
    s += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${at.map((p) => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${obj.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return new Blob([Uint8Array.from(s, (c) => c.charCodeAt(0))], { type: 'application/pdf' });
  }
  function saveFile({ filename, data }) {
    const f = new File([data], filename, { type: data.type });
    if (/iPhone|iPad/.test(navigator.userAgent) && navigator.canShare?.({ files: [f] }))
      return navigator.share({ files: [f] }).catch((e) => {
        if (e?.name !== 'AbortError') throw e;
      });
    download({ filename, data });
  }
  function download({ filename, data }) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(data);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  /* Fenster von unten, zum Beispiel für die Bildvorschau */
  let sheetEnd = null,
    sheetBack = null;
  function sheet(html, end) {
    unsheet();
    sheetBack = document.activeElement;
    sheetEnd = end || null;
    document.body.insertAdjacentHTML(
      'beforeend',
      HTML(
        `<div class="sheet" id="sheet"><div class="sbox" role="dialog" aria-modal="true" tabindex="-1"><button class="ic" data-a="unsheet" aria-label="Schließen">${ico('x')}</button>${html}</div></div>`,
      ),
    );
    if (S.ready && !S.view && cur === route() && !wegX()) {
      wegAt++;
      wegSet([...(weg[wegAt - 1]?.u || []), 'x'], true);
    }
    const hd = $('#sheet .sbox h2');
    if (hd) $('#sheet .sbox').setAttribute('aria-label', hd.textContent);
    $('#sheet .sbox').focus({ preventScroll: true });
    $('#sheet').addEventListener('click', (e) => {
      if (e.target.id === 'sheet') unsheet();
    });
    sheetFit();
  }
  /* Tastatur offen: Das Fenster sitzt auf ihr auf, statt dahinter zu verschwinden */
  function sheetFit() {
    const e = $('#sheet'),
      v = window.visualViewport;
    if (!e || !v) return;
    const zu = innerHeight - v.height > 120;
    e.style.top = zu ? v.offsetTop + 'px' : '';
    e.style.bottom = zu ? 'auto' : '';
    e.style.height = zu ? v.height + 'px' : '';
    e.style.setProperty('--vh', zu ? v.height + 'px' : '');
  }
  for (const t of ['resize', 'scroll']) window.visualViewport?.addEventListener(t, sheetFit);
  function unsheet() {
    if (!$('#sheet')) return;
    $('#sheet').remove();
    const f = sheetEnd;
    sheetEnd = null;
    f?.();
    if (wegX()) wegStep();
    if (sheetBack?.isConnected) sheetBack.focus({ preventScroll: true });
  }
  /* Sammlung unten am Rand: Antippen zeigt, wofür ein Stück ist, nach oben ziehen stellt es auf */
  let dkAt = 0,
    D = null,
    dkPre = null;
  /* Felder der Sammlung: Bedingungen aus deko.js, Überschrift, Farbe */
  const DKF = [
    ['n', 'Gelesene Bücher', 'df-n'],
    ['f', 'Dicke Bücher', 'fg'],
    ['m', 'Monate in Folge', 'df-m'],
    ['ds', 'Seitenrekorde', 'df-s'],
    ['r', 'Kurzrezensionen', 'df-r'],
    ['p', 'Jahresziel', 'df-p'],
    ['gx', 'Besonderes', ''],
  ];
  const doneBooks = () => list().filter((x) => x.type === 'book' && x.status === 'done');
  const dkMini = (k, a = 60, b = 64) => {
    const [w, h] = dkArt(k);
    return k === 'efeu' ? `<em class="ef">${dkSvg(k, 0.62 * (a / 60), 't')}</em>` : `<em>${dkSvg(k, Math.min(a / h, b / w), 't')}</em>`;
  };
  /* Fische und Katze bewegen sich nur, solange man sie sieht */
  const dkAug = window.IntersectionObserver && new IntersectionObserver((l) => l.forEach((e) => e.target.classList.toggle('ruht', !e.isIntersecting)), { rootMargin: '40px' });
  function tray(show) {
    dkAug?.disconnect();
    app.querySelectorAll('.wood .dk:has(.fs, .kk)').forEach((e) => dkAug?.observe(e));
    if (D) return;
    const on = !!S.dkt && dkHere();
    let e = $('#dktray');
    document.body.classList.toggle('dko', on);
    if (!on) {
      S.dkt = false;
      S.dks = null;
      e?.remove();
      return;
    }
    const p = dkP(),
      set = new Set(p.map((q) => dkOf(q.k))),
      all = dkKeys(),
      s = S.dks && all.includes(S.dks) ? dkDef(S.dks) : null,
      [a, b] = s ? dkHave(s.k) : [0, 0];
    const glas = p.find((q) => FISCH.includes(q.k)),
      tile = (k, w = 60, z = 64) => {
        const d = dkDef(k);
        return `<button data-a="dkpick" data-v="${k}" class="${set.has(k) ? 'on' : dkGot(k) ? '' : 'zu'}" aria-pressed="${s?.k === k}" aria-label="${d.n}, ${d.t}${set.has(k) ? ', aufgestellt' : dkGot(k) ? '' : ', noch nicht erreicht'}">${dkMini(k, w, z)}<span>${d.n}</span>${FISCH.includes(k) ? '<i class="fo"></i>' : ''}</button>`;
      },
      /* je Anlass ein farbiges Feld. Von den Gläsern steht immer nur eins im Regal, der Kreis zeigt welches. */
      feld = ([z, t, c]) => {
        const q = all.filter((k) => z.includes(dkDef(k).z[0]));
        return `<div class="df ${c}${c === 'fg' && glas ? ' da' : ''}" role="group" aria-label="${t}"><b><span>${t}${c === 'fg' ? '<small> · ein Glas zur Wahl</small>' : ''}</span><small class="num">${q.filter(dkGot).length} von ${q.length}</small></b><div>${q.map((k) => (c === 'fg' ? tile(k, 36 + 3 * FISCH.indexOf(k), 48 + 4 * FISCH.indexOf(k)) : tile(k, 56, 62))).join('')}</div></div>`;
      },
      h = `<div class="dth"><b>Deine Sammlung</b><span class="mut sm num">${dkN(p)} von ${DMAX}</span>${doneBooks().length ? `<button class="dtt" data-a="dkteil" aria-label="Regal teilen">${ico('share')}<span>Teilen</span></button>` : ''}<button class="dtx" data-a="dkx"><i>Fertig</i></button></div><div class="dti" id="dti">${DKF.map(feld).join('')}</div><div class="dtf">${
      s
        ? `<div><b>${s.n}</b><small>${s.t}</small>${dkGot(s.k) ? '' : b ? `<small class="num">${nf(a)} von ${nf(b)}</small>` : '<small>Setz dir dafür in der Statistik ein Jahresziel.</small>'}</div>${dkGot(s.k) ? `<button data-a="dkput">${set.has(s.k) ? 'Wegstellen' : FISCH.includes(s.k) && p.some((q) => FISCH.includes(q.k)) ? 'Austauschen' : 'Aufstellen'}</button>` : ''}`
        : '<div><small>Tipp ein Andenken an oder zieh es nach oben ins Regal.</small></div>'
    }</div><div class="dtw" role="group" aria-label="Form und Holz des Regals">${formSeg()}<b></b>${holzBtn()}</div><div class="dtd">Hier loslassen, um es wegzustellen</div>`;
    if (!e) {
      document.body.insertAdjacentHTML('beforeend', '<div id="dktray" role="region"></div>');
      e = $('#dktray');
      e.setAttribute('aria-label', TX('Deine Sammlung'));
      /* beim Ziehen darf die Seite nicht mitscrollen */
      e.addEventListener(
        'touchmove',
        (ev) => {
          const t = ev.touches[0];
          if ((D || (dkPre?.neu && dkUp(dkPre, t, 3))) && ev.cancelable) ev.preventDefault();
        },
        { passive: false },
      );
      e.addEventListener('contextmenu', (ev) => ev.preventDefault());
      e.addEventListener('pointerdown', (ev) => {
        const t = ev.target.closest('[data-a="dkpick"]');
        if (!t || t.matches('.zu') || D || ev.button > 0) return;
        clearTimeout(dkPre?.t);
        const p = (dkPre = { k: t.dataset.v, id: ev.pointerId, x: ev.clientX, y: ev.clientY, neu: true });
        /* kurz halten hebt auch an, dann geht es in jede Richtung */
        p.t = setTimeout(() => {
          if (dkPre !== p) return;
          dkPre = null;
          dkFresh(p.k, { pointerId: p.id, clientX: p.x, clientY: p.y });
        }, 300);
      });
    }
    if (e._h !== h) {
      const x = $('#dti')?.scrollLeft || 0;
      e.innerHTML = HTML((e._h = h));
      $('#dti').scrollLeft = x;
    }
    if (show && s) {
      const t = $(`#dti [data-v="${s.k}"]`);
      $('#dti').scrollTo({ left: t.offsetLeft - innerWidth / 2 + 43, behavior: calm() ? 'auto' : 'smooth' });
    }
    app.querySelectorAll('.wood .dk').forEach((q) => q.classList.toggle('sel', !!s && dkOf(q.dataset.v) === s.k));
  }
  /* geht der Finger eher nach oben als zur Seite? Zur Seite blättert er in der Sammlung. */
  const dkUp = (p, e, n) => p.y - e.clientY > n && p.y - e.clientY > Math.abs(p.x - e.clientX) * 0.5;
  const dkWrite = (p) => Store.setMeta('deko', { ...dkm(), v: 1, p });
  /* freie Stelle auf den Brettern, die gerade zu sehen sind, mit Abstand zu anderen Stücken */
  function dkFree() {
    const all = [...app.querySelectorAll('.wood .sp,.wood .dk')],
      bs = all.filter((e) => e.matches('.sp')),
      n = doneBooks().length,
      end = $('#dktray')?.getBoundingClientRect().top || innerHeight - 90,
      d = all.flatMap((e, i) => (e.matches('.dk') ? [i] : []));
    let best = -99,
      at = bs[0];
    const rows = [...app.querySelectorAll('.wood .hr')],
      see = rows.filter((q) => {
        const b = q.getBoundingClientRect();
        return b.top > 40 && b.bottom < end + 30;
      });
    for (const q of see.length ? see : rows.slice(0, 1)) {
      const l = [...q.querySelectorAll('.sp')];
      l.forEach((e, j) => {
        if (!j && l.length > 1) return;
        const i = all.indexOf(e),
          v = Math.min(9, ...d.map((z) => Math.abs(z - i + 0.5))) - Math.abs(j - l.length / 2) / 20;
        if (v > best) {
          best = v;
          at = e;
        }
      });
    }
    return at ? { b: at.dataset.v.slice(2), e: n - bs.indexOf(at) } : { b: null, e: 0 };
  }
  function dkOn(k) {
    const p = dkP(),
      old = FISCH.includes(k) && p.find((e) => FISCH.includes(e.k));
    if (!old && dkN(p) >= DMAX) return toast('Mehr als zehn passen nicht. Stell erst eins weg.');
    const at = old || dkFree(),
      neu =
        k === 'stuetze'
          ? [
              { ...at, k: 'stL' },
              { b: null, e: Math.max(0, at.e - 5), k: 'stR' },
            ]
          : [{ ...at, k }];
    dkWrite([...p.filter((e) => e !== old), ...neu]);
    render();
    if (!calm())
      for (const e of neu)
        app
          .querySelector(`.wood .dk[data-v="${e.k}"] svg`)
          ?.animate(
            [
              { transform: 'translateY(-70px) scale(.7)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 520, easing: 'cubic-bezier(.3,1.45,.45,1)' },
          );
  }
  function dkOff(k) {
    dkWrite(dkP().filter((e) => dkOf(e.k) !== k));
    const l = [...app.querySelectorAll('.wood .dk')].filter((e) => dkOf(e.dataset.v) === k);
    if (calm() || !l.length) return render();
    for (const e of l) e.animate([{ opacity: 1 }, { opacity: 0, scale: 0.6 }], { duration: 180, fill: 'forwards' });
    setTimeout(render, 180);
  }
  /* Verschieben: Das Stück hängt am Finger, die Bücher rücken zur Seite. Während des Ziehens wandern nur die vorhandenen
     Knöpfe zwischen den Brettern, das berührte Stück bleibt im Baum an seiner Stelle, sonst bricht iOS die Berührung ab. */
  const dkFill = (l, w, W) => {
    const R = [[]];
    let x = 0;
    for (const e of l) {
      const t = w(e);
      if (R.at(-1).length && x + t > W) {
        R.push([]);
        x = 0;
      }
      R.at(-1).push(e);
      x += t + 2;
    }
    return R;
  };
  function dkLift(el, ev, neu) {
    if (!S.dkt) {
      S.dkt = true;
      tray();
    }
    const wood = el.closest('.wood'),
      rows = [...wood.querySelectorAll('.hr')],
      l = [...wood.querySelectorAll('.sp,.dk')],
      b = el.getBoundingClientRect(),
      cs = getComputedStyle(rows[0]),
      pl = parseFloat(cs.paddingLeft),
      w = new Map(l.map((e) => [e, e.offsetWidth + (e.matches('.dk') ? 2 * parseFloat(getComputedStyle(e).marginLeft) : 0)])),
      lk = document.createElement('i');
    lk.className = 'lk';
    app.classList.remove('in');
    D = {
      el,
      wood,
      lk,
      w,
      pl,
      neu,
      id: ev.pointerId,
      dx: neu ? b.width / 2 : ev.clientX - b.left,
      dy: neu ? b.height * 0.6 : ev.clientY - b.top,
      x: ev.clientX,
      y: ev.clientY,
      W: rows[0].clientWidth - pl - parseFloat(cs.paddingRight),
      H: rows[1] ? rows[1].offsetTop - rows[0].offsetTop : rows[0].offsetHeight + 15,
      l: l.filter((e) => e !== el),
      k: l.indexOf(el),
      in: true,
    };
    w.set(lk, w.get(el));
    lk.style.width = w.get(el) + 'px';
    el.before(lk);
    el.classList.add('up');
    wood.classList.add('mv');
    const dt = $('#dktray .dtd');
    if (dt) dt.textContent = TX(neu ? 'Zieh es nach oben ins Regal' : 'Hier loslassen, um es wegzustellen');
    /* beim Umstellen rückt die Sammlung nach unten, damit man das Regal sieht. Es bleibt nur die Ablage. */
    $('#dktray')?.classList.add('go', ...(neu ? [] : ['tief']));
    navigator.vibrate?.(8);
    w.set(lk, w.get(el) + 12);
    lk.style.width = w.get(lk) + 'px';
    dkFlow(D.k);
    dkMove();
    dkLoop();
  }
  /* Ziel unter dem Finger. Gerechnet wird ohne das gezogene Stück, damit nichts hin und her springt. */
  function dkAim() {
    const { l, w, W, H, lk, el, wood } = D,
      q = wood.querySelector('.hr').getBoundingClientRect(),
      b = el.getBoundingClientRect(),
      cx = D.x - D.dx + b.width / 2 - q.left - D.pl,
      cy = D.y - D.dy + el.offsetHeight * 0.75 - q.top,
      wt = (e) => w.get(e),
      R = dkFill(l, wt, W),
      r = clamp(0, Math.floor(cy / H), R.length - 1),
      at = R.slice(0, r).reduce((a, c) => a + c.length, 0);
    let k = at + R[r].length,
      x = 0;
    for (let i = 0; i < R[r].length; i++) {
      if (cx < x + wt(R[r][i]) / 2) {
        k = at + i;
        break;
      }
      x += wt(R[r][i]) + 2;
    }
    for (let t = 0; t < 8 && k > at; t++, k--) {
      const F = dkFill([...l.slice(0, k), lk, ...l.slice(k)], wt, W);
      if (F.findIndex((z) => z.includes(lk)) <= r) break;
    }
    return k;
  }
  function dkFlow(k) {
    const { l, w, W, H, lk, el, wood } = D,
      rows = [...wood.querySelectorAll('.hr')],
      F = dkFill(D.in ? [...l.slice(0, k), lk, ...l.slice(k)] : l, (e) => w.get(e), W),
      t0 = rows[0].getBoundingClientRect().top,
      a = clamp(0, Math.floor(-t0 / H) - 1, rows.length),
      z = Math.ceil((innerHeight - t0) / H) + 1,
      own = (q) => [...q.children].filter((e) => e !== el && e.matches('.sp,.dk')),
      was = new Map();
    D.k = k;
    for (const q of rows.slice(a, z)) for (const e of own(q)) was.set(e, e.getBoundingClientRect());
    if (!D.in) lk.remove();
    for (let i = 0; i < Math.max(F.length, rows.length); i++) {
      if (!rows[i]) {
        rows[i] = document.createElement('div');
        rows[i].className = 'hr';
        rows[i - 1].after(rows[i]);
      }
      const q = rows[i];
      q.classList.toggle('leer', !F[i]);
      let ref = q.firstElementChild;
      for (const e of F[i] || []) {
        while (ref && (ref === el || ref.matches('.jp'))) ref = ref.nextElementSibling;
        if (ref === e) ref = ref.nextElementSibling;
        else q.insertBefore(e, ref);
      }
    }
    wood.querySelectorAll('.nl,.nr').forEach((e) => e.classList.remove('nl', 'nr'));
    if (D.in) {
      const p = lk.previousElementSibling === el ? el.previousElementSibling : lk.previousElementSibling,
        n = lk.nextElementSibling === el ? el.nextElementSibling : lk.nextElementSibling;
      if (p?.matches('.sp')) p.classList.add('nl');
      if (n?.matches('.sp')) n.classList.add('nr');
    }
    if (calm()) return;
    const now = rows.slice(a, z).flatMap(own);
    for (const e of now) for (const m of e.getAnimations()) if (m.id === 'dk') m.cancel();
    const at = new Map(now.map((e) => [e, e.getBoundingClientRect()]));
    for (const e of now) {
      const o = was.get(e),
        n = at.get(e);
      let m;
      if (!o || Math.abs(o.bottom - n.bottom) > H / 2) m = e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
      else if (Math.abs(o.left - n.left) > 0.5)
        m = e.animate([{ translate: `${o.left - n.left}px 0` }, { translate: '0 0' }], { duration: 460, easing: 'cubic-bezier(.3,1.45,.45,1)' });
      if (m) m.id = 'dk';
    }
  }
  function dkMove() {
    const d = D,
      t = $('#dktray');
    d.el.style.transform = `translate3d(${d.x - d.dx}px,${d.y - d.dy}px,0)`;
    const drin = !t || d.y < t.getBoundingClientRect().top;
    if (drin !== d.in) {
      d.in = drin;
      d.k = -1;
      t?.classList.toggle('hit', !drin && !d.neu);
      if (!drin) return dkFlow(0);
    }
    if (!drin) return;
    const k = dkAim();
    if (k !== d.k) dkFlow(k);
  }
  function dkLoop() {
    if (!D) return;
    const end = $('#dktray')?.getBoundingClientRect().top || innerHeight,
      v = D.y < 110 ? -(110 - D.y) / 9 : D.y > end - 90 && D.y < end ? (D.y - end + 90) / 9 : 0;
    if (v) {
      const y = scrollY;
      scrollBy(0, v);
      if (scrollY !== y) dkMove();
    }
    requestAnimationFrame(dkLoop);
  }
  function dkDrop() {
    const d = D,
      k = d.el.dataset.v,
      t = $('#dktray');
    dkAt = performance.now();
    t?.classList.remove('go', 'hit', 'tief');
    if (!d.in && d.neu) {
      /* nicht bis ins Regal gezogen: nichts ändert sich, das Stück ist nur angetippt */
      D = null;
      S.dks = dkOf(k);
      return render();
    }
    if (!d.in) {
      D = null;
      dkWrite(dkP().filter((e) => dkOf(e.k) !== dkOf(k)));
      return render();
    }
    const seq = [...d.l.slice(0, d.k), d.el, ...d.l.slice(d.k)],
      n = doneBooks().length,
      bs = seq.filter((e) => e.matches('.sp')),
      p = [];
    let i = 0;
    for (const e of seq)
      if (e.matches('.sp')) i++;
      else p.push({ k: e.dataset.v, b: bs[i]?.dataset.v.slice(2) || null, e: Math.max(0, n - i) });
    /* zur linken Buchstütze gehört die rechte, fünf Bücher weiter */
    if (d.neu && k === 'stL') p.push({ k: 'stR', b: null, e: Math.max(0, p.find((e) => e.k === k).e - 5) });
    const here = new Set(p.map((e) => e.k)),
      fish = p.some((e) => FISCH.includes(e.k));
    dkWrite([...p, ...dkP().filter((e) => !here.has(e.k) && !(fish && FISCH.includes(e.k)))]);
    if (S.dks !== dkOf(k)) S.dks = dkOf(k);
    const q = d.lk.getBoundingClientRect(),
      m = parseFloat(getComputedStyle(d.el).marginLeft) || 0,
      end = () => {
        if (D === d) D = null;
        else if (D) return;
        render();
      };
    if (calm()) return end();
    d.set = true;
    d.el.classList.add('ab');
    d.el
      .animate(
        [{ transform: d.el.style.transform }, { transform: `translate3d(${q.left + 6 + m}px,${q.bottom - d.el.offsetHeight}px,0)` }],
        { duration: 300, easing: 'cubic-bezier(.3,1.3,.45,1)', fill: 'forwards' },
      )
      .finished.then(end, end);
  }
  app.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.dk[data-a="dk"]');
    if (!el || e.button > 0 || D) return;
    clearTimeout(dkPre?.t);
    dkPre = { el, id: e.pointerId, x: e.clientX, y: e.clientY, now: e.pointerType === 'mouse' || !!S.dkt };
    /* Finger: erst kurz halten, sonst blockiert jedes Stück das Scrollen. Ist die Sammlung offen, geht es sofort. */
    if (!dkPre.now)
      dkPre.t = setTimeout(() => {
        const p = dkPre;
        dkPre = null;
        if (p?.el.isConnected) dkLift(p.el, { pointerId: p.id, clientX: p.x, clientY: p.y });
      }, 260);
  });
  addEventListener(
    'pointermove',
    (e) => {
      const p = dkPre;
      if (p && e.pointerId === p.id && !D) {
        if (p.neu) {
          if (dkUp(p, e, 7)) {
            clearTimeout(p.t);
            dkPre = null;
            dkFresh(p.k, e);
          } else if (Math.hypot(p.x - e.clientX, p.y - e.clientY) > 12) {
            clearTimeout(p.t);
            dkPre = null;
          }
        } else if (Math.hypot(p.x - e.clientX, p.y - e.clientY) > 7) {
          clearTimeout(p.t);
          dkPre = null;
          if (p.now && p.el.isConnected) dkLift(p.el, { pointerId: p.id, clientX: p.x, clientY: p.y });
        }
      }
      if (!D || D.set || e.pointerId !== D.id) return;
      D.x = e.clientX;
      D.y = e.clientY;
      dkMove();
    },
    { passive: true },
  );
  /* aus der Sammlung hochgezogen */
  function dkFresh(k, e) {
    const p = dkP(),
      weg = p.filter((q) => dkFam(q.k) === dkFam(k));
    dkAt = performance.now();
    if (!weg.length && dkN(p) >= DMAX) return dkOn(k);
    const row = [...app.querySelectorAll('.wood .hr')].filter((q) => q.getBoundingClientRect().bottom > 120)[0] || app.querySelector('.wood .hr');
    if (!row) return;
    /* steht es (oder ein anderes Glas) schon im Regal, zieht es um */
    for (const q of weg) app.querySelector(`.wood .dk[data-v="${q.k}"]`)?.remove();
    if (k === 'stuetze') k = 'stL';
    const [w, h] = dkArt(k),
      big = row.parentNode.matches('.gr') ? 1.18 : 1,
      b = document.createElement('button');
    b.className = 'dk';
    b.dataset.a = 'dk';
    b.dataset.v = k;
    b.style.cssText = `width:${Math.round(w * big)}px;height:${Math.round(h * big)}px;margin:0 ${w > 70 ? 7 : 4}px`;
    b.innerHTML = dkSvg(k, big, 'r');
    row.append(b);
    dkLift(b, e, true);
  }
  for (const t of ['pointerup', 'pointercancel'])
    addEventListener(t, (e) => {
      if (dkPre?.id === e.pointerId) {
        clearTimeout(dkPre.t);
        dkPre = null;
      }
      if (!D || D.set || e.pointerId !== D.id) return;
      if (t === 'pointerup') return dkDrop();
      $('#dktray')?.classList.remove('go', 'hit', 'tief');
      D = null;
      render();
    });
  /* nach jedem Zeichnen: Die Stücke dürfen beim Ziehen das Scrollen anhalten, sonst nicht */
  function dkBind() {
    for (const e of app.querySelectorAll('.dk[data-a="dk"]')) {
      e.addEventListener('touchmove', (ev) => D && ev.cancelable && ev.preventDefault(), { passive: false });
      e.addEventListener('contextmenu', (ev) => ev.preventDefault());
    }
  }
  /* kleine Sprechblase über einem Buch oder Dekostück */
  let tp = null;
  function tip(b, h) {
    const was = tp?.b === b,
      box = b.closest('.wood');
    tp?.e.remove();
    tp = null;
    if (was || !box) return;
    const e = document.createElement('div');
    e.className = 'tip';
    e.setAttribute('role', 'status');
    e.innerHTML = HTML(h);
    box.append(e);
    const r = box.getBoundingClientRect(),
      q = b.getBoundingClientRect(),
      m = q.left - r.left + q.width / 2,
      x = clamp(6, m - e.offsetWidth / 2, r.width - e.offsetWidth - 6),
      un = q.top - e.offsetHeight - 14 < 66;
    e.classList.toggle('un', un);
    e.style.left = x + 'px';
    e.style.top = (un ? q.bottom - r.top + 12 : q.top - r.top - e.offsetHeight - 12) + 'px';
    e.style.setProperty('--a', clamp(16, m - x, e.offsetWidth - 16) + 'px');
    tp = { b, e };
  }
  document.addEventListener('click', (e) => {
    if (tp && !e.target.closest('.tip button,.wood .dk,.wood .sp')) {
      tp.e.remove();
      tp = null;
    }
  });
  /* Erreichtes festhalten. Beim ersten Mal stehen schon ein paar Stücke da, danach meldet sich jedes neue einmal.
     Erst wenn der Stand vom Server da ist, sonst überschriebe ein zweites Gerät die Sammlung. */
  function dkFirst(have) {
    const ids = doneBooks()
        .sort((a, b) => (b.finished || b.added || '').localeCompare(a.finished || a.added || ''))
        .map((x) => x.id),
      last = (f) => have.filter(f).pop(),
      art = (z) => (k) => dkDef(k).z[0] === z,
      l = [last(art('n')), last(art('p')), last(art('f')), last(art('m')) || last((k) => /[dsr]/.test(dkDef(k).z[0]))].filter(Boolean);
    return l.slice(0, ids.length < 6 ? 1 : 4).map((k, i) => {
      const at = Math.min([4, 11, 18, 26][i], ids.length);
      return { k, b: ids[at] || null, e: ids.length - at };
    });
  }
  function dkCheck() {
    if (!DKO || !S.ready || S.view || !Store.fresh || S.imp || S.busy.gen || D || document.hidden) return;
    const m = dkm(),
      have = dkKeys().filter((k) => {
        if (k === 'schwein') return true;
        const [a, b] = dkHave(k);
        return b > 0 && a >= b;
      }),
      neu = have.filter((k) => !m.got?.[k]),
      t = today();
    if (!m.v) {
      Store.setMeta('deko', { ...m, v: 1, got: Object.fromEntries(have.map((k) => [k, t])), p: dkFirst(have.filter((k) => k !== 'stuetze')) });
      if (dkHere()) soft();
      return;
    }
    if (!neu.length || !/^(regal|t-)/.test(route()) || $('#sheet') || $('#tour') || S.edit || S.find != null || moving()) return;
    Store.setMeta('deko', { ...m, got: { ...m.got, ...Object.fromEntries(neu.map((k) => [k, t])) } });
    const set = neu.filter((k) => !FISCH.includes(k) || k === neu.filter((q) => FISCH.includes(q)).pop()),
      p = dkP(),
      voll = dkN(p) >= DMAX && !set.some((k) => FISCH.includes(k) && p.some((e) => FISCH.includes(e.k)));
    sheet(
      `<h2>Neu für dein Regal</h2><div class="dkn${set.length > 1 ? ' vi' : ''}">${set
        .slice(0, 6)
        .map((k) => `<div>${dkMini(k, set.length > 1 ? 74 : 130, set.length > 1 ? 84 : 150)}<b>${dkDef(k).n}</b><small>${dkDef(k).t}</small></div>`)
        .join('')}</div>${voll ? '<p class="mut sm" style="margin:0 0 16px;text-align:center">Zehn Andenken stehen schon da. In deiner Sammlung kannst du tauschen.</p><button class="btn w" data-a="unsheet">Alles klar</button>' : `<button class="btn w" data-a="dkneu" data-v="${set.slice(0, 6).join(',')}">Ins Regal stellen</button><button class="btn s w" data-a="unsheet" style="margin-top:10px">Später</button>`}`,
    );
  }
  setInterval(dkCheck, 2000);
  /* Regal eines Freundes: Titel und, was er aufgestellt hat. Fehlt das SQL zu Update 45, steht es ohne Deko in Eiche da. */
  async function loadShelf(id) {
    const k = id + 'book',
      old = S.fl[k];
    if (old && S.fs[id] && Date.now() - old.at < 3e5) return;
    try {
      const [l, d] = await Promise.all([Store.friendTitles(id, 'book'), Store.friendShelf(id).catch(() => null)]);
      S.fl[k] = { at: Date.now(), list: l.filter((x) => x?.title) };
      S.fs[id] = { w: holzOf(d?.w), p: DKO ? dkClean(d?.p, () => true) : [] };
      frRegale();
    } catch {
      /* ohne Netz und ohne gemerkten Stand: die zuletzt gelesenen Bücher auf Eiche */
      S.fs[id] ??= { p: [] };
    }
    if (S.fr === id) soft();
  }
  const friendBooks = (f) => S.fl[f.id + 'book']?.list || f.done.filter((x) => x.type === 'book');
  function friendShelf(f) {
    const l = friendBooks(f),
      full = !!S.fl[f.id + 'book'],
      /* vom Gerät kommen nur die ersten Bretter, `teil` ist dann die Zahl aller Bücher */
      alle = S.fl[f.id + 'book']?.teil || l.length,
      d = S.fs[f.id],
      n = S.fsn || 60,
      cov = S.flook === 'cover';
    if (!l.length) return '';
    const slots = {};
    if (full)
      for (const e of d?.p || [])
        (slots[clamp(0, Number.isInteger(e.n) ? e.n : alle - (+e.e || 0), alle)] ??= []).push(e.k);
    return `<section class="sec"><div class="look fsl"><h2>${cov ? 'Zuletzt gelesen' : 'Bücherregal'}</h2>${[
      ['spine', 'Als Regal'],
      ['cover', 'Als Cover'],
    ]
      .map(
        ([v, t]) =>
          `<button class="ic" data-a="flook" data-v="${v}" aria-label="${t}" title="${t}" aria-pressed="${(v === 'cover') === cov}">${ico(v)}</button>`,
      )
      .join('')}</div>${
      cov
        ? `<div class="grid" style="margin-top:14px">${f.done
            .map((x, i) => ({ x, i }))
            .filter((e) => e.x.type === 'book')
            .slice(0, 12)
            .map((e) => fcard(e.x, e.i, 'fdone'))
            .join('')}</div><p style="margin-top:20px"><button class="btn s w" data-a="fall" data-v="book">Alle anzeigen</button></p>`
        : !d && Store.cloud
          ? `<div class="fsk" role="status"><span class="nur">Wird geladen</span>${`<p aria-hidden="true">${'<i></i>'.repeat(14)}</p>`.repeat(2)}</div>`
          : `${spines(l.slice(0, n), { w: d?.w, slots, all: full ? alle : -1, jahr: true, fr: true })}${alle > n ? '<p style="margin-top:22px"><button class="btn s w" data-a="fsmore">Mehr anzeigen</button></p>' : ''}`
    }</section>`;
  }
  /* Rundgang: Eine Karte bleibt unten stehen, oben darauf ein kleines Bild, und der Knopf, um den es geht, leuchtet (ab Update 71,
     vorher Sprechblasen). Neue Konten sehen ihn einmal, danach steht er unter „Mehr“. Dass er gesehen wurde, liegt als meta-rundgang
     im Abgleich, sonst käme er nach Safari in der App noch einmal. Was gerade nicht auf der Seite steht (ohne Anmeldung zum Beispiel
     „Freunde“), wird ausgelassen. Je Station: Knopf, Titel, Satz, Pastellton der Karte, Bild. Alle Titel in den Bildern sind erfunden. */
  const tCov = (title, titleEn, author, genre, type = 'book') => cover({ type, title, titleEn, author, genre }),
    tDeko = (k, z = 1) => (DKO ? `<span class="td">${dkSvg(k, z, 'r')}</span>` : ''),
    T1 = () => tCov('Der lange Sommer', 'The Long Summer', 'Tom Arndt', 'Fantasy'),
    T2 = () => tCov('Eisfeld', 'Ice Field', 'Mara Lindqvist', 'Krimi und Thriller'),
    T3 = () => tCov('Mondfischer', 'Moon Fishers', 'Lea Okafor', 'Science-Fiction'),
    T4 = () => tCov('Kleine Städte', 'Small Towns', 'Jonas Velt', 'Liebesroman'),
    T5 = () => tCov('Hafenlicht', 'Harbor Light', 'Ada Winter', 'Drama', 'film'),
    T6 = () => tCov('Zeitzone', 'Time Zone', 'Ana Reyes', 'Komödie', 'series');
  const TOUR = [
    [
      '.top [data-a=kind]',
      'Drei Regale',
      'Für Bücher, Filme und Serien, hier wechselst du. Mit jedem gelesenen Buch kommst du neuen Andenken fürs Regal näher.',
      '#d5e8fd',
      () => `<div class="tr">${T1()}${T5()}${T6()}${tDeko('sukku', 1.25)}</div>`,
    ],
    [
      '.top [data-a=find]',
      'Suchen',
      'Findet alles, was du eintragen willst. Das Plus legt einen Titel auf den Merkzettel.',
      '#ffe9a8',
      () => `<div class="ts"><p>${ico('find')}<span>${LG ? KEEP('ice fie') : 'eisfe'}<i></i></span></p><p>${T2()}<b>${LG ? KEEP('Ice Field') : 'Eisfeld'}<small>${KEEP('Mara Lindqvist')}</small></b><em>${ico('plus')}</em></p></div>`,
    ],
    [
      'nav a[href="#entdecken"]',
      'Entdecken',
      'Bestenliste, Neues und Vorschläge, die zu deinen Präferenzen passen.',
      '#e6dcff',
      () => `<div class="te">${[T3, T1, T2, T4].map((f, i) => `<span>${f()}<b>${i + 1}</b></span>`).join('')}</div>`,
    ],
    [
      'nav a[href="#freunde"]',
      'Freunde',
      'Sieh, was deine Freunde lesen und schauen, schreib ihnen und lest zusammen. Hier lädst du sie auch ein.',
      '#ffd9e2',
      () =>
        `<div class="tg"><p>${avatar('Mia')}<span>${LG ? KEEP('Page 96: I don’t trust him.') : 'Seite 96: Dem traue ich nicht.'}</span></p><p>${LG ? `<span>${KEEP('Wait until page 214!')}</span>` : '<span>Warte auf Seite 214!</span>'}${avatar('Ben')}</p></div>`,
    ],
    [
      'nav a[href="#statistik"]',
      'Statistik',
      'Deine Zahlen, dein Stapel in Zentimetern und der Lesekalender mit allen Covern.',
      '#cfeeda',
      () => `<div class="tk">${[T1, T2, null, T3, T4, null, T2, T1].map((f) => `<span>${f ? f() : ''}</span>`).join('')}</div>`,
    ],
    [
      '.top [data-v=mehr]',
      'Mehr',
      'Goodreads mitnehmen, Streamingdienste wählen und alle Einstellungen. Den Rundgang findest du hier auch wieder.',
      '#ffdfc2',
      () => `<div class="tr">${T2()}${T3()}${tDeko('katze', 1.35)}</div>`,
    ],
  ];
  let tourAt = 0;
  const tourBox = (sel) => {
      const l = [...document.querySelectorAll(sel)].map((e) => e.getBoundingClientRect()).filter((q) => q.width && q.height);
      if (!l.length) return null;
      const x = Math.max(4, Math.min(...l.map((q) => q.left)) - 6),
        y = Math.max(4, Math.min(...l.map((q) => q.top)) - 4);
      return {
        x,
        y,
        w: Math.min(innerWidth - 4, Math.max(...l.map((q) => q.right)) + 6) - x,
        h: Math.min(innerHeight - 4, Math.max(...l.map((q) => q.bottom)) + 4) - y,
      };
    },
    tourList = () => TOUR.filter(([sel]) => tourBox(sel));
  function tour() {
    if ($('#tour') || $('#sheet') || S.view || !S.ready || route() !== 'regal' || !tourList().length) return;
    tourSeen();
    scrollTo(0, 0);
    bar(true);
    document.body.insertAdjacentHTML('beforeend', '<div class="tour" id="tour"><i class="th"></i><div class="tb" role="dialog" aria-modal="true" aria-labelledby="tt" aria-describedby="tp" tabindex="-1"></div></div>');
    /* ein Tipp auf den hellen Knopf geht weiter, daneben passiert nichts */
    $('#tour').addEventListener('click', (e) => {
      const b = tourBox(tourList()[tourAt]?.[0]);
      if (!e.target.closest('.tb') && b && e.clientX >= b.x && e.clientX <= b.x + b.w && e.clientY >= b.y && e.clientY <= b.y + b.h) A.tourgo();
    });
    app.inert = $('nav').inert = true;
    tourStep(0);
    document.fonts?.ready.then(tourPlace);
  }
  function tourStep(i) {
    const l = tourList(),
      t = l[i];
    if (!t || !$('#tour')) return tourEnd();
    tourAt = i;
    const last = i === l.length - 1;
    $('#tour .tb').innerHTML = HTML(
      `<div class="ti" style="background:${t[3]}" aria-hidden="true">${t[4]()}</div><div class="tx"><h2 id="tt">${t[1]}</h2><p id="tp">${t[2]}</p><div class="tf"><span class="tn" role="img" aria-label="${i + 1} von ${l.length}">${l.map((_, k) => `<i${k === i ? ' class="a"' : ''}></i>`).join('')}</span>${last ? '' : '<button data-a="tourx">Überspringen</button>'}<button class="btn" data-a="tourgo">${last ? 'Fertig' : 'Weiter'}</button></div></div>`,
    );
    $('#tour').style.setProperty('--tf', t[3]);
    tourPlace();
    $('#tour .tb').focus({ preventScroll: true });
  }
  function tourPlace() {
    const t = $('#tour'),
      b = t && tourBox(tourList()[tourAt]?.[0]);
    if (!b) return t && tourEnd();
    Object.assign(t.querySelector('.th').style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' });
    /* über der Leiste unten, am Laptop (Menü links) unten in der Mitte */
    const n = $('nav').getBoundingClientRect(),
      unten = n.top > innerHeight / 2 ? innerHeight - Math.min(n.top, b.y > innerHeight / 2 ? b.y : n.top) + 14 : 40,
      frei = innerHeight - unten - (b.y < innerHeight / 2 ? b.y + b.h + 12 : 12);
    t.style.setProperty('--tu', Math.round(unten) + 'px');
    /* auf niedrigen Bildschirmen ohne Bild */
    t.classList.toggle('klein', frei < 340);
  }
  function tourEnd() {
    if (!$('#tour')) return;
    $('#tour').remove();
    app.inert = $('nav').inert = false;
  }
  const tourSeen = () => {
    if (!Store.meta('rundgang')) Store.setMeta('rundgang', { at: today() });
  };
  /* nur für neue Konten: noch kein eigener Titel und den Rundgang noch nicht gesehen */
  function firstTour() {
    setTimeout(() => {
      if (!S.ready || !none() || S.imp || S.offline || S.edit || S.find != null || pendingInvite || document.hidden || Store.meta('rundgang')) return;
      tour();
    }, 700);
  }
  addEventListener('resize', () => tourPlace());
  /* Neuigkeiten nach einem Update: einmal je Gerät. Der Pfad gehört zum Merker, weil sich Test-Version und App den Speicher teilen. */
  const newsKey = 'stapel-gesehen:' + location.pathname.replace(/[^/]*$/, '');
  const newsSeen = () => {
    try {
      localStorage.setItem(newsKey, NEWS[0].n);
    } catch {}
  };
  /* Neues Logo (Update 41): Am iPhone behält die App auf dem Home-Bildschirm ihr altes Symbol, bis man sie neu hinzufügt.
     Sie hat dort einen eigenen Speicher, deshalb verrät er, ob sie von vorher stammt. Nach dem neuen Hinzufügen ist er leer,
     und der Hinweis fällt von selbst weg. Der Merker wird einmal beim Start gesetzt, vor newsSeen. */
  const symKey = 'stapel-symbol:' + location.pathname.replace(/[^/]*$/, '');
  const symSet = (v) => {
    symIs = v;
    try {
      localStorage.setItem(symKey, v);
    } catch {}
  };
  let symIs = '';
  const symOld = () => !NATIV && symIs === 'alt';
  (() => {
    if (!ios || navigator.standalone !== true) return;
    try {
      symIs = localStorage.getItem(symKey) || '';
      if (symIs) return;
      const had = +localStorage.getItem(newsKey) || 0,
        k = Object.keys(localStorage).find((n) => /^sb-.+-auth-token$/.test(n)),
        /* letzte Anmeldung, nur wichtig für alle, die Update 41 schon geöffnet hatten */
        at = k ? JSON.parse(localStorage.getItem(k))?.user?.last_sign_in_at || '' : '';
      symSet(had > 41 || (!had && !k) || (had === 41 && at >= '2026-12-27T17:11') ? 'neu' : 'alt');
    } catch {}
  })();
  /* nur Wichtiges und höchstens die letzten drei Updates, den Rest gibt es auf der Seite „Was ist neu“ */
  function whatsNew() {
    let had;
    try {
      had = +localStorage.getItem(newsKey) || 0;
    } catch {
      return;
    }
    const l = NEWS.filter((u) => u.n > had).map((u) => ({ ...u, l: u.l.filter((x) => x[3] !== 'klein' && (x[3] !== 'symbol' || had < 41 || symOld())) })).filter((u) => u.l.length);
    if (!l.length) {
      if (had) newsSeen();
      return;
    }
    /* ohne eigene Titel und ohne Merker: neu dabei, also kein Rückblick auf Updates */
    if ((!had && none()) || S.view || !S.ready || S.edit || pendingInvite || document.hidden || $('#sheet') || $('#tour') || /^(d-|rueckblick)/.test(route())) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
    newsSeen();
    sheet(
      `<h2>Neu in Stapel</h2>${newsList(l.slice(0, 3).flatMap((u) => u.l))}<button class="btn w" data-a="unsheet">Alles klar</button>${l.length > 3 ? '<button class="btn s w" data-a="allnews" style="margin-top:10px">Alle ansehen</button>' : `<p class="mut sm nwf">${symOld() && l.some((u) => u.l.some((x) => x[3] === 'symbol')) ? 'Später findest du das unter „Mehr“, „Neues Symbol holen“.' : 'Nachlesen kannst du das unter „Mehr“, „Was ist neu“.'}</p>`}`,
    );
  }
  /* Bild zum Jahr, 1080 x 1920: Zahlen, Bücherstapel, bestbewertete Titel. Was fehlt, fällt weg, der Rest rückt zusammen. */
  async function picture(u) {
    if (!u) return null;
    if (Api.isGoogle(u)) return pixels(u, true).catch(() => null);
    const ctl = new AbortController(),
      t = setTimeout(() => ctl.abort(), 6000);
    try {
      const r = await fetch(u, { signal: ctl.signal, mode: 'cors' });
      if (!r.ok) return null;
      const o = URL.createObjectURL(await r.blob()),
        i = new Image();
      i.src = o;
      await i.decode();
      return i;
    } catch {
      return null; // gesperrt oder nicht erreichbar, dann wird gezeichnet
    } finally {
      clearTimeout(t);
    }
  }
  /* Regal als Bild, 3 zu 4: Bücher des laufenden Jahres (sonst des letzten, sonst alle) mit den aufgestellten Andenken, in fünf Farben.
     Vor Freunden verborgene Titel fehlen. Maße und Farben wie in spines. */
  const RGF = ['#cfe5ff', '#ffd0db', '#c3eecd', '#ffe9a8', '#17151f'],
    RGN = ['Hellblau', 'Rosa', 'Hellgrün', 'Gelb', 'Dunkel'];
  const shelfPick = () => {
    const all = doneBooks()
        .filter((x) => !x.hidden)
        .sort((a, b) => (b.finished || b.added || '').localeCompare(a.finished || a.added || '') || (a.id < b.id ? -1 : 1)),
      of = (y) => all.filter((x) => (x.finished || '').startsWith(String(y))),
      y = [GY(), GY() - 1].find((y) => of(y).length);
    return { all, l: y ? of(y) : all, y };
  };
  const DKR = 40;
  const svgPic = async (k, z) => {
    const i = new Image();
    const [w, h] = dkArt(k);
    /* mit Rand, denn der Efeu hängt über seinen Rahmen hinaus */
    i.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        dkSvg(k, z, 'b')
          .replace(/^<svg [^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-DKR} ${-DKR} ${w + 2 * DKR} ${h + 3 * DKR}" width="${((w + 2 * DKR) * z).toFixed(1)}" height="${((h + 3 * DKR) * z).toFixed(1)}">`),
      );
    try {
      await i.decode();
      return i;
    } catch {
      return null;
    }
  };
  async function shelfCard(f) {
    const { all, l, y } = shelfPick(),
      W = 1080,
      H = 1440,
      M = 84,
      R0 = 48,
      ink = f === 4 ? '#f6f3fb' : '#17151f',
      c = document.createElement('canvas'),
      g = c.getContext('2d'),
      F = '"Hanken Grotesk",system-ui,sans-serif',
      font = (w, z) => (g.font = `${w} ${z}px ${F}`),
      wide = (t) => g.measureText(t).width;
    await Promise.all([500, 700].map((w) => document.fonts?.load(`${w} 40px "Hanken Grotesk"`).catch(() => {})));
    rkLoad();
    for (let i = 0; rkFont < 2 && i < 40; i++) await new Promise((r) => setTimeout(r, 50));
    c.width = W;
    c.height = H;
    /* Reihenfolge wie im Regal. Andenken bleiben alle dabei, auch wenn das Buch daneben aus einem anderen Jahr ist. */
    const slots = dkSlots(all.map((x) => x.id), dkP()),
      set = new Set(l.map((x) => x.id)),
      seq = [],
      deko = (i) => {
        for (const k of slots[i] || []) {
          const [w, h] = dkArt(k);
          seq.push({ k, w: w + (w > 70 ? 14 : 8), h, bw: w });
        }
      };
    all.forEach((x, i) => {
      deko(i);
      if (set.has(x.id)) seq.push({ x, w: Math.round(thick(x)), h: 158 + (hash(x.title) % 5) * 10 });
    });
    deko(all.length);
    /* so groß, dass alles auf das Bild passt */
    const B = 15,
      TOP = 262,
      /* unten Platz für Namen und für Efeu, der vom untersten Brett hängt */
      room = H - TOP - (seq.slice(-6).some((e) => e.k === 'efeu') ? 212 : 132),
      brett = (z) => {
        const o = [[]];
        let n = 0;
        for (const e of seq) {
          if (o.at(-1).length && (n + e.w) * z > W - 2 * R0) {
            o.push([]);
            n = 0;
          }
          o.at(-1).push(e);
          n += e.w + 2;
        }
        return o;
      },
      high = (q) => q.reduce((a, o) => a + Math.max(...o.map((e) => e.h), 120) + 16 + B, 0);
    let z = 2.9,
      rows = brett(z);
    while (z > 0.5 && high(rows) * z > room) rows = brett((z -= 0.04));
    /* bei sehr vielen Büchern zählen die neuesten */
    while (high(rows) * z > room && rows.length > 1) rows.pop();
    const w = holz(),
      pic = await picture(`holz/${['eiche', 'nussbaum', 'birke'][FORM[formOf(w)][1].indexOf(w)]}.jpg`);
    for (const e of rows.flat()) if (e.k) e.i = await svgPic(e.k, z);

    g.fillStyle = RGF[f];
    g.fillRect(0, 0, W, H);
    g.fillStyle = ink;
    g.textBaseline = 'alphabetic';
    font(700, 78);
    g.fillText(TX(y ? `Mein Regal ${y}` : 'Mein Regal'), M - 4, 158);
    const s = l.reduce((a, x) => a + pgs(x), 0);
    font(500, 38);
    g.globalAlpha = 0.65;
    g.fillText(TX(`${nf(l.length)} ${kn('book', l.length)}`) + (s ? ', ' + TX(`${nf(s)} ${s === 1 ? 'Seite' : 'Seiten'}`) : ''), M, 218);
    g.globalAlpha = 1;
    const hang = [];
    let vor = -1;
    let yy = TOP + Math.max(0, room - high(rows) * z) / 2;
    for (const o of rows) {
      const h = (Math.max(...o.map((e) => e.h), 120) + 16) * z,
        by = yy + h;
      let x0 = R0;
      for (const e of o) {
        e.at = x0 + ((e.w - (e.bw || e.w)) / 2) * z;
        if (e.x) vor = malRuecken(g, e.x, x0, by - e.h * z, e.w * z, e.h * z, z, vor);
        x0 += (e.w + 2) * z;
      }
      malBrett(g, W, by, B, z, w, pic, f === 4);
      hang.push(...o.filter((e) => e.i).map((e) => () => g.drawImage(e.i, e.at - DKR * z, by - (e.h + DKR) * z, (e.bw + 2 * DKR) * z, (e.h + 3 * DKR) * z)));
      yy = by + B * z;
    }
    /* zuletzt, weil Efeu vor dem Brett und den Büchern darunter hängt */
    hang.forEach((f) => f());
    g.fillStyle = ink;
    g.globalAlpha = 0.6;
    font(500, 34);
    let n = String(S.name || '').trim();
    while (n && wide(n) > 640) n = n.slice(0, -1);
    g.fillText(n, M, H - 56);
    g.textAlign = 'right';
    g.fillText('Stapel', W - M, H - 56);
    return c;
  }
  /* Brett mit Maserung und Schatten: w Holz, pic Maserung, B mal z ist die Dicke */
  function malBrett(g, W, by, B, z, w, pic, dunkel) {
    g.save();
    g.shadowColor = dunkel ? '#000c' : '#0004';
    g.shadowBlur = 22 * z;
    g.shadowOffsetY = 9 * z;
    g.fillStyle = ['#c79a63', '#5a3a28', '#ead2ab'][FORM[formOf(w)][1].indexOf(w)];
    g.fillRect(0, by, W, B * z);
    g.restore();
    if (pic) {
      const q = 520 * z,
        k = q / pic.width;
      g.save();
      g.beginPath();
      g.rect(0, by, W, B * z);
      g.clip();
      for (let a = 0; a < W; a += q) g.drawImage(pic, a, by - pic.height * k * 0.4, q, pic.height * k);
      g.restore();
    }
    const v = g.createLinearGradient(0, by, 0, by + B * z);
    v.addColorStop(0, '#ffffff55');
    v.addColorStop(0.25, '#ffffff00');
    v.addColorStop(0.6, '#00000000');
    v.addColorStop(1, '#00000038');
    g.fillStyle = v;
    g.fillRect(0, by, W, B * z);
  }
  /* Buchrücken auf ein Bild zeichnen, a und b linke obere Ecke, t und h Maße im Bild, z Vergrößerung. Liefert das Motiv. */
  function malRuecken(g, x, a, b, t, h, z, vor) {
    const bw = t / z,
      bh = h / z,
      k = ruecken(x, bw, bh, vor);
    g.save();
    g.translate(a, b);
    g.scale(z, z);
    g.beginPath();
    g.roundRect ? g.roundRect(0, 0, bw, bh, [3, 3, 1, 1]) : g.rect(0, 0, bw, bh);
    g.clip();
    g.fillStyle = k.bg;
    g.fillRect(0, 0, bw, bh);
    for (const e of k.T) {
      if (e.g) {
        const v = g.createLinearGradient(0, e.y, 0, e.y + e.h);
        e.g.forEach(([o, c]) => v.addColorStop(o, c));
        g.fillStyle = v;
      } else g.fillStyle = e.c;
      if (e.d) g.fill(new Path2D(e.d));
      else g.fillRect(0, e.y, bw, e.h);
    }
    const v = g.createLinearGradient(0, 0, bw, 0);
    v.addColorStop(0, '#ffffff44');
    v.addColorStop(Math.min(0.3, 4 / bw), '#ffffff00');
    v.addColorStop(1 - Math.min(0.3, 5 / bw), '#00000000');
    v.addColorStop(1, '#00000044');
    g.fillStyle = v;
    g.fillRect(0, 0, bw, bh);
    g.fillStyle = k.ink;
    g.font = `${k.w} ${k.fs}px "${k.f}","Hanken Grotesk",sans-serif`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.translate(bw / 2, k.pt);
    g.rotate(Math.PI / 2);
    k.z.forEach((q, i) => g.fillText(q, 0, (i - (k.z.length - 1) / 2) * k.fs * k.lh));
    g.restore();
    return k.nr;
  }
  /* Fenster mit Vorschau. Die Datei liegt schon bereit, wenn man tippt, sonst verweigert iOS das Teilen. */
  async function shelfShare(f = S.rgf ?? 0) {
    if (S.busy.card) return;
    S.busy.card = 1;
    try {
      const data = await new Promise(async (r, no) => {
          try {
            (await shelfCard(f)).toBlob(r, 'image/png');
          } catch (e) {
            no(e);
          }
        }),
        old = S.card?.regal ? S.card.url : '';
      if (!data || route() !== 'regal') return;
      S.rgf = f;
      const filename = `stapel-regal${shelfPick().y ? '-' + shelfPick().y : ''}.png`,
        file = new File([data], filename, { type: 'image/png' }),
        k = { regal: 1, data, filename, url: URL.createObjectURL(data), share: (ios || /Android/.test(UA)) && navigator.canShare?.({ files: [file] }) ? file : null };
      if (old && $('#rgb')) {
        S.card = k;
        $('#rgb').src = k.url;
        URL.revokeObjectURL(old);
        document.querySelectorAll('[data-a=rfarbe]').forEach((b, i) => b.setAttribute('aria-pressed', i === f));
        return;
      }
      sheet(
        `<h2>Regal teilen</h2><img class="shot" id="rgb" src="${k.url}" width="1080" height="1440" alt="Dein Regal als Bild"><div class="rgf" role="group" aria-label="Farbe des Bildes">${RGF.map((c, i) => `<button data-a="rfarbe" data-v="${i}" aria-pressed="${i === f}" aria-label="${RGN[i]}"><i style="background:${c}"></i></button>`).join('')}</div>${k.share && !ios ? '<div class="two"><button class="btn" data-a="rteil">Teilen</button><button class="btn s" data-a="rteil" data-v="weg">Sichern</button></div>' : `<button class="btn w" data-a="rteil">${k.share ? 'Teilen' : 'Herunterladen'}</button>`}`,
        () => {
          URL.revokeObjectURL(S.card?.url);
          S.card = null;
        },
      );
      S.card = k;
    } catch (e) {
      console.warn('Bild', e);
      toast('Das Bild ließ sich nicht erstellen.');
    } finally {
      delete S.busy.card;
    }
  }
  /* Zitat als Bild (ab Update 69), 4 zu 5: 0 in den Farben des Covers, 1 im Regal mit dem Buchrücken (Filme und Serien mit Cover) */
  const ZST = ['Coverfarbe', 'Im Regal'];
  async function quoteCard(x, q, f) {
    const W = 1080,
      H = 1350,
      M = 90,
      c = document.createElement('canvas'),
      g = c.getContext('2d'),
      F = '"Hanken Grotesk",system-ui,sans-serif',
      font = (w, z, i) => (g.font = `${i ? 'italic ' : ''}${w} ${z}px ${F}`),
      wide = (t) => g.measureText(t).width,
      buch = x.type === 'book';
    await Promise.all([500, 700].map((w) => document.fonts?.load(`${w} 40px "Hanken Grotesk"`).catch(() => {})));
    rkLoad();
    for (let i = 0; rkFont < 2 && i < 40; i++) await new Promise((r) => setTimeout(r, 50));
    c.width = W;
    c.height = H;
    const cut = (t, w) => {
      if (wide(t) <= w) return t;
      while (t.length > 1 && wide(t + '…') > w) t = t.slice(0, -1);
      return t.trimEnd() + '…';
    };
    const text = zitat(q.t);
    const brechen = (w) => {
      const o = [];
      for (const p of text.split(/\n+/)) {
        let l = '';
        for (let v of p.trim().split(/\s+/)) {
          while (wide(v) > w && v.length > 1) {
            let n = v.length - 1;
            while (n > 1 && wide(v.slice(0, n)) > w) n--;
            if (l) o.push(l);
            l = '';
            o.push(v.slice(0, n));
            v = v.slice(n);
          }
          if (l && wide(l + ' ' + v) > w) {
            o.push(l);
            l = v;
          } else l = l ? l + ' ' + v : v;
        }
        if (l) o.push(l);
      }
      return o;
    };
    /* größte Schrift, mit der das Zitat in die Höhe passt, danach möglichst gleich lange Zeilen */
    const satz = (max, min, hoch) => {
      for (let z = max; ; z -= 2) {
        font(500, z, true);
        const lh = Math.round(z * 1.34);
        let l = brechen(W - 2 * M);
        const platz = Math.max(1, Math.floor(hoch(z) / lh));
        if (l.length > platz && z > min) continue;
        if (l.length > platz) {
          l = l.slice(0, platz);
          l[platz - 1] = cut(l[platz - 1] + ' '.repeat(3) + '……', W - 2 * M).replace(/[\s….,;:]+$/, '') + '…' + text.at(-1);
          return { z, lh, l };
        }
        let a = (W - 2 * M) * 0.55,
          b = W - 2 * M;
        while (b - a > 6) {
          const m = (a + b) / 2;
          if (brechen(m).length > l.length) a = m;
          else b = m;
        }
        return { z, lh, l: brechen(b) };
      }
    };
    const by = [x.author, q.p ? TX('Seite ' + nf(q.p)) : ''].filter(Boolean).join(', '),
      bild = () => Promise.race([picture(picOf(x)), new Promise((r) => setTimeout(r, 5000, null))]);
    /* Cover, notfalls gezeichnet, k Breite. Liefert die Höhe. */
    const cov = (im, a, unten, w, rand) => {
      const h = im ? clamp(w * 1.3, (w * im.naturalHeight) / im.naturalWidth, w * 1.65) : w * 1.5,
        b = unten - h,
        r = Math.max(10, w * 0.05),
        weg = () => {
          g.beginPath();
          g.roundRect ? g.roundRect(a, b, w, h, r) : g.rect(a, b, w, h);
        };
      g.save();
      g.shadowColor = '#0005';
      g.shadowBlur = 30;
      g.shadowOffsetY = 10;
      const [bg, ink, band] = hues(x);
      g.fillStyle = bg;
      weg();
      g.fill();
      g.restore();
      g.save();
      weg();
      g.clip();
      if (im) {
        const k = Math.max(w / im.naturalWidth, h / im.naturalHeight);
        g.drawImage(im, a + (w - im.naturalWidth * k) / 2, b + (h - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k);
      } else {
        g.fillStyle = band;
        g.fillRect(a, b + h * 0.72, w, h * 0.04);
        g.fillRect(a, b + h * 0.8, w, h * 0.04);
        g.fillStyle = ink;
        g.textBaseline = 'alphabetic';
        font(700, Math.round(w * 0.13));
        let y = b + w * 0.24;
        for (const v of tn(x).split(' ').slice(0, 5)) {
          g.fillText(cut(v, w * 0.84), a + w * 0.08, y);
          y += w * 0.15;
        }
      }
      g.restore();
      g.strokeStyle = rand;
      g.lineWidth = 2;
      weg();
      g.stroke();
      return h;
    };
    const zeig = (t, y, ink) => {
      font(500, t.z, true);
      g.fillStyle = ink;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      t.l.forEach((v, i) => g.fillText(v, M, y + t.z * 0.94 + i * t.lh));
    };
    const marke = (ink, y) => {
      g.save();
      g.fillStyle = ink;
      g.globalAlpha = 0.55;
      g.textAlign = 'right';
      font(500, 34);
      g.fillText('Stapel', W - M, y);
      g.restore();
    };
    /* Fehlen die Farben noch (oder ist es ein Film), kommen sie direkt aus dem Bild */
    const im = !f || !buch || !RK.test(x.rk || '') ? await bild() : null;
    if (im && !RK.test(x.rk || ''))
      try {
        x = { ...x, rk: spineTones(im) };
      } catch {}
    const u = ruecken(x, 40, 190);
    if (!f) {
      /* Schrift in der zweiten Farbe des Covers, so weit aufgehellt oder abgedunkelt, dass man sie gut liest */
      const lu = lumOf(rgbOf(u.bg)),
        hell = lu > 0.24;
      let ink = hell ? '#1a1611' : '#ffffff';
      if (RK.test(x.rk || '') && u.art !== 'plain') {
        let v = [7, 14].map((i) => rgbOf(x.rk.slice(i, i + 7))).sort((a, b) => conOf(lu, lumOf(b)) - conOf(lu, lumOf(a)))[0];
        for (let i = 0; i < 40 && conOf(lu, lumOf(v)) < 6; i++) v = v.map((n) => (hell ? n * 0.9 : n + (255 - n) * 0.1 + 1));
        if (conOf(lu, lumOf(v)) >= 4.5) ink = hexOf(v);
      }
      g.fillStyle = u.bg;
      g.fillRect(0, 0, W, H);
      zeig(satz(96, 34, () => H - 120 - 430), 116, ink);
      const w = 176;
      cov(im, M, H - 84, w, hell ? '#0000001f' : '#ffffff2e');
      const l = M + w + 40;
      g.fillStyle = ink;
      font(700, 44);
      g.fillText(cut(tn(x), W - M - l), l, H - 150);
      font(500, 37);
      g.globalAlpha = 0.85;
      g.fillText(cut(by, W - M - l - 130), l, H - 96);
      g.globalAlpha = 1;
      marke(ink, H - 96);
      return c;
    }
    const w = holz(),
      B = 15,
      brett = 1118,
      sh = buch ? 158 + (hash(x.title) % 5) * 10 : 190,
      bw = buch ? Math.round(thick(x)) : 0,
      holzZ = 3.1;
    const pic = await picture(`holz/${['eiche', 'nussbaum', 'birke'][FORM[formOf(w)][1].indexOf(w)]}.jpg`);
    g.fillStyle = '#faf8f4';
    g.fillRect(0, 0, W, H);
    const t = satz(84, 34, () => brett - 100 - 56 - sh * 2.3),
      z = clamp(2.3, (brett - 100 - 56 - t.l.length * t.lh) / sh, 3.6);
    zeig(t, 96, '#1a1814');
    malBrett(g, W, brett, B, holzZ, w, pic, false);
    let at = M;
    if (buch) {
      malRuecken(g, x, at, brett - sh * z, bw * z, sh * z, z, -1);
      at += bw * z;
    } else {
      const cw = Math.min(330, (sh * z) / 1.5);
      cov(im, at, brett, cw, '#0000001f');
      at += cw;
    }
    /* ein Andenken, das im eigenen Regal steht, am liebsten kein hängendes */
    const da = dkP().map((e) => e.k).filter((k) => k !== 'efeu');
    if (da.length) {
      const k = da[hash(q.t) % da.length],
        [dw, dh] = dkArt(k),
        i = await svgPic(k, z);
      if (i) g.drawImage(i, at + (14 - DKR) * z, brett - (dh + DKR) * z, (dw + 2 * DKR) * z, (dh + 3 * DKR) * z);
    }
    g.fillStyle = '#1a1814';
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    font(700, 44);
    g.fillText(cut(tn(x), W - 2 * M), M, 1244);
    g.fillStyle = '#625d54';
    font(500, 37);
    g.fillText(cut(by, W - 2 * M - 150), M, 1297);
    marke('#1a1814', 1297);
    return c;
  }
  async function quoteShare(id, i, f = S.zst ?? 0) {
    const x = lib()[id],
      q = x?.quotes?.[i],
      r0 = route();
    if (!q || S.busy.card) return;
    S.busy.card = 1;
    try {
      const data = await quoteCard({ ...x, id }, q, f).then((c) => new Promise((r) => c.toBlob(r, 'image/png'))),
        old = S.card?.zitat ? S.card.url : '';
      if (!data || route() !== r0) return;
      S.zst = f;
      const filename = 'stapel-zitat.png',
        file = new File([data], filename, { type: 'image/png' }),
        k = { zitat: 1, data, filename, url: URL.createObjectURL(data), share: (ios || /Android/.test(UA)) && navigator.canShare?.({ files: [file] }) ? file : null };
      if (old && $('#zib')) {
        S.card = k;
        $('#zib').src = k.url;
        URL.revokeObjectURL(old);
        document.querySelectorAll('[data-a=zstil]').forEach((b, i) => b.setAttribute('aria-pressed', i === f));
        return;
      }
      sheet(
        `<h2>Zitat teilen</h2><img class="shot" id="zib" src="${k.url}" width="1080" height="1350" alt="Das Zitat als Bild"><div class="seg" role="group" aria-label="Aussehen des Bildes" style="margin-bottom:14px">${ZST.map((t, i) => `<button data-a="zstil" data-v="${i}" aria-pressed="${i === f}">${t}</button>`).join('')}</div>${k.share && !ios ? '<div class="two"><button class="btn" data-a="rteil">Teilen</button><button class="btn s" data-a="rteil" data-v="weg">Sichern</button></div>' : `<button class="btn w" data-a="rteil">${k.share ? 'Teilen' : 'Herunterladen'}</button>`}`,
        () => {
          URL.revokeObjectURL(S.card?.url);
          S.card = S.zb = null;
        },
      );
      S.card = k;
      S.zb = [id, i];
    } catch (e) {
      console.warn('Zitat', e);
      toast('Das Bild ließ sich nicht erstellen.');
    } finally {
      delete S.busy.card;
    }
  }
  async function yearCard(R) {
    const W = 1080,
      H = 1920,
      M = 84,
      c = document.createElement('canvas'),
      g = c.getContext('2d'),
      F = '"Hanken Grotesk",system-ui,sans-serif',
      font = (w, z) => (g.font = `${w} ${z}px ${F}`),
      wide = (t) => g.measureText(t).width;
    await Promise.all([400, 600, 700].map((w) => document.fonts?.load(`${w} 40px "Hanken Grotesk"`).catch(() => {})));
    c.width = W;
    c.height = H;
    const cut = (t, w) => {
      if (wide(t) <= w) return t;
      while (t.length > 1 && wide(t + '…') > w) t = t.slice(0, -1);
      return t.trimEnd() + '…';
    };
    const lines = (t, w, n) => {
      const o = [''];
      for (const v of t.split(' ')) {
        const k = o.length - 1,
          a = o[k] ? o[k] + ' ' + v : v;
        if (wide(a) <= w || !o[k]) o[k] = a;
        else if (o.length < n) o.push(v);
        else {
          o[k] = cut(a + ' ' + v, w);
          return o;
        }
      }
      return o.map((l) => cut(l, w));
    };
    const box = (x, y, w, h, r) => {
      g.beginPath();
      g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
    };
    const paper = (x) => hues(x).map((k, i) => (i === 0 && /^#(111|0b0b0b|000)/.test(k) ? '#2b2b2e' : k));

    /* Zahlen */
    const nums = [
      [R.bk.length, kn('book', R.bk.length)],
      [R.pages, R.pages === 1 ? 'Seite' : 'Seiten'],
      [R.fm.length, kn('film', R.fm.length)],
      [R.sr.length, kn('series', R.sr.length)],
    ]
      .filter((e) => e[0] > 0)
      .map(([n, l]) => [n, TX(l)]);
    const numH = nums.length ? 112 : 0;

    /* Stapel: ein Turm, ab 10 Büchern zwei, höchstens 20 Rücken. Wenige Bücher werden dicker gezeichnet. */
    const MAX = 20,
      bk = R.bk.slice(0, MAX),
      two = bk.length > 9,
      cols = two ? [bk.filter((_, i) => i % 2 === 0), bk.filter((_, i) => i % 2)] : [bk],
      more = R.bk.length - bk.length,
      raw = (x) => clamp(46, (pgs(x) || 280) * 0.17, 92),
      tall = Math.max(...cols.map((l) => l.reduce((a, x) => a + raw(x), 0)), 1);
    const best = R.P.filter((x) => x.rating > 0),
      first = [R.bb, R.bf, R.bs].filter(Boolean),
      tops = [...first, ...best.filter((x) => !first.includes(x))]
        .slice(0, bk.length ? 3 : 6)
        .sort((a, b) => b.rating - a.rating);
    const trows = Math.ceil(tops.length / 3),
      ncol = Math.min(3, tops.length),
      hTop = (cw) => (tops.length ? 74 + trows * (cw * 1.5 + 104) + (trows - 1) * 30 : 0),
      free = H - 420 - 120 - numH - (1 + !!bk.length + !!tops.length) * 62 - (more ? 60 : 0),
      want = bk.length ? Math.min(tall * (bk.length < 4 ? 1.7 : bk.length < 7 ? 1.3 : 1), 640) : 0;
    /* Cover so groß, wie der Stapel es zulässt */
    let cw = [0, 430, 430, 290][ncol];
    while (cw > 190 && hTop(cw) + want > free) cw -= 5;
    const ch = cw * 1.5,
      topH = hTop(cw),
      zoom = Math.min(want, free - topH) / tall,
      pileH = bk.length ? tall * zoom + 8 + (more ? 60 : 0) : 0;
    /* übrigen Platz gleichmäßig verteilen */
    const parts = [numH, pileH, topH].filter(Boolean),
      spare = H - 420 - 120 - parts.reduce((a, b) => a + b, 0),
      gap = clamp(56, spare / (parts.length + 0.4), 200),
      lead = Math.min(gap, 110) + Math.max(0, spare - gap * (parts.length - 1) - Math.min(gap, 110) - 80) / 2;

    const imgs = await Promise.all(tops.map((x) => picture(picOf(x))));

    g.fillStyle = '#111111';
    g.fillRect(0, 0, W, H);
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#fff';
    font(600, 50);
    g.fillText(TX('Mein Jahr'), M, 168);
    font(700, 236);
    g.fillText(R.y, M - 12, 372);
    let y = 420 + lead;

    /* so breit wie nötig, mit gleichem Abstand dazwischen */
    const zl = nums.length > 4 ? 28 : 34;
    let zn = 88,
      ws = [];
    do {
      zn -= 2;
      ws = nums.map(([n, l]) => {
        font(700, zn);
        const a = wide(nf(n));
        font(500, zl);
        return Math.max(a, wide(l));
      });
    } while (ws.reduce((a, b) => a + b, 0) + (nums.length - 1) * 40 > W - 2 * M && zn > 40);
    const air = Math.min(130, (W - 2 * M - ws.reduce((a, b) => a + b, 0)) / Math.max(1, nums.length - 1));
    let nx = M;
    nums.forEach(([n, l], i) => {
      g.fillStyle = '#fff';
      font(700, zn);
      g.fillText(nf(n), nx, y + 66);
      g.fillStyle = '#a6a6a6';
      font(500, zl);
      g.fillText(l, nx + 2, y + 110);
      nx += ws[i] + air;
    });
    if (nums.length) y += numH + gap;

    if (bk.length) {
      const floor = y + pileH - 8 - (more ? 60 : 0),
        cwid = two ? (W - 2 * M - 36) / 2 : W - 2 * M;
      cols.forEach((l, k) => {
        const x0 = M + k * (cwid + 36);
        let b = floor;
        /* das beste Buch liegt oben */
        for (const x of [...l].reverse()) {
          const h = raw(x) * zoom,
            [bg, ink, band] = paper(x),
            v = hash(x.title + x.author),
            w = cwid * (0.76 + (v % 6) * 0.044),
            px = x0 + clamp(0, (cwid - w) / 2 + ((v % 7) - 3) * (two ? 9 : 16), cwid - w);
          b -= h;
          g.save();
          box(px, b, w, h - 3, 6);
          g.clip();
          g.fillStyle = bg;
          g.fillRect(px, b, w, h);
          g.fillStyle = band;
          g.globalAlpha = 0.85;
          g.fillRect(px + 18, b, 7, h);
          g.fillRect(px + w - 25, b, 7, h);
          g.globalAlpha = 0.16;
          g.fillStyle = '#fff';
          g.fillRect(px, b, w, 3);
          g.globalAlpha = 1;
          g.fillStyle = ink;
          let z = Math.min(Math.floor((h - 3) * 0.56), two ? 31 : 46);
          font(700, z);
          while (wide(tn(x)) > w - 92 && z > (two ? 17 : 24)) font(700, --z);
          g.textBaseline = 'middle';
          g.fillText(cut(tn(x), w - 92), px + 46, b + (h - 3) / 2 + z * 0.05);
          g.restore();
        }
        g.fillStyle = '#4a4a4d';
        g.fillRect(x0, floor, cwid, 8);
      });
      if (more) {
        g.fillStyle = '#a6a6a6';
        font(500, 32);
        g.fillText(TX(`und ${more} weitere${more === 1 ? 's' : ''}`), M, floor + 58);
      }
      y += pileH + gap;
    }

    if (tops.length) {
      g.fillStyle = '#fff';
      font(600, 42);
      g.fillText(TX('Am besten bewertet'), M, y + 34);
      const step = ncol > 2 ? (W - 2 * M - cw) / 2 : cw + 52;
      tops.forEach((x, i) => {
        const px = M + (i % 3) * step,
          py = y + 74 + Math.floor(i / 3) * (ch + 134),
          im = imgs[i];
        g.save();
        box(px, py, cw, ch, 12);
        g.clip();
        if (im) {
          const k = Math.max(cw / im.naturalWidth, ch / im.naturalHeight),
            iw = im.naturalWidth * k,
            ih = im.naturalHeight * k;
          g.drawImage(im, px + (cw - iw) / 2, py + (ch - ih) / 2, iw, ih);
        } else {
          const [bg, ink, band] = paper(x);
          g.fillStyle = bg;
          g.fillRect(px, py, cw, ch);
          g.fillStyle = band;
          g.fillRect(px, py + ch - 74, cw, 10);
          g.fillRect(px, py + ch - 50, cw, 10);
          g.fillStyle = ink;
          let z = 32;
          do font(700, z--);
          while (
            z > 18 &&
            tn(x)
              .split(' ')
              .some((v) => wide(v) > cw - 44)
          );
          lines(tn(x), cw - 44, 5).forEach((t, k) => g.fillText(t, px + 22, py + 54 + k * 38));
        }
        g.restore();
        g.fillStyle = '#fff';
        font(600, 28);
        g.fillText(cut(tn(x), step - 26 > cw ? Math.min(step - 26, cw + 30) : cw), px, py + ch + 44);
        /* Sterne, auch mit Viertelschritten */
        const st = (col, part) => {
          g.save();
          g.beginPath();
          g.rect(px, py + ch + 54, 164 * part, 40);
          g.clip();
          g.fillStyle = col;
          for (let k = 0; k < 5; k++) {
            g.beginPath();
            for (let a = 0; a < 10; a++) {
              const r = a % 2 ? 6.4 : 14.5,
                q = (Math.PI * a) / 5 - Math.PI / 2;
              g.lineTo(px + 15 + k * 33 + r * Math.cos(q), py + ch + 76 + r * Math.sin(q));
            }
            g.fill();
          }
          g.restore();
        };
        st('#4a4a4d', 1);
        st('#ffc62e', x.rating / 5);
      });
    }
    imgs.forEach((i) => i && URL.revokeObjectURL(i.src));
    g.fillStyle = '#8a8a8a';
    font(600, 32);
    g.textAlign = 'center';
    g.fillText('Stapel', W / 2, H - 56);
    return c;
  }
  function reset() {
    for (const k of ['items', 'drafts', 'recs', 'goals', 'part', 'moved', 'auto', 'err', 'busy']) S[k] = {};
    S.fs = {};
    S.sup = S.dkt = false;
    S.friends = S.fr = S.inv = S.fa = S.recIn = S.rq = S.ff = S.showfr = S.rvs = S.rvx = S.bl = S.ml = null;
    S.fof = {};
    S.feed = S.fdn = S.chats = undefined;
    S.push = null;
    pushWer = '';
    S.re = false;
    S.tk = {};
    S.cd = {};
    S.mjt = {};
    S.vx = {};
    S.pic = undefined;
    picWer = '';
    S.ca = {};
    S.fz = {};
    S.wr = {};
    S.aw = null;
    S.find = null;
    findStop();
    S.rvo = {};
    rvAt = 0;
    S.fb = undefined;
    S.fbok = false;
    fbDraft('');
    /* angefangene Kurzrezensionen bleiben nicht auf dem Gerät */
    try {
      for (const k of Object.keys(localStorage)) if (/^stapel-(rv|freunde|mit|bild):/.test(k)) localStorage.removeItem(k);
      localStorage.removeItem('stapel-genre');
    } catch {}
    S.fl = {};
    S.ready = false;
    S.del = null;
    cur = null;
    hier('regal');
  }
  function open2(x) {
    const id = String(++S.dn);
    S.drafts[id] = x;
    S.from = null;
    S.manual = id;
    go('d-' + id);
  }
  /* Fläche hinter dem gewählten Bereich im Menü. Beim Tippen gleitet sie hinüber und dehnt sich dabei, beim Wischen folgt sie dem
     Finger (`npDrag`) und läuft nach dem Loslassen mit der Seite aus. Bewegt wird nur `transform`, damit es auch flüssig bleibt,
     während die neue Seite entsteht. */
  const np = document.createElement('i');
  np.id = 'np';
  $('nav').prepend(np);
  let npi = -1,
    npa = null,
    npd = false;
  const npx = (i, x = 1, y = 1) => `translate3d(${(i * 100).toFixed(2)}%,0,0) scale(${x},${y})`;
  function npGo(i, ms) {
    if (i === npi && !npd) return;
    const breit = np.offsetWidth,
      von = npi >= 0 && breit ? new DOMMatrix(getComputedStyle(np).transform).m41 / breit : i,
      w = i - von,
      s = Math.sign(w),
      a = Math.min(2, Math.abs(w));
    npa?.cancel();
    npa = null;
    npi = i;
    npd = false;
    np.style.opacity = i < 0 ? 0 : 1;
    if (i < 0) return;
    np.style.transform = npx(i);
    if (a < 0.01 || calm()) return;
    npa = ms
      ? np.animate([{ transform: npx(von) }, { transform: npx(i) }], { duration: ms, easing: 'cubic-bezier(.22,.7,.3,1)' })
      : np.animate(
          [
            { transform: npx(von), easing: 'cubic-bezier(.45,.05,.75,.6)' },
            { transform: npx(von + w * 0.55, 1 + 0.2 * a, 0.9), offset: 0.36, easing: 'cubic-bezier(.2,.5,.4,1)' },
            { transform: npx(i + 0.03 * s, 1.01, 1.02), offset: 0.74, easing: 'ease-in-out' },
            { transform: npx(i) },
          ],
          { duration: 360 + 50 * a },
        );
  }
  function npDrag(i) {
    npa?.cancel();
    npa = null;
    npd = true;
    np.style.transform = npx(clamp(0, i, 3));
  }
  function navTo(z, ms) {
    const l = [...document.querySelectorAll('nav a')];
    for (const a of l) a.hash === '#' + z ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    npGo(
      l.findIndex((a) => a.hash === '#' + z),
      ms,
    );
  }
  /* schon im Bereich: noch einmal unten tippen scrollt nach oben */
  /* Wischen wechselt zwischen den vier Bereichen im Menü, nur auf deren erster Seite. Die Nachbarseite liegt als #nb daneben und
     bewegt sich mit, beide hängen am Finger. Nicht vom Bildschirmrand aus, dort gehört die Geste dem Handy, und nicht über Reihen,
     die sich selbst wischen lassen, Reglern, Feldern und Dekostücken. */
  {
    const TABS = ['regal', 'entdecken', 'freunde', 'statistik'],
      FUGE = 18;
    let w = null,
      nb = null,
      lauf = 0;
    const frei = () =>
        S.ready && !S.view && !D && !dkPre && !S.dkt && !S.edit && !S.gm && S.find == null && !S.ge && !$('#sheet') && !$('#tour') && !(route() === 'freunde' && S.fr) && !(window.visualViewport?.scale > 1.01),
      eigen = (e) => {
        if (e.closest('input,select,textarea,.dk,.st[role=slider]')) return true;
        for (; e && e !== app; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true;
        return false;
      };
    const weg = () => {
      clearTimeout(lauf);
      lauf = 0;
      wisch = null;
      nb?.e.remove();
      nb = null;
      app.style.transition = app.style.transform = app.style.willChange = '';
    };
    /* Nachbarseite bauen, an der Stelle, an der man sie verlassen hat */
    const bau = (z) => {
      nb?.e.remove();
      nb = null;
      if (!z) return;
      if (z === 'freunde') S.fr = S.fa = S.ff = S.del = null;
      let h;
      vorAls = z;
      try {
        h = V[z]();
      } finally {
        vorAls = '';
      }
      if (!h) return;
      const e = document.createElement('div');
      e.id = 'nb';
      e.inert = true;
      e.innerHTML = '<div class="nbi"></div>';
      const box = e.firstChild;
      swap(h, box);
      requestAnimationFrame(() => fdMess(box));
      document.body.append(e);
      e.scrollTop = scr[z] || 0;
      nb = { e, box, h, z };
    };
    const stell = (x, ms) => {
      const v = ms ? `transform ${ms}ms cubic-bezier(.22,.7,.3,1)` : 'none',
        s = w?.s || nb?.s;
      app.style.transition = v;
      app.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      if (!ms && w) npDrag(w.i - (nb ? x / (innerWidth + FUGE) : 0));
      if (!nb) return;
      nb.e.style.transition = v;
      nb.e.style.transform = `translate3d(${(x - s * (innerWidth + FUGE)).toFixed(1)}px,0,0)`;
    };
    app.addEventListener(
      'touchstart',
      (ev) => {
        const q = ev.touches[0];
        if (w?.on) {
          w = null;
          weg();
        }
        w = null;
        if (ev.touches.length > 1 || q.clientX < 28 || q.clientX > innerWidth - 28 || !TABS.includes(route()) || !frei() || eigen(ev.target)) return;
        w = { x: q.clientX, y: q.clientY, on: false, d: 0, p: [] };
      },
      { passive: true },
    );
    /* nicht passiv, damit die Seite nicht zugleich nach oben oder unten läuft. Bis zur Entscheidung kostet das nur zwei Vergleiche. */
    app.addEventListener(
      'touchmove',
      (ev) => {
        if (!w) return;
        const q = ev.touches[0],
          y = q.clientY - w.y;
        let x = q.clientX - w.x;
        if (!w.on) {
          if (Math.abs(y) > 12 || D || dkPre?.go) return (w = null);
          if (Math.abs(x) < 9 || Math.abs(x) < 1.6 * Math.abs(y)) return;
          if (lauf || cur !== route()) return;
          w.on = true;
          /* ab hier zählt der Weg, damit nichts springt */
          w.x += x < 0 ? -9 : 9;
          x = q.clientX - w.x;
          w.i = TABS.indexOf(route());
          app.style.willChange = 'transform';
        }
        if (ev.cancelable) ev.preventDefault();
        quiet = performance.now() + 900;
        const s = x < 0 ? -1 : 1;
        if (s !== w.s) {
          w.s = s;
          bau(TABS[w.i - s]);
        }
        const t = performance.now();
        w.p.push([t, q.clientX]);
        while (w.p.length > 2 && t - w.p[0][0] > 90) w.p.shift();
        /* ohne Nachbarn gibt die Seite nur ein Stück nach */
        w.d = nb ? Math.max(-innerWidth, Math.min(innerWidth, x)) : (x * 90) / (Math.abs(x) + 220);
        stell(w.d);
      },
      { passive: false },
    );
    const ende = (ev) => {
      if (!w) return;
      const { on, d: x, p, s } = w;
      if (!on) return (w = null);
      if (nb) nb.s = s;
      w = null;
      /* sonst zählt das Loslassen noch als Tipp auf das, was darunter liegt */
      const halt = (e) => {
        e.stopPropagation();
        e.preventDefault();
      };
      addEventListener('click', halt, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', halt, { capture: true }), 60);
      const a = p[0],
        b = p.at(-1),
        /* Tempo beim Loslassen in Punkten je Millisekunde. Wer den Finger vorher ruhen lässt, wirft nicht. */
        v = performance.now() - b[0] > 80 ? 0 : (b[1] - a[1]) / Math.max(8, b[0] - a[0]),
        weit = nb && ev.type !== 'touchcancel' && frei() && (v * s > 0.3 || (Math.abs(x) > innerWidth * 0.45 && v * s > -0.2)),
        rest = weit ? innerWidth + FUGE - Math.abs(x) : Math.abs(x),
        ms = calm() ? 1 : Math.round(clamp(170, (rest / Math.max(0.9, Math.abs(v))) * 1.5, 340)),
        z = nb?.z;
      stell(weit ? s * (innerWidth + FUGE) : 0, ms);
      if (!weit) {
        npGo(npi, ms);
        lauf = setTimeout(weg, ms + 20);
        return;
      }
      navTo(z, ms);
      lauf = setTimeout(() => {
        if (route() !== cur || !frei()) return weg();
        wisch = { box: nb.box, h: nb.h, ende: weg };
        go(z);
        /* falls die neue Seite ausbleibt */
        lauf = setTimeout(weg, 700);
      }, ms);
    };
    app.addEventListener('touchend', ende, { passive: true });
    app.addEventListener('touchcancel', ende, { passive: true });
  }
  $('nav').addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    /* über das Menü immer zur Übersicht: Suche zu, keine einzelne Person */
    const open = (route() === 'regal' && S.find != null) || (route() === 'freunde' && S.fr);
    S.find = null;
    findStop();
    if (a.hash === '#freunde') S.fr = S.fa = S.ff = S.del = null;
    if (open && a.hash === '#' + route()) {
      e.preventDefault();
      toTop = true;
      return render();
    }
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    /* die Fläche läuft schon los, bevor die Seite fertig ist */
    if (a.hash !== '#' + route()) return navTo(a.hash.slice(1));
    e.preventDefault();
    scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#home [data-a],#sheet [data-a],#tour [data-a],#dktray [data-a]');
    if (b && !b.disabled) A[b.dataset.a]?.(b.dataset.v, b);
  });
  app.addEventListener('click', (e) => {
    /* Sprungmarken im Datenschutztext sind keine Seiten der App */
    const j = e.target.closest('.ds a[href^="#"]');
    if (j) {
      e.preventDefault();
      document.getElementById(j.hash.slice(1))?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
      return;
    }
    const b = e.target.closest('[data-a]');
    const ae = document.activeElement;
    if (b && !b.closest('form') && /^(INPUT|TEXTAREA|SELECT)$/.test(ae?.tagName)) ae.blur();
    if (b) S.src = b.querySelector('.cv') || (b.matches('.sp,.bk') ? b : null);
    if (b && !b.disabled) A[b.dataset.a]?.(b.dataset.v, b);
  });
  app.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    document.activeElement?.blur();
    if (f.id === 'rvf') {
      const { id } = curItem(),
        t = rvClean($('#rvt').value);
      if (!t) return toast('Schreib erst ein paar Worte.');
      if (t.length > RVMAX) return toast(`Das sind ${t.length} Zeichen. Höchstens ${RVMAX} sind möglich.`);
      const s = $('#rvs').checked ? 1 : undefined,
        b = f.querySelector('.btn');
      if (b) b.disabled = true;
      Store.textOk(t).then((ok) => {
        if (b) b.disabled = false;
        if (!ok) return toast(WORT);
        if (curItem()?.id !== id) return;
        patch({ rev: strip2({ t, s, d: today() }) });
        rvDraft(id, null);
        render();
        toast('Kurzrezension gespeichert');
      });
    }
    if (f.id === 'ff') {
      S.q = S.find = $('#find').value;
      $('#find').blur();
      if (S.find.trim() && !(S.res && S.asked === S.find.trim())) search();
    }
    if (f.id === 'af') {
      const c = inviteIn($('#a-link').value);
      if (!c) return toast('Das ist kein Einladungslink von Stapel.');
      keepInvite(c);
      takeInvite();
    }
    if (f.id === 'fbf') sendFb();
    if (f.id === 'rf') recs();
    if (f.id === 'nf') {
      const n = $('#myname').value.trim();
      if (n)
        Store.textOk(n)
          .then((ok) => {
            if (!ok) throw { message: 'Wortwahl' };
            return Store.profile(n);
          })
          .then(() => {
            S.name = n;
            toast('Gespeichert');
          })
          .catch((e) => toast(netErr(e)));
    }
    if (f.id === 'pf') forgot($('#p-mail').value.trim());
    if (f.id === 'cf') renewPw($('#p-pw').value, $('#p-code').value.replace(/\s/g, ''));
    if (f.id === 'lnk') renewPw($('#p-pw').value);
    if (f.id === 'pwf') {
      const b = f.querySelector('.btn');
      b.disabled = true;
      Store.newPw($('#my-pw').value)
        .then(() => {
          S.pwo = false;
          toast('Passwort geändert');
        })
        .catch((e) => toast(authErr(e)))
        .finally(() => {
          drawn = '';
          b.disabled = false;
          if (!S.pwo) render();
        });
    }
    if (f.id === 'lf') login($('#l-mail').value.trim(), $('#l-pw').value, $('#l-name')?.value.trim());
    if (f.id === 'zf') {
      const t = S.zt.trim(),
        { x } = curItem();
      if (!t) return;
      const q = strip2({ t, p: num(S.zp, 20000), d: today() });
      S.zq = null;
      S.zt = S.zp = '';
      patch({ quotes: [...(x.quotes || []), q] });
      render();
    }
    if (f.id === 'gf') {
      const y = goalYear(),
        inS = !$('#g-pages').parentNode.hidden;
      S.goals = {
        ...S.goals,
        [y]: {
          book: inS ? 0 : num($('#g-book').value, 1000) || 0,
          ...(inS ? { pages: num($('#g-pages').value, 100000) || 0 } : {}),
          film: num($('#g-film').value, 1000) || 0,
          series: num($('#g-series').value, 1000) || 0,
        },
      };
      S.ge = false;
      Store.setMeta('goals', { years: S.goals });
      render();
    }
    if (f.id === 'ef') {
      const { id, draft, x } = curItem(),
        d = Object.fromEntries(new FormData(f)),
        p = {
          title: d.title.trim(),
          titleEn: d.titleEn.trim(),
          author: d.author.trim(),
          genre: d.genre,
          summary: d.summary.trim(),
          year: num(d.year, 2101),
        };
      if (x.type === 'book') p.pages = num(d.pages, 20000);
      else p.minutes = num(d.minutes, 20000);
      if (x.type === 'series') {
        p.seasons = num(d.seasons, 100);
        p.episodes = num(d.episodes, 20000);
        if (p.seasons !== x.seasons || p.episodes !== epi(x)) p.eps = undefined;
      }
      if (p.summary !== (x.summary || '')) p.sumSrc = undefined;
      if (p.title !== x.title || p.titleEn !== (x.titleEn || '')) p.dt = 1; // selbst geschrieben: nicht mehr nachschlagen
      if (p.genre !== x.genre) p.gx = 1;
      if (!p.title) return;
      S.edit = S.form = null;
      if (draft) S.drafts[id] = { ...x, ...p };
      else save(id, strip({ ...x, ...p }));
      render();
      scrollTo(0, 0);
    }
  });
  app.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'litext' && S.li) S.li.t = t.value;
    if (t.id === 'find') {
      S.find = t.value;
      findType();
      findPaint();
    }
    if (t.id === 'stm') stRegler(t);
    if (t.id === 'zt') S.zt = t.value;
    if (t.id === 'zp') S.zp = t.value;
    if (t.id === 'fbt') fbDraft(t.value);
    if (t.id === 'pos') {
      const x = { ...curItem().x, pos: +t.value };
      t.style.setProperty('--p', pct(x) + '%');
      $('#posl').textContent = TX(posText(x));
      if ($('#mjw')) $('#mjw').textContent = TX(mjWann(x));
      if ($('#posn')) $('#posn').value = posIn(x);
    }
    if (t.id === 'posn') {
      const x0 = curItem().x,
        x = { ...x0, pos: posOut(x0, t.value) },
        g = $('#pos');
      g.value = x.pos;
      g.style.setProperty('--p', pct(x) + '%');
      $('#posl').textContent = TX(posText(x));
      if ($('#mjw')) $('#mjw').textContent = TX(mjWann(x));
    }
    if (t.id === 'rvt') {
      const n = t.value.length,
        { id, x } = curItem();
      rvDraft(id, t.value.trim() ? { t: t.value, s: $('#rvs').checked ? 1 : undefined } : x.rev?.t ? { t: '' } : null);
      $('#rvf').classList.toggle('on', !!t.value.trim() || !!x.rev?.t);
      $('#rvn').textContent = TX(rvCount(n));
      $('#rvn').classList.toggle('over', n > RVMAX);
      grow();
    }
    if (t.id === 'note') {
      t.dataset.d = 1;
      clearTimeout(nt);
      nt = setTimeout(flush, 900);
    }
    if (t.form?.id === 'ef' && t.name) S.form = { ...S.form, [t.name]: t.value };
  });
  /* Beim Neuzeichnen meldet der Browser eine offene Eingabe erst, wenn die nächste Seite schon da ist */
  app.addEventListener('focusin', (e) => (e.target._r = route()));
  function spaet(t) {
    itemOf = t._r;
    try {
      const { x } = curItem(),
        v = t.value;
      if (!x) return;
      if (t.id === 'pos') patch({ pos: +v });
      else if (t.id === 'posn') {
        if (/\d/.test(v)) patch({ pos: posOut(x, v.replace(/\D/g, '')) });
      } else if (t.dataset.y) patch({ [t.dataset.y]: !v ? '' : (x[t.dataset.y] || '').startsWith(v) ? x[t.dataset.y] : +v === GY() ? today() : v + '-12-31' });
      else if (t.dataset.f) patch({ [t.dataset.f]: v });
      else if (t.id === 'lang') patch({ lang: v || undefined });
    } finally {
      itemOf = '';
    }
  }
  /* Dateiauswahl: Das iPhone braucht für Fotos aus iCloud oft lange. Bis etwas kommt, bleibt die Seite stehen (soft),
     und kommt das Foto doch erst nach einem Neuzeichnen, hört das Feld selbst noch zu. */
  app.addEventListener(
    'click',
    (e) => {
      const t = e.target;
      if (t.type !== 'file') return;
      dat = t;
      if (!t._h) {
        t._h = 1;
        t.addEventListener('change', (v) => {
          dat = null;
          if (!t.isConnected) geaendert(v);
          else if (late) setTimeout(soft, 400);
        });
        t.addEventListener('cancel', () => {
          dat = null;
          if (t.id === 'pfo') pfoSag('Es ist kein Foto angekommen. Ältere Fotos liegen oft nur in iCloud: Öffne das Foto kurz in der Fotos-App, bis es scharf ist, und wähle es dann noch einmal.');
          if (late) soft();
        });
      }
      if (t.id === 'pfo') pfoSag('Dein Foto wird geholt. Liegt es nur in iCloud, lädt es dein Gerät zuerst herunter, das kann dauern.');
    },
    true,
  );
  app.addEventListener('change', geaendert);
  async function geaendert(e) {
    const t = e.target;
    if (/^[td]-/.test(t._r || '') && t._r !== route()) return spaet(t);
    if (t.id === 'sort') {
      S.sort = t.value;
      t.blur();
      render();
    }
    if (t.id === 'pos') {
      patch({ pos: +t.value });
    }
    if (t.id === 'posn') {
      const x = curItem().x,
        v = t.value.replace(/\D/g, '');
      if (v) patch({ pos: posOut(x, v) });
      if (!inPct(x) && +v > total(x)) toast(`Dieses Buch hat hier ${nf(total(x))} Seiten.`);
      const y = curItem().x,
        g = $('#pos');
      t.value = posIn(y);
      g.value = y.pos || 0;
      g.style.setProperty('--p', pct(y) + '%');
      $('#posl').textContent = TX(posText(y));
      if ($('#mjw')) $('#mjw').textContent = TX(mjWann(y));
    }
    if (t.dataset.y) {
      const f = t.dataset.y,
        v = t.value,
        old = curItem().x[f] || '';
      patch({ [f]: !v ? '' : old.startsWith(v) ? old : +v === GY() ? today() : v + '-12-31' });
      t.blur();
      render();
    }
    if (t.dataset.f) {
      patch({ [t.dataset.f]: t.value });
    }
    if (t.id === 'fs') {
      S.fa.sort = t.value;
      t.blur();
      render();
    }
    if (t.id === 'lsd') {
      const v = t.value;
      t.blur();
      if (v === 'neu') {
        t.value = lsCur()?.id || '';
        A.lsneu();
      } else if (v) A.ls(v);
      else S.kind === 'book' ? A.gf('all') : A.wf('all');
    }
    if (t.id === 'yr') {
      t.blur();
      A.year(t.value);
    }
    if (t.id === 'gy') {
      S.gn = t.value;
      S.ge = false;
      t.blur();
      render();
    }
    if (t.id === 'cg') {
      S.cg = t.value;
      fx = 1;
      t.blur();
      render();
      loadChart();
    }
    if (t.id === 'note') flush();
    if (t.id === 'rvs') rvDraft(curItem().id, { t: $('#rvt').value, s: t.checked ? 1 : undefined });
    if (t.id === 'cov' && t.files[0]) setCover(t.files[0]);
    if (t.id === 'pfo' && t.files[0]) {
      picCut(t.files[0]);
      t.value = '';
    }
    if (t.dataset.push && S.push) {
      const k = t.dataset.push,
        on = t.checked;
      S.push.set[k] = on;
      try {
        S.push.set = (await Store.pushSettings({ [k]: on })) || S.push.set;
      } catch (e) {
        S.push.set[k] = !on;
        toast(netErr(e));
      }
      t.checked = S.push.set[k];
    }
    if (t.id === 'showfr') {
      const on = t.checked;
      t.disabled = true;
      try {
        S.showfr = await Store.friendPrivacy(on);
      } catch (e) {
        toast(netErr(e));
      }
      t.checked = S.showfr;
      t.disabled = false;
    }
    if (t.id === 'got') patch({ got: t.checked || undefined });
    if (t.id === 'lang') {
      patch({ lang: t.value || undefined });
      t.blur();
    }
    if (t.id === 'aud') {
      patch({ format: t.checked ? 'audio' : 'read', ap: t.checked ? 1 : undefined });
      if (curItem().x.status === 'now' || !curItem().x.pages) render();
    }
    if (t.id === 'hid') {
      patch({ hidden: t.checked || undefined });
      if ($('.rv')) render();
    }
    if (t.id === 'lbx' && t.files[0]) {
      try {
        S.imp = readBoxd(await boxdFiles([...t.files]));
      } catch (err) {
        S.imp = {
          rows: [],
          text:
            err?.message === 'alt'
              ? 'Dieser Browser kann ZIP-Dateien nicht öffnen. Entpacke sie und wähle die CSV-Dateien darin aus.'
              : 'Das kann ich nicht lesen. Erwartet wird die ZIP-Datei von Letterboxd oder CSV-Dateien daraus.',
        };
      }
      render();
    }
    if (t.id === 'libild' && t.files.length && self.STAPEL_TEXT) {
      const f = [...t.files].slice(0, 30),
        L = (S.li = { t: S.li?.t || '', l: [], run: 'Bilder werden gelesen' });
      render();
      const b = [];
      for (const [i, g] of f.entries()) {
        if (S.li !== L || L.halt) break;
        if (f.length > 1) {
          L.run = `Bild ${i + 1} von ${f.length} wird gelesen`;
          soft();
        }
        try {
          b.push(...(await liBild(g, (n, a) => {
            if (S.li !== L) return;
            L.run = `${f.length > 1 ? `Bild ${i + 1} von ${f.length}, ` : ''}Cover ${n} von ${a} wird gelesen`;
            soft();
          }, () => S.li !== L || L.halt)));
        } catch (err) {
          console.warn('Bild', err?.message || err);
        }
      }
      if (S.li !== L) return;
      if (b.length) return liStart(b);
      S.li = { t: L.t, e: 'Auf den Bildern war kein Text zu erkennen.' };
      return render();
    }
    if (t.id === 'csv' && t.files[0]) {
      takeText(await t.files[0].text());
    }
  }
  async function setCover(f) {
    const { id, draft, x } = curItem();
    if (draft || !x) return;
    S.busy.cov = 1;
    render();
    try {
      const u = URL.createObjectURL(f),
        im = new Image();
      im.src = u;
      await im.decode();
      const c = document.createElement('canvas'),
        k = Math.min(1, (Store.cloud ? 600 : 240) / im.width);
      c.width = im.width * k;
      c.height = im.height * k;
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const tn = toneFrom(im),
        ruck = spineTones(im);
      URL.revokeObjectURL(u);
      const url = await Store.uploadCover(await new Promise((r) => c.toBlob(r, 'image/jpeg', Store.cloud ? 0.85 : 0.7)));
      patchId(id, false, { cover: url, tone: tn, toneOf: url, rk: ruck });
      toast('Cover gespeichert');
    } catch (err) {
      toast('Das Bild konnte nicht verwendet werden. Versuche es mit JPG oder PNG.');
    }
    delete S.busy.cov;
    render();
  }
  addEventListener('paste', (e) => {
    const f = [...(e.clipboardData?.files || [])].find((f) => f.type.startsWith('image/'));
    if (f && route().startsWith('t-')) {
      e.preventDefault();
      setCover(f);
    }
  });
  app.addEventListener('scroll', marks, true);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#tour')) return tourEnd();
    if (e.key === 'Escape' && $('#sheet')) return unsheet();
    if (route() !== 'rueckblick' || $('#sheet')) return;
    if (e.key === 'ArrowRight') A.slide(1);
    else if (e.key === 'ArrowLeft') A.slide(-1);
    else if (e.key === 'Escape') up(S.tab || 'statistik');
    else return;
    e.preventDefault();
  });
  app.addEventListener('focusout', () =>
    setTimeout(() => {
      if (late) soft();
    }, 0),
  );
  /* Sterne: tippen, ziehen, Pfeiltasten */
  const setR = (v) => {
    const { x } = curItem();
    if (!x) return;
    const p = { rating: v };
    if (v && x.status === 'want') {
      p.status = 'done';
      p.finished = today();
    }
    patch(p);
    render();
    if (v === 5) burst();
  };
  const show = (el, v) => {
    el.style.setProperty('--r', v * 20 + '%');
    el.parentNode.querySelector('output').textContent = v ? nf(v, 2) : '';
  };
  app.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('#rate');
    if (!el) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    const val = (ev) => {
      const r = el.getBoundingClientRect();
      return Math.min(5, Math.max(0.25, Math.ceil(((ev.clientX - r.left) / r.width) * 20) / 4));
    };
    let v = val(e);
    show(el, v);
    el.onpointermove = (ev) => {
      v = val(ev);
      show(el, v);
    };
    el.onpointerup = () => {
      el.onpointermove = el.onpointerup = null;
      setR(v);
    };
    el.onpointercancel = () => {
      el.onpointermove = el.onpointerup = null;
      render();
    };
  });
  /* Zahl antippen markiert sie, damit man gleich lostippen kann */
  document.addEventListener('focusin', (e) => {
    if (e.target.id === 'posn') setTimeout(() => document.activeElement === e.target && e.target.select());
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'posn') e.target.blur();
  });
  app.addEventListener('keydown', (e) => {
    if (e.target.id !== 'rate') return;
    const d = { ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25 }[e.key];
    if (!d) return;
    e.preventDefault();
    setR(Math.min(5, Math.max(0, (curItem().x.rating || 0) + d)));
  });

  /* Import */
  function takeText(t) {
    try {
      S.imp = readFile(t.trim());
      S.ptx = false;
    } catch {
      S.imp = {
        rows: [],
        text: 'Das kann ich nicht lesen. Erwartet wird der CSV-Export von Goodreads, eine Historie oder eine Sicherung aus Stapel.',
      };
    }
    render();
  }
  function csv(t) {
    /* aus einer Tabelle kopiert: Tabulator oder Semikolon statt Komma */
    const head = t.slice(0, t.indexOf('\n') + 1 || 400),
      sep = [',', '\t', ';'].sort((a, b) => head.split(b).length - head.split(a).length)[0];
    const o = [];
    let r = [],
      f = '',
      q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) {
        if (c === '"') {
          if (t[i + 1] === '"') {
            f += '"';
            i++;
          } else q = false;
        } else f += c;
      } else if (c === '"') q = true;
      else if (c === sep) {
        r.push(f);
        f = '';
      } else if (c === '\n') {
        r.push(f);
        o.push(r);
        r = [];
        f = '';
      } else if (c !== '\r') f += c;
    }
    if (f || r.length) {
      r.push(f);
      o.push(r);
    }
    return o;
  }
  /* Letterboxd: ZIP im Browser öffnen, ohne fremde Bibliothek. Gebraucht werden nur die CSV-Dateien der obersten Ebene. */
  async function boxdFiles(files) {
    const out = [];
    for (const f of files) {
      const b = new Uint8Array(await f.arrayBuffer()),
        d = new DataView(b.buffer);
      if (b[0] !== 0x50 || b[1] !== 0x4b) {
        out.push([f.name, new TextDecoder().decode(b)]);
        continue;
      }
      let e = b.length - 22;
      while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--;
      if (e < 0) throw Error('zip');
      let p = d.getUint32(e + 16, true);
      for (let n = d.getUint16(e + 10, true); n > 0; n--) {
        const how = d.getUint16(p + 10, true),
          size = d.getUint32(p + 20, true),
          full = d.getUint32(p + 24, true),
          len = d.getUint16(p + 28, true),
          at = d.getUint32(p + 42, true),
          name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + len));
        p += 46 + len + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
        if (
          !/(^|\/)(watched|ratings|diary|reviews|watchlist)\.csv$/i.test(name) ||
          /(^|\/)(deleted|orphaned|likes|lists|__macosx)\//i.test(name) ||
          full > 3e7
        )
          continue;
        const from = at + 30 + d.getUint16(at + 26, true) + d.getUint16(at + 28, true),
          raw = b.subarray(from, from + size);
        if (how === 0) out.push([name, new TextDecoder().decode(raw)]);
        else {
          if (typeof DecompressionStream === 'undefined') throw Error('alt');
          out.push([
            name,
            await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(),
          ]);
        }
      }
    }
    return out;
  }
  function readBoxd(files) {
    const all = new Map();
    let good = 0;
    for (const [name, t] of files) {
      const [h, ...rows] = csv(t.replace(/^\ufeff/, '')),
        at = (n) => h.indexOf(n);
      if (at('Name') < 0 || at('Year') < 0) continue;
      good++;
      const want = /watchlist/i.test(name);
      for (const r of rows) {
        const g = (k) => (at(k) < 0 ? '' : (r[at(k)] || '').trim()),
          n = g('Name'),
          day = (s) => (/^\d{4}-\d\d-\d\d$/.test(s) ? s : '');
        if (!n) continue;
        const key = kt(n) + '|' + g('Year'),
          e = all.get(key) || all.set(key, { n, y: +g('Year') || undefined, day: '', add: '', note: '' }).get(key),
          rt = Math.min(5, Math.round((+g('Rating') || 0) * 4) / 4),
          seen = day(g('Watched Date'));
        if (!want) e.done = 1;
        /* ratings.csv ist der aktuelle Stand, im Tagebuch können ältere Bewertungen stehen */
        if (rt && (/ratings/i.test(name) || !e.rt)) e.rt = rt;
        if (seen > e.day) e.day = seen;
        if (day(g('Date')) && (!e.add || g('Date') < e.add)) e.add = g('Date');
        if (g('Review'))
          e.note = g('Review')
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<[^>]+>/g, '');
      }
    }
    if (!good) throw Error('csv');
    const old = list().filter((x) => x.type === 'film'),
      rows = [];
    let dup = 0,
      stars = 0,
      seen = 0,
      blank = 0;
    for (const e of all.values()) {
      if (
        old.some(
          (x) => [x.title, x.titleEn].some((t) => t && kt(t) === kt(e.n)) && (!x.year || !e.y || Math.abs(x.year - e.y) < 2),
        )
      ) {
        dup++;
        continue;
      }
      if (e.rt) stars++;
      if (e.done) seen++;
      if (e.done && !e.day) blank++;
      rows.push([
        nid(),
        strip2({
          type: 'film',
          title: e.n,
          titleEn: '',
          author: '',
          year: e.y,
          genre: '',
          status: e.done ? 'done' : 'want',
          rating: e.done ? e.rt || 0 : 0,
          finished: e.done ? e.day : '',
          added: e.add || today(),
          note: e.note || undefined,
          lb: 1,
        }),
      ]);
    }
    return {
      rows,
      text: rows.length
        ? `${nf(rows.length)} ${kn('film', rows.length)} gefunden: ${nf(seen)} gesehen, ${nf(rows.length - seen)} auf der Watchlist, ${nf(stars)} mit Sternen.${blank ? ` ${blank === 1 ? 'Einer hat' : nf(blank) + ' haben'} kein Datum im Tagebuch und ${blank === 1 ? 'zählt' : 'zählen'} deshalb zu keinem Jahr.` : ''}${dup ? ` ${nf(dup)} hast du schon.` : ''}`
        : `Nichts Neues in der Datei.${dup ? ` Alle ${nf(dup)} Filme hast du schon.` : ''}`,
    };
  }
  function readFile(t) {
    t = t.replace(/^\ufeff/, '');
    if (/^\s*\{/.test(t)) {
      const j = JSON.parse(t);
      if (j.app !== 'regal') throw 0;
      const rows = j.items
        .filter((x) => x.title && /^(book|film|series)$/.test(x.type) && /^[\w-]+$/.test(x.id))
        .map((x) => {
          const y = strip(x);
          if (y.cover && !okUrl(y.cover)) delete y.cover;
          delete y.sv;
          if ('rev' in y) y.rev = rvOwn(y.rev);
          if (!y.rev) delete y.rev;
          return [x.id, y];
        });
      return { rows, text: `Sicherung mit ${rows.length} Titeln. Gleiche Einträge werden überschrieben.` };
    }
    const [h, ...d] = csv(t),
      at = (n) => h.indexOf(n);
    if (at('Title') < 0 || at('Exclusive Shelf') < 0) throw 0;
    /* eigene Historie: gleiche Spalten wie bei Goodreads und ein paar dazu */
    const own = at('Type') >= 0,
      have = new Set(
        Object.values(S.items)
          .filter((x) => x.type)
          .flatMap((x) => [x.title, x.titleEn].filter(Boolean).map((t) => x.type + t.toLowerCase())),
      ),
      rows = [],
      n = { done: 0, now: 0, want: 0, quit: 0 },
      kinds = { book: 0, film: 0, series: 0 };
    let dup = 0;
    for (const r of d) {
      const g = (k) => {
          const v = (r[at(k)] || '').trim();
          return own ? v.replace(/^'(?=[=+@-])/, '') : v;
        },
        type = { Film: 'film', Series: 'series' }[g('Type')] || 'book',
        book = type === 'book';
      let title = g('Title');
      if (!title) continue;
      const m = title.match(/^(.*?)\s*\(([^()]*#[^()]*)\)$/);
      if (m) title = m[1];
      if (have.has(type + title.toLowerCase())) {
        dup++;
        continue;
      }
      have.add(type + title.toLowerCase());
      const dt = (s) => (/^\d{4}\/\d\d\/\d\d$/.test(s) ? s.replace(/\//g, '-') : ''),
        s = g('Exclusive Shelf'),
        rt = Math.min(5, Math.round((+(g('Stapel Rating') || g('My Rating')).replace(',', '.') || 0) * 4) / 4),
        fin = dt(g('Date Read')),
        status =
          s === 'read'
            ? 'done'
            : s === 'currently-reading'
              ? 'now'
              : s === 'to-read'
                ? 'want'
                : s === 'did-not-finish'
                  ? 'quit'
                  : rt || fin
                    ? 'done'
                    : 'want';
      n[status]++;
      kinds[type]++;
      const id = /^\d+$/.test(g('Book Id')) ? 'gr' + g('Book Id') : nid();
      rows.push([
        id,
        strip2({
          type,
          title,
          titleEn: g('Original Title') || undefined,
          author: g('Author').replace(/\s+/g, ' '),
          year: num(g('Original Publication Year') || g('Year Published'), 2101),
          pages: num(g('Number of Pages'), 20000),
          genre: g('Genre'),
          status,
          rating: rt,
          format: !book ? undefined : /audio|audible/i.test(g('Binding')) ? 'audio' : 'read',
          lang: /^(de|en)$/.test(g('Language')) ? g('Language') : undefined,
          started: dt(g('Date Started')) || undefined,
          quit: status === 'quit' ? dt(g('Date Stopped')) || undefined : undefined,
          tmdb: (!book && num(g('TMDB Id'), 1e9)) || undefined,
          hidden: g('Hidden') === 'yes' || undefined,
          got: (book && +g('Owned Copies') > 0) || undefined,
          finished: status === 'done' ? fin : '',
          added: dt(g('Date Added')) || today(),
          note:
            (own
              ? g('My Review')
              : g('My Review')
                  .replace(/<br\s*\/?>/gi, '\n')
                  .replace(/<[^>]+>/g, '')) || undefined,
          /* nur aus der eigenen Historie. „My Review“ von Goodreads bleibt immer private Notiz. */
          rev: own && at('Short Review') >= 0 ? rvOwn({ t: g('Short Review'), s: g('Short Review Spoiler') === 'yes' }) : undefined,
          series: m ? m[2] : undefined,
          isbn: (g('ISBN13') || g('ISBN')).replace(/[^\dX]/g, '') || undefined,
          pos: status === 'now' ? 0 : undefined,
        }),
      ]);
    }
    return {
      rows,
      text: rows.length
        ? `${KS.filter((k) => kinds[k])
            .map((k) => `${nf(kinds[k])} ${kn(k, kinds[k])}`)
            .join(
              ', ',
            )} gefunden: ${n.done} ${own ? 'beendet' : 'gelesen'}, ${n.now} aktuell, ${n.want} gemerkt${n.quit ? `, ${n.quit} abgebrochen` : ''}.${dup ? ` ${dup} hast du schon.` : ''}`
        : `Nichts Neues in der Datei.${dup ? ` Alle ${dup} ${own ? 'Titel' : 'Bücher'} hast du schon.` : ''}`,
    };
  }

  /* Start */
  try {
    weg = JSON.parse(sessionStorage.getItem('stapel-weg')) || [];
  } catch {}
  if (weg[history.state?.i]?.r === route()) wegAt = history.state.i;
  else {
    weg = [];
    wegSet([]);
  }
  addEventListener('popstate', wegPop);
  addEventListener('hashchange', () => {
    if (history.state?.i == null) wegNeu();
    move();
  });
  /* iPhone: Vorwärtswischen gibt es in Apps nicht. iOS bietet es an, sobald man einmal zurückgegangen ist. Nur dann liegt am rechten
     Rand ein 20 Punkte breiter Streifen, der die Geste schluckt. Tippen und Scrollen reicht er weiter. Zurückwischen bleibt unberührt. */
  if (/iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) {
    const e = document.createElement('div');
    e.id = 'fw';
    e.hidden = true;
    document.body.append(e);
    let t0 = null,
      glide = 0;
    const note = () => (e.hidden = !(window.navigation ? navigation.canGoForward : wegAt < weg.length - 1)),
      stop = () => cancelAnimationFrame(glide);
    note();
    addEventListener('weg', note);
    addEventListener('touchstart', stop, { passive: true });
    e.addEventListener(
      'touchstart',
      (ev) => {
        ev.preventDefault();
        const q = ev.touches[0];
        t0 = ev.touches.length > 1 ? null : { x: q.clientX, y: q.clientY, l: q.clientY, v: 0, t: performance.now(), far: false };
      },
      { passive: false },
    );
    e.addEventListener(
      'touchmove',
      (ev) => {
        if (!t0) return;
        const y = ev.touches[0].clientY,
          n = performance.now();
        t0.far ||= Math.hypot(ev.touches[0].clientX - t0.x, y - t0.y) > 8;
        if (!t0.far) return;
        scrollBy(0, t0.l - y);
        t0.v = 0.6 * ((t0.l - y) / Math.max(1, n - t0.t)) + 0.4 * t0.v;
        t0.l = y;
        t0.t = n;
      },
      { passive: true },
    );
    e.addEventListener('touchend', () => {
      const q = t0;
      t0 = null;
      if (!q) return;
      if (!q.far) {
        e.hidden = true;
        const b = document.elementFromPoint(q.x, q.y);
        e.hidden = false;
        return void b?.click();
      }
      let v = performance.now() - q.t > 60 ? 0 : q.v,
        n = performance.now();
      const run = (m) => {
        scrollBy(0, v * (m - n));
        v *= 0.998 ** (m - n);
        n = m;
        if (Math.abs(v) > 0.02) glide = requestAnimationFrame(run);
      };
      if (v) glide = requestAnimationFrame(run);
    });
  }
  let rz,
    rw = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === rw) return;
    rw = innerWidth;
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (route() === 'regal' && look() !== 'cover') soft();
    }, 200);
  });
  /* Cover, die nicht geladen haben, bis zu dreimal noch einmal versuchen. Danach sucht faster() ein anderes. */
  const tries = new Map(),
    lost = new Set();
  function again(c, u) {
    const n = (tries.get(u) || 0) + 1;
    if (n > 3) {
      lost.add(u);
      return;
    }
    tries.set(u, n);
    setTimeout(
      () => {
        if (!c.isConnected || c.querySelector('img')) return;
        c.insertAdjacentHTML('beforeend', HTML(image(u)));
        c.classList.add('pic');
      },
      [2000, 8000, 30000][n - 1],
    );
  }
  addEventListener('online', () => {
    tries.clear();
    lost.clear();
    drawn = '';
    soft();
  });
  /* fehlende Bilder: das gezeichnete Cover darunter bleibt stehen. Am Dokument, weil Fenster von unten nicht in #app liegen. */
  document.addEventListener(
    'error',
    (e) => {
      if (e.target.tagName === 'IMG') {
        if (e.target.classList.contains('big')) return e.target.remove();
        const c = e.target.closest('.cv');
        bare(c);
        const sc = e.target.closest('.scn');
        if (sc) sc.outerHTML = HTML(scene({ ...curItem().x, back: '' }));
        else {
          const u = e.target.dataset.u || e.target.getAttribute('src');
          if (e.target.dataset.u) leseBild.delete(u);
          e.target.remove();
          if (c) again(c, u);
        }
      }
    },
    true,
  );
  document.addEventListener(
    'load',
    (e) => {
      if (e.target.tagName === 'IMG') {
        const leer = Api.isGoogle(e.target.src) && e.target.classList.contains('big') && e.target.naturalWidth / e.target.naturalHeight > 0.766 && e.target.naturalWidth / e.target.naturalHeight < 0.7675;
        if (e.target.naturalWidth < 10 || leer) {
          if (e.target.classList.contains('big')) return e.target.remove();
          bare(e.target.closest('.cv'));
          e.target.remove();
        } else {
          if (!e.target.dataset.u) seen.add(e.target.getAttribute('src'));
          e.target.classList.add('ok');
        }
      }
    },
    true,
  );
  const authErr = (e) => {
    const m = e.message || '',
      c = e.code || '';
    if (/not.?authorized|error sending|smtp/i.test(m + c))
      return 'Stapel kann an diese Adresse noch keine Mails schicken. Melde dich bei der Person, die dich eingeladen hat.';
    if (/otp|token/i.test(m + c)) return 'Der Code stimmt nicht oder ist abgelaufen. Fordere einen neuen an.';
    if (/rate.?limit|only request this|security purposes|429/i.test(m + c)) return 'Zu viele Versuche. Warte ein paar Minuten.';
    if (/reauth|session.?(missing|not)/i.test(m + c)) return 'Melde dich einmal ab und wieder an, dann klappt es.';
    if (/weak_password/.test(c)) return 'Das Passwort ist zu kurz oder zu einfach.';
    return /provider.*disabled|logins are disabled|signups are disabled/i.test(m)
      ? 'In Supabase ist die Anmeldung per E-Mail ausgeschaltet. Schalte sie unter Authentication, Sign In / Providers, Email ein.'
      : /signups? not allowed/i.test(m)
        ? 'Neue Konten sind in Supabase gerade ausgeschaltet.'
        : /already|registered|exists/i.test(e.message)
          ? 'Zu dieser E-Mail gibt es schon ein Konto. Melde dich an.'
          : /invalid.*credentials/i.test(e.message)
            ? 'E-Mail oder Passwort stimmt nicht.'
            : /confirm/i.test(e.message)
              ? 'Bestätige zuerst die E-Mail, die wir dir geschickt haben.'
              : /password/i.test(e.message)
                ? 'Das Passwort ist zu kurz oder zu einfach.'
                : /rate|429/i.test(e.message)
                  ? 'Zu viele Versuche. Warte einen Moment.'
                  : /fetch|network|load failed/i.test(m)
                    ? 'Keine Verbindung. Prüfe dein Internet und versuch es noch einmal.'
                    : 'Das hat nicht geklappt. Meldung von Supabase: ' + (m || 'keine');
  };
  /* Passwort vergessen: erst der Code per Mail, dann das neue Passwort. Ohne Link, weil der in Safari statt in der App landet. */
  async function pwStep(fn, done) {
    S.busy.auth = 1;
    S.err.auth = '';
    const b = $('.login .btn');
    b.disabled = true;
    b.textContent = TX('Einen Moment');
    try {
      await fn();
      delete S.busy.auth;
      done();
    } catch (e) {
      delete S.busy.auth;
      const v = [...app.querySelectorAll('input[id]')].map((i) => [i.id, i.value]);
      S.err.auth = authErr(e);
      render();
      for (const [id, x] of v) if ($('#' + id)) $('#' + id).value = x;
    }
  }
  const forgot = (mail) => {
    S.pwm = mail;
    pwStep(
      () => Store.resetMail(mail),
      () => {
        S.auth = 'code';
        render();
        $('#p-code')?.focus();
      },
    );
  };
  const renewPw = (pw, code) =>
    pwStep(
      () => (code ? Store.resetPw(S.pwm, code, pw) : Store.newPw(pw)),
      () => {
        Store.recovered();
        S.auth = 'in';
        S.view = null;
        S.ready = true;
        cur = null;
        afterLogin();
        toast('Passwort geändert');
      },
    );
  async function login(mail, pw, name) {
    S.busy.auth = 1;
    S.err.auth = '';
    const b = $('#lf .btn');
    b.disabled = true;
    b.textContent = TX('Einen Moment');
    try {
      const ok =
        S.auth === 'up' ? await Store.signUp(mail, pw, name || mail.split('@')[0]) : (await Store.signIn(mail, pw), true);
      delete S.busy.auth;
      if (S.auth === 'up')
        try {
          localStorage.setItem('stapel-neu', '1');
        } catch {}
      if (!ok) {
        S.auth = 'in';
        S.err.auth = 'Fast fertig: Bestätige die E-Mail, die wir dir geschickt haben, und melde dich dann an.';
        render();
        return;
      }
      S.view = isNew() ? 'start' : null;
      S.ready = true;
      cur = null;
      newsSeen();
      afterLogin();
    } catch (e) {
      delete S.busy.auth;
      S.err.auth = authErr(e);
      render();
      if ($('#l-mail')) $('#l-mail').value = mail;
      if ($('#l-name')) $('#l-name').value = name || '';
    }
  }
  async function afterLogin() {
    /* Texte der Freunde kommen gleich nach. Das eigene Feld steht schon da, sonst rutscht die Seite beim Laden. */
    try {
      if (!S.rvs && Store.user && localStorage.getItem('stapel-kann-rv') === Store.user.id) S.rvs = [];
    } catch {}
    frRead();
    render();
    Store.profile()
      .then((n) => {
        S.name = n;
        if (/^m(ehr|-)/.test(route())) soft();
      })
      .catch(() => {});
    loadRecs();
    loadFb();
    Store.supporter()
      .then((v) => {
        if (v === S.sup) return;
        S.sup = v;
        soft();
      })
      .catch(() => {});
    /* für den Punkt bei neuen Herzen, erst wenn der Start durch ist */
    setTimeout(frAhead, S.friends ? 3000 : 900);
    relayOn();
    firstTour();
    await takeInvite();
    firstTour();
  }
  /* iPhone: Zwischenstelle für Apple einschalten, sobald sie antwortet. Die Probe ist gemerkt und kostet Apple nichts. */
  let relayAt = 0;
  async function relayOn() {
    if (!Api.needRelay || Api.apple || !Store.cloud || !Store.user || Date.now() < relayAt) return;
    relayAt = Date.now() + 6e5;
    try {
      await Store.apple('roman', 1);
      Api.setRelay(Store.apple, Store.appleNew);
      if (route() === 'entdecken') soft();
    } catch {}
  }
  setInterval(() => {
    if (!document.hidden && S.ready) relayOn();
  }, 3e4);
  function takeData(d) {
    if (d.signedOut) {
      reset();
      S.view = 'login';
      render();
      return;
    }
    if (d.recovery) return;
    S.items = d.items;
    S.offline = d.offline;
    const m = (k) => Store.meta(k);
    if (m('goals')?.years) S.goals = m('goals').years;
    const rc = m('recs');
    if (rc) for (const k of KS) if (rc[k] && !S.recs[k]) S.recs[k] = rc[k];
    S.ready = true;
    picRead();
    soft();
  }
  Store.full = () => toast('Der Speicher auf diesem Gerät ist voll.');
  async function boot() {
    try {
      localStorage.removeItem('regal-demo');
      const l = localStorage.getItem('regal-look');
      if (/^(cover|spine|list)$/.test(l)) S.look = l;
      if (l === 'stack') S.look = 'list';
      const lw = localStorage.getItem('regal-lookw');
      S.lookw = /^(stapel|cover|list)$/.test(lw) ? lw : S.look === 'list' ? 'list' : 'cover';
      /* ab Update 46 steht bei allen einmal das Regal vorn, auch wenn vorher Kacheln oder Liste gewählt waren.
         Der Merkzettel behält seine Ansicht. Wer danach umstellt, behält seine Wahl. */
      if (!localStorage.getItem('regal-look46')) {
        localStorage.setItem('regal-look46', '1');
        localStorage.setItem('regal-lookw', S.lookw);
        localStorage.setItem('regal-look', (S.look = 'spine'));
        localStorage.removeItem('regal-flook');
      }
      /* ab Update 74 liegt der Merkzettel bei allen einmal als Stapel da */
      if (!localStorage.getItem('regal-look74')) {
        localStorage.setItem('regal-look74', '1');
        localStorage.setItem('regal-lookw', (S.lookw = 'stapel'));
      }
      if (localStorage.getItem('regal-flook') === 'cover') S.flook = 'cover';
      if (/^(list|scene)$/.test(localStorage.getItem('regal-look2'))) S.look2 = 'list';
      pendingInvite = localStorage.getItem('stapel-inv') || '';
      if (pendingInvite) S.auth = 'up';
    } catch {}
    const inv = /^#einladung-([\w-]{10,80})$/.exec(location.hash);
    if (inv) {
      keepInvite(inv[1]);
      S.auth = 'up';
      hier('regal');
    }
    if (await Store.init(takeData)) {
      S.ready = true;
      if (Store.recovery) {
        S.view = 'login';
        S.auth = 'link';
        render();
        return;
      }
      if (isNew()) {
        S.view = 'start';
        newsSeen();
      }
      afterLogin0();
      setTimeout(whatsNew, 900);
    } else {
      S.view = 'login';
      render();
    }
  }
  /* Doppeltippen irgendwo in eine Eingabezeile markiert alles darin. Mehrzeilige Felder bleiben beim einzelnen Wort,
     sonst wäre eine lange Notiz mit dem nächsten Buchstaben weg. */
  const lineOf = (t) => (t?.matches?.('input:not([type]),input[type=text],input[type=search],input[type=email],input[type=password],input[type=url],input[type=tel]') && t.value ? t : null);
  const markAll = (e) => {
    if (document.activeElement !== e) e.focus({ preventScroll: true });
    e.select();
  };
  let tap2 = null;
  document.addEventListener(
    'touchend',
    (ev) => {
      const e = lineOf(ev.target),
        p = ev.changedTouches[0],
        now = performance.now();
      if (!e || ev.touches.length) return (tap2 = null);
      if (tap2 && tap2.e === e && now - tap2.at < 400 && Math.hypot(p.clientX - tap2.x, p.clientY - tap2.y) < 40) {
        tap2 = null;
        /* nach der eigenen Auswahl des Handys, die sonst nur das Wort markiert */
        setTimeout(() => markAll(e), 30);
        setTimeout(() => document.activeElement === e && e.selectionEnd - e.selectionStart < e.value.length && markAll(e), 180);
      } else tap2 = { e, at: now, x: p.clientX, y: p.clientY };
    },
    { passive: true },
  );
  document.addEventListener('dblclick', (ev) => {
    const e = lineOf(ev.target);
    if (e) markAll(e);
  });
  /* kein Zoomen: Safari beachtet dafür nur diese Gesten */
  for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, (e) => e.preventDefault(), { passive: false });
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

  /* Cover aller eigenen Titel im Hintergrund auf dem Gerät ablegen, dann sind sie überall sofort da */
  const warmed = new Map();
  let warming = false;
  async function warm() {
    if (
      warming ||
      none() ||
      !S.ready ||
      document.hidden ||
      !navigator.serviceWorker?.controller ||
      navigator.connection?.saveData
    )
      return;
    warming = true;
    try {
      const c = await caches.open('stapel-bilder-v1'),
        rest = list()
          .sort((a, b) => (b.finished || b.added || '').localeCompare(a.finished || a.added || ''))
          .map(picOf)
          .filter((u) => u && cors(u) && !((warmed.get(u) || 0) > 2));
      const next = async () => {
        for (let u; !document.hidden && (u = rest.shift());) {
          /* 3 heißt fertig, darunter zählt es die Fehlversuche. Sichtbare Cover haben Vorrang. */
          while (moving() || [...app.querySelectorAll('.cv img')].some((i) => !i.complete))
            await new Promise((r) => setTimeout(r, 700));
          const ok =
            (await c.match(u)) ||
            (await fetch(u, { priority: 'low' })
              .then((r) => r.ok)
              .catch(() => false));
          warmed.set(u, ok ? 3 : (warmed.get(u) || 0) + 1);
        }
      };
      await Promise.all([next(), next()]);
    } catch {}
    warming = false;
  }
  /* Cover nach und nach verbessern: Bilder von Apple werden durch Google Books oder Open Library ersetzt, langsame Scans von
     Open Library durch Google, fehlende gesucht. Das gerade geöffnete Buch kommt zuerst dran. Merker gc: 1 gesucht, 2 vergeblich.
     ac: 1 hält ältere Fassungen auf anderen Geräten davon ab, wieder das Bild von Apple zu holen. */
  let swapAt = 0;
  const openId = () => (/^t-/.test(route()) ? route().slice(2) : ''),
    pick = (l) => l.find((y) => y.id === openId()) || l[0];
  async function faster() {
    if (none() || !S.ready || document.hidden || S.imp || S.busy.gen || S.busy.add || Date.now() < swapAt || moving() || D) return;
    const gone = (y) => !y.img || lost.has(y.img),
      open = list().filter((y) => y.type === 'book' && y.author && y.title && !S.auto['g' + y.id]),
      shop = open.filter((y) => Api.isShop(rawPic(y))),
      rest = open.filter(
        (y) => !y.cover && (gone(y) ? !(y.gc > 1) || lost.has(y.img) : !y.gc && y.lang !== 'en' && /covers\.openlibrary\.org/.test(y.img)),
      );
    const x = pick(shop.concat(rest));
    if (!x) return;
    swapAt = Date.now() + 6e4;
    S.auto['g' + x.id] = 1;
    const put = (p) => {
      const c0 = S.items[x.id];
      if (!c0 || rawPic(c0) !== rawPic(x)) return;
      patchId(x.id, false, p);
      if (p.img) {
        if (S.items[x.id].toneOf !== p.img) paint(x.id);
        soft();
      }
    };
    try {
      if (Api.isShop(rawPic(x)) || (Api.picKey(x) && !lost.has(x.img))) {
        const u = await Api.pic(x);
        /* die Farbe des Buchrückens bleibt, es ist dasselbe Buch */
        if (u) put({ img: u, cover: undefined, enCover: undefined, ac: 1, gc: 1, ...(x.tone && x.img ? { toneOf: u } : {}) });
        else if (!x.img && !x.cover) put({ gc: 2 });
      } else {
        const l = (await Api.covers(x, true)).filter((u) => !lost.has(u)),
          u = gone(x) ? l[0] : l.find((u) => Api.isGoogle(u) && /zoom=2/.test(u));
        put(u ? { img: u, enCover: undefined, ac: 1, gc: 1 } : { gc: x.img ? 1 : 2 });
      }
      swapAt = Date.now() + 1200;
    } catch {
      delete S.auto['g' + x.id];
      swapAt = Date.now() + 45000;
    }
  }
  /* Farben für Buchrücken nachtragen */
  let toneAt = 0,
    rkOffen = 0;
  const rkZeit = [];
  function tones() {
    if (none() || !S.ready || document.hidden || S.imp || moving() || D || rkOffen > 3) return;
    if (Date.now() < toneAt) return void (rkOffen || rkFrei());
    const z = canPix(),
      l = list().filter((y) => {
        if (y.type !== 'book' || S.auto['t' + y.id]) return false;
        const u = picOf(y);
        return u && (y.toneOf !== u || !y.rk) && (z || !Api.isGoogle(u));
      }),
      /* was im Regal steht, zuerst */
      x = l.filter((y) => y.status === 'done').sort((a, b) => String(b.finished || '').localeCompare(String(a.finished || '')))[0] || l[0];
    if (!x) {
      if (rkOffen) return;
      toneAt = Date.now() + 3000;
      return rkFrei();
    }
    /* zügig hintereinander, aber nur 24 je Minute: Die Zwischenstelle erlaubt 30. In der App holt das iPhone die Bilder selbst. */
    const t = Date.now();
    while (rkZeit.length && t - rkZeit[0] > 61000) rkZeit.shift();
    if (z && !self.STAPEL_BILD && rkZeit.length >= 24) return void (toneAt = rkZeit[0] + 61000);
    rkZeit.push(t);
    S.auto['t' + x.id] = 1;
    paint(x.id);
  }
  setInterval(tones, 350);
  /* Titel, die nicht deutsch aussehen, einmal nachschlagen: deutscher Titel groß, englischer klein darunter */
  const GERMAN =
    /[äöüß]|(^|\s)(der|die|das|den|dem|des|ein|eine|einer|und|im|am|vom|zum|zur|von|für|mit|wie|auf|aus|ist|nicht|ich|wir|wenn)(\s|$)/i;
  let titleAt = 0;
  const looking = new Set();
  async function title1(x) {
    looking.add(x.id);
    try {
      const f = await Api.deTitle(x),
        c0 = S.items[x.id];
      if (c0 && c0.title === x.title) {
        /* mit dem deutschen Titel noch einmal nach dem deutschen Cover suchen */
        patchId(x.id, false, f ? { ...f, dt: 1, ac: undefined, gc: undefined, tc: undefined } : { dt: 1 });
        if (f) soft();
        if (f && x.id === openId()) faster();
      }
    } catch {
      titleAt = Date.now() + 6e4;
    }
    looking.delete(x.id);
  }
  function titles() {
    if (none() || !S.ready || document.hidden || S.imp || S.busy.gen || S.busy.add || S.edit || Date.now() < titleAt || moving())
      return;
    /* einmalig: Klassiker, die beim Import falsch eingeordnet wurden */
    for (const y of list())
      if (y.type === 'book' && !y.gx && y.genre !== 'Klassiker' && Api.classic(y.genre, y.year))
        patchId(y.id, false, { genre: 'Klassiker', gx: 1 });
    const l = list().filter((y) => y.type === 'book' && !y.dt && y.author && !looking.has(y.id) && !GERMAN.test(y.title));
    l.sort((a, b) => (b.id === openId()) - (a.id === openId()));
    /* drei gleichzeitig, das geöffnete Buch sofort */
    for (const y of l.slice(0, Math.max(0, 3 - looking.size) || (l[0]?.id === openId() ? 1 : 0))) title1(y);
  }
  setInterval(titles, 1500);
  setTimeout(warm, 2500);
  setInterval(warm, 30000);
  setInterval(faster, 1500);

  /* Fehlende Inhaltstexte. Apple hat die besten. Am iPhone ohne Zwischenstelle wird nur das geöffnete Buch
     nachgeschlagen, sonst nach und nach jedes. Merker tc: 1 ohne Apple geprüft, 2 mit Apple. */
  let textAt = 0,
    textBg = 0;
  async function texts() {
    if (
      none() ||
      !S.ready ||
      document.hidden ||
      S.imp ||
      S.busy.gen ||
      S.busy.add ||
      S.edit ||
      S.txt ||
      Date.now() < textAt ||
      moving()
    )
      return;
    /* gk: Schlüssel für Google Books ist da, tg: Buch damit schon gefragt */
    const lv = Api.apple ? 2 : 1,
      gk = !!Api.keys.google,
      o = openId(),
      l = list().filter(
        (y) => y.author && ((y.tc || 0) < lv || (gk && !y.tg && !y.summary)) && thin(y) && (y.dt || GERMAN.test(y.title)) && !S.busy['sum' + y.id],
      );
    const x = l.find((y) => y.id === o && y.full) || (Api.apple && Date.now() > textBg ? l.find((y) => y.id !== o) : null);
    if (!x) return;
    textBg = Date.now() + (Api.viaRelay ? 2e4 : 8000);
    S.txt = x.id;
    if (x.id === o && (!x.summary || foreign(x))) soft();
    try {
      const { again, gaus, summary, sumSrc, ...p } = await Api.text(x),
        c0 = S.items[x.id];
      if (c0 && c0.title === x.title && thin(c0)) {
        const q = { ...p, tc: again ? 1 : lv, ...(gk && !gaus && !c0.summary ? { tg: 1 } : {}) };
        if (summary && (!c0.summary || foreign(c0) || !/^Wikipedia/.test(sumSrc.name))) Object.assign(q, { summary, sumSrc });
        else if (foreign(c0)) q.summary = q.sumSrc = undefined;
        patchId(x.id, false, q);
      }
      if (again) textAt = Date.now() + 3e5;
      /* Google antwortet nicht oder das Tageskontingent ist leer: in einer Stunde wieder */
      if (gaus) textAt = Date.now() + 36e5;
    } catch (e) {
      if (e?.gda && S.items[x.id]) patchId(x.id, false, { tg: 1 });
      textAt = Date.now() + 6e4;
    }
    S.txt = '';
    if (x.id === openId()) soft();
  }
  setInterval(texts, 1500);
  /* Fehlende Seitenzahlen nachholen, das geöffnete Buch zuerst, sonst eins alle zwölf Sekunden. Merker sz: einmal gesucht.
     Hörbücher aus Goodreads tragen manchmal Stunden als Seitenzahl, auch die werden ersetzt. */
  let pageAt = Date.now() + 9000;
  setInterval(async () => {
    if (none() || !S.ready || document.hidden || !Store.fresh || S.imp || S.busy.gen || S.busy.add || S.edit || moving() || D) return;
    const o = openId(),
      l = list().filter((y) => y.type === 'book' && !pgs(y) && !y.sz && y.author && y.title && y.status !== 'want'),
      x = l.find((y) => y.id === o) || (Date.now() > pageAt ? l[0] : null);
    if (!x || S.auto['z' + x.id]) return;
    S.auto['z' + x.id] = 1;
    pageAt = Date.now() + 12000;
    try {
      const n = await Api.pages(x),
        c0 = S.items[x.id];
      if (!c0 || pgs(c0) || c0.title !== x.title) return;
      patchId(x.id, false, n ? { pages: n, sz: 1 } : { sz: 1 });
      if (n) soft();
    } catch {
      pageAt = Date.now() + 6e4;
      delete S.auto['z' + x.id];
    }
  }, 2500);
  /* Fehlendes Genre nachholen: das geöffnete Buch zuerst, dann Gelesenes, eins alle zwanzig Sekunden. Merker gn: einmal gesucht.
     Statistik und „Neu für dich“ hängen daran. Wer das Genre selbst leer gelassen hat (gx), bleibt unberührt. */
  let genAt = Date.now() + 15000;
  setInterval(async () => {
    if (none() || !S.ready || document.hidden || !Store.fresh || S.imp || S.busy.gen || S.busy.add || S.edit || moving() || D) return;
    const o = openId(),
      l = list()
        .filter((y) => (y.genre ? gVague(y) : y.type === 'book' && !y.gn && !y.gx) && y.author && y.title && !S.auto['ge' + y.id])
        .sort((a, b) => !!a.genre - !!b.genre),
      x = l.find((y) => y.id === o) || (Date.now() > genAt ? l.find((y) => y.status === 'done') || l[0] : null);
    if (!x) return;
    S.auto['ge' + x.id] = 1;
    genAt = Date.now() + 20000;
    try {
      const g = await Api.genreFor(x),
        c0 = S.items[x.id];
      if (!c0 || c0.gx || c0.genre !== x.genre || c0.title !== x.title) return;
      patchId(x.id, false, g ? { genre: g, gn: 2, ...(g !== x.genre && x.type === 'book' ? { sq: undefined } : {}) } : { gn: 2 });
      if (g) soft();
    } catch {
      genAt = Date.now() + 9e4;
      delete S.auto['ge' + x.id];
    }
  }, 3000);
  /* Bis Update 44 stand der Fortschritt bei Hörbüchern in Minuten, jetzt wie bei Büchern in Seiten. Merker ap: schon umgerechnet. */
  setInterval(() => {
    if (!S.ready || !Store.fresh) return;
    for (const y of list())
      if (y.format === 'audio' && y.pos && !y.ap)
        patchId(y.id, false, { ap: 1, pos: Math.min(pgs(y) || 100, Math.round((y.pos / (y.minutes || 100)) * (pgs(y) || 100))) });
  }, 3000);
  /* Merkzettel für Filme und Serien: Streamingdaten etwa einmal pro Woche auffrischen, ein Titel nach dem anderen.
     Titel ohne Daten zuerst, dann die ältesten. */
  let streamAt = Date.now() + 5000;
  async function streams() {
    if (
      none() ||
      !S.ready ||
      document.hidden ||
      S.imp ||
      S.busy.gen ||
      S.busy.add ||
      S.edit ||
      !Api.keys.tmdb ||
      Date.now() < streamAt ||
      moving()
    )
      return;
    const age = (x) => (x.watch?.v ? new Date(x.watch.at).getTime() || 0 : x.watch ? 1 : 0),
      x = list()
        .filter((y) => y.type !== 'book' && y.status === 'want' && !S.busy['sum' + y.id] && Date.now() - age(y) > 7 * 864e5)
        .sort((a, b) => age(a) - age(b))[0];
    if (!x) {
      streamAt = Date.now() + 6e4;
      return;
    }
    streamAt = Date.now() + 6e4;
    try {
      const p = await Api.streams(x);
      if (S.items[x.id]) patchId(x.id, false, p);
      streamAt = Date.now() + 2500;
      if (route() === 'regal' && wfOn() && S.wf !== 'all') soft();
    } catch {
      streamAt = Date.now() + 3e5;
    }
  }
  setInterval(streams, 1000);
  /* Ähnliche Titel zu den eigenen Titeln vorbereiten, damit „Für dich“ schnell und treffend ist. Einer alle 40 Sekunden, unter „Entdecken“ alle 15. */
  let likeAt = Date.now() + 4e4;
  setInterval(async () => {
    if (
      none() ||
      !S.ready ||
      document.hidden ||
      S.imp ||
      S.edit ||
      S.txt ||
      Object.keys(S.busy).length ||
      Date.now() < likeAt ||
      moving()
    )
      return;
    const x = KS.filter((k) => k === 'book' || Api.keys.tmdb)
      .sort((a, b) => (b === S.kind) - (a === S.kind))
      .flatMap(saatOffen)
      .find((y) => y.full && !S.auto['s' + y.id]);
    likeAt = Date.now() + (route() === 'entdecken' ? 15e3 : 4e4);
    if (!x) return;
    S.auto['s' + x.id] = 1;
    try {
      keepSim(x, await simOf(x));
    } catch {
      likeAt = Date.now() + 3e5;
    }
  }, 5000);
  /* Neu für dich: ein Autor, Regisseur oder eine Serie nach dem anderen, jeder etwa einmal pro Woche */
  let newsAt = Date.now() + 12000;
  let newsRun = false;
  setInterval(async () => {
    if (newsRun || none() || !S.ready || document.hidden || S.imp || S.edit || S.busy.gen || S.busy.add || Date.now() < newsAt || moving())
      return;
    const see = route() === 'entdecken' && S.disc === 'me',
      ks = [S.kind, ...KS.filter((k) => k !== S.kind)].filter((k) => (k === 'book' || Api.keys.tmdb));
    let e, k;
    for (k of ks) if ((e = newsDue(k).find((q) => !S.auto['n' + q.key]))) break;
    newsAt = Date.now() + (e ? 6e4 : 3e4);
    if (!e) return;
    S.auto['n' + e.key] = 1;
    newsRun = true;
    try {
      if (k === 'book' && !e.genre) {
        const es = [e, ...newsDue(k).filter((q) => !q.genre && q !== e && q.key !== e.key && !S.auto['n' + q.key] && !q.comics === !e.comics)].slice(0, 12);
        for (const q of es) S.auto['n' + q.key] = 1;
        const l = await Api.newBooks(es.map((q) => q.name), e.comics),
          m = newsAll();
        for (const q of es) m[q.key] = { at: Date.now(), l: l.filter((y) => y.author === q.name), v: 3 };
        Store.setMeta('neu', { ...m });
        if (l.length && route() === 'entdecken') soft();
        newsAt = Date.now() + 5000;
        newsRun = false;
        return;
      }
      const l = await (e.genre
          ? k === 'book'
            ? Api.newGenre(e.genre, {
                skip: new Set(list().flatMap((x) => (x.type === k && x.author ? [Api.fold(x.author.split(',')[0])] : []))),
              })
            : Api.newScreens(k, e.genre)
          : k === 'film'
            ? Api.newFilms(e.name, e.x)
            : Api.newSeason(e.x)),
        m = { ...newsAll(), [e.key]: { at: Date.now(), l, ...(k === 'book' ? { v: 3 } : {}) } },
        old = Object.keys(m).sort((a, b) => m[a].at - m[b].at);
      while (old.length > 150) delete m[old.shift()];
      Store.setMeta('neu', m);
      if (l.length && route() === 'entdecken') soft();
      newsAt = Date.now() + (k === 'book' ? 5000 : 3000) * (see && k === S.kind ? 1 : 4);
    } catch (err) {
      newsAt = Date.now() + 45000;
    }
    newsRun = false;
  }, 1500);
  /* Große Letterboxd-Importe: beim nächsten Öffnen dort weitermachen, wo die App geschlossen wurde */
  setTimeout(function more() {
    if (!S.ready || none() || S.busy.gen || S.imp) return void setTimeout(more, 2e4);
    if (Api.keys.tmdb && Object.values(S.items).some((x) => x.lb && !x.nf)) A.fill();
  }, 15000);
  /* Empfehlungen: beim Öffnen und sonst alle drei Minuten nachsehen */
  setInterval(() => {
    if (!document.hidden && Date.now() - recAt > 18e4) loadRecs();
    if (!document.hidden && route() === 'freunde' && Date.now() - feedAt > 12e4) loadFeed();
  }, 15000);
  /* Jahreswechsel bei offener App: Statistik, Balken und Jahresziel springen aufs neue Jahr */
  let yearNow = GY();
  const newYear = () => {
    if (document.hidden || yearNow === GY() || S.edit || S.ge) return;
    if (S.year === String(yearNow)) S.year = String(GY());
    yearNow = GY();
    S.gn = '';
    soft();
  };
  setInterval(newYear, 3e4);
  document.addEventListener('visibilitychange', newYear);
  /* App geöffnet: Was in der Mitteilungszentrale steht, ist damit gesehen. Die Erlaubnis kann sich in den Einstellungen geändert haben. */
  if (self.STAPEL_PUSH) {
    const da = () => {
      if (document.hidden) return;
      self.STAPEL_PUSH.leer();
      if (S.ready && Store.user) pushLoad();
    };
    document.addEventListener('visibilitychange', da);
    /* nach dem Start, nach einer neuen Anmeldung und für ein Ziel, das beim Start schon feststeht */
    let wer = '';
    setInterval(() => {
      const u = (S.ready && !S.view && Store.user?.id) || '';
      if (u && u !== wer) {
        wer = u;
        da();
      } else if (!u) wer = '';
      if (u && self.STAPEL_PUSH.ziel) pushZiel();
    }, 700);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && route() === 'freunde' && Date.now() - feedAt > 2e4) loadFeed();
    if (!document.hidden && Date.now() - recAt > 2e4) {
      loadRecs();
      if (S.fb === undefined || S.fb?.owner) loadFb();
    }
  });
  /* Neue Version selbst holen: beim Zurückkommen in die App und alle fünf Minuten nachsehen.
     Neu geladen wird nur, wenn gerade nichts eingegeben, gesucht oder importiert wird. */
  let fresh = '',
    touched = Date.now();
  const calmNow = () => {
    const e = document.activeElement,
      typing = e && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName);
    const filled = S.view === 'login' && [...app.querySelectorAll('input')].some((i) => i.value);
    return (
      !typing &&
      !filled &&
      !S.edit &&
      !S.zq &&
      !S.ge &&
      !S.del &&
      !S.imp &&
      !S.inv &&
      !$('#sheet') &&
      !$('#tour') &&
      !Object.keys(S.busy).length &&
      !Object.values(S.cd).some((t) => t?.trim()) &&
      !Object.values(S.mjt).some((t) => t?.trim()) &&
      !/^(d-|rueckblick)/.test(route()) &&
      !(route() === 'regal' && S.find)
    );
  };
  async function look4new() {
    try {
      if (!fresh) {
        const r = await fetch('app.js', { cache: 'no-cache' });
        const v = r.ok && /const VERSION = '([^']+)'/.exec(await r.text())?.[1];
        /* jede Version nur einmal versuchen, sonst könnte die App endlos neu laden */
        if (v && v !== VERSION && sessionStorage.getItem('regal-neu') !== v) fresh = v;
      }
      return !!fresh;
    } catch {
      return false;
    }
  }
  async function renew() {
    const v = fresh;
    flush();
    try {
      /* der Service Worker holt alle Dateien auf einmal. Ohne ihn kommen sie einzeln am Zwischenspeicher vorbei. */
      const all = navigator.serviceWorker?.controller && (await fetch('stapel-frisch', { cache: 'reload' }).catch(() => null));
      /* 503: eine Datei fehlte, dann bleibt die alte Version vollständig stehen */
      if (all?.status === 503) return;
      if (!all?.ok) {
        const l = await Promise.all(
          ['./', 'style.css', 'config.js', 'api.js', 'store.js', 'app.js', ...(LG ? ['en.js'] : [])].map((f) => fetch(f, { cache: 'reload' })),
        );
        if (l.some((r) => !r.ok)) return;
      }
      if (!calmNow()) return;
      sessionStorage.setItem('regal-neu', v);
      sessionStorage.setItem('regal-wo', JSON.stringify([route(), scrollY]));
      location.reload();
    } catch {}
  }
  if (location.protocol === 'https:' || location.hostname === '127.0.0.1') {
    for (const t of ['pointerdown', 'keydown', 'wheel', 'touchmove'])
      addEventListener(t, () => (touched = Date.now()), { passive: true });
    document.addEventListener('visibilitychange', async () => {
      if (document.hidden) return;
      setTimeout(whatsNew, 600);
      firstTour();
      const back = Date.now();
      if ((await look4new()) && touched < back && calmNow()) renew();
    });
    /* Der Start kommt aus dem Speicher. Kurz danach nachsehen, und wenn noch niemand etwas angetippt hat, gleich wechseln. */
    const begun = Date.now();
    setTimeout(async () => {
      if (!document.hidden && (await look4new()) && touched <= begun && calmNow()) renew();
    }, 2500);
    let n = 0;
    setInterval(async () => {
      if (document.hidden) return;
      if (++n % 20 === 0) await look4new();
      if (fresh && Date.now() - touched > 20000 && calmNow()) renew();
    }, 15000);
  }
  /* nach dem Neuladen an derselben Stelle weitermachen */
  try {
    const w = JSON.parse(sessionStorage.getItem('regal-wo') || 'null');
    sessionStorage.removeItem('regal-wo');
    if (w) {
      if (w[0] === route()) scr[w[0]] = w[1];
      if (sessionStorage.getItem('regal-neu') === VERSION) setTimeout(() => $('#sheet') || toast('Neue Version geladen'), 1200);
    }
  } catch {}
  const afterLogin0 = () => (Store.cloud ? afterLogin() : render());
  /* „Neu“ gibt es seit Update 39 nicht mehr, dort steht „Freunde“. index.html bleibt so für beide Fassungen gleich,
     style.css blendet den alten Knopf aus, bis er hier getauscht ist. Ohne Konten fällt die Stelle weg. */
  {
    const a = $('nav a[href="#neu"]');
    if (a && Store.cloud) {
      a.innerHTML = ico('people') + HTML('Freunde');
      a.setAttribute('href', '#freunde');
    } else a?.remove();
  }
  /* Erst die Schriften, dann das Regal: Sonst wird es mit einer Ersatzschrift gemessen und springt, sobald die richtigen da sind.
     Sie liegen auf dem Gerät und brauchen nur einen Augenblick, länger als eine halbe Sekunde wartet der Start nicht. */
  Promise.race([rkLoad(), new Promise((ok) => setTimeout(ok, 500))]).then(boot, boot);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
