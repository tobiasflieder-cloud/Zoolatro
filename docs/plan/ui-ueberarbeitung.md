# UI-Überarbeitung – Funktionsübersicht (Tobi 22.12., aus dem Chat)

Stand: Sammlung, **noch nichts entschieden, kein Bauauftrag.** Nächster Schritt laut Vorschlag: räumliche Anordnung der drei Ebenen, zuerst der immer sichtbare Bereich (wie viel Platz bleibt für Brett und Hand, hoch und quer).

## Vorschlag Ebenen
- **Ebene 1 – immer sichtbar:** Jahreszeit + Tag, Tagespunkte + Saisonfortschritt, Baupunkte, Geld, 5 Spezialisten-Plätze, Hexfeld, Hand, Neu ziehen, Tag beenden.
- **Ebene 2 – bei Bedarf:** Zoo-Infos, Profil + Deck, Einstellungen/Levelauswahl, Zusatzaufgaben + erfüllte Ziele, Ablage/Nachziehstapel, Umbau-Kiste, Lupe, Spezialisten-Details.
- **Ebene 3 – je nach Lage:** Platzier-Vorschau, Gebäude-Infos (neu und gebaut), Drehen, Umziehen, Abreißen, Rückgängig.
- Leitlinien: Spezialisten als eigener Bereich; Punkte, Saisonziel, Baupunkte und Geld klar unterscheidbar; Vorschau und Gebäude-Infos teilen sich eine Fläche.

## Abgleich mit dem heutigen Spiel (Claude, 22.12.)
Es gibt schon alles: Leiste `#bar` (Jahreszeit `#seasonName`, Punkte `#sScore`/`#sTarget`, Tag B/N `#dA`/`#dS`, Baupunkte `#dots`, Geld `#money`), Team `#team`, Knöpfe `#btnUndo` `#btnRot` `#btnDem` (Abreißen) `#btnUmb` (Umbau, max `UMBMAX`) `#btnZoom` (Lupe) `#btnDeck` (Stapel/Ablage) `#btnRedraw` `#btnEnd` `#btnProf`, Info-Feld `#info` (wird heute schon für Vorschau **und** Gebäude-Infos genutzt).
In der Übersicht **fehlt** (muss im neuen Layout einen Platz bekommen):
- Wetter/Ereignisse `#wx`/`#evs`, Förderprogramme/Werbung `#progs`, Meilenstein-Leiste `#mkBar`, Log `#log`, Ton `#btnMute`, Hilfe `#btnHelp`.
- Tag-Punkte getrennt in **Besucher** und **Natur** (nicht nur das Produkt).
- Kampagne: Jasper-Kasten `#coach`, Sterne-Leiste, Aufgaben-Kasten; Spotlight muss weiter funktionieren.
- Auf dem Brett: Kronenfeld, Goldfelder, Naturfelder, Lage am Rand, Arktis-Zone, Merkmal-Bänder, Ensembles, Winter-Schilder, lebendige Gehege.
- Auf den Karten zusätzlich: Futterplätze/Futter, Seltenheit (Glanz), Prägung, Rote Liste/Einmalig, Merkmale (Raubtier, Beute, Show, Ruhe, Trubel, scheu).
- Fenster außerhalb des Bretts: Shop, Kartenwahl, Stellenmarkt/Mappe, Sieg-/Sterne-Bildschirm.
Kleine Korrekturen an der Liste: Jahreszeit = 4 Tage (5 mit „🐢 5 Tage“); Neu ziehen einmal je Jahreszeit gratis, dann 1 Baupunkt.

## Entwürfe (22.12.)
Design-Fläche „Zoolatro – UI-Entwürfe“: https://claude.ai/artifact/3uHBEWw3ZaD25DNkBhmNUb
- **A · Kompakt-Leiste:** Status oben, Saison + B×N in einer Karte, Team-Reihe, Brett mit Kontext-Karte (Vorschau + Aktionen) unten aufgelegt, Ressourcen-Zeile, Hand + gelber Tag-Knopf.
- **B · Daumen-Zone:** schmale Statuszeile, Team und Ebene-2-Knöpfe als runde Leisten links/rechts am Brett, alle Aktionen unten in einem Block (Kontext, Aktionsreihe mit großem Bauen, Ressourcen, Hand, Neu ziehen + Tag beenden).
- **C · Register unten:** zwei HUD-Karten (Saisonring, Baupunkte/Geld), Team-Reihe, Kontext als Sprechblase am Gehege, Ebene 2 als Registerleiste ganz unten (Zoo, Profil, Ziele, Umbau, Stapel, Menü).
- **A quer:** links Status/Team/Kontext-Feld, Mitte Brett + Hand, rechts Aktionsspalte + Tag beenden.
- **E · Querformat (Tobi 22.12.):** links schmale Leiste (☰, Profil, Zoo, Aufgaben mit ❗ bei Neuem), offene Aufgaben als kleine Text-Chips oben auf dem Brett; zwei Drittel Brett mit Fußleiste (Jahreszeit/Tag, Saison + B×N, 5 Spezialisten mit Wert, Geldbeutel mit +/− Animation am Tagesende); rechtes Drittel Baubereich: Vorschau/Info oben (Werte, alle Boni als Chips, Zoo heute vorher → nachher, Aktionen), darunter Baupunkte + Neu ziehen + Stapel, Karten (Lebensraum, Baupunkte, Merkmal, B/N), unten bis zu 3 Umbauten und Tag beenden.
- **F · Vorschau als Spielkarte (23.12.):** feste Kartenplätze, zwei Endwerte (Grund → mit Boni), 5 Bonus-Familien (Lebensraum, Nachbarn, Gelände, Team, Verhalten) mit Spalten B/N, Fuß für andere Gebäude und Zoo-Faktoren, Rückseite = Rechenweg.
