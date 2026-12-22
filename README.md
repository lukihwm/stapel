# Stapel

Deine Bücher, Filme und Serien an einem Ort. Die App läuft im Browser und lässt sich wie eine normale App auf den Homescreen legen.

## Sofort ausprobieren (ohne Konto)

Doppelklick auf `index.html`. Bücher, Cover und Reihen funktionieren direkt. Deine Daten liegen dann nur in diesem Browser. Filme und Serien brauchen den Schlüssel aus Schritt 1, den du zum Testen in `config.js` bei `tmdb` eintragen kannst.

## Einrichten

### 1. TMDB (Filme und Serien)
1. Auf themoviedb.org ein kostenloses Konto anlegen.
2. In den Kontoeinstellungen unter „API“ einen Schlüssel beantragen, Art: Developer, privat und nicht kommerziell.
3. Den „API Key“ kopieren.

### 2. Supabase (Anmeldung, Abgleich, Freunde)
1. Auf supabase.com ein kostenloses Konto und ein neues Projekt anlegen, Region Frankfurt.
2. Links „SQL Editor“ öffnen, den ganzen Inhalt von `supabase/schema.sql` einfügen und „Run“ drücken.
3. Unter „Authentication“ bei den Anmeldearten „Email“ öffnen und „Confirm email“ ausschalten. Sonst muss jeder erst eine Mail bestätigen, und davon verschickt der Gratis-Tarif nur wenige.
4. Im „Table Editor“ die Tabelle `app_config` öffnen und eine Zeile anlegen: `key` = `tmdb`, `value` = dein TMDB-Schlüssel.
5. In den Projekteinstellungen unter „API Keys“ die Projekt-URL und den „Publishable key“ kopieren.

### 3. Zugänge eintragen
In `config.js` bei `supabaseUrl` und `supabaseKey` eintragen. Der „Publishable key“ darf öffentlich sein. Der „Secret key“ gehört niemals in diese Datei. Den Eintrag bei `tmdb` wieder leeren, falls du ihn zum Testen benutzt hast.

### 4. GitHub Pages (hier liegt die App)
1. Auf github.com ein Konto und ein neues öffentliches Repository anlegen, zum Beispiel `stapel`.
2. „Add file“, dann „Upload files“, alle Dateien und Ordner hineinziehen, „Commit changes“.
3. „Settings“, dann „Pages“: „Deploy from a branch“, Branch `main`, Ordner `/ (root)`, speichern.
4. Nach ein paar Minuten steht dort die Adresse, etwa `https://deinname.github.io/stapel/`.

### 5. Aufs Handy
- iPhone: Adresse in Safari öffnen, Teilen, „Zum Home-Bildschirm“.
- Android: Adresse in Chrome öffnen, Menü, „App installieren“.

### 6. Freunde
In der App oben auf das Personen-Symbol, „Einladungslink erstellen“, teilen. Wenn alle dabei sind, kannst du in Supabase unter „Authentication“ neue Anmeldungen abschalten. Sonst kann sich jeder registrieren, der die Adresse kennt.

## Zusätze (freiwillig)

| Zusatz | Was du brauchst | Wohin |
|---|---|---|
| New York Times Bestseller | kostenloser Schlüssel von developer.nytimes.com, „Books API“ | `app_config`, `key` = `nyt` |
| Ganz neue Bücher und deutsche Klappentexte | kostenloser Schlüssel für die „Books API“ in der Google Cloud Console | `app_config`, `key` = `google` |
| IMDb-Charts nach Genre | siehe unten | GitHub |

**IMDb-Charts:** Ohne diesen Zusatz zeigt die App die Bewertungen von TMDB. Für IMDb im Repository unter „Settings“, „Secrets and variables“, „Actions“ drei Einträge anlegen: `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (der „Secret key“, hier ist er richtig) und `TMDB_KEY`. Dann unter „Actions“ den Ablauf „IMDb-Charts“ einmal starten, danach läuft er jeden Montag. Fehlt der Ablauf, wurde der versteckte Ordner `.github` nicht hochgeladen. Die IMDb-Daten sind nur für den privaten Gebrauch.

## Daten aus dem Prototyp mitnehmen
Im Prototyp oben rechts ins Menü, „JSON sichern“. In dieser App im selben Menü „Datei auswählen“. Cover, die du von Hand hochgeladen hast, sind nicht dabei.

## Aufbau
| Datei | Aufgabe |
|---|---|
| `app.js`, `style.css` | Oberfläche |
| `api.js` | Daten von Open Library, Wikipedia, Wikidata, Google Books, TMDB und New York Times |
| `store.js` | Speichern, Abgleich, Anmeldung, Freunde |
| `sw.js` | Offline-Nutzung |
| `supabase/schema.sql` | Tabellen und Zugriffsregeln |
| `scripts/imdb_charts.py` | IMDb-Bestenlisten |
