# Zoolatro in Godot 4 – Vorschlag

Stand 0.71a, ergänzt mit 0.9919a (26.12.2026: Abschnitte 1a, 2a, 3.4, 6, Reihenfolge und offene Fragen). Das ist ein Vorschlag, nichts davon ist entschieden. Grundlage: `docs/regeln.md` (Regeln mit Verweisen) und
`tests/referenz/` (51 Referenzfälle mit erwarteten Punkten je Gebäude).

## 1. Ausgangslage
- Das Spiel besteht heute aus rund 650 KB JavaScript und 110 KB CSS in einer Datei. Regeln, Anzeige und Speichern sind stark verwoben:
  `evalB` liest globalen Zustand (`state`, `TERR`, `BOARD`, `CTX`), Karten haben Wirkungen als **Funktionen** (`bonus`, `km`, `mult`, `per`, `tal`).
- Die Inhalte stecken als JS-Objekte im Code: 132 Karten, 74 Spezialisten, 30 Förderprogramme, 5 Werbungen, 16 Ereignisse,
  20 Winter-Bedingungen, Futter, Tutorial-Texte.
  Viele Wirkungen sind kleine Programme, z. B. `bonus:(nb)=>({a:cnt(nb,…)})`.
- Daraus folgt: **Die Wertung ist das Herzstück und das Risiko.** Die Oberfläche ist viel Arbeit, aber gut planbar.

## 1a. Stand 0.9919a – was als Daten vorliegt
- **Inhalte:** 23 Datendateien in `daten/` (154 Karten, 87 Spezialisten, 17 Futter + 6 Lebensraum-Futter, 20 Winter-Bedingungen, 30 Förderprogramme,
  5 Werbungen, 16 Ereignisse, 6 Ensembles, 12 Herausforderungen, 11 Prägungen, 6 Stufen, 10 Profile, Kampagne mit 3 Zoos und 31 Tipps).
- **Texte:** seit 0.9919a stehen alle Spielertexte der Module 07 (Anzeige), 08 (Shop/Menüs), 09 (Lauf) und 11 (Bildschirme) in
  `daten/texte_de.json` (Abschnitte `anzeige`, `shop`, `lauf`, `bildschirm`, zusammen 1 402 Texte, Platzhalter `{name}`), dazu die älteren Abschnitte
  (`card`, `spec`, `hinweise`, `glossar`, `karte`, `geld`, `tierwunsch` …). Kampagnen-Texte in `kampagne.json`, Tutorial in `tutorial.json`.
  In Godot: ein `tr()`-ähnlicher Helfer `tx(schluessel, werte)` mit denselben Schlüsseln; HTML-Auszeichnung in den Texten (`<b>`, `<i>`, `<br>`, `<small>`)
  wird beim Laden in BBCode übersetzt (`[b]`, `[i]`, Zeilenumbruch, kleine Schrift). Noch im Code: Texte der Module 01–06/10/10k und die
  statischen Knöpfe in `00-seite-und-stil.html` (in Godot ohnehin neu als Szenen).

## 2. Struktur in Godot 4 (GDScript)

