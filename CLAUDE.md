# Zoolatro – Projektregeln für Claude

Zoolatro ist Tobis Balatro-artiges Zoo-Deckbuilding-Spiel (Hexfelder, Jahreszeiten, Besucher × Natur).
Es ist eine einzige HTML-Datei, die aus Modulen zusammengebaut und über GitHub Pages gespielt wird
(installierbar als App am Handy). Tobi testet am Handy, seine Frau spielt mit.

## 1. Arbeitsweise (wichtig)

- **Immer auf Deutsch antworten.** Kurz, freundlich, sachlich. Tobi wird geduzt, im Spiel siezt Jasper den Spieler.
- **Nur bauen, wenn Tobi es ausdrücklich sagt** („bauen“, „bauen bitte“, „bau das“).
  „Nimm das auf“, „auf die Liste“, „X ändern“ oder eine Fehlerbeschreibung sind **kein** Bauauftrag:
  dann Ursache klären (im Code nachsehen), Lösung vorschlagen, Punkt in die Liste (Abschnitt 6) eintragen und warten.
  Bei Unklarheit nachfragen. Ideen werden oft im claude.ai-Chat besprochen und kommen hier als fertige Liste an.
- **Sparsam arbeiten:** die Module gezielt durchsuchen (grep), nicht ganz lesen; lange Ausgaben kürzen.
  Bot-Läufe nur als Absturz-Test, keine Messreihen, außer Tobi bittet darum. Screenshots nur auf Wunsch.
- Gewünschter Spielstil: keine fertigen Lösungen anzeigen (kein „bestes Feld“), Spieler sollen knobeln.

## 2. Aufbau des Repos

| Pfad | Inhalt |
|---|---|
| `quelltext/src/` | **Quelle der Wahrheit.** Module 00–11 (+ `10k-kampagne.js`) + `00-seite-und-stil.html` (Kopf, CSS) + `99-ende.html` |
| `daten/` | **Inhalte als Daten** (Godot-Vorbereitung 2a–2c): `karten.json`, `merkmale.json`, `spezialisten.json`, `futter.json`, `winter.json`, `gelaende.json`, `stufen.json`, `profile.json`, `texte_de.json` (alle Namen/Texte aus `TXT`), `tutorial.json`, `foerderprogramme.json`, `werbung.json`, `ereignisse.json`, `praegungen.json`, `herausforderungen.json`, `kontinente.json` (🌍 Weltreise), `ensembles.json`, `auflagen.json` (Kategorien, Kontinente, Vorlieben), `lagen.json` (🧪 Lage am Rand, 0.9907a; Schalter beim Laufstart → `run.lage` seit 0.9909a), `kampagne.json` (🗺️ Kampagne, 0.9912a). Werden von `mache.py` ins Spiel eingebaut |
| `quelltext/mache.py` | baut `build/zoodeck.html` (Tests), `index.html` (GitHub Pages), setzt die Daten aus `daten/` ein und den Cache in `sw.js` |
| `quelltext/huelle/` | Rahmen um das Spiel für Web (`web-*`, mit Service Worker) und App (`app-*`) |
| `index.html`, `sw.js`, `manifest.webmanifest`, Icons | die veröffentlichte Seite. **`index.html` nie von Hand ändern.** |
| `tests/` | jsdom-Tests, Tutorial-Durchlauf, Bot – siehe `tests/README.md` |
| `CHANGELOG.md` | Änderungen je Version in Spielersprache |
| `docs/UEBERGABE-bis-0.69a.md` | alte Übergabe-Notiz: Code-Details aller Versionen, Messwerte, Erledigt-Listen (Nachschlagen) |
| `docs/tutorial/` | Tutorial-Planung (Tabelle, Bauplan Zoo 1, Zooplan) |
| `docs/regeln.md` | vollständige Spielregeln mit Rechenreihenfolge und Verweisen auf den Quelltext (Vorlage für Nachbau), Abschnitt 13 = offene Widersprüche |
| `docs/godot-plan.md` | Vorschlag für einen Port nach Godot 4 |
| `tests/referenz/` | 51 Referenzfälle der Wertung (`node tests/referenz/referenz.js`, neu erzeugen mit `… erzeuge`) |

Module: 01 Karten · 02 Zoolatro-Regeln · 03 Sprache (TXT, Kartentexte) · 04 Wertung · 05 Ton · 06 Spiel ·
07 Anzeige · 08 Shop/Menüs · 09 Speichern/Lauf · 10 Tutorial · 10k Kampagne (vor 11, weil `start()` am Ende von 11 läuft) · 11 Bildschirme.

## 3. Bauen – Ablauf

1. Änderungen in `quelltext/src/…` machen.
2. `const VERSION` hochzählen (in `quelltext/src/01-regeln-karten.js`). Schema: 0.69a → **0.70a** → 0.71a … („a“ bleibt). Nach 0.99a weiter mit **0.9901a** → 0.9902a … (Tobi 26.11.: 1.00a noch nicht).
3. Direkt unter `VERSION` in `CHANGES` einen Eintrag oben einfügen (`{v,d,t,i:[…]}`, Spielersprache), ab dem 4. Eintrag löschen.
   Das zeigt das Fenster „📜 Neu in Zoolatro“.
4. `CHANGELOG.md` oben ergänzen: `## 0.70a · TT.MM.JJJJ · Titel` + Stichpunkte in Spielersprache (keine Code-Namen).
5. `python3 quelltext/mache.py` (setzt auch den Cache-Namen `zoolatro-v070a` in `sw.js`).
6. Testen: `bash tests/pruefen.sh` (vergleicht mit dem letzten Commit; Unterschiede bewerten). Für Änderungen am Tutorial
   ist der Tutorial-Durchlauf darin wichtig. Für neue Funktionen einen neuen Test `tests/jsdNNa.js` schreiben (Vorlage: `jsd68a.js`).
7. Abschnitt 6 dieser Datei pflegen (Liste leeren, „Erledigt“ kurz notieren, ältere Erledigt-Einträge dürfen nach `docs/` wandern).
8. Commit mit Versionsnummer im Text (z. B. `0.70a: Tutorial-Pause in der Vorschau, Zurück-Knopf …`) und pushen → GitHub Pages ist nach 1–2 Minuten aktuell.
9. Zusammenfassung für Tobi: **Neu · Getestet · Nicht getestet · Abweichungen** von dem, was besprochen war.

Bei Inhaltsänderungen (Karten, Spezialisten, Werte) wünscht sich Tobi manchmal die Excel-Inhaltsliste – nur auf Nachfrage.
App (Android, Capacitor) liegt **nicht** in diesem Repo: `python3 quelltext/mache.py --app` erzeugt `build/app-index.html`,
die Tobi nach `zoolatro-app/www/index.html` kopiert.

## 4. Code-Orientierung (Kurzfassung, Details in docs/)

- **Karten:** Daten in `daten/karten.json` (Werte, Form, Tags, Seltenheit …; Reihenfolge nie ändern, der Zufall hängt daran). Wirkungen, die Code sind,
  stehen in `KARTEN_WIRKUNG` (Modul 01); die Karte nennt in `bonus`/`km`/`mult`/`tal` die Kennung (= Kartenschlüssel). Neue Karte = Eintrag in der JSON
  (+ ggf. Funktion in `KARTEN_WIRKUNG`). Zur Laufzeit wie bisher `CARDS` (Werte, Form, `bonus`), Texte in `TXT.de.card`, Merkmale in `daten/merkmale.json` → `TRAITS` (raubtier/beute/scheu/show/ruhig/trubel),
  `tags` (bedroht, gross, einmalig), Lebensraum-Bindung `rq`. Kartenschlüssel: `basis~variante#futter1.futter2^praegung` (Proxy in `CARDS`).
- **Weitere Daten (2b):** Spezialisten `daten/spezialisten.json` → `SPEC` (Wirkungen `SPEZ_WIRKUNG`, Modul 01), Futter → `FOOD`/`HFOOD` (`FUTTER_WIRKUNG`, Modul 04),
  Winter-Bedingungen → `INSP` (`WINTER_WIRKUNG`, Modul 02), Gelände → `MAPS`/`CAMP`/`NATFOCUS`, Profile → `DECKS`/`DECKRULE`/`UNLOCK_DECK`,
  Stufen → `STAGES`, Wirkung über Kennungen `stAb(k)`/`stW(k,d)` (Modul 08). Namen/Texte, die in `TXT` stehen, fehlen in den JSON-Dateien.
- **Daten (2c):** Texte `daten/texte_de.json` → `TXT.de` (Modul 03; Text ändern = nur dort; seit 0.9908a holt `tx('abschnitt.schluessel',{name:…})` Texte mit Platzhaltern `{name}`, Abschnitte `hinweise` (Erstmal-Hinweise `HINTS`), `glossar` (`sec`/`rows` im Glossar), `tutmenue`), Förderprogramme/Werbung/Ereignisse → `PROGS`/`ADS`/`EVENTS`
  (`PROG_WIRKUNG`, `WERBUNG_WIRKUNG`, `EREIGNIS_WIRKUNG` in Modul 01; Ereignis-Texte mit `{k}` = Stärke), Prägungen → `PRAEG`, Herausforderungen → `CHAL` (`CHAL_WIRKUNG`, Modul 08).
- **Wertung:** `evalB(b,bs,idx,parts)` je Gebäude, `scoreZoo` mit Multiplikatoren (Kronenfeld, Reinheit, Vielfalt, Stress …).
  Lebensraum-Regeln `habRule`/`habRulesOn`, Zusatz-Faktoren `extra92` (Formen seit 0.77a gestrichen).
- **Lauf:** Zoolatro-Lauf `sl.run`, `state` = laufender Zoo, `META` = Geräte-Speicher. `TUTNOW` = gerade Tutorial.
- **Shop:** `fixedItems()`, Reiter `META.shopT` (`run` Team · `umb` Umbau & Futter · `more` Extras), Unteransichten `state.shopSub`.
- **Futter:** `FOOD`, `HFOOD`, `rollFood`, Futtersack (`state.sack`), Lebensraum-Futter in `run.fdl`. Futterplätze je Karte `fdMaxK(k)` (Seltenheit `c.rar`).
- **Gelände:** `genMap0` (Form, Felsen) → `shrinkMap` → `natPlace` (18 Naturfelder nach `natQuota`, gewählte Lebensräume `GENHABS`).
- **Früh geschafft:** `earlyReward(left)` → `run.bpCarry`, Geschenke `run.gifts` (`gsack`/`gumb`/`gprofi`), Anzeige `earlyInfo` im Sieg-Fenster.

### Tutorial (Modul 10) – Jasper, Weltreise mit 4 Zoos (seit 0.9903a)
- **Alles in `daten/tutorial.json`**: feste Pläne `zoos` (Zoo 1 Pantanal `sechseck5`, Zoo 2 Europa „Bucht“ mit Inselzoo/Winterruhe, `ausgegraut` = graue Ziele auf der Weltkarte), Ziele `ziele` je Zoo (4 Zoos),
  Kartenwahl `kartenwahl[zoo]`, Jasper-Texte `weltkarte`/`abschluss`, Kapitel mit Schritten; `tutSchritt` baut daraus die Schritte. Schritt-Arten: `bau` (→ `tPut`), `tag_ende` (→ `tEndS`, mit eigenem `t`), `ausbau` (→ `tUp`), sonst normale Felder.
  Code-Bedingungen in `TUT_WIRKUNG` (`done`, `setup`, `mark`) per Kennung; `done:{steht:[Karte,Feld]}`, `done:{weg:Karte}`, `mark` auch als Feldliste. Texte mit `{x:show}`/`{x:ruhe}`/`{x:max}`/`{x:bored}`… = Faktor aus dem Spiel (`tutX`).
- Lauf: `startGuide` → `enterCamp('tut',true,'grund','z2',DEFHABS,…,1)` = Weltreise (`run.tut`, `run.wr`, `run.days=4`), Weltkarte `tutWrOpts`/`tutWrHtml`, Zoo-Start `tutZooStart` (Ziele, keine Ereignisse in Zoo 1/2), Sieg-Fenster `tutWinHtml`.
- Kapitel (`TUTCH`, je Zoo): `z1fr`, `z1frsh`, `z1so`, `z1sosh`, `z1he` (Zoo 1), `z2fr` (nach der Auflage-Einblendung), `z2sh`, `z2he` (nach dem Wetterbericht). `TUTGUIDED=['z1fr','z1so','z1he','z2fr']` (feste Hand + Kartenwahl `tutOffer`, Saison endet erst am letzten Tag).
- Schritt-Felder: `t` (Text oder Häppchen-Liste, Häppchen auch `{t,glow,mark,karte,leuchten}`), `h`, `only`, `at`, `rot`, `setup`, `done`, `btn`, `end`, `glow`, `mark`, `undo`, `redraw`, `mv`, `up`, `lock`, `spec`, `food`, `leave`, `arot`,
  `pv` (Häppchen, solange die Karte genau auf `at` liegt; 🔨 gesperrt bis zum letzten). Helfer `tPut`, `tDay`, `tNat`, `tRock`, `tEndS`, `tSetHand`. Häppchen am Handy einzeln, im Querformat in einer Box.
