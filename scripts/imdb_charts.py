"""Berechnet Bestenlisten aus den freien IMDb-Daten und legt sie in Supabase ab.
Nur für den privaten, nicht kommerziellen Gebrauch (https://developer.imdb.com/non-commercial-datasets/).
Braucht die Umgebungsvariablen SUPABASE_URL, SUPABASE_SECRET_KEY und TMDB_KEY."""
import csv, gzip, io, json, os, time, urllib.error, urllib.parse, urllib.request

SRC = os.environ.get('IMDB_SOURCE', 'https://datasets.imdbws.com/')
GENRES = {'Action': 'Action', 'Adventure': 'Abenteuer', 'Animation': 'Animation', 'Comedy': 'Komödie', 'Crime': 'Krimi', 'Documentary': 'Dokumentation', 'Drama': 'Drama',
          'Fantasy': 'Fantasy', 'Horror': 'Horror', 'Music': 'Musik', 'Musical': 'Musik', 'Romance': 'Romanze', 'Sci-Fi': 'Science-Fiction', 'Thriller': 'Thriller',
          'Mystery': 'Thriller', 'War': 'Krieg und Geschichte', 'History': 'Krieg und Geschichte'}
FIRST = ['Animation', 'Dokumentation', 'Horror', 'Science-Fiction', 'Fantasy', 'Krieg und Geschichte']
KINDS = {'movie': ('imdb', 'film', 25000), 'tvSeries': ('imdbs', 'series', 15000), 'tvMiniSeries': ('imdbs', 'series', 15000)}


def rows(name):
    with urllib.request.urlopen(SRC + name, timeout=120) as r, gzip.GzipFile(fileobj=r) as g:
        yield from csv.DictReader(io.TextIOWrapper(g, encoding='utf-8', newline=''), delimiter='\t', quoting=csv.QUOTE_NONE)


def german(imdb_id, kind, key):
    """Deutscher Titel und Plakat über TMDB"""
    long = len(key) > 60
    q = urllib.parse.urlencode({'external_source': 'imdb_id', 'language': 'de-DE', **({} if long else {'api_key': key})})
    req = urllib.request.Request(f'https://api.themoviedb.org/3/find/{imdb_id}?{q}', headers={'Authorization': 'Bearer ' + key} if long else {})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            d = json.load(r)
    except (urllib.error.URLError, TimeoutError):
        return {}
    hit = (d.get('movie_results' if kind == 'film' else 'tv_results') or [None])[0]
    if not hit:
        return {}
    out = {'tmdb': hit['id'], 'de': hit.get('title') or hit.get('name')}
    if hit.get('poster_path'):
        out['img'] = 'https://image.tmdb.org/t/p/w342' + hit['poster_path']
    if hit.get('backdrop_path'):
        out['back'] = 'https://image.tmdb.org/t/p/w780' + hit['backdrop_path']
    return out


def build(key=''):
    ratings = {r['tconst']: (float(r['averageRating']), int(r['numVotes'])) for r in rows('title.ratings.tsv.gz') if int(r['numVotes']) >= 15000}
    found = []
    for t in rows('title.basics.tsv.gz'):
        if t['tconst'] not in ratings or t['titleType'] not in KINDS or t['isAdult'] == '1':
            continue
        chart, kind, need = KINDS[t['titleType']]
        score, votes = ratings[t['tconst']]
        if votes < need:
            continue
        g = list(dict.fromkeys(GENRES[x] for x in t['genres'].split(',') if x in GENRES))
        found.append({'id': t['tconst'], 'chart': chart, 'kind': kind, 'title': t['primaryTitle'], 'year': int(t['startYear']) if t['startYear'].isdigit() else None,
                      'imdb': score, 'genres': g, 'rank': votes / (votes + need) * score + need / (votes + need) * 7.0})
    found.sort(key=lambda x: -x['rank'])
    charts = {}
    for x in found:
        for name, size in [(x['chart'], 100)] + [(f"{x['chart']}|{g}", 40) for g in x['genres']]:
            c = charts.setdefault(name, [])
            if len(c) < size:
                c.append(x)
    info = {}
    if key:
        for x in {x['id']: x for c in charts.values() for x in c}.values():
            info[x['id']] = german(x['id'], x['kind'], key)
            time.sleep(0.03)
    result = {}
    for name, c in charts.items():
        out = []
        for x in c:
            i = info.get(x['id'], {})
            de = i.get('de') or x['title']
            item = {'type': x['kind'], 'title': de, 'titleEn': x['title'] if x['title'].lower() != de.lower() else '', 'author': '', 'year': x['year'], 'imdb': x['imdb'],
                    'genre': next((f for f in FIRST if f in x['genres']), x['genres'][0] if x['genres'] else ''), 'tmdb': i.get('tmdb'), 'img': i.get('img'), 'back': i.get('back')}
            out.append({k: v for k, v in item.items() if v is not None})
        result[name] = {'list': out}
    return result


def upload(charts, url, secret):
    body = json.dumps([{'id': k, 'data': v, 'updated_at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())} for k, v in charts.items()]).encode()
    req = urllib.request.Request(url.rstrip('/') + '/rest/v1/charts?on_conflict=id', data=body, method='POST',
                                 headers={'apikey': secret, 'Content-Type': 'application/json', 'Prefer': 'resolution=merge-duplicates,return=minimal'})
    with urllib.request.urlopen(req, timeout=60) as r:
        print('Gespeichert:', r.status, len(charts), 'Listen')


if __name__ == '__main__':
    upload(build(os.environ.get('TMDB_KEY', '')), os.environ['SUPABASE_URL'], os.environ['SUPABASE_SECRET_KEY'])