```
res://
  autoload/
    Data.gd          # lädt Inhalte (Karten, Formen, Lebensräume, Futter, Spezialisten, Winter-Bedingungen, Profile, Stufen, Texte)
    Rules.gd         # reine Regel-Funktionen: fits, cost, eval_building, score_zoo, day_income, targets (kein Zugriff auf Szenen)
    Game.gd          # laufender Zoo (früher state): Phase, Tag, Hand/Stapel/Ablage, Gebäude, Taler; Signale an die Oberfläche
    Run.gd           # Zoolatro-Lauf (früher sl.run): Zoo-Nummer, Deck, Team, Futterstufen, Stufe, Profil, Belohnungen
    Meta.gd          # Gerätespeicher (früher META): Speicherplätze, Freischaltungen, Einstellungen, Bestwerte
    Save.gd          # Speichern/Laden (JSON in user://), Versions-Migration
    Rng.gd           # ein RandomNumberGenerator mit Startwert (für Bot, Tests, „Startwert“ im Lauf)
    Sfx.gd           # Töne
  rules/
    effects/         # eine kleine Klasse je Wirkungsart (siehe 3.2), z. B. NeighborBonus.gd, HabitatRule.gd, WinterCondition.gd
    MapGen.gd        # Gelände erzeugen (genMap0, shrinkMap, natPlace)
    Hex.gd           # Hex-Hilfen: DIRS, Nachbarn, Drehung, Randfeld, Abstand
  data/              # Inhalte als JSON/.tres (aus dem JS erzeugt, siehe 4.1)
  scenes/
    Main.tscn        # Bildschirm-Wechsel (Titel, Speicherplätze, Lauf-Einrichtung, Profilwahl, Zoo, Belohnungen, Sieg)
    Zoo.tscn         # Spielfeld: Board (TileMap oder eigene Hex-Zeichnung), Hand, Team-Leiste, Info-Kasten, Knöpfe
    Board.tscn  Card.tscn  HandBar.tscn  TeamBar.tscn  InfoPanel.tscn  Shop.tscn  Draft.tscn  Modal.tscn  Coach.tscn (Jasper)
  tests/
    test_referenz.gd # lädt tests/referenz/faelle/*.json, wertet mit Rules.gd, vergleicht Zeile für Zeile (GUT oder eigenes Skript)
```
- **Autoloads**: `Data`, `Rules`, `Game`, `Run`, `Meta`, `Save`, `Rng`, `Sfx`. `Rules` ist zustandslos und bekommt einen
  **Wertungs-Kontext** (Gelände, Gebäude, Jahreszeit, Team, Lauf-Daten, Tages-Ereignisse) als Objekt übergeben. Es liest keine
  globalen Variablen, so lässt es sich gegen die Referenzfälle testen.
- **Szenen** hören auf Signale von `Game` (`day_started`, `building_placed`, `day_scored(result)`, `phase_changed`) und rufen nur Methoden
  von `Game` auf. Keine Regel-Logik in Szenen.

### Welches Modul wohin
| JS-Modul | Inhalt | Godot |
|---|---|---|
| 01 Karten | Konstanten, `CARDS`, `SHAPES`, `HAB`, `TRAITS`, `PROGS/ADS/EVENTS`, `SPEC`, Kosten | `data/*.json` + `Data.gd`; Kosten → `Rules.cost()`; `Hex.gd` |
| 02 Zoolatro-Regeln | Winter-Bedingungen, Schneekönig, Veredelungen | `data/winter.json` + `rules/effects/WinterCondition.gd`; `Rules` |
| 03 Sprache | Texte `TXT` | Godot-Übersetzung (`.po` oder CSV), Schlüssel statt fertiger Sätze |
| 04 Wertung | Futter, Gelände-Erzeugung, `evalB`, `scoreZoo`, Angebote, `dayIncome` | `Rules.gd`, `MapGen.gd`, `data/food.json` |
| 05 Ton | Klänge, **und** `seTarget`/`syncCtx` | `Sfx.gd`; Ziele und Kontext → `Rules.gd`/`Game.gd` |
| 06 Spiel | `newGame`, Tagesbeginn, Bauen, Umziehen, Auflagen, Zoo-Übersicht | `Game.gd` (Ablauf), Auflagen → `rules/effects` |
| 07 Anzeige | Zeichnen, Hand, Info-Kasten, Shop-Logik, Kartenwahl, Abend | Szenen `Zoo/Board/Card/InfoPanel/Shop/Draft`; Shop-**Logik** → `Game.gd`/`Rules.gd` |
| 08 Shop/Menüs | Fenster, Shop-Seiten, Stufen, Hilfe | Szenen `Shop/Modal`, Stufen → `data/stages.json` |
| 09 Speichern/Lauf | Laden, Lauf, Belohnungen, Freischalten, `extra92`, Lebensraum-Regeln, Formen, Momente | `Save.gd`, `Run.gd`, `Meta.gd`; `extra92`/`habRule`/`shapes92` → `Rules.gd` |
| 10 Tutorial | Jasper-Schritte | `data/tutorial.json` + `Coach.tscn`/`Tutorial.gd` (Schritt-Maschine) |
| 11 Bildschirme | Titel, Speicherplätze, Profilwahl, Belohnungen | Szenen unter `scenes/screens/` |
| 00 Seite/Stil | CSS, Kopf | Godot-Theme (`.tres`), Schriften, Farben |

## 3. Die schwierigen Stellen