- **Vereinfacht nur in Zoo 1** (`TUTNOW` = Tutorial und Zoo 1): keine Merkmale/Stress/Bänder, keine Freundschaften, Lebensraum-Regel nur Savanne (`tutHerd`), keine Rote Liste, kein Früh-geschafft-Bonus, Gelände nie gedreht.
  Ab Zoo 2 normale Regeln. Im ganzen Tutorial: nichts freischalten, keine Bestwerte/Highscores/Feedback. Tutorial-Stand wird nicht gespeichert (Slot `META.slots.tut` liegt neben dem Array). Alter Tutorial-Stand → `tutOldFix`.

## 5. Bekannte Eigenheiten

- `bot7.js` ersetzt `render` durch eine leere Funktion → in UI-Tests vorher sichern und danach zurücksetzen (siehe `tut9903a.js`).
- Tests prüfen oft die Versionsnummer → nach dem Hochzählen schlagen „Version“/„Neuigkeiten“-Prüfungen erwartungsgemäß fehl
  (`pruefen.sh` blendet sie aus).
- Im freien Teil des Tutorials ist der Spielverlauf zufällig; der Durchlauf kann an verschiedenen Tagen enden.
- GitHub Pages: Die Veröffentlichung („pages build and deployment“) kann auf GitHubs Seite mit `startup_failure` scheitern oder in der Warteschlange hängen
  (so bei 0.78a). Dann Lauf abbrechen und mit dem nächsten echten Commit neu auslösen; Stand prüfen über die Actions-Liste.

## 6. Liste fürs nächste Bauen (wird 0.9917a) – erst bauen, wenn Tobi „bauen“ sagt

**Offen aus 0.9915a (Kampagne/Lage):** Ziele nach Bot-Messung (40 % des Bot-Medians, `MEAS=1 SEEDS=6`): Flussufer Winter 171 900 (Median 11 207 / 81 915 / 240 071 / 429 834), Oase 4 800 / 50 300 / 140 100 / 297 200 (Median 12 067 / 125 867 / 350 140 / 743 109 – deutlich höher als vor 0.9915a, weil der Bot dank Zuschuss/Preisen 2–3 Spezialisten hat; Auftrag erwartete ≈ 3 500 / 39 000), Regenwald 20 800 / 143 000 / 396 700 / 1 019 300 (Median 52 018 / 357 425 / 991 626 / 2 548 335) – am Handy prüfen · Tipps ohne Tagesgrenze (kommen nacheinander, sobald einer weggetippt ist) · fehlende Herbst-/Winterkarten werden in Zoo 1 neu ins Lauf-Deck gelegt (Startdeck hat keine Gastro) · Oase: Preise ×0,6 **und** Zuschuss nach dem Sommer (Preise allein reichten im Bot in 5 von 6 Läufen nicht) · BP-/▶-Häppchen einmal je Kampagne · Szenen-Titel stehen jetzt in der Jasper-Zeile · Café zählt als Gastro ohne Tier-Bezug.

**Nach 0.9915a beobachten:** Kampagne Zoo 1/2 am Handy (Szenen ohne Rahmen, Nasenbär-Bild, Tipps zu dicht hintereinander?, ▶-Häppchen mit Spotlight, Zuschuss-Hinweis), neue Ziele, Lage am Rand (Schraffur lesbar? Streifen am Handy, Auto zu unruhig?), Kette nur Top 3 (Dauer).

**UI-Überarbeitung (Chat 22.12.):** Funktionsübersicht mit drei Ebenen in [`docs/plan/ui-ueberarbeitung.md`](docs/plan/ui-ueberarbeitung.md), Entwürfe auf der Design-Fläche (Link im Plan). Hochformat noch offen.

**Nach 0.9916a beobachten (Querformat E):** am Handy quer (Brett groß genug? Baubereich bei 360 px Höhe – Vorschau-Kasten klein, Hand scrollt unter „Tag beenden“), Boni-Kärtchen-Farben (Zuordnung nach Text, `chipKind`), Aufgaben-Zeilen (nur Auflage + Meilenstein als Zeilen, Rest bleiben Abzeichen; ❗ zu oft/zu selten?), Geldbeutel-Animation, Tutorial/Kampagne mit Jasper-Kasten über dem Brett (nur kurz geprüft). Hochformat-Entwurf noch offen.

**Querformat am Desktop umstellen + Aufgaben/Hover (Tobi 23.12.) – beauftragt (0.9917a, [Auftrag](docs/auftraege/0.9917a-geld-vorschaukarte-desktop-kampagne.md)).** Handy (hoch **und** quer, Stand 0.9916a) bleibt unverändert. Heute entscheidet `viewNowK` (Modul 07) nur „ab 600 px und ≥ 1:1“ → Querformat, Handy quer und Desktop sehen gleich aus. Vorschlag: eigene Klasse `desk` (z. B. ab 1000 px Breite **und** 620 px Höhe), nur dort neue Anordnung über `LANDMV`/CSS:
   - **Reihenfolge von links:** Leiste (☰, Profil, Zoo, Aufgaben) · **Baubereich** (heute rechts: Vorschau/Info oben, Hand-Kopf, Karten, Umbauten, Tag beenden) · **Brett**.
   - **Kopfzeile über dem Brett** (heute Fußleiste unten): zuerst **Spezialisten**, daneben **Geldbeutel mit „Heute Abend: +Einnahmen · −Löhne“** (Geldsystem neu), dann **Punkte** (Saisonbalken, B × N). **Jahreszeit + Tag** als eigene schmale Zeile darüber oder darunter (nicht in derselben Reihe).
   - **Aufgaben-❗ nur bei wirklich neuer Aufgabe:** heute zählt `tasksSig` (Modul 07 Z. 24) auch `state.events` (Ereignisse) mit → ❗ kommt fast jeden Tag. Neu: Signatur aus den Kennungen der Aufgaben-Liste `taskList` (Besucherwunsch, Auflage, Meilenstein, Weltreise-Ziel, Kampagnen-Sterne, Tierwunsch), ❗ nur wenn eine **neue** Kennung dazukommt oder eine Aufgabe **erfüllt** wurde; Ereignisse/Wetter nicht. **Keine Aufgabe → 🎯-Knopf ausgegraut** (nicht klickbar). Gilt für Handy quer und Desktop.
   - **Sterne-Aufgaben der Kampagne** als Zeilen in der Aufgaben-Liste (Stern-Ziel + Stand, z. B. „★ Große Herde · 3/4“).
   - **Hover = Klick:** Fährt man am Desktop über eine Handkarte, zeigt `infoHtml` heute den alten Kasten (Modul 07 Z. 350, `<h3>` + Text) statt des Papier-Looks wie nach dem Antippen (Z. 349, `pc-row`). Lösung: im Hover-Zweig denselben Papier-Kasten wie für die gewählte Karte (ohne Platz) verwenden; gleiches für Hover über gebaute Gebäude prüfen.

**Vorschau als Spielkarte (Tobi 23.12.) – beauftragt (0.9917a, [Auftrag](docs/auftraege/0.9917a-geld-vorschaukarte-desktop-kampagne.md)).** Vorlage: Artboard „F · Vorschau als Spielkarte“ auf der Design-Fläche (Link in `docs/plan/ui-ueberarbeitung.md`). Ersetzt `prevHtml` (Modul 07) zuerst am Desktop. Tobis Kommentare zur Liste 23.12.: Lebensraum nur als Plakette (nicht ausschreiben), **Gehege-Form fehlte**, große Zahlen müssen klar „inkl. aller Boni/Abzüge“ sein, jeder Bonus/Abzug muss sagen, ob B oder N, „Zoo heute vorher → nachher“ (C1) fällt weg, B3 (Kasse) fällt mit dem Geldsystem weg; radikal reduzieren, Bonus-Typen als Muster erkennbar machen.
   - **Feste Kartenplätze:** Kopf = Baupunkte · Name · Lebensraum-Plakette; Bild mit Merkmal-Plaketten oben links, Form (⬢ n Felder) unten links, Futterplätze unten rechts, Warnung (rot) oben rechts; Kartentext (was die Karte kann) als eine Zeile.
   - **Zwei Endwerte:** „👥 Besucher 3 → **18**“ und „🌿 Natur 1 → **4**“ (Grundwert → hier, mit allen Boni und Abzügen).
   - **5 feste Bonus-Familien** in immer gleicher Reihenfolge, je Zeile Spalte 👥 und 🌿 (grün = hilft, rot = schadet, „·“ grau = wirkt hier nicht): 🌾 **Lebensraum** (Herde, Fluss, Reinheit des Geheges …, kann + oder −), ↔ **Nachbarn** (Gebäude daneben, Freundschaft, Gastro-Bezug, Trubel), 🗺️ **Gelände** (Naturfeld, Krone, Gold, Lage am Rand), 👥 **Team** (Spezialisten, Futter), 🐾 **Verhalten** (Merkmale: Show, Ruhe, Stress, Revier, Wiederholung). Kurzer Grund in grau neben dem Familiennamen.
   - **Fuß:** „↔ Andere Gebäude: ±x“ (Summe der Nachbar-Änderungen, die größten mit Symbol) und „🏞️ Zoo:“ (Zoo-Faktoren, die sich ändern, z. B. Reinheit ×1,3 → ×1,1; rot bei Verlust).
   - **Rückseite (Antippen):** Rechenweg Zeile für Zeile mit Familien-Symbol, Ergebnis unten (ersetzt Details ▾, `detChips`, `calcHtml`, `#detSheet`).
   - Wegfallen: C1, B3, getrennte ✅/❌/⚠️-Leisten (gehen in Familien bzw. Fuß auf), Meilenstein-Hinweis → kleines Abzeichen auf dem Bild, „Zu teuer“ → Warnung oben rechts.
   - **Überarbeitung (Tobi 23.12., Entwurf F neu):** Form als Silhouette (echte Gehegeform in Lage/Drehung statt „⬢ n Felder“). Familien fassen zusammen (ein Wert je Familie und Spalte, grau der stärkste Grund; Einzelnes nur auf der Rückseite). Nur wirkende Familien als Zeilen, die anderen als graue Symbole „wirkt hier nicht: …“. **Neuer Kasten „🏞️ Wirkung auf den Zoo“ neben der Karte** (Desktop): Unterschied des ganzen Zoos mit/ohne dieses Gebäude **getrennt in 👥 B und 🌿 N** (keine Gesamtpunkte), je ein Balken aus drei Teilen (dieses Gebäude · andere Gebäude · Zoo-Faktoren, rot = Verlust), darunter „Was sich im Zoo ändert“ (Herde 2 → 3, Reinheit ×1,2 → ×1,3, Kronenfeld verbaut …, je mit B/N-Abzeichen); betroffene Gebäude leuchten auf dem Brett mit ±-Schildern. Nur für das Feld, auf dem die Karte liegt (kein „bestes Feld“). Ersetzt den alten Fuß „Andere Gebäude/Zoo“. **Stand 23.12. nachmittags:** Gebäude und Wirkung sind **eine Karte mit zwei Hälften** (gestrichelter Strich, gleiche Farben/Schrift wie die Karte), rechter Kopf „Was die Zebras bewirken“ (ohne 🏞️), darunter ein Satz im Hilfstext-Ton, z. B. „Ziehen die Zebras hier ein, wächst die Herde – und Ihr ganzer Zoo profitiert.“ (Texte je Lage aus Bausteinen, später in `texte_de.json`). **Vorne nur Punkte:** Familienwerte sind die Punkte, die jede Familie im Rechenweg (in Rechenreihenfolge) dazubringt, z. B. Grundwert 3 + Lebensraum +1 + Nachbarn +2 = 6; bei multiplizierenden Familien steht der Faktor klein in grau darunter (×1,15). Rundungsrest auf die größte Familie, damit die Summe stimmt. Faktoren ausführlich nur auf der Rückseite.
   - Offen: Zuordnung jeder heutigen Bonus-Art (`breakdown`-Teile, `chipKind`) zu genau einer Familie; Handy später.

