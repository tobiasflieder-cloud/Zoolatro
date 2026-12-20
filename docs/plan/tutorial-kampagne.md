# Plan: Tutorial als Mini-Kampagne (6 Zoos)

Stand 20.12. (Chat mit Tobi). **Noch kein Bauauftrag.** Grundlage: Tutorial seit 0.9903a (4 Zoos, Weltreise, `daten/tutorial.json`), Feedback Viv 17.12.

## Entscheidungen (Tobi 20.12.)

- **6 Zoos, alle komplett** (4 Jahreszeiten × 4 Tage). Man soll sich mit jeder Mechanik richtig beschäftigen können.
- **Je Zoo 1–2 neue Mechaniken.** Jasper führt sie am Anfang ein, danach spielt man den Rest des Zoos frei damit.
- **Story und Mission je Zoo.** Es soll sich wie eine kleine Kampagne anfühlen.
- **Zwischenspeichern** (heute wird der Tutorial-Stand nicht gespeichert) und **freie Kapitelwahl** (jeden Zoo einzeln starten oder wiederholen).
- **Freischaltungen:** Eine geschaffte Mission schaltet etwas im echten Spiel frei.

## Vorschlag Ablauf (zum Abstimmen)

| Zoo | Neu | Mission (Vorschlag) | Freischaltung (Vorschlag) |
|---|---|---|---|
| 1 | Bauen, B × N, BP, Lebensräume, Kartenwahl, Shop, Spezialisten | Den Zoo eröffnen (Saisonziele) | – (Grundlagen) |
| 2 | Merkmale Show/Ruhig/Trubel, Auflage | z. B. 3 Showtiere mit 🎉 Publikum | z. B. Profil oder Spezialist mit Show-Bezug |
| 3 | Raubtier/Beute, Revier, Scheu, Stress, Winter-Bedingung | Den harten Winter überstehen | z. B. Winter-Spezialist |
| 4 | Futter, Ausbau, Umbau | Ein Gehege auf Ausbaustufe 3 | z. B. Futter-/Ausbau-Spezialist |
| 5 | Bedrohte Tiere, Zucht, Freundschaften | Nachwuchs einer bedrohten Art | z. B. `c:zucht`-Bereich |
| 6 | Ensembles, Promis, Förderung/Werbung, Weltreise-Ziel-Auflagen | Großes Finale (z. B. Ensemble + Ziel-Auflage) | z. B. ein Profil |

Die Freischaltungen sind nur Beispiele. Tobi wählt aus `daten/freischaltungen.json` (`kunststueck`/`fleiss`) oder etwas Eigenes. Wichtig ist, dass alles, was das Tutorial freischaltet, auch ohne Tutorial weiter freischaltbar bleibt (gleiche Kennung, zweiter Weg).

## Story (Idee, Tobi entscheidet)

- Roter Faden: Jasper baut einen Zooverbund auf und muss nach sechs Zoos bei einer Prüfung bestehen (oder: rettet Tiere rund um die Welt).
- Je Zoo kurze Texte zum Start (Lage, Auftrag, Mission) und zum Ende (Ergebnis, Überleitung). Keine langen Lesestrecken.
- Jasper siezt den Spieler wie bisher.

## Führung

- **Zoo 1 und 2:** geführt wie heute (Schritte, Häppchen, feste Hand). Vivs Punkte aus Abschnitt 6 gelten weiter.
- **Ab Zoo 3:** kurze Einführung der neuen Mechanik an einem Beispiel (1–2 geführte Bau-Schritte), dann frei. Die Mission steht dauerhaft sichtbar (z. B. wie die Ziel-Auflage `wrBadge`).
- Weiter keine Erstmal-Hinweise im ganzen Tutorial (Tobi 17.12.).
- Mechaniken, die noch nicht dran waren, bleiben aus (wie heute `TUTNOW` in Zoo 1). Dafür muss jeder Zoo einen Stand „welche Regeln an“ haben, statt nur Zoo 1 vereinfacht.

## Technik (grob, für den Bauauftrag)

- `tutorial.json` `zoos` von 2 festen Plänen auf 6 erweitern (Gelände, Lebensräume, Auflage, Winter, Mission, Regeln an/aus, Story-Texte); `ziele` je Zoo neu.
- Regel-Schalter je Zoo statt `TUTNOW` (z. B. `regeln: ["merkmale","stress","futter",…]`), abgefragt an den Stellen, die heute `TUTNOW` prüfen.
- Missionen als eigene Prüfung (ähnlich `wrGoal`), Erfolg → Freischaltung über die bestehende Freischalt-Logik (`FSG`), auch wenn das Tutorial sonst nichts freischaltet.
- Speichern: Tutorial-Stand im eigenen Slot `META.slots.tut` speichern und laden (heute bewusst nicht gespeichert; `tutOldFix` beachten).
- Kapitelwahl: Menü „🎓 Tutorial“ mit 6 Zoos (geschafft ✓, Mission ✓, gesperrt bis vorheriger Zoo geschafft); Start eines Zoos mit festem Startdeck/Team je Zoo, damit man nicht vom Vorlauf abhängt.
- Ziele neu messen (Bot liegt heute in freien Jahreszeiten weit darüber, siehe Abschnitt 6 „Nach 0.9903a beobachten“).
- Länge: 6 × 16 Tage ≈ 2–3 Stunden, deshalb Speichern Pflicht.

## Offen

- Reihenfolge der Mechaniken (Tabelle oben) und Missionen.
- Konkrete Freischaltung je Mission.
- Story-Rahmen und Regionen/Kontinente der 6 Zoos (passend zur Weltreise).
- Startdeck/Team bei freier Kapitelwahl: fest je Zoo oder aus dem eigenen Tutorial-Lauf?