### 3.1 Wertung genau nachbauen
- Reihenfolge und Rundung aus `docs/regeln.md` Abschnitt 2–3 **wörtlich** übernehmen. Jede Zeile `parts` hat in den Referenzfällen
  einen Gegenwert, so findet man Abweichungen sofort.
- JS `Math.round` rundet .5 Richtung +∞ (auch bei negativen Zahlen). In GDScript `floor(x + 0.5)` statt `round()` verwenden.
- Ganzzahlen: Alle Werte sind ganze Zahlen außer den Faktoren. `total = A·S` erreicht Hunderttausende bis Milliarden: `int` (64 bit) reicht.
- Zwischenergebnisse, die JS zwischenspeichert (`shapesOf` mit voller Liste für Teilmengen, `topSet`, `KING`), müssen sich gleich
  verhalten (`regeln.md` 13.14).

### 3.2 Karten-Wirkungen (Funktionen) in Daten verwandeln
Von 132 Karten haben 70 einen Nachbar-Bonus (`bonus`), 18 eine Kombo (`km`), 2 einen Zoo-Multiplikator. 44 der 74 Spezialisten wirken auf
die Wertung (`per`/`mult`), dazu kommen Programme, Werbung, Ereignisse und Winter-Bedingungen.
Vorschlag: **wenige Wirkungsbausteine** mit Parametern statt Code je Karte, zum Beispiel
`{"typ":"nachbar_zaehlen","wer":{"cat":"essen"},"B":1}`, `{"typ":"faktor","wenn":{"tag":"show"},"N":1.5}`,
`{"typ":"umkreis","radius":2,…}`. Karten, die nicht passen, bekommen eine eigene kleine GDScript-Klasse (`effects/Custom_<karte>.gd`).
Erst auszählen, welche Bausteine es braucht (Skript über `CARDS`). Das ist ein eigener Arbeitsschritt (Teil 2).

### 3.3 Zufall
JS nutzt überall `Math.random`. In Godot über **einen** `Rng` laufen lassen. Dann sind Bot-Läufe, Tests und „Startwert“ reproduzierbar.
Gleiche Zufallsfolgen wie im JS-Spiel sind **nicht** nötig: Die Referenzfälle prüfen nur die Wertung fester Aufstellungen.

### 3.4 Systeme seit 0.74a (Daten oder Code?)
| System | Daten | Code-Teil (nachzubauen) |
|---|---|---|
| 🌍 Weltreise | `kontinente.json` (Kontinente, 25 Regionen, Schwerpunkte, Lage auf der Karte) | Auslosung `wrRollOpts0` (Regeln: besuchte Kontinente aus, höchstens 2× gleicher Schwerpunkt), Ziel-Auflagen `wrGoal`, Auswilderung |
| Ensembles | `ensembles.json` | 6 Prüfungen `ENS_WIRKUNG`, Erkennen `ensFind` |
| Auflagen / Vorlieben | `auflagen.json` (Kategorien, Kontinente, Vorlieben) | `ruleRoll`, `aufPasst`, 10 Vorlieben `VORL_WIRKUNG` |
| Lage am Rand | `lagen.json` | 6 Wirkungen `LAGE_WIRKUNG`, Randabschnitt wählen |
| 🗺️ Kampagne | `kampagne.json`: Szenen (Häppchen mit `t`/`karte`/`licht`), Tipps mit Auslösern, Sterne, Regeln je Zoo (`regeln_standard` + `zoos.*.regeln`), Kategorien je Jahreszeit, Spezialisten-Pools, Ziele, Texte der Hilfen-Frage | 31 Tipp-Auslöser `TIPP_WIRKUNG`, 7 Sterne `STERN_WIRKUNG`, Führung beim ersten Bau, Merker je Zoo (Hilfen-Frage), Nasenbär-Persönlichkeit, Expedition/Erbe |
| 🪙 Geld | `geld.json` (Grundeinkommen, Gastro-Deckel, Natur-Bau, Löhne, Preise) | Löhne/Streik/Nachzahlen (`payWages`, `onStrike`), Gastro-Einnahmen |
| 🐾 Tierwünsche | `tierwuensche.json` | Prüfung `twCheck`/`twEvening` je Art |
| Spielkarte (Desktop) | Texte `karte.*` | Bonus-Familien (`famOf`/`famRows`, Zuordnung in `regeln.md` 46), Satz-Bausteine |
| Kettenreaktion | – | Reihenfolge und Zeitbudget der Auszählung (`chainSteps`, höchstens 6 Schritte, ≈ 5 s) – reine Darstellung |
| Besucher/Natur-Farben | – | `bnFarbe` (Modul 03): färbt Wörter/Kürzel; in Godot besser gleich als BBCode in den Texten (`{B}`/`{N}`) |