**Geldsystem neu (Chat 23.12., Tobi + Viv) – beauftragt (0.9917a, [Auftrag](docs/auftraege/0.9917a-geld-vorschaukarte-desktop-kampagne.md)).** Heute: Tageseinkommen `dayIncome` (Modul 04) = Eintritt `entryOf(B)` − Pflege `careOf(N)` (+ Spenden, Kassenwart/Spekulant, Karawane, Gastro-Taler `talOf` aus `tal` von 11 Gastro-Karten, Snacks, Ensembles, Lotto), Zinsen im Minus, `debtNote`. Problem: Geld hängt an Besuchern → Sog Richtung B, Natur kostet dauerhaft, aus dem Minus kommt man schwer heraus. Entschieden (Tagesbasis bleibt, 23.12.):
   - **Festes Grundeinkommen je Tag** statt Eintritt (Vorschlag ≈ 6 Taler; bei 4 Tagen ≈ 24 im Frühling → erste Mappe sicher). Werte in Daten, per Bot einstellen; Stufen bekommen den Hebel „Einkommen ×…“; Kampagne Einkommen je Zoo.
   - **Kein Minus mehr:** ausgeben nur, was da ist. Zinsen, `debtNote`/„Kasse im Minus“, Kampagnen-Zuschuss `mappe_sicher`/`preis_f` entfallen.
   - **Naturschutzgebäude kosten beim Bau 1 Taler je Gebäude** (zusätzlich zu Baupunkten), **keine Pflege** mehr; ohne Taler nicht baubar (Hinweis auf der Karte).
   - **Gastro zahlt täglich:** je Gastro-Gebäude +1 Taler, dazu die `tal`-Wirkung der 11 Gastro-Karten (Eiswagen, Bratwurst, Café, Picknick, Bistro, Weihnachtsmarkt, Biergarten, Kürbisfest, Beduinen, Teestube, Berghütte); Deckel ≈ 2–3 Taler aus Gastro je Tag (Wert in Daten).
   - **Löhne für Spezialisten:** täglich, Vorschlag 1 Taler (Stufe 3: 2; Kassenwart lohnfrei), ersetzen die Pflege. **Lohn sichtbar** in Mappe/Stellenmarkt **und als Hinweis im Shop** („Ihr Team kostet täglich n 🪙“), Entlassen im Shop kostenlos. **Mappen-/Profi-Preise fest** (≈ 25/45). Kampagne: Löhne ab Zoo 2 (Jasper-Satz beim ersten Einstellen).
   - **Ablauf am Tagesende:** 1. Wertung mit allen arbeitenden Spezialisten (wer heute streikt, zählt nicht) → 2. Einnahmen (Grund + Gastro + Sonstiges) → 3. Löhne; reicht das Geld nicht, bleiben zuerst die zuletzt Eingestellten unbezahlt → **streiken am nächsten Tag** (✊ am Team-Platz). **Nachzahlen jederzeit** (Knopf am Team-Platz), sobald Geld da ist (Tier-/Besucherwunsch sofort ausgezahlt, früh geschafft …) → arbeitet sofort wieder, auch für die Wertung desselben Tages. **Keine Kündigung** (vorerst). Vorschau tagsüber: „Heute Abend: +x Einnahmen · −y Löhne“; Warnung, wenn ein Natur-Bau dazu führt, dass die Löhne heute Abend nicht reichen.
   - **Zusatzgeld (sofort):** erfüllte Besucherwünsche, **Tierwünsche** (neu), früh geschafft (≈ 4 Taler je übrigem Tag, zusätzlich zu Baupunkten/Geschenken).
   - **Tierwünsche:** Sprechblase über einem Gehege („ein Wüsten-Gehege daneben“, „ein bestimmtes Gebäude daneben“, „Partner“, „Naturfeld daneben“, „Ruhe“ …), **super sparsam: höchstens 1 je Jahreszeit, manchmal keiner**; gilt bis Jahreszeitende; Belohnung 3–6 Taler sofort. In **allen Modi**; in der Kampagne an passender Stelle eingeführt (Tipp/Szene, Schalter je Zoo).
   - **Andere Geld-Effekte bleiben täglich, Zahlen kleiner** (≈ an das neue Niveau, per Bot): Karawanen-Oase wie Gastro (zählt zum Gastro-Deckel), Lotterie (+1…+3 statt +1…+10), Prägung Spendenbox, Snack-Futter, Ensembles; Kassenwart +1/Tag und lohnfrei; Spekulant −2/Tag (×1,3 B bleibt); Wettbüro-Chef (×2 Eintritt) → mit 1:2 Chance doppeltes Grundeinkommen; Bank (`z_bank`) je 5 statt je 10 Taler; Fossil +20 → +10; Winter-Heizkosten → Winter-Grundeinkommen ×0,75 / ×0,5; Herausforderung „300 Taler“ → ≈ 40; Taler-Zähler der Freischaltungen (Stiftung `spent` 1000 …) etwa ÷4; Preise Förderprogramme, Werbung, Futtersack, Umbau-Kiste, Einmal-Angebote, Promis anpassen; Profile mit Geld-Wirkung (`profFx`) prüfen; Texte Tutorial/Kampagne/Glossar über Eintritt, Pflege, Zinsen neu.

**Kampagne-Schliff (Tobi 23.12.) – beauftragt (0.9917a, [Auftrag](docs/auftraege/0.9917a-geld-vorschaukarte-desktop-kampagne.md), Teil D/E):** Spezialisten passend je Zoo und Jahreszeit mit Typ-Erklärung, Scheitern-Text mit Glück, Zoo 3 + 💧 Wasser, Hauptmenü in der Kampagne, Jasper-Sprechblase groß ohne Schiebebalken (Jasper unten links), Akt-I-Einstieg mit Brett und Spotlight (`licht`), Nasenbär fliegt auf die Hand und ist der erste Bau, Tierwünsche ab Oase-Herbst.

**Rest Englisch Schritt 1 (aus 0.9908a, noch nicht ausgelagert):** Spielertexte, die noch im Code stehen: Modul 07 `infoHtml`/`renderModal`-Fenster und Vorschau-Texte, Modul 08 Shop/Menü (außer `HINTS`), Modul 11 Bildschirme und die 13 Glossar-Zeilen mit eingesetzten Werten (`r(…,\`…\`)`), Modul 10 nur Tutorial-Menü erledigt. Weg: nach `daten/texte_de.json` (Abschnitte `ui`, `fenster`, `shop`, `menue`), im Code `tx(…)`; `bash tests/textvergleich.sh` muss gleich bleiben.

**Tutorial als Mini-Kampagne (Chat 20.12.)** – Plan [`docs/plan/tutorial-kampagne.md`](docs/plan/tutorial-kampagne.md), **Akt I gebaut** (Gerüst + Zoo 1 in 0.9912a, Zoo 2 Oase + Zoo 3 Regenwald in 0.9913a). Stand 20.12.: **eigener Kampagnen-Modus mit 12 Zoos in 4 Akten**, heutiges Tutorial bleibt vorerst. Gewollt: Jahreszeiten-Aufträge (Kartograph), Sterne mit Freischaltungen, mehrere Jahre je Zoo, Erbe, Konkurrent, Krisen, wechselnde Decks je Zoo, Speichern + Kapitelwahl. Dazu (Klick-Fragen 20.12.): Zoo-Typen mit Sonderregeln, Konkurrent als Punktekurve, Leittier, Bonus-Zoos über Sterne; Lebensraum-Reihenfolge wie im Plan. Nächster Schritt: Akt II (Takin, Prunk als Punktekurve) – erst planen.

**Ideenliste (Chat 21.12.):** [`docs/plan/ideen.md`](docs/plan/ideen.md) – Auszählung als Kettenreaktion, Gehege mit Erfahrung, Besucherströme, Tages-Zoo, Klang je Lebensraum; Kampagne: Grundstücke/Parzellen gegen Prunk, sich ausbreitende Krisen, Aufträge aus dem Brett. Noch nichts entschieden.

**Offen aus 0.9914a (Kampagne):** Winterziel Flussufer neu gemessen: 230 400 (55 % des Bot-Medians 418 880; Frühling/Sommer/Herbst ohne Ziel, Median 11 200 / 81 900 / 245 600) – am Handy prüfen · Kategorien gelten für die **laufende** Jahreszeit (Kartenwahl am Ende des Sommers noch nur Gehege, Gastro ab dem ersten Herbsttag) · BP-Häppchen einmal je Kampagne · Kettenreaktion auch in Tutorial/Zoo 1, wenn Herde/Fluss wirken · Oase/Regenwald behalten ihre Saisonziele (dort ★ = alle vier Jahreszeiten).

**Nach 0.9914a beobachten:** Kampagne Zoo 1 ohne Ziele bis zum Winter (zu langweilig/zu leicht?), Große Herde/Treffpunkt (Bot in 6 Läufen: Große Herde 2×, Treffpunkt 0× – der Bot baut nicht gezielt darauf hin), Sterne-Bildschirm, Auszählung als Kettenreaktion am Handy (Dauer ≈ 5 s zu lang? Leistung, Lesbarkeit der Schilder).

**Offen aus 0.9913a (Kampagne):** Zoo-Ziele nach Bot-Messung (je 55 % des Bot-Medians): Flussufer 2 800 / 24 000 / 74 000 / 155 000, Oase 7 000 / 53 400 / 156 900 / 213 800, Regenwald 30 100 / 278 000 / 892 900 / 2 033 300 (Sprung ×10 durch Show-Merkmale) – am Handy prüfen · **Auflage Zoo 3:** `show3` ist „Höchstens 3 Showtiere“ (Plan/Texte sagten „mindestens drei“) – Jasper-Texte an die Regel angepasst; falls eine echte Showpflicht (mindestens 3) gewollt ist, wäre das eine neue Auflage · Bonus-Zoo nur als Daten (`bald`) · Ensembles in Akt I aus (eigener Schalter `ensembles`, im Auftrag nicht genannt) · doppelte Lebensräume: eigene Lebensraum-Regel, Naturfelder und Lebensraum-Freischaltung nur über den ersten Lebensraum · Querformat: Jasper-Kasten verdeckt einen Teil des kleinen Bretts (wie im Tutorial).

**Nach 0.9913a beobachten:** Kampagne Zoo 2/3 am Handy (geführter Wüsten-Bau, geführte Mappe, Tipps, Prunk-Kasten), Ziele Oase/Regenwald, Sterne Oasen-Mosaik/Goldgräber/Publikumsliebling/Nasenbär-Charakter (zu schwer/zu leicht?), Persönlichkeit (3 Punkte zu schnell?), lebendige Gehege am Handy (Leistung mit vollem Zoo, Deko zu blass/zu unruhig?).

**Nach 0.9912a beobachten:** Kampagne Zoo 1 am Handy (Szenen-Länge, Führung beim ersten Bau, Tipps zu oft/zu selten, Sterne-Leiste lesbar), Ziele Flussufer (leicht genug?), Treffpunkt/Schnellstarter (zu schwer/zu leicht?). Seit 0.9913a gibt es in Zoo 1 keine Freundschafts-Faktoren mehr (Akt I: Freundschaften aus).

**Nach 0.9911a beobachten:** Jasper-Kasten im Papier-Look am Handy (hoch/quer, Lesbarkeit B/N), Mappen mit 2 Bewerbern (zu knapp? Personalbüro attraktiv genug?), Spotlight in Shop/Kartenwahl.

**Nach 0.9910a beobachten:** Tutorial-Spotlight am Handy (Stärke 55 %/25 %, wird etwas verdeckt?), Aufgaben-Kasten (verdeckt er Zielfelder bei großen Gehegen?), Querformat-Tutorial mit Spotlight (nur kurz angesehen).

**Nach 0.9909a beobachten:** Lage am Rand je Lauf (Schalter beim Laufstart).

**Lauf-Protokoll Tobi 17.12. (0.9910a, Stufe 4 per Stufen-Test, Sterneköchin, Wasser/Savanne/Dschungel, Weltreise 6/6 geschafft, 18,6 Mio.)** – Auswertung, **noch kein Bauauftrag.**
   - **Lage im Verlauf fehlt** – erledigt in 0.9911a (Zoo-Zeile „· Lage …“).
   - **Beobachtung Schwierigkeit:** Stufe 4 mit neuer Sterneköchin durchgehend deutlich über Ziel (Frühling 126–249 %, Winter 111–195 %, Mittel ≈ ×1,45). Wünsche 0 von 6 erfüllt, Meilensteine 1 in 6 Zoos, Förderprogramme fast nie (1×). Team ab Zoo 3 unverändert (Tagesfeld, Doppelgänger, Artenpatin, Sammlerstück, Sprengmeisterin); Futter fast nur Dschungel-Stufen (Tropenfrüchte bis Stufe 5) → Gorillawald/Papageien-Voliere tragen. **Tobi 17.12.: „fand es schon ok so“** – Stärke kam aus der Kombi Artenpatin + Doppelgänger (jedes bedrohte Tier sehr stark); bewusst so lassen, nichts ändern. Weiter beobachten, ob diese Kombi in anderen Läufen alles dominiert.

**Nach 0.9908a beobachten:** Platzier-Vorschau am Handy (Kärtchen antippen öffnet das Detail-Blatt, nochmal tippen schließt es).

**Nach 0.9907a beobachten:** neue Profil-Regeln (Stärke, Referenzfälle mit Profilen siehe Erledigt), Frühling ohne Aus (zu leicht?), Lage am Rand (Werte vorläufig, Sichtbarkeit am Handy), feste Drehung.

**Nach 0.9906a beobachten:** ohne Streik – rutschen Genießer/teure Profile jetzt zu oft und zu tief ins Minus (Zinsen genug Bremse)?

**Nach 0.9905a beobachten:** Safari-Ranger mit Gastro +1 BP (Zoo 1 Frühling schaffbar?).

**Promi-Namen vorläufig (0.9901a):** Wanda Wildnis (`tarnzelt`), Rocco Revier (`faehrte`), Rosa Rettung (`artengala`) – Tobi darf sie ändern (nur `daten/texte_de.json`).

**Nach 0.9903a beobachten (Tutorial):** Ziele der freien Jahreszeiten – Bot (4 Tage, `MEAS=1 node tests/tut9903a.js`) liegt weit darüber: Zoo 1 Sommer 38 000 (Ziel seit 0.9904a 30 000), Herbst/Winter 155 000/516 000 (Ziel 45 000/70 000), Zoo 2 Sommer/Herbst/Winter 105 000/706 000/2,1 Mio. (14 000/40 000/60 000), Zoo 3 je ×4–7, Zoo 4 ×1,1–4; Vorschlag an Tobi, noch nicht geändert. Zoo 2 Frühling 1 200 (gemessen 1 563–1 710), Sprung Zoo 2 → Zoo 3, Länge des Tutorials (Stand wird nicht gespeichert – bei Bedarf speichern),
  Merkmal-Bänder am Handy (Lesbarkeit, Überlappung mit Ensemble-Schildern und Vorschau-Schildern), Texte: erfundener Satz auf der ersten Weltkarte und Abschluss nach Zoo 4 (Tobi prüfen).

