# Tests

Einmalig: `cd tests && npm install` (installiert jsdom). Python 3 und Node.js 18+ werden gebraucht.

## Alles prüfen

```
bash tests/pruefen.sh            # baut das Spiel, alle jsd-Tests + Tutorial-Durchlauf + Bot, Vergleich mit HEAD
bash tests/pruefen.sh v0.69a     # Vergleich mit einem anderen Git-Stand
SCHNELL=1 bash tests/pruefen.sh  # nur die jsd-Tests (ca. 2 Minuten)
```

`pruefen.sh` baut den Stand aus dem Commit (`git archive`) mit und lässt jeden Test auf beiden laufen.
Gemeldet werden nur **Unterschiede**: `<` = Meldung, die es vorher gab, `>` = neue Meldung. Alte Tests, die wegen
gewollter Änderungen fehlschlagen, stören so nicht. Prüfungen auf „Version“ und „Neuigkeiten“ werden ausgeblendet.

## Einzelne Werkzeuge

Alle lesen das Spiel aus `build/zoodeck.html` (vorher `python3 quelltext/mache.py`) oder aus `ZF=pfad`.

| Datei | Zweck |
|---|---|
| `jsd61a.js` … `jsd72a.js` | Tests je Version (Ausgabe mit FAIL/ERR/WINERR/MISSING = Problem). `jsd67a`/`jsd68a`/`jsd70a` = Jasper-Tutorial |
| `jsd93.js`, `jsd94.js`, `jsd96.js` | breite Regel-Tests (Winter, Lebensräume, Umbauten, Grunddeck) |
| `tut9903a.js` | spielt das Tutorial komplett durch (0.9903a: Weltreise mit 4 Zoos): Zoo 1 und Zoo 2 geführt (Häppchen, feste Felder, Rückgängig, Neu ziehen, Umzug, Shops, Zoo-/Profil-Fenster), Weltkarte mit nur Europa wählbar, Zoo 3 und 4 per Bot bis „Tutorial abschließen“. `MEAS=1` misst die Punkte je Tag (Ziele aus), `V=1` ausführlich |
| `kamp9912a.js` | 0.9912a: Bot spielt Kampagnen-Zoo 1 „Flussufer“ (Absturz-Test, Szenen/Tipps/Ende/Expedition). `MEAS=1 SEEDS=6` misst die Punkte je Jahreszeit ohne Ziele (Median + 55 %) |
| `kamp9913a.js` | 0.9913a: Bot spielt Kampagnen-Zoo 2 „Oase“ und Zoo 3 „Regenwaldstation“ (Absturz-Test, Mappe im Shop, Persönlichkeit, Expedition). `ZOO=oase` bzw. `regenwald` einzeln, `MEAS=1 SEEDS=6` misst die Punkte je Jahreszeit ohne Ziele (Median + 55 %). Seit 0.9915a zeigt der Lauf die Kasse vor/nach dem Shop nach dem Sommer und den Mappenpreis (Zuschuss-Prüfung). |
| `kamp9914a.js` | 0.9914a: Bot spielt Kampagnen-Zoo 1 „Flussufer“ (Absturz-Test, Sterne am Ende). `MEAS=1 SEEDS=6` misst die Punkte je Jahreszeit (Median + 55 % fürs Winterziel) und zeigt die Sterne je Lauf |
| `jsd9915a.js` | 0.9915a: Kampagne Akt I (Szenen ohne Rahmen, Nasenbär-Bild, geführter Bau gesperrt, Kasse-Hinweis, Tipps sofort, Ausbau-Tipp, Herbst-/Winter-Hand, ▶ statt 🏁, Kette Top 3, Oase ohne Attraktionen/bedroht, Teaser, Preise + Zuschuss) und Lage am Rand (¼ Rand, 2 Reihen, Schraffur, Streifen, Antippen). |
| `jsd9916a.js` | 0.9916a: Querformat neu (Entwurf E): Leiste/Fußleiste/Baubereich, ↶ im Hand-Kopf, Vorschau mit Boni-Kärtchen und „Zoo heute … → …“, Aufgaben-Zeilen + ❗ an 🎯, Geld-Animation am Tagesende, Hochformat nach dem Zurückdrehen unverändert |
| `jsd9917a.js` | 0.9917a: Geldsystem neu (Grundeinkommen, kein Minus, Natur-Bau 1 Taler, Gastro-Deckel, Löhne/Streik/Nachzahlen, Heute Abend), Tierwünsche, Desktop `desk` + Vorschau als Spielkarte (Familien, Wirkung auf den Zoo, Rückseite), Hover = Klick, Kampagne (Spezialisten-Pools, Regenwald mit Wasser, Glück-Satz, Menü, Sprechblase, `licht`, Nasenbär-Bau) |
| `jsd9918a.js` | 0.9918a: `bnFarbe` (Wörter, Kürzel, Platzhalter, Attribute, doppelt), Jasper-Texte/Glossar farbig, Tipps `besucher_vielfalt`/`natur_vielfalt`/`reinheit` + alte Merker, Frage „Mit Jaspers Hilfen spielen?“ (erstes/erneutes Spielen, Ja/Nein, Tipps aus), 🎯 im Hochformat (Klapp-Fenster, Schließen), Banner-Reihe und Tipp wartet auf Banner |
| `sim94.js` + `bot7.js` | Bot-Lauf: `Z2=1 node sim94.js 1 /tmp/x.json` – nur als Absturz-Test. `WR=1` spielt eine 🌍 Weltreise (Ziel zufällig), `LOG=1` zeigt Ausgaben der Seite |
| `jsddaten.js` | Spielstand aus 0.73a (`daten/spielstand-0.73a.json`, kompletter Gerätespeicher) muss laden und mit festem Zufall genau gleich weiterspielen; dazu Stufen 1–8 wie vorher und alle Daten aus `daten/` mit Wirkung eingebaut 0.9919a: jeder `tx`-Schlüssel im Code steht in `texte_de.json`, keine verwaisten Schlüssel in `anzeige`/`shop`/`lauf`/`bildschirm`. |
| `quer.js` | Querformat im echten Chromium (Playwright, 1280×800 und 1600×900): neuer Lauf über die Menüs und die Zoo-Übersicht bis zum ersten Spieltag, ◂ Zurück, Menü/Deck/Übersicht im Spiel, Kartenwahl, Tagesbilanz, Jahreszeit-Ende, Shop bis in den Sommer, Tutorial bis zum ersten Tagesende. FAIL = Knopf verdeckt, doppelte id, Klick ohne Wirkung; HINWEIS = Platzierung (z. B. Tipp-Kasten über Fenstern, Knopf unterhalb des Bildschirms). Läuft in `pruefen.sh` mit (nur neuer Stand) 0.9917a: Desktop-Ansicht mit Spielkarte (1280×720, 1440×900) und Jasper-Sprechblase (360×740, 844×390, 1280×720). 0.9918a: Schritt 34 Sprechblase weicht den Naturfeldern aus (360×740, 844×390, Bilder `build/quer-licht-*.png`), Schritt 35 Hochformat mit vielen Aufgaben (Jahreszeit/Tag ganz sichtbar, 🎯-Klapp-Fenster). |
| `textvergleich.sh` | Vergleicht alle angezeigten Texte zwischen Git-Stand (Standard HEAD) und Quelltext: `textbild.js` (Menüs, Lexikon, Fenster, Shop, Zoolatro-Lauf Stufe 1 und 8 mit festem Zufall) und `textbild-tutorial.js` (Tutorial wie `tutcal5`). Gleich = „nur alt 0 … nur neu 0“ |
| `referenz/referenz.js` | 51 feste Zoo-Aufstellungen mit erwarteten Punkten je Gebäude prüfen (`erzeuge` = neu erzeugen, nur bei gewollter Wertungsänderung). Siehe `referenz/README.md` |

Neuer Test: `jsd68a.js` kopieren, Prüfungen mit `T(bedingung,'Beschreibung')` schreiben.
Ältere Werkzeuge (Screenshots, Messreihen, Excel-Liste) liegen nicht im Repo; bei Bedarf neu schreiben.