**Code-Wirkungen, die noch keine reinen Daten sind** (Stand 0.9919a, Anzahl Funktionen):
Karten `KARTEN_WIRKUNG` 112 (bonus 76, km 23, tal 11, mult 2) · Spezialisten `SPEZ_WIRKUNG` 55 (per 22, mult 33) · Winter `WINTER_WIRKUNG` 18 ·
Förderprogramme `PROG_WIRKUNG` 15 · Ereignisse `EREIGNIS_WIRKUNG` 14 · Herausforderungen `CHAL_WIRKUNG` 12 · Vorlieben `VORL_WIRKUNG` 10 ·
Futter `FUTTER_WIRKUNG` 7 · Ensembles `ENS_WIRKUNG` 6 · Lage `LAGE_WIRKUNG` 6 · Werbung `WERBUNG_WIRKUNG` 5 · Kampagne `TIPP_WIRKUNG` 31 + `STERN_WIRKUNG` 7 ·
Tutorial `TUT_WIRKUNG` 26 (done 14, setup 6, mark 6). Dazu ohne eigene Tabelle: Besucherwünsche (12), Meilensteine (10), Tierwünsche, Lebensraum-Regeln (`habRule`).
**Zusammen gut 320 kleine Funktionen**, die meisten 1–3 Zeilen. Davon gehören rund 210 zur Wertung (Karten, Spezialisten, Winter, Programme, Ereignisse,
Futter, Ensembles, Lage, Vorlieben) und werden über die Referenzfälle geprüft; rund 110 steuern Ablauf und Führung (Kampagne, Tutorial, Herausforderungen).
Viele Karten-Wirkungen wiederholen dieselben Muster (Nachbarn zählen, Lebensraum, Kategorie) – vor dem Port lohnt eine Sortierung in Bausteine (3.2).

## 4. Reihenfolge des Ports
Geprüft 26.12. (0.9919a): Die Reihenfolge bleibt – **Wertung gegen die 51 Referenzfälle zuerst**, dann Lauf und Kampagne ohne Oberfläche, dann UI.
Neu dazugekommen sind Weltreise, Geld, Kampagne und Tierwünsche (alle in Schritt 4) und das Kampagnen-Tutorial (Schritt 7).

1. **Inhalte exportieren** (JS → JSON) – *Teil 2a erledigt: `daten/karten.json`, `daten/merkmale.json`, Wirkungen über Kennungen in `KARTEN_WIRKUNG`; Teil 2b erledigt: `daten/spezialisten.json` (`SPEZ_WIRKUNG`), `futter.json` (`FUTTER_WIRKUNG`), `winter.json` (`WINTER_WIRKUNG`), `gelaende.json` (Form über `genMap0`), `stufen.json` (Kennungen über `stAb`/`stW`), `profile.json`; Teil 2c erledigt: `texte_de.json` (`TXT`), `tutorial.json` (`TUT_WIRKUNG`), `foerderprogramme.json`, `werbung.json`, `ereignisse.json`, `praegungen.json`, `herausforderungen.json`*: ein Node-Skript liest `build/zoodeck.html` in jsdom und schreibt `CARDS`, `SHAPES`, `HAB`,
   `FOOD`, `HFOOD`, `SPEC` (ohne Funktionen), `INSP`, `DECKS`, `STAGES`, `MILE`, `FRIENDS`, Texte. Das passt zum Punkt „Inhalte als
   Datendateien“ der Liste. Danach die Wirkungs-Bausteine festlegen (3.2).
2. **Wertung** (`Hex.gd`, `Rules.eval_building`, `Rules.score_zoo`) **gegen die Referenzfälle**, Fall für Fall, bis alle 51 Fälle in allen
   Zeilen gleich sind. Erst die Fälle ohne Spezialisten und Winter, dann Winter, dann Spezialisten und Futter.
   Fehlende Bausteine (z. B. Karten, die in keinem Fall vorkommen) mit zusätzlichen Fällen abdecken: `referenz.js erzeuge` erweitern.