**Nach 0.94a beobachten:** 4 Tage als Standard (Ziele ×0,6 passend?), die drei Legendären (×1,75). Ensembles (mit Öko-Viertel) (Stärke, wie oft sie entstehen), Promi-Verstärker (Preis +1 genug?), Vorlieben-Auflagen (×1,5/×0,5), Kleiner Etat, Schwerpunkt-Pflicht. Neue Stufen (0.95a: ×1,15/×1,32/×1,6/×2,0) und Sommer ×1,45 je Zoo beobachten. Tobi testet Stufe 4 (×1,6) – Protokoll abwarten. Chat 23.11. bewusst **nicht** geändert: Sammlerin (kein Deckel), Stella Starr ×2,5, Papageien-Voliere (falls sie zu oft trägt: 5 B → 4 B), Seltenheit seit 0.98a wieder 5/2 (Promis 3). Neu beobachten: Besucher-Vielfalt (×1,1–×1,3 B) – stark genug für Gastro/Attraktionen? Promis legendär mit Gewicht 3 – passend? Eröffnungsangebot ×0,75. Seit 0.99a: Merkmale-Ausgleich (Show ×1,5 genug gedämpft? Ruhe/Versteck/Revier genutzt?), Speichergröße Rückblick. Namen Rudelführerin/Tierflüsterer/Artenpatin sind vorläufig.

**Nächster Schritt Weltreise:** Ersatz für die höchste Stufe (5) im Weltreise-Modus (Plan `docs/plan/weltreise.md` „Für später“).
   Nach ein paar Reisen prüfen: Schwierigkeit der Ziel-Auflagen (z. B. Nachwuchs, Vorzeigegehege), Natur-Anteil 0,4 und Fleckgröße; Savanne nach der Abschwächung beobachten; Meilensteine auf Felsen weiter testen.

**Offen / zur Entscheidung:**

**Godot-Vorbereitung (Stand):** 2a–2c fertig und mit 0.74a in main. Nächster Schritt laut `docs/godot-plan.md`: Wertung in Godot gegen die Referenzfälle.
  Werkzeuge: Textvergleich alt/neu `bash tests/textvergleich.sh`, Querformat-Test `node tests/quer.js` (auch in `pruefen.sh`).
  **Wenn der Godot-Port startet** (Chat 24.11.): Gamedev-Plugin einbinden, Community-Projekt `gamedev-skills/awesome-gamedev-agent-skills` (Plugin `gamedev`, 80 Skills, keine Hooks/MCP).
  Eintrag in `.claude/settings.json` (`extraKnownMarketplaces` + `enabledPlugins`), damit jede Cloud-Sitzung es lädt. Nützlich: Godot-Skills (Resources, UI/Control, Tilemap, Tests ohne Fenster, Export), `card-game`.
  Für die HTML-Version bewusst nicht eingebunden (bringt dort kaum etwas).

**Für später (aus dem Chat 13.11.):** Gruppen-Bonus nach ein paar Läufen prüfen (evtl. Schritt 0,05 statt 0,1, in `daten/spezialisten.json` `schritt`) · Förderung attraktiver: erst Nutzen
im aktuellen Zoo anzeigen („heute etwa +X B“), danach ggf. Preis/Wirkung; im Tutorial Zoo 2 zeigen · Winter-Bedingung „Mindestgröße“ zur Gruppe „schwer“ ·
Feedback per Online-Formular (vor Veröffentlichung, mit Datenschutz-Hinweis) · Schalter für Ereignisse und Glück in der Auswahl.

**Für später (Chat 21.11., Endgame):** Wer Stufe 5 (früher 8) geschafft hat, schaltet einen 7. Zoo frei: eine sagenhafte oder unentdeckte Region (z. B. Atlantis, verlorenes Tal) mit eigenen Karten wie Dinosauriern, Einhörnern usw.

**Für später:** Tutorial Zoo 2 (Merkmale, Regeln, Winter-Bedingung) · Grafikstil · Futter-Balance · neue Meilensteine
(Freundschaften, Ausbaustufen) · Verschmelzen · Weiterspielen nach dem Ziel beobachten.
· **Stufen:** schwere Winter-Bedingung ab Stufe 5 (Rest, nicht in 0.76a) · **Winter-Bedingungen** in leicht und schwer teilen · neue Winter-Ideen:
am 1. Wintertag werden 2 zufällige Tiere ausgewildert (Gehege und Karte weg); Bauverbot für Gastro, Attraktionen oder Naturschutz.

## 7. Erledigt (zuletzt)

- **0.9916a** ([Auftrag](docs/auftraege/0.9916a-querformat-neu.md), Regeln `docs/regeln.md` 45): Querformat nach Entwurf E: `viewNowK` ab 600 px und ≥ 1:1 (nur noch `land`, kein `land3`/`#rail`), neue Behälter `#lbar` (`#btnZooI`, `#btnTasks`/`#tasksNew`), `#tasks`/`#tlines`, `#foot`/`#gcol`, `#bx`/`#bact` (`#btnMv`)/`#bend`; `landMove` hängt Elemente nach `LANDMV` um (Rückweg über Kommentar-Knoten), `landRender` (Umbau-Plätze, ⇄, Aufgaben, ❗ über `tasksSig`/`state.taskSeen`), `taskList`; Lupe `.landz` in `placeZoomBtn`; `zHeute` in `prevHtml`, `chipKind` (`k-hab/nat/spec/nb/gold`) in `chipRow`; `purseFly`/`PURSEN` nach dem Einkommen. Tests: neu `jsd9916a.js`, `quer.js` Schritt E (844×390, 740×360, 640×360, 1280×720, Bilder `build/quer-e-*.png`), angepasst `quer.js` (Profil-Knopf in der Leiste), `jsd64a` (Team in der Fußleiste).

- **0.9915a** ([Auftrag](docs/auftraege/0.9915a-kampagne-akt1-schliff-lage-darstellung.md), Regeln `docs/regeln.md` 44): Szenen ohne Rahmen (`.kszene`, `KSZ`), Häppchen-Objekte `{t,karte,sterne}` in `kampJ`, `kampFixAt` in `hypo`, ▶-Häppchen `gefuehrt.weiter` (`K0.nx`, `KM.nxDone`, `kampDimTargets`), `seEnd`/`tutEndIc` mit `frei`; `kampRenderCheck` (Signatur `KCSIG`) in `render`, Tipps ohne Tagesgrenze, Tipps `ausbau`/`vielfalt`/`praegung` neu, `nachbar`/`kartenwahl` weg; `regeln.kasse_hinweis` (`debtNote`), `kampAus('winter')`, `karten_aus` (`kampKatOk`), `hand_jz` (`kampHandFill`), Szenen `*_ende`; `CHTOP`/`CHLAST`; Oase `kategorien` ohne `attr`, bedroht aus über `kampAus('rote_liste')`, Teaser `kampShopHint` unter den Angeboten, `preis_f` (`kampPreisF` in `eroeffF`), `mappe_sicher` (Zuschuss, `K0.msz`, `K0.kasse0`), Mappen-Text mit Anzahl;
  Lage: `lagen.json` `anteil` 0,25/`abstand` 1/`farbe`, `lageOverlay` mit `pattern` + `.lagei`, `lageStrip`/`LAGE_STREIF`/`lageArt` (Streifen außerhalb, 🚗 mit `liveOn`), `computeView` mit Streifen, `infoProg='lage'`. Tests: neu `jsd9915a.js`, `quer.js` Schritte 30/31 (Bilder `build/quer-lage-*.png`, `build/quer-kamp3-*.png`); angepasst `jsd9907a` (Lage ¼/Abstand 1, Streifen), `quer.js` Schritt 21, Bot `kamp9913a.js` (Kasse nach dem Sommer).

- **0.9914a** ([Auftrag](docs/auftraege/0.9914a-kampagne-zoo1-neu-sterne-kettenreaktion.md), Regeln `docs/regeln.md` 43): Jasper ohne Emoji am Namen, ↻ für Drehen, Tipps `gastro`/`natur` beim ersten Bau (gelb/lila), BP-Häppchen `gefuehrt.bp` (`K0.bp`, `KM.bpDone`, `data-kbpok`); Zoo 1: `kategorien` je Jahreszeit (`kampKatOk` in `weightOf`/`zkPools`), Startdeck nur Gehege, `regeln.lebensraum` (`habRulesOn`/`habRule`/`habViol`), `ziele` mit `null` (`seOf0` `frei`, `.gbar.nogoal`, `endDay` `reach`), Szenen `herbst`/`winter` (`{a:'jz'}`), Tipps `fluss`/`fluss_klump` (`kampFluss`), Stern `herde` statt `schnellstart`;
  Sterne am Ende `kampStarsEnd` (nur bei Sieg, `K0.neu`, Szene `sterne`, `sterne_szenen` je Anzahl), `K0.tp`/`d3` weg; Kettenreaktion `chainSteps`/`chainAnim` (`.chval`/`.chlab`, `CHMAX` 6, Budget ≈ 5 s). Tests: neu `jsd9914a.js`, Bot `kamp9914a.js` (`MEAS=1 SEEDS=6`), `quer.js` Schritte 28/29 (Bilder `build/quer-sterne-*.png`, `build/quer-kette-*.png`); angepasst `jsd9912a`/`jsd9913a`/`kamp9913a`.

- **0.9913a** ([Auftrag](docs/auftraege/0.9913a-kampagne-zoo2-zoo3-lebendige-gehege.md), Regeln `docs/regeln.md` 42): Regeln je Kampagnen-Zoo (`regeln_standard` + `zoos.*.regeln` → `kampRegeln`/`KREG`/`kampAus`, `MERKAUS` statt `TUTNOW&&!TUTTR`, `tut0Aus` für Wünsche/Glück/Zucht); Shop je Zoo (`kampShopT`/`kampShopOk`/`kampShopLk`, geführte Mappe `gs`/`gsDone`); Zoo 2 Oase + Zoo 3 Regenwald in `kampagne.json` (Gold/Krone `kampGoldKrone`, geführter Wüsten-Bau `kampG`/`gDoneZ`, Sterne `mosaik`/`goldgraeber`/`publikum`/`charakter`, 10 Tipps, Sprecher Prunk, `kampAufJ`, `akt2_hinweis`);
  Nasenbär `nasenbaer2`/`nasenbaer3`/`3s`/`3q` (Persönlichkeit `kampDayEnd` in `endDay`, `kampPersHtml`), Expedition fest je Kampagne (`kampExpTier`, Erbe `{k,ab}`, Rückkehr Akt II), `hab2` über `isHab` + `zlPurity`, Leittier `kampLeit` (`kamp:"leit"`); lebendige Gehege (`liveOn`/`livDeko`/`livD`, CSS `lvWack`/`lvHupf`/`lvDreh`, `.dekol`, `META.liveOff`, ☰-Schalter).
  Tests: neu `jsd9913a.js`, Bot `kamp9913a.js` (`MEAS=1 SEEDS=6`), `quer.js` Schritte 26/27 (Bilder `build/quer-kamp2-*.png`, `build/quer-live-*.png`); angepasst `jsd9912a` (Zoo 2/3 gesperrt statt „kommt bald“), `jsd68a`/`jsd93a` (Früh-Bonus-Muster, `MERKAUS`). Beim Testen gefunden: Kampagnen-Samen über `Math.random` beim Laden verschob den Zufall aller Spielarten (jetzt `Date.now`), Nasenbär-Varianten `3s`/`3q` immer `gone` (sonst im normalen Spiel angeboten).

- **0.9912a** ([Auftrag](docs/auftraege/0.9912a-kampagne-geruest-zoo1.md), Regeln `docs/regeln.md` 41): Kampagne in `10k-kampagne.js` (`KAMP_DATEN`, `META.kamp`/`META.slots.kamp`, `kampLoad`, `kampHtml`, `kampStart`/`kampWeiter`/`kampPlan`/`kampZooStart`, `STERN_WIRKUNG`, `TIPP_WIRKUNG`, `kampCheck`, `kampModalHtml`, `kampCoach`, `kampMarks`, `kampBadge`, `kampFin`, `kampRw`/`kampSync`);
  Haken: `gRun` ohne Kampagne, `TUTNOW` über `kampEinfach`, `startZoo` (`kampZooStart`), `advance` (Shop aus), `makeOffer`/`weightOf`, `deckOpen`/`specLocked`, `renderModal`/`guideHtml`/`renderCoach`, ☰-Schalter, Titel-Knopf; Karten Nasenbär (`hab:'frei'`) + 14 Exoten (`kamp`, sonst `gone`), Karakal/Andenkondor in `habRule`.
  Tests: neu `jsd9912a.js`, Bot `kamp9912a.js` (`MEAS=1 SEEDS=6`), `quer.js` Schritt 25 (Bilder `build/quer-kamp-*.png`).