3. **Gelände erzeugen** (`MapGen.gd`): Formen, Felsen, Schrumpfen, 18 Naturfelder. Prüfen über Eigenschaften (Anzahl, Fleckgrößen,
   Fluss am Stück), nicht über gleiche Zufallsfolgen (wie `jsd71a.js`).
4. **Spielablauf ohne Oberfläche** (`Game.gd`, `Run.gd`): Tag, Baupunkte, Hand/Stapel, Kartenwahl, Jahreszeit, Ziele, Geld (Grundeinkommen, Löhne, Streik), Shop-Logik, Weltreise, Tierwünsche, Kampagne (Regeln je Zoo, Tipps, Sterne),
   Belohnungen zwischen den Zoos, Stufen. Dazu einen **Bot in GDScript** (wie `bot7.js`) als Absturz-Test und für grobe Balance-Vergleiche
   (Punkte je Jahreszeit ähnlich wie im JS-Bot).
5. **Speichern/Laden** (`Save.gd`) mit Versionsnummer.
6. **Oberfläche**: Spielfeld und Hand zuerst (Handy-Hochformat), dann Info-Kasten mit Vorschau, Shop, Kartenwahl, Fenster, Menüs, Querformat.
7. **Tutorial** (Jasper): Kampagne (`kampagne.json`: Szenen, Tipps, geführter erster Bau) und – falls es bleibt – das alte Tutorial als Schritt-Maschine aus `data/tutorial.json` (Felder wie heute: `t`, `only`, `at`, `pv`, `glow`, `mark` …).
8. **Ton, Effekte, Feinschliff**, Export Android (ersetzt die Capacitor-App) und Web.

## 5. Offene Fragen (für Tobi)
1. **Regel-Widersprüche** aus `regeln.md` Abschnitt 13 vorher klären: Reinheit ab 4 oder 6, 3. Doppel-Gehege 25 % oder 50 %,
   Show-Obergrenze, Gruppenbruch statt Einzel-Abzug, Schimmernd + Gold. Sonst baut man Eigenheiten nach, die keiner will.
2. ~~Totes Holz~~ → in 0.73a entfernt (Zoo-Profile, alte Modi, alte Tutorial-Kapitel, `GUIDE`).
3. ~~Zoolatro 1 und 2.0~~ → entschieden: nur Zoolatro (2.0) mit Stufen. Das Tutorial nutzt intern noch den alten Zoolatro-1-Rechenweg (`enterCamp(…,true)`);
   im Port reicht ein Modus mit Tutorial-Schaltern.
4. **Grafik**: Emojis wie heute (einfach, plattformabhängig) oder eigene Bilder (`ART`-Tabelle gibt es schon)? Hexfelder als TileMap oder selbst gezeichnet?
5. **Speicherstände**: Sollen alte Spielstände aus der Web-Version übernommen werden? Das ginge über einen Export als JSON.
6. **Plattformen**: Android und Web? iOS? Die Web-Ausgabe von Godot ist deutlich größer als die heutige HTML-Datei.
7. **Sprache**: Nur Deutsch, oder von Anfang an Übersetzungs-Schlüssel (empfohlen, weil `03-sprache` schon teilweise so arbeitet)?
8. **Parallelbetrieb**: Wird die HTML-Version während des Ports weiter verändert? Wenn ja, muss jede Regeländerung doppelt gebaut werden.
   Die Referenzfälle helfen dabei: Nach einer gewollten Änderung neu erzeugen, dann zeigen sie die neuen Sollwerte für Godot.
9. **Web-Export am Handy oder nur Android-App?** Godot-Web ist auf Handys spürbar größer und langsamer zu laden als die heutige Seite; installierbar als App wäre dann die Android-Ausgabe.
10. **Alte Spielstände:** Läufe, Freischaltungen, Highscores und Kampagnen-Stand (`META`) per JSON-Export aus der HTML-Version übernehmen – oder neu anfangen?
11. **Tutorial alt vs. Kampagne:** Soll das alte Jasper-Tutorial (Weltreise mit 4 Zoos) mit in den Port, oder ersetzt die Kampagne es ganz? Spart einen ganzen Baustein (`TUT_WIRKUNG`, 26 Funktionen, `tutorial.json`).
12. **Texte mit HTML-Auszeichnung:** in den Daten lassen und beim Laden umwandeln (Vorschlag), oder einmalig auf BBCode umstellen?