- **0.9911a** ([Auftrag](docs/auftraege/0.9911a-tutorial-schliff-mappe-lage-verlauf.md), Regeln `docs/regeln.md` 40): `tutTaskP` (Aufgabe beim letzten Häppchen), `tutEnde`/`tutEndIc` (`{x:ende}`, `texte.tag_ende_rv`), Spotlight mit `.overlay` (kein `#coach`-Loch), `hintOk` im Tutorial aus, Jasper nach Zoo 1 (`zwischen_karten`/`zwischen_team`), `ZOOAUTO`, Jasper-Kasten im Papier-Look;
  `mappeN()` 2/3 Bewerber überall; `lageLog`/`lageTxt` in `logSeason`/`logZoo`/`rpSnap`, `runText`, Rückblick; Hinweis-Texte `wish`/`show`/`jagd`/`habr`/`mile`. Test neu `jsd9911a.js`, `quer.js` Schritt 24 (Bilder `build/quer-jasper-*.png`).

- **0.9910a** ([Auftrag](docs/auftraege/0.9910a-tutorial-feedback-spotlight.md), Regeln `docs/regeln.md` 39): Spotlight `#tutDim` (`tutDimTargets`/`tutDimRender`, Klick-Abfänger), Aufgabe im Jasper-Kasten (`#coach.task`), `bau_hinweis` mit `{F}`, `DET` zu bei Bau-Schritten, `fitUnderInfo` mit `at`-Feldern; `tutBN`, `tutX` `{w:…}`, Glow `~Text`;
  Warzenschweine-Karte groß, Zebras/Bratwurst/Giraffen-Texte; `ownLbl`/`hbBadge`/`natIc`, `bmkGain(…,lbl)`, `.info.paper` 40vh; Texte `scheu`, Bratwurst „🌾 Savannen-Gehege“. Tests: neu `jsd9910a.js`, `quer.js` Schritt 23 (Bilder `build/quer-spot-*.png`).

- **0.9909a** ([Auftrag](docs/auftraege/0.9909a-lage-schalter-laufstart.md), Regeln `docs/regeln.md` 38): Lage-Schalter aus dem ☰-Menü (`data-lagem`) an den Laufstart (`data-zslage` in `zlSetupHtml`, neben 🐢 5 Tage), `run.lage` beim Laufstart (Tutorial 0), `lageRoll` nur `run.lage`, alte Läufe in `loadMeta`;
  Zeile in Profil-Fenster/Zoo-Übersicht, `runText`/`sumTags`/`fbText`. Test neu `jsd9909a.js`.

- **0.9908a** ([Auftrag](docs/auftraege/0.9908a-platzier-vorschau-texte.md), Regeln `docs/regeln.md` 37): `prevHtml` im Papier-Look (`pc-row`, Kärtchen `.pc-sm[data-det]`, Kopf `.bmh` mit `mkWhere`/`costTxt`, Zahlen `.mkr2`, kein „Details“-Knopf), zweiter Tipp aufs Kärtchen schließt `#detSheet`; Tutorial-Leuchten `#info .resbig` → `#info .mkr2`;
  `tx()` (Modul 03), `HINTS`, statische Glossar-Zeilen/-Abschnitte, Tutorial-Menü aus `texte_de.json` (Rest → Abschnitt 6). Tests: neu `jsd9908a.js`, `quer.js` Schritt 22 (Bild `build/quer-platz-*.png`).

- **0.9907a** ([Auftrag](docs/auftraege/0.9907a-profile-fruehling-drehung-lage-texte.md), Regeln `docs/regeln.md` 36): Ausbau-/Umzugs-Vorschau (`upPrevHtml`/`mvPrevHtml`), feste Drehung (`state.vrot`/`vrotL`, `computeView(force)`), Frühling verfehlt → `fruehRest` aufs Sommerziel,
  Profile neu (`profFx`, `bldSet`/`gehN`, `profile.json` `spezial`/`geb`), Freundschaften im Startdeck getrennt (`friendSplit`), Otter + Schwan gestrichen, Lage am Rand (Test, `daten/lagen.json`, `META.lage`). Punkt 7 (Texte auslagern) nicht gebaut → Abschnitt 6. Referenzfälle mit `aktualisiere`: nur 50 (Kapitänin, Korallenriff ohne Wasser-Nachbar ×0,8 N statt Wüste −1 N; Gesamt 192 614 → 191 117, ×0,992); angepasst `jsd84a` (Biologin 3 Karten), `jsd99a` (Dschungel mit Stress).
  Tests: neu `jsd9907a.js`, `quer.js` Schritt 21 (Ausbau-Vorschau + Lage, Bild `build/quer-ausbau-*.png`).

- **0.9906a** ([Auftrag](docs/auftraege/0.9906a-kein-streik.md), Regeln `docs/regeln.md` 35): Streik gestrichen (`strike`, `CTX.strike`, alle Abfragen in `evalB`/`scoreZoo`/`hasSpec`/Team/Auszählung), `strikeNote` → `debtNote` (Fenster `strike` nur Kaufsperre + Zinsen, danach Hinweis „🪙 Kasse im Minus“), Texte ohne Streik. Test neu `jsd9906a.js`. Referenzfälle mit `aktualisiere`: nur 03 und 15 geändert (Kasse −2 bzw. −39 mit Team, früher Streik; Gesamt 227 900 → 368 804, 109 935 → 112 029).

- **0.9905a** ([Auftrag](docs/auftraege/0.9905a-futtersack-startdeck-safari.md), Regeln `docs/regeln.md` 34): Tutorial-Shop gesperrt bei Erklär-Schritten (`tShopLk`), Absicherung `tutShopFix` (Futter/Bewerber); Startdeck `DKHABS` (Lebensräume beim Deckbau, Ursache der Doppel) + `subPick`/`subGeh`;
  Safari-Ranger Gastro +1 BP (`costParts`, `profile.json`). Test neu `jsd9905a.js` (Gegenprobe: alter Stand mit 2× Polarfuchs).

- **0.9904a** ([Auftrag](docs/auftraege/0.9904a-tutorial-schliff-revier-kurzuebersicht.md), Regeln `docs/regeln.md` 33): Tutorial Sommerziel 30 000, `zoos[n].habs` + `tutHabs` (Zoo 1 ohne Wald), `tutCardFit`;
  Revier-Ring für Beutetiere in `revierMarks` (grün gestrichelt `.revz`, Revier-Band grün), alte Stress-Schilder in `labs` weg (`bOn`); Kurzübersicht gebauter Gebäude (`bldName`, `fdBoxHtml`, `.bmk`/`.bmh`, `chipRow(…,noDet)`, Papier-Farben).
  Tests: neu `jsd9904a.js`, `quer.js` Schritt 19 (Kurzübersicht, Bild `build/quer-kurz-*.png`) und 20 (große Karte 360×740/Pixel 7, Bild `build/quer-tutkarte-*.png`); angepasst `jsd9903a`/`jsd67a` (Sommerziel).

- **0.9903a** ([Auftrag](docs/auftraege/0.9903a-tutorial-neu.md), Regeln `docs/regeln.md` 32): Tutorial als Weltreise (`run.tut`+`run.wr`, 4 Tage, 4 Zoos), feste Pläne `tutorial.json` `zoos` (`tutPlan`/`tutWrOpts`/`tutZooStart`/`tutWinHtml`/`tutOffer`/`tutOldFix`),
  Kapitel `z1fr`…`z2he`, `TUTNOW` nur Zoo 1, ab Zoo 2 Profil/Wetter/Wunsch/Zucht/Hinweise; Merkmal-Bänder `bandsAnimal`/`bandsOf`/`bandPreview`/`bandList`/`bandMarks` (Modul 06, CSS `.mband`/`.mbtag`), `labs` ohne Doppel.
  Tests: neu `tut9903a.js` (ersetzt `tutcal5.js`, in `pruefen.sh`), `jsd9903a.js`, `quer.js` Schritt 5 (Weltkarte) und 5b (Zoo 2, Band-Bild `build/quer-baender-*.png`); angepasst `jsd67a`/`68a`/`70a`/`71a`/`75a`/`93a` (Weltkarte, Kapitelnamen, Ziele, Füllkarte), `textbild-tutorial.js`.

- **0.9902a** ([Auftrag](docs/auftraege/0.9902a-einmal-angebote-umbau-vorschau-verlauf-krone.md), Regeln `docs/regeln.md` 31): Einmal-Angebote `radio`/`doku`/`foto` (`EINM_TAG`, `genEinmal` 3/4); Umbau-Vorschau `umbPend`/`umbApply`/`umbSim`/`umbPrevHtml`, `data-umbok`; Verlauf `tg` in `logSeason`/`runText`/Rückblick;
  Kronenfeld nur aus `state.zl` (Stufe `keine_krone` → nur `crown2`), `CROWNF`/`PURN` frisch in `scoreZoo`, `kroneWarn` → `META.lastErr`; `wShowFull` nur Trubel. Test neu `jsd9902a.js`.

- **0.9901a** ([Auftrag](docs/auftraege/0.9901a-merkmale-promis-auswilderung-futter.md), Regeln `docs/regeln.md` 30): `MERK` alle ×1,4 (Belugas 0,5, Leckerli 0,55); Promis `tarnzelt`/`faehrte`/`artengala` (Karten am Ende von `karten.json`, Texte, Fleiß-Ziele, Zähler `beuteGeh`/`bedrohtGeh`, `VCOND`),
  Luna über `ruheN` (+1, doppelter Schritt), `versteckN`/`revierN` mit `vs`; `wrAuswild` nur Herbst; Futter `feedPool`/`feedLists` (Mehrfachmenge `run.deck`, Hinweis), `data-feedb` findet Ausgaben; Icons `icSplit`/`icB`/`.icx`.
  Tests: neu `jsd9901a.js`; angepasst `jsd64a`/`jsd72a`/`jsd78a`/`jsd91a`/`jsd93a`/`jsd99a` (×1,4, Luna), `jsd79a` (30 Fleiß-Ziele), `jsd98a` (9 Promis), `jsd85a`/`jsd87a` (Auswilderung Herbst), `jsd94a` (Futter: beide Gehege im Lauf-Deck).
  Referenzfälle mit `aktualisiere`: alle 51 geändert, Median ×0,976, Spanne ×0,869–×1,114. Nebenbei behoben: zwei Kommentare hatten Code verschluckt (Sven Frost/Aquarium/Mia in `evalB`, Auswilderung „einmal je Jahreszeit“) – nur im Zwischenstand, nie veröffentlicht.

- **0.99a** ([Auftrag](docs/auftraege/0.99a-stella-lebensraum-merkmale-rueckblick.md), Regeln `docs/regeln.md` 29): Stella `spotOf` nach Ist-Wert (`SPOTOFF`, Zwischenspeicher `VSC`/`vsSig`); ein Verstärker je Ziel `vsPick`/`vsCands`/`vsActive` (`VSFORCE`), Anzeige `.vray.off`/„wirkt schon“;
  Winter `hab` ×0,75/×0,5; ruhig/trubel für alle Gastro/Attraktionen (`karten.json`, `merkmale.json`, `tagfx.ruhig/trubel`); `MERK`/`merkF`, `showN` nur Trubel, `ruheN`/`versteckN`/`revierN`, `strOf` nur `nb`, Dschungelforscher ohne Stress (`dsch`), `strzMarks` direkt, `revierMarks`; `fsShowFull` nur Trubel;
  Rückblick `rpSnap` (in `logSeason`) → `run.replay`, `RPTMP`/`RPMAX` (Modul 09), `rpSaveHtml`/`rpSave`/`rpDel`/`rpBoard`/`rpHtml`, Bildschirm `replay`, Highscore-Knopf `data-rpopen`. Größe: etwa 4 KB je Jahreszeit bei 28 Gebäuden (≈16 KB je Zoo).
  Tests: neu `jsd99a.js`, `quer.js` Schritt 18; angepasst `jsd64a`/`jsd72a`/`jsd78a`/`jsd91a`/`jsd93a` (Show-Werte, keine neutralen Gastro mehr). Referenzfälle mit `aktualisiere`: alle 51 geändert, Median ×1,02, Spanne ×0,86–×2,87 (×2,87/×1,37 nur Winter-Lebensraum-Prüfung, sonst höchstens ×1,67).

- **0.98a** ([Auftrag](docs/auftraege/0.98a-preise-promis-besuchervielfalt.md), Regeln `docs/regeln.md` 28): Stufe 3 ohne `teurer`; `RARW` 5/2 + `promi` 3 (`weightOf`, `zkW`), Promis `rar:'sehr selten'` in `karten.json`;
  Besucher-Vielfalt `besVielfalt`/`bvF`/`BVIEL` in `scoreZoo` (+ `ZTXT.bviel`, Zoo-Übersicht, Regeln, Glossar); Eröffnungsangebot `eroeffOn`/`eroeffF` in `priced`/`mappePrice`/`profiPrice`, Hinweis `eroeffHtml`; `breakdown` Wiederholung nach `sameArt`.
  Tests: neu `jsd98a.js`, angepasst `jsd96a` (Preise), `jsd97a` (RARW, Grenzen), `jsddaten` (Stufen). Referenzfälle mit `aktualisiere`: 44 von 51 mit anderer Gesamtzahl (×1,10–×1,25, nur Besucher-Vielfalt).