## 6. UI in Godot
Drei Ansichten, je eigene Szene über dieselben Bausteine (Brett, Hand, Info/Vorschau, Leisten, Fenster):
- **Handy hoch** – Entwurf noch offen; Kandidaten A (Kompakt-Leiste), B (Daumen-Zone), C (Register unten) auf der Design-Fläche „Zoolatro – UI-Entwürfe“ (Plan `docs/plan/ui-ueberarbeitung.md`). Heute: Jahreszeit/Tag oben mit 🎯-Klapp-Fenster für Aufgaben/Ereignisse/Programme (0.9918a), Brett, Hand unten.
- **Handy quer** – Entwurf E (0.9916a gebaut): links schmale Leiste (☰, Profil, Zoo-Infos, 🎯), Mitte großes Brett mit Fußleiste (Jahreszeit, Team, Geldbeutel, B × N), rechts Baubereich (Vorschau, Knöpfe, Hand, Tag beenden).
- **Desktop** – 0.9917a: Aufteilung wie quer (E), Vorschau als große Spielkarte nach Entwurf F (feste Kartenplätze, 5 Bonus-Familien mit Spalten B/N, Satz, Balken), Kopfzeile über dem Brett. Entwurf F gilt auch für die Vorschau am Handy (in HTML noch nicht).
- Ein Querformat-Gegenstück zu A („A quer“) gibt es ebenfalls. Die Entwürfe A–F liegen auf der Design-Fläche (Link in `docs/plan/ui-ueberarbeitung.md`); die Ebenen (immer sichtbar · ein Tipp entfernt · Nachschlagen) aus demselben Plan gelten für alle drei Ansichten.

**Startliste aus CLAUDE.md §6 Gruppe C** (in HTML geparkt, im Port gleich richtig machen):
- Jasper-Kasten/Sprechblase weicht immer dem aus, was er erklärt – auch im Tutorial (in HTML nur Kampagne, 0.9918a); am Handy hoch bei 360 px Höhe lesbar.
- Querformat: Brett groß genug, Baubereich bei 360 px Höhe (Vorschau-Kasten klein, Hand scrollt unter „Tag beenden“), Jasper-Kasten verdeckt nicht das kleine Brett.
- Boni-Kärtchen-Farben nach Art statt nach Text (`chipKind`), Aufgaben-Zeilen und ❗-Logik, Geldbeutel-Animation.
- Besucher/Natur-Farben überall einheitlich (Kartentexte, Spielkarte, Detail-Fenster, Shop – in HTML bewusst ausgelassen), Hilfen-Frage schließt beim Tippen daneben.
- Spotlight/Abdunkeln (Tutorial und Kampagne), Aufgaben-Kasten verdeckt keine Zielfelder, Platzier-Vorschau mit Detail-Blatt.
- Banner nacheinander mit fester Warteschlange, Kettenreaktion der Auszählung (Dauer, Lesbarkeit der Schilder).

**Tier-Animationen:** je Tier wenige Bild-Varianten (Augen auf/zu, Freude, traurig, Hocke, Sprung) und die Bewegung per Tween (hüpfen, wackeln, drehen) –
so wie im Zebra-Test (Artefakt „Zoolatro – Tier-Animationen (Zebra-Test)“). Ersetzt die heutigen CSS-Animationen der lebendigen Gehege (`lvWack`/`lvHupf`/`lvDreh`).

**Umfang grob in Teilen:** (1) Wertung + Gelände ≈ 210 Wirkungs-Funktionen, geprüft über 51 Referenzfälle · (2) Lauf: Tag/Hand/Shop/Geld/Weltreise/Wünsche · (3) Kampagne + Tutorial ≈ 110 Funktionen und Szenen-Abläufe ·
(4) UI in drei Ansichten mit Fenstern (Shop, Kartenwahl, Zoo-Übersicht, Profil, Zoo-Buch, Highscores, Rückblick) · (5) Speichern/Export, Ton, Animationen.