- **0.97a** ([Auftrag](docs/auftraege/0.97a-groesse-braunbaer-sammler-seltenheit.md), Regeln `docs/regeln.md` 27): `deckMixData` mit `gr` (Gehege je Felderzahl, ⬢1–⬢4), Weltkarte mit Größen-Gruppe (`.wrsep`); Braunbären `W(nb,'gebirge')` + Text;
  `zkPools` zählt Einzigartige gegen `sammel` aus `run.spec`; `RARW` selten 4/legendär 1; `zkDeal` zieht das Selten-Los gewichtet (`zkOrder`/`zkW`). Test neu `jsd97a.js`. Referenzfälle mit `aktualisiere`: 1 von 4 Braunbär-Fällen mit anderer Gesamtzahl (Fall 02: 145 965 → 150 405).

- **0.96a** ([Auftrag](docs/auftraege/0.96a-futter-zucht-stufen-anzeige.md), Regeln `docs/regeln.md` 26): Stufe 3 `teurer` 1,1; Gebäude-Schlüssel `bldK` (Art + Futter) in `build`/`hypo`, `sameArt` für alle Art-Vergleiche (`previewAt`, `dupOf`, `multiAdj`, `builtUnique`/`ownsUnique`, `einzel`, Hand-/Angebotszähler, Meilenstein-Hinweis, `twinMarks`, Freundschaft, `auswilder`, `fsPair`, Zucht),
  Ausbau `upFdKey` (+ `ok0` im Undo); Zucht `z2Breed` am Anfang von `endDay` (jeden Tag), Jungtier → `run.deck` + `state.jtNext` → `startDay` auf die Hand, Banner `bornBanner`, `wrGoal` Nachwuchs zählt am letzten Wintertag `state.z2born` (`z2bornD`);
  Verstärker `vstTargets`/`vstInfoHtml` (Info-Feld, Brett: `hl`, Linie, Zuwachs), `deckMixData`/`specDeckMix` (`.spdmix`) in Stellenmarkt, Mappe, `data-cspec`; Weltkarte zweite `.wrstrip`. Test neu `jsd96a.js`.

- **0.95a** ([Auftrag](docs/auftraege/0.95a-stufen-weltreise-standard-natur.md), Regeln `docs/regeln.md` 25): Weltreise und Futter Standard (`enterCamp`: `wr` immer außer Tutorial/`META.klassik`, kein `foodOff`/`test`/`tv`; Schalter `data-zsfood`/`data-zswr`/`data-vtm`/`data-vtest` weg, `verstOn` ohne `META.testVerst`);
  5 Stufen (`stufen.json`, `STMAXN`, `ST5MAP`/`st5`, Umrechnung in `loadMeta` mit `META.st5`); `ZLSEAS` Sommer 1,45; Umbauten `natur3`/`natur` mit `nat:'leer'`/`'nur'`. `docs/plan/nach-0.94a.md` gelöscht.
  Tests: neu `jsd95a.js`; alle Tests setzen `META.klassik=1` (bzw. `=0` bei Weltreise), `sim94.js` spielt standardmäßig Weltreise (`KLASSIK=1` alt), Weltkarten-Klick per `dispatchEvent` (alter jsdom-Fehler weg).

- **0.94a** ([Auftrag](docs/auftraege/0.94a-vier-tage-frost-futter-spezialisten.md), Regeln `docs/regeln.md` 24): `fxLine` ohne „|“; 4 Tage Standard über `run.days` (`isD4`/`runDays`, alte Stände `run.d4`), Schalter `data-zsd4` → `META.d5` „🐢 5 Tage“, kein 🧪, Bestwerte/Pokal/`cu` ohne Sonderfall, Highscore/Feedback `d5`;
  `wrRollOpts0` stellt „nie nur leicht/schwer“ nach Stufen-Abweichung wieder her (fiel im 4-Tage-Modus auf); Futter auf Gebautes (`data-feedb`); `rudel`/`fluester`/`patin` (tier 3); `winterMarks` als Frost, `winterDayChip`; `todayHtml` mit Zoo-Boni (`data-tip`, `#tipBub`).
  Referenzfälle unverändert. Tests: neu `jsd94a.js`, `quer.js` Schritt 17; alte Tests mit `META.d4=0` bekommen `META.d5=1` (prüfen weiter 5 Tage), Testlauf-Prüfungen in `jsd77a/78a/80a/83a/88a` auf die neue Regel umgestellt, `jsddaten` (Kartenzeilen ohne „|“).

- **0.93a** ([Auftrag](docs/auftraege/0.93a-profil-knopf-show-spektrum.md), Regeln `docs/regeln.md` 23): Profil-Knopf `#btnProf` (`profOn`, `profBtnHtml`, Plakette `.stp`), Fenster `modal='prof'` → `profHtml` mit Reitern `PROFT` (`data-proft`); aus `zooBoxHtml` raus: Stufe, Boni-Chips, wachsende Spezialisten, Futter, Lebensraum-Regeln, „📖 Regeln“ (`ZRULES` ohne Wirkung, `mZooRules`/`mZooBack` weg);
  `profile.json` `person` (+ Profilwahl `.dkperson`); `showN` aus `evalB`, `SHOWBORED` 0,8 B, `boredMarks` (nur mit Vorschau), `showSpecHtml` im Detail-Fenster.
  Referenzfälle mit `aktualisiere`: 30 von 51 mit anderer Gesamtzahl (×0,937–×0,998, nur gelangweilte Showtiere). Tests: neu `jsd93a.js`, `quer.js` (Schritt 13 Profil-Knopf/-Fenster statt „📖 Regeln“, Schritt 16 Stufe im Profil-Fenster); angepasst `jsd86a` (Zoo-Menü ohne Regeln-Knopf), `jsd92a` (Stufe im Profil-Fenster).

- **0.92a** ([Auftrag](docs/auftraege/0.92a-schliff-stufe-ensembles-anzeige.md), Regeln `docs/regeln.md` 22): Fotograf nicht bei `state.fav` (`dayRoll`); Stufe in der Zoo-Übersicht `zooStageHtml` (`<details class="zstg">`, `stageBox(…,view)` mit Schließen, ohne ids);
  Ensemble `oeko` Öko-Viertel (`ENS_WIRKUNG.natur`); Chips Zeitung/Glückslos in `zooBoxHtml`, `genEinmal` ohne Doppel; `canPay(p<=0)`; CSS `.dsh>*{flex-shrink:0}`; Stufe 4 `ziel` 1,2; `kl_kueche`/`ruhlage`/`naturpur` ×1,2;
  `ensLog` → `zlog.en` → `runText`; `deckMixHtml(keys)` (Kartenwahl, Aufräumen, Deck-Fenster).
  Referenzfälle mit `aktualisiere`: 39 von 51 neu (nur Öko-Viertel, ×1,008–×1,039; ohne `natur` alle gleich). Geprüft: Preis 0 haben nur Geschenke (Mappe/Profi/Sack/Umbau haben immer Preis > 0).
  Tests: neu `jsd92a.js`, `quer.js` Schritt 16 (Gegenprobe ohne CSS-Korrektur: am Handy 360×560 drei Listen abgeschnitten); angepasst `jsd89a` (Stufe 4 ×1,2/×1,32), `jsd91a` (6 Ensembles, Spezialisten ×1,2).

- **0.91a** (als 0.90a beauftragt, Nummer war schon vergeben; [Auftrag](docs/auftraege/0.90a-ensembles-promis-spezialisten-auflagen.md), Plan `docs/plan/ensembles-spezialisten-auflagen.md`, Regeln `docs/regeln.md` 21): Show `showF` (×1,35 je Auslöser, Belugas 1,45, Leckerli 1,5, Nova doppelt, max ×2,5);
  Stress aus `evalB` nach `strOf` gezogen; Ensembles `daten/ensembles.json` → `ENS`/`ENS_WIRKUNG`/`ensFind` (Zwischenspeicher je Brett-Array)/`ensOf` (Prozent-Schritt in `evalB`)/`ensTaler` (`dayIncome.ens`), Entdecken `ensDiscover` (`sl.ens`, `state.ensNew` → `#ensPop`, `state.ensSeen`), Brett `ensMarks`, Zoo-Buch `ensBuchHtml`;
  Promis: Namen/Story (`story`) in `texte_de.json`, Icons in `karten.json`, `preis:1` in `costParts`, Look `.card.vst`/`.ocard.vst` (`vstVal`), Strahlen `vstMarks`, „⚡“ beim Zählen; 10 Spezialisten (`zweiraum` in `SPGRP`, `hirtin`/`grenz` per, `naturpur`/`kl_kueche`/`ruhlage`/`frueh`/`spurt` mult, `wetterfrosch` über `inspHid`/`winterSee`, `regie` in `ensF`, Freischaltung `s:regie`);
  Auflagen `daten/auflagen.json` (`AUFK`/`AUFA`/`aufK`/`aufPasst`/`aufKatHtml`, `WRLV` von dort, `kontinente.json` ohne `auflagen`), `ruleRoll`/`wrRollOpts0` mit Kategorien und Kontinenten, neue `show3`/`raub2`/`klein4`/`misch` (`ruleWhy`), `etat` (`buy`, `state.shop.etat`), `spflicht` (`wrGoal`), Vorlieben `VORL`/`vorlOf`/`vorlMarks`.
  Referenzfälle mit `aktualisiere`: alle 51 neu (Gesamt ×0,86–×2,1, Median ×1,13); Gegenprobe mit alten Show-/Verstärker-Werten und ohne Ensembles ergab alle Zahlen wie 0.89a.
  Tests: neu `jsd91a.js`; angepasst `jsd64a` (Show/Leckerli/Tribüne, Profi-Mappe ×1,4, Showtier-Zeile genau), `jsd72a`/`jsd78a` (Show-Texte), `jsd88a` (Belohnung vor `wrGo` auf null, war zufallsabhängig), `jsddaten` (Texte mit `ensemble`, Wertung nur noch > 0).
  Bekannt (schon 0.89a): `WR=1 sim94.js` meldet `click is not a function` (SVG-Punkt der Weltkarte im jsdom).
- **0.90a** (Chat 21.11., Tobi: „Vorschau aus funktioniert nicht“): Schalter wirkte nur auf Nachbar-Schilder beim Platzieren. Jetzt `pvHide()` (Modul 07, `META.pvOff`, nicht im Tutorial) auch für Auswahl-Hinweise (`trm`/`labs`-Schilder `.trl`, Hervorhebung),
  Info-Feld beim Platzieren (`infoHtml`: `h=null` → nur Karteninfo), Winter-Wirkungen (`winterMarks`, Handkarten `data-dead`, `zlDead`-Markierungen außer Profil/„Betroffene zeigen“, Info-Zeilen). Bleiben: Umriss, `ruleOverlay`, Naturflächen passt/nicht, „passt nicht, weil“. Test neu `jsd90a.js`.

- **0.89a** ([Auftrag](docs/auftraege/0.89a-schliff-stufen-umbau-auflagen.md), Regeln `docs/regeln.md` 20): Weltreise höchstens 2× derselbe Schwerpunkt (`wrRollOpts0`, Paare Region/Schwerpunkt, zweiter Durchgang erlaubt Gleichheit);
  Umbau-Fenster `umbConfHtml`/`umbConfOk` (`state.umbConf`, `#umbConfPop`, `data-umbcx`); Raubtier-Kenner `ms`; `META.pvOff`/`data-pvm` (Vorschau-Schilder/Linien aus, nicht im Tutorial); Eingang-„frei“-Regel gestrichen;
  Stufenwahl `data-stsel` → `screenArg.stSel`, Kasten `stageBox` (alle Wirkungen bis n, Ziele zusammengefasst, Start `data-cdeck`+`data-stage`); verbotene Paare `gelaende.json` `verbotene_paare` (`paarVerboten`, `ruleRoll(mapId)`, `mapRoll` mit `WRCTX`);
  Bratwurst `rq:savanne` (+ `RQS`/`ersatz`); `stTF(i)` Frühling 1. Nebenbei: `pointerleave` auf Brett/Hand und Brett-Klick ohne laufenden Zoo abgesichert. Referenzfälle unverändert (kein Fall mit Raubtier-Kenner).
  Tests: neu `jsd89a.js`, angepasst `jsd71a`/`jsd88a` (Stufe antippen + Start-Knopf), `quer.js` Schritt 15 und Menüweg mit „▶ Mit Stufe 1 starten“.

- **0.88a** ([Auftrag](docs/auftraege/0.88a-weltkarte-highscores-stufen.md), Regeln `docs/regeln.md` 19): Meilenstein `habSel` ohne `c.ms`; Auslosung nie nur leicht; Protokoll `ih` aus `inspHabs` (`inspHab` weg); `statOff` (Testlauf zählt, Bestwerte getrennt, `run.tv`);
  Highscores `deck` + `sum` (`sumSlim`/`csPrune`/`sumTags`, `data-hsum`, `summary` mit `view`, `data-sumback`); `META.stAll`/`data-zsstall`, `run.stTest`, `run.stNewAll`; Profil ohne Lebensraum mit `data-hdlock`/`.hdhint`;
  Weltkarte `wrWorldSvg`/`WMLAND`/`wrLage` (Daten `lage`, `staedte_lage`), Liste weg, `.wrlay` (Querformat zweispaltig), Klick über `[data-wrsel]` im Bildschirm-Handler. Tests: neu `jsd88a.js`, angepasst `jsd85a`/`jsd86a` (Karte statt Liste), `quer.js` Schritt 12 (Karte).

- **0.87a** ([Auftrag](docs/auftraege/0.87a-schliff-weltreise-arktis.md), Regeln `docs/regeln.md` 18): Naturfläche ändern 3 Felder (`UMB.natur.n`, `T.sel`, `data-umbfin`, `umbSelOverlay`); `earlyReward` im Testlauf +1 Stufe;
  Detail-Fenster `calcData`/`zooFxHtml` (genau = Zoo, Zeile „Sonstiges“ für Faktor-Änderung/Rundung, nur Vorschau, `detTarget` liefert `h`); Futter-Label „Wasser-Futter … (Stufe n)“ + Unterzeile; `winter.json` `stufe`, `wrHardRule` in `initZl`/`wSwap`, `inspStufeTag`;
  Auswilderung Sommer/Herbst; `natur_anteil` 0,4; Leichter Boden nicht mit Gebirge; Arktis-Zone `viewRotFor`/`northOf`/`state.north` (+ Plan `north`), ⅔-Regel in `natPlace`; Meilensteine `fits` (`c.ms`), `noRocks` für die Vorschau.
  Referenzfälle mit `aktualisiere` (nur Futter-Beschriftung in 2 Fällen, alle Zahlen gleich). Tests: neu `jsd87a.js`, angepasst `jsd85a` (Natur 0,4), `quer.js` Schritt 14 (Arktis-Zone hoch/quer, Drehen).

- **0.86a** ([Auftrag](docs/auftraege/0.86a-regionen-zoomenue-savanne.md), Regeln `docs/regeln.md` 16/17): Weltreise-Regionen: `kontinente.json` mit `kontinente` (7, Europa `staedte`), `regionen` (25, `foki`, Antarktis `frei`), `alt` (0.85a-Kennungen);
  `wrRollOpts0` schließt besuchte Kontinente aus (`wrKOf`, auch Europa), ein Ziel je Kontinent, Europa Auffüller bzw. Ersatz; Anzeige Region (`o.ort`) mit Kontinent darunter. Zoo-Menü neu: `zooBoxHtml(rail)` mit `ZT`/`ZD`,
  `zuchtNow`, `ZRULES`/`zooRulesHtml` (`#mZooRules`, `#mZooBack`), Rail ohne Knöpfe. Herde `HERD3`/`HERDMAX` in `habRule` (2 → ×1, ab 3 ×1,15, +0,1/Steppe +0,15, max ×1,75), Steppe-4er-Rabatt aus `costParts` entfernt.
  15 Freischalt-Gehege +1 Hauptwert (`karten.json`). Kronenfeld `crownPick`/`crownFits` in `initZl` (≥ 3 Lagen aller 4-Felder-Gehegeformen, ohne Rand bevorzugt, sonst meiste Lagen). Nebenbei: `shrinkMap` → `connectedPart(cells,[cx,cy])` startet in der Mitte (Flusstal schrumpfte selten auf 1 Feld, auch schon in 0.84a). Referenzfälle mit `aktualisiere`: 46 von 51 neu (39 mit anderer Gesamtzahl, ×0,91–×1,02). Tests: neu `jsd86a.js`, angepasst `jsd85a` (Regionen), `quer.js` Schritt 13 (Zoo-Menü).

- **0.85a** ([Auftrag](docs/auftraege/0.85a-weltreise.md), Regeln `docs/regeln.md` Abschnitt 16): 🌍 Weltreise-Modus `run.wr` (Schalter `META.wr`/`data-zswr`), Daten `daten/kontinente.json` → `WR_DATEN` (Modul 06, Abschnitt „Weltreise“).
  Lauflänge `runGoal(run)`/`wrGoalN` (statt `CAMP_GOAL`), Auslosung `wrRollOpts` (Pläne je Ziel vorab, `WRCTX` steuert Auflage, `wrQuota`/Fleckgrößen in `natPlace`, Leichter Boden in `genMap`), Wahl `wrPickHtml`/`wrGo`
  (Schritte `wr`, `wrgift`, `perk` mit `a.wrPerk`; vor Zoo 1 `reward.first`, ◂ Zurück über `zlBack`), Start `wrArrive` + `wrWelcomeHtml` im `rulePop`. Ziel-Auflagen `wrGoal`/`wrBadge`, Prüfung in `endDay` (`state.wrWait`, `state.wrFail`),
  Auswilderung `wrAuswild` (`#wrAusPop`, `run.wrGone`). Boni `run.boni`/`wrBon` (Gold `initZl`, Helfer `startDay`, Forscher `rollMarket`). Wunsch nur Sommer (`wishOn`, `WRWISH`/`wRw`, Getter in `WISH.arten5`,
  Geschenk `gmappe`, `state.wbp2`, Fenster `state.wpick`/`wpickDo`). Highscores `csCmp` mit `goal`/`zp`/`wr`. Kartenwahl-Lose `zkPools`/`zkDeal` (Modul 11) ausgelagert. Sichtachse → 🚧 Baugrube (5 zusammenhängende, `R.ax`).
  Tests: neu `jsd85a.js`, `quer.js` Schritt 12, `sim94.js` mit `WR=1` (Bot spielt eine Reise, `LOG=1` zeigt Seiten-Ausgaben).

- **0.84a** ([Auftrag](docs/auftraege/0.84a-flusstal-kartenwahl.md)): Flusstal: Ursache war nicht die Drehung (Flusstal hat `norot`), sondern das senkrechte Verschieben
  ohne Zoom (`SHIFT` durch Wischen oder `fitUnderInfo`): Das SVG ist beim flachen Gelände nur so hoch wie das Gelände (`--ar`), verschobene Felder wurden an seiner Kante abgeschnitten.
  Lösung CSS `.boardwrap:not(.zoomed) #board{overflow:visible}`; `quer.js` Schritt 11 (Gegenprobe ohne Korrektur: 9–13 Felder verdeckt). Kartenwahl `crewardStep('card')`:
  Pools `rare`/`comm`, Platz 1 selten, Platz 2 zu 50 %, Platz 3 gewöhnlich (Forscher 2). `WISH.early.gone`, Filter in `wishRoll` und Glossar. `regeln.md` 1.3 korrigiert. Test neu `jsd84a.js`, angepasst `jsd76a` (Kartenwahl: nur seltene glänzen).
- **0.83a** (Chat 13.11.): Testlauf „4 Tage“ schaltet Stufen und Herausforderungen frei (`z2After` schließt nur noch `run.seed` aus); Highscores/Bestwerte bleiben getrennt.
  Einmalig nachträglich in `loadMeta`: laufender Testlauf (`sl.run`/`runAlt`, `d4`, `zoo>=3`) → nächste Stufe, Merker `run.d4st`. Abgeschlossene Läufe sind nicht gespeichert (`sl.run=null`, Highscores ohne Profil),
  dafür gibt es keine Nachholung. Hinweistext am Schalter angepasst. Test neu `jsd83a.js`.
- **0.82a** ([Auftrag](docs/auftraege/0.82a-reparatur-gruppenbonus-kurven.md)): Futter-/Deck-Liste repariert: Detail-Fenster-Klassen umbenannt (`.dtrows`, `.dtrw`, `.dtv` … statt `.drows` …),
  `quer.js` Schritt 10 prüft Überlappung und Kontrast. `ruleRoll` ohne `locker` bei `run.d4`. Gruppen-Bonus `SPGRP`/`spGrpPer`/`spGrpF`/`spGrpFx` (Texte aus `schritt`), Label „💧 Name (n …) ×f“,
  `specVal` zeigt den Faktor. „Aktuell pro Tag“ über `yieldCmp` (scoreZoo mit/ohne, auch für Förderung). `einstieg` alle 0,8, `ZLSEAS` Herbst 1,6, Heizkosten 1,25/1,5,
  Kasse `monTxt`/`monHtml` (`.mneg`). Referenzfälle: 39 von 51 neu (Gruppen-Bonus, Gesamt meist ×1,0–1,2, höchstens ×1,97). Tests: neu `jsd82a.js`, angepasst `jsd80a` (Einstieg ×0,8).
- **0.81a** ([Auftrag](docs/auftraege/0.81a-winter-details-lotto.md)): Winter sichtbar: `winterHit(b,bs,idx)` (Modul 02, Faktor wie `inspFx`), Schilder `winterMarks` in `zlMarks`
  (Herbst blau `.wnt.pre`, Winter rot), `winterHitTxt()` im Wetterbericht und im Winter-Fenster `modal==='insp'`. `gross` ×0,75 / verschärft ×0,5, erst ab Zoo 3 (Auswahl in `initZl` und `wSwap`).
  `mxs(0)` = „0“. Aufstellung am Zähler: `aufOf(r)`/`aufBlock`/`aufHtml`/`aufToggle` (`#aufPop`), `state.yday.auf`; bei Bauen „Stand jetzt“ dazu.
  Detail-Fenster: `evalB`-`add` mit `{fa,fs}` je Faktor-Schritt, `breakdown` mit `a0/s0` und Faktor für Wiederholung/Ausbau; `detCalc`, `detSheetHtml`, `detTarget` (Gebäude oder Vorschau),
  `detOpen` über `data-det` im Info-Feld (`#detSheet`, Querformat rechts). Lotto `chance(.25)`, `specVal` „–“. `flSl`/`fsCheck` schließen `run.d4` nicht mehr aus (Bestwerte `cu` bleiben getrennt).
  `ZLSEAS` Sommer 1,35. Referenzfälle: nur 38/39 (Mindestgröße) mit neuen Zahlen. Tests: neu `jsd81a.js`, `quer.js` (Schritt 9), angepasst `jsd77a`/`jsd79a` (Testlauf zählt für Freischaltungen).
- **0.80a** ([Auftrag](docs/auftraege/0.80a-schliff-einstieg-shop.md)): Gesperrtes geheim: `buchCard` (❔/„???“, Farbe bleibt), `glossSpec` (nur Weg), `progHtml` und `fsNextHtml` über `unNameL`
  (Lebensräume sichtbar); Enthüllung `fsRevHtml` als `bigPop('fsRevPop')` bei `fsCheck('fl')` (`state.fsRev`), sonst `fsNewHtml` „✨ Neu entdeckt!“ mit `fsCardHtml` (`offerCard`/`specCard`).
  „Alles zurücksetzen“: `resetAsk(1|2)` (Fenster `#resetPop`, „LÖSCHEN“ `data-rs="go"`), `resetAll` löscht `SAVE_KEY` + `zoodeck-*`, `RESETTING` sperrt `saveMeta`, dann `location.reload()`.
  Werte ohne Prozente (Stress „×0,95“, Wiederholung „×0,75“, Ausbau „×1,75/×2,25“, Winter-/Profil-/Stufen-Texte), Wahrscheinlichkeiten bleiben. `priced` im Testlauf ×0,8 (aufgerundet).
  `.pcard.rg1/.rg2` kräftiger Glanz. Zoo-Übersicht ohne Freischalt-Kasten. `einTF(i)` aus `profile.json` `einstieg` (Zoogründer Stufe 1, Hinweis in der Stufenwahl).
  Eingang ≥ 2 bebaubare Nachbarn (`initRule`). Brett-Klick ohne `[data-q]` → `hexAt` (Felsen mit Sprengmeisterin). `runText`/`fbText` mit „🧪 Testlauf 4 Tage“, `fbAsk` auch im Testlauf.
  Shop-Leuchtpunkt `shopDot`/`shopMarkSeen` (Signatur je Reiter in `state.shopSeen`, `shopShelf`/`shopTabOf` jetzt global), Hinweis `foerd` (darf im Shop-Fenster erscheinen).
  Storch `MOMW.storch=0` und aus der Auswahl gefiltert. Referenzfälle mit `aktualisiere` (50 Fälle, nur Beschriftungen, alle Zahlen gleich). Tests: neu `jsd80a.js`, `jsd65a` (Leuchtpunkt ohne Leerzeichen), angepasst `jsd78a` (Feedback im Testlauf), `jsd79a` (Team geheim), `jsd93` (×1,1 mit Einstieg, Storch), `quer.js` (Schritt 8).
- **0.79a** ([Auftrag](docs/auftraege/0.79a-zoobuch-schliff-fleiss.md)): Freischaltungen: `daten/freischaltungen.json` (`zaehler`, `fleiss`, `kunststueck`) →
  `FREI_DATEN`/`FLZ`/`FLG`, setzt `how`/`n` in `FSG`; Fleiß-Ziele `g.fl`, `ev:'any'`. `fsPickRun` ist leer (kein `run.fsPick`, kein `fsIntro`), `fsCheck('fl')` prüft nur Fleiß.
  Zähler `sl.fl` (`flOf` mit Startwerten aus `statOf`/`cuOf`), `flAdd`, `flBuilt` (in `build`/`undo`, Gebirge an Felsen = `b.fels`), `flDay` (in `startScoring`),
  `flRare` (Shop, Kartenwahl `pick`, zwischen den Zoos), Futtersack, `hireSpec`, `finishGame` (spent über `run.flSpent`, zoos, winterFail), `endRun` (runs); `flSl()` nicht Tutorial/d4/Seed.
  Anzeige `fsProg`/`fsBar` („137/250 … (über alle Läufe)“ bzw. „Bestwert“), `fsNext`/`fsNextHtml` („Als Nächstes“ in Zoo-Übersicht, Sieg-Bildschirm, Freischalten).
  Zoo-Buch: `buchCard` kompakt (`.bkc`, `data-bko` → `screenArg.bkOpen`), Vollansicht `buchFull`; `buchLock` mit Kurztext `s`; Freundschaften `.frgrid/.frt`;
  `glossSpec(sl)` mit Gruppe „🔒 Noch freizuschalten“, `.pcard.locked` grau, Wirkung über `data-spo`. Tests: neu `jsd79a.js`, angepasst `jsd77a` (aufklappen), `jsd93` (keine 3 Ziele), `quer.js` (keine Einführung).
  Auslegung: Belugas = „Einen Zoo auf Stufe 2 oder höher schaffen“ (Tabelle: Zielwert 3).
- **0.78a** ([Auftrag](docs/auftraege/0.78a-feedback-kasten.md)): Feedback-Kasten nach dem Lauf (Modul 09): `endRun` setzt `run.fbAsked` und `sum.fb`, wenn `fbAsk(run)`
  (nicht Tutorial, nicht `run.d4`, nicht `META.fbOff`); `summaryHtml` zeigt vorher `fbHtml()` (Sterne `screenArg.fbS`, Schwierigkeit `fbD`, Text `fbC`, Häkchen `fbInc`).
  `fbText()` wie im Auftrag, `fbSend()`: `navigator.share` → `Capacitor.Plugins.Share` → `copyTxt` + „Kopiert ✓“; Abbrechen lässt den Kasten offen. `fbSave()` → `META.fbHist` (5).
  „Nicht mehr fragen“ → `META.fbOff`, Schalter im Menü `data-fbm`. Show-Schilder `labs()` als `pctF` (×1,25/×1,5, auch 🙈 Partyzoo), `mini()` übernimmt jedes „×a,b“.
  Testlauf-Ziele `D4TF=0,6` über `d4TF()` in `seTarget`. Neuer Test `jsd78a.js`, `quer.js` prüft den Kasten.
- **0.77a** ([Auftrag](docs/auftraege/0.77a-zoobuch-testmodus-aufraeumen.md)): Zoo-Buch `buchHtml` (Modul 11, Bildschirm `buch`, Reiter `screenArg.tab`:
  `cards`/`friends`/`spec`/`progs`/`free`/`zl`; alte Bildschirme `gloss`/`lex`/`prog` leiten über `BUCHALT` um). Kartenzustand `buchInfo` (entdeckt = `sl.lex` oder
  `statOf(sl).built`), Sperrgrund `buchLock` (Signatur → Profil, Verstärker, Lebensraum Arktis/Gebirge, `fsLocked`, Bonus) unabhängig vom laufenden Lauf; Filter `screenArg.bs`.
  `lexHtml`/`glossHtml`/`glossCards` weg, `friendsHtml(sl)`, `progHtml(1)` ohne Kopf. Testlauf „4 Tage“: `META.d4` → `run.d4` (+`run.test`), `DAYS0`/`isD4`,
  `syncCtx` setzt `DAYS`, `shrinkMap` und `natNow` ×0,8; `fsCheck`, `tallyUnlock` (Zustand wird zurückgesetzt), `z2After`, Pokal überspringen Testläufe. Formen (`shapes92`,
  `shapesOf`, `SHAPEN`, Brett-Markierungen) gestrichen, Referenzfälle mit `aktualisiere` (50 von 51 geändert). Shop-Bereich `foerd` (prog + ad), Leiste mit 📣.
  Neuer Test `jsd77a.js`, `jsd93` (Formen-Prüfung ersetzt), `jsddaten` (Gesamtwertung des 0.73a-Spielstands weicht ohne Formen ab), `quer.js` prüft das Zoo-Buch.
  Nebenbei: 4 Freischalt-Ziele „Sehr selten · …“ → „Legendär · …“; Tutorial überall 🎓. Abweichung: 6. Reiter „📜 Regeln“ (Glossar-Regeln und Hinweise-Schalter).
- **0.76a** ([Auftrag](docs/auftraege/0.76a-schliff-stufen-faktoren.md)): Glanz-Takt 4 s / 2,7 s (`glanz1`/`glanz2`, `--glzA`); `deckRows(keys,btn,extra)`
  mit Futterplätzen in der Infospalte, `.dval` ohne Umbruch, Knopf 90 px; Glanz und „Selten“/„Legendär“ in `offerCard` und Lauf-Deck (`cardRow`, `.kcard`, `rgName`).
  Stufen: `stufen.json` mit `wirkungen`, `stAb`/`stW` nehmen die höchste erreichte Stufe, `stTF` multipliziert `ziel`; `natNow` (Schwerpunkt anteilig in `natQuota`),
  `PURN`/`CROWNF` als `let` aus `syncCtx`, `keine_krone`/`gold` in `initZl`, `keine_wuensche` in `wishOn` und `rollSpecs`; altes „kein Gratis-Neuziehen“ entfällt.
  Prozente → Faktoren: `pctF(x)` = ×(1+0,8x) auf 0,05, Abzüge bleiben; `pct`-Einträge `[Name,fa,fs,n]` nacheinander, je Stück hoch n (`n` in `naturbund`,
  `bauleiterin`, Aquarium, Gold-Ausgabe); Show/Jagdrevier/Partyzoo als `pctF(Gesamtzuschlag)`; Plus-Programme liefern `{fa,fs}`. Texte überall „×1,2 B“.
  Referenzfälle mit `referenz.js aktualisiere` (gleiche 51 Aufstellungen, nur „erwartet“ neu). Prägung Gold `aus:1` (`praegLos`). Besucherliebling `chance(.25)`.
  Tests: `jsd64a/71a/72a/jsddaten` an neue Regeln angepasst (nichts gelöscht), neuer Test `jsd76a.js`.
- **0.75a** ([Auftrag](docs/auftraege/0.75a-glanz-einblendungen.md)): Seltenheits-Ecke `.rarc`/`shpWide` entfernt; Glanz-Schicht `<span class="glz">` (erstes Kind,
  `z-index:-1` in eigener Ebene `isolation:isolate`) für Handkarten (`rgOf(c.rar)`: `rg1` selten, `rg2` sehr selten) und Spezialisten (`rgSpec`: Stufe 2 `rg1`,
  Stufe 3 ohne Regelbrecher `rg2`; `.tm` und `.pcard`, alter `t3sh`-Glanz weg); gemeinsame Uhr `glzD`/`holoD` (negative Verzögerung), `no-repeat` auch im Holo.
  „sehr selten“ → „Legendär“ nur in Spielertexten (`rarLabel`, Futterplätze, Good Luck, Futtermeister, `FOODRN`), intern bleibt `rar:'sehr selten'`.
  Einblendungen `bigPop(id,inner,ok)` (Stil `.wishpop`): Auflage beim Zoo-Start (`state.ruleIntro`, vor dem Wunsch, nicht im Tutorial), Überraschungsfutter
  (`state.surprise`, Karte per `offerCard`). Tutorial-Häppchen `{t,karte,leuchten}` → große Karte `#tutCard` (`tutCardRender`, `TUTLEUCHT`). Tribüne `sehr selten`.
  Neuer Test `jsd75a.js`; `quer.js` tippt auch `.bigpop` weg.
- **0.74a:** Godot-Vorbereitung 2a–2c: alle Inhalte in `daten/*.json` (Karten, Merkmale, Spezialisten, Futter, Winter, Gelände, Stufen, Profile,
  Texte `texte_de.json`, Tutorial, Förderprogramme, Werbung, Ereignisse, Prägungen, Herausforderungen), Code-Wirkungen über Kennungen
  (`KARTEN_WIRKUNG`, `SPEZ_WIRKUNG`, `FUTTER_WIRKUNG`, `WINTER_WIRKUNG`, `PROG_/WERBUNG_/EREIGNIS_WIRKUNG`, `CHAL_WIRKUNG`, `TUT_WIRKUNG`, Stufen `stAb`/`stW`);
  Verhalten und alle angezeigten Texte unverändert (Referenzfälle, `textvergleich.sh`, Spielstand 0.73a lädt). Querformat-Fehler (bestand seit 0.73a):
  `railRender` kopierte die Zoo-Übersicht samt `#mClose`/`#zlBack` in die Seitenleiste → doppelte ids, „Los geht's“ und „▶ Weiterspielen“ ohne Wirkung;
  jetzt ohne Knöpfe in der Leiste. Tipp-Kasten `#hintBox` wartet bei offenem Fenster (`hintCheck`: nur `winter` zeigt sich, dann oben, Klasse `inmod`);
  letzte Knopfzeile (`.tnav`/`.shopbar`/`.btn` als letztes Kind von `.modal`) klebt unten. Neue Tests `quer.js` (Playwright), `jsddaten.js`, Textvergleich.
- **0.73a:** Totes Holz entfernt: alte Tutorial-Kapitel (`zls/zlssh/zlh/zlhsh/zlw`, `TUTCH_ALT`), `startTut`, `GUIDE` (→ `guideHint=()=>null`),
  Fenster `tutsolo`, `deckReady`, `fdMax`, doppeltes `PURN` (jetzt `const PURN=4`), Zoo-Profile `ZPROF` mit Profilwahl, `zlPick`, `profHints`,
  `PROFHAB`, `DECKPROF`, Profil-Umbau `zfix` und alle Profil-Abfragen in Wertung/Kosten/Taler (`state.zl.prof` bleibt als `'keins'` im Spielstand).
  Alte Modi: Freies Spiel (`enterSlot`, Gelände-Wahl `openMaps`/`mapsHtml`/`chooseMap`, „Neue Karte freischalten“, Spielende) und Zoolatro 1/Kampagne
  als Spieler-Modus; `loadMeta` behält nur Zoolatro-2.0-Läufe. **Der Zoolatro-1-Rechenweg (`enterCamp(…,true)`) bleibt**, das Tutorial läuft darüber.
  Tests aufgeräumt (`jsd64a/67a/68a/93/94/96` an heutige Regeln angepasst, `jsd94` Gebirge-Rand zufallsfest): alle Einzeltests ohne FAIL.
  Übrig (bewusst gelassen): Bildschirme `summary`/`perk`/`scores` (von Zoolatro mitbenutzt), `tmult`, `exitTut`-Zweige.
- **0.72a:** Schimmernd und Goldfelder/×4-Felder multiplizieren nacheinander (`evalB`, `mul`): Schimmernd + Gold = ×4, 2 Goldfelder = ×4;
  Hilfetext `HABRULE` (ganze Gruppe ×0,5, einzelnes Wasser-Gehege ×1); Showtier-Text (Trubel/Tribüne doppelt, höchstens +120 %);
  neuer Test `jsd72a.js`. Bekannt: `jsd94` „Gebirge: Rand ×1,5“ schlägt zufällig fehl, wenn das Randfeld auch an einen Felsen grenzt.
- **0.71a:** „Weiter ▸“ immer rechts (`tutNav`); `tutCheck` schaltet mehrere erledigte Schritte auf einmal (Tag-2-Hand);
  Profilwahl mit 8 Stufen-Knöpfen (`.stgrid`, gesperrt `data-stlock` + Hinweis); ◂ Zurück nach der Stufenwahl (`ZSTART`, `zlBackOk`, `zlBack`,
  in der Zoo-Übersicht bzw. Zoo-Profilwahl); Naturfelder fest (`NATN=18`, `NATFOCUS`, `natQuota`, `natPlace` in `genMap`, Flusstal-Strang 8);
  Seltenheits-Ecke auf Handkarten (`.rarc.r1/.r2`, Kostenpunkte nach links, `shpWide`), Stufe-3-Spezialisten glänzen (`.tm.t3`, `.pcard.t3`);
  Futterplätze nach Seltenheit (`fdMaxK`, `fdSlotsHtml`); neuer Test `jsd71a.js`.
- **0.70a:** Tutorial-Pause in der Vorschau (Schritt-Feld `pv` an Zebras/Bratwurst/Giraffe, Hammer gesperrt bis zum letzten Häppchen,
  alte Weiter-Schritte danach entfernt); ◂ Zurück in Häppchen; kein Willkommen-Feld im Tutorial; Früh-geschafft-Kasten (`earlyBoxHtml`,
  `state.earlyR`) mit 🎁-Abzeichen am Shop-Reiter und leuchtendem Geschenk; Zoolatro-Ziele Sommer/Herbst/Winter +20 % (`ZLUP`);
  `HFOODW` 11 → 4 (Lebensraum-Futter etwa halb so oft); `tutcal5.js` Fehler am Ende behoben; neuer Test `jsd70a.js`.
- **0.69a:** Frühlings-Shop-Reiter ganz gesperrt; im Tutorial keine Stress-Felder, keine Rote Liste, keine Zucht;
  Leuchten verschiebt Kostenpunkte/Symbole nicht mehr; Delfinshow-Text.
- **0.68a:** Tutorial-Gelände nicht gedreht, Felsen-Markierung, Platzhalter auf der Hand, „Sehen Sie“ nach dem Bauen, Merkmal-Texte aus,
  Fluss-Warnung aus, Sommer-Shop mit Futtersack (Steppenheu), Wasserfall 2,-1 / Bienen 2,-2, Kartenwahl nur Wasser/Savanne/Wüste.
- **0.67a:** neues Jasper-Tutorial Zoo 1 mit Häppchen-Texten.
