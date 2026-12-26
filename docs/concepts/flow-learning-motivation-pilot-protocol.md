# Pilotprotokoll: Flow, Neugier und autonomes Wissenswachstum

**Status:** Stand der freigegebenen Schritte **(a)**, **(b)** und **(c)** vor einem ersten englischen ADR (Schritt d)  
**Datum:** 2026-12-26  
**Bezug:** [Synthese & Schiedsspruch (PR #524)](flow-learning-motivation-synthesis.md) · [Helium-Vertiefung](flow-learning-motivation-helium-deep-dive.md) · [Carbon-Vertiefung](flow-learning-motivation-carbon-deep-dive.md)  
**Externe & verknüpfte Artefakte (Schritt a):**  
- `zam-os/zam-academy` PR [#438](https://github.com/zam-os/zam-academy/pull/438) *(gemergt 2026-12-26)* — ersetzt den fehlerhaften Grenzwinkel-Distraktor samt `Beugung`-Begründung in `physik-realschule-8` vollständig (überholt PR [#440](https://github.com/zam-os/zam-academy/pull/440); ZAMs gebündelte Kopie erhält die Korrektur beim nächsten `npm run academy:sync`)  
- `zam-os/zam-academy` Issue [#441](https://github.com/zam-os/zam-academy/issues/441) — Vollständiges Audit aller **2.390 untypisierten Voraussetzungskanten** in **68 Zellen** auf `zam-academy:main` (`f225ceab`)  
- `zam-os/zam` PR [#526](https://github.com/zam-os/zam/pull/526) *(gemergt 2026-12-26)* — Vorbedingung vor `#441`: entfernt abgeleitete `prerequisites`-Einträge in `installKvtTile()`, wenn eine neue Zellversion eine `hard`-Kante auf `soft` umstellt, sodass blockierte Karten bei Bestandskunden wieder frei werden

> **Zweck dieses Dokuments:** Bevor ein englischer ADR (Schritt d) oder Feature-Code entsteht, dokumentiert dieses Protokoll (1) die Einordnung der Offline-Diagnosen **A1–A5** aus den Protokolllücken im Code und (2) das vollständige, handgeschriebene **Lektions-Pilotpaket über 8 Paare (16 Lektionen)** in *Funktionen* (`mathematik-realschule-8`) und *Optik* (`physik-realschule-8`) — strikt **ohne** neues Schemafeld.

---

## 1. Schritt (a) — Kurzbilanz `zam-os/zam-academy` & ZAM-Vorbedingung (#526)

| Maßnahme | Stand | Verifiziertes Ergebnis |
|---|---|---|
| **Fachfehler `physik-realschule-8`** | `zam-academy` PR [#438](https://github.com/zam-os/zam-academy/pull/438) *(gemergt)* | Ersetzt in `ph8-grenzwinkel-bedeutung` den gesamten problematischen Distraktor („am stärksten gebrochen“) samt `Beugung`-Begründung; damit ist PR [#440](https://github.com/zam-os/zam-academy/pull/440) überholt und geschlossen. ZAMs gebündelte Kopie behält den alten Text bis zum nächsten `npm run academy:sync`. |
| **Untypisierte Kanten** | `zam-academy` Issue [#441](https://github.com/zam-os/zam-academy/issues/441) | Auf `zam-academy:main` (`f225ceab`, **262 Zellen**, **8.379 Kanten**): **2.390** Kanten in **68 Zellen** lassen `type` weg (vs. 779 deklarierte `hard`, 5.210 `soft`). Fünf Drift-Muster (`1.907×` nackt `{atom_id}`, `201×` `{reason}`, `145×` `{rationale}`, `112×` `{weight: 0.7}`, `25×` `{relationship: "requires"}`). Wartet auf Owner-Entscheidung zu `hard` vs. `soft` je Gruppe sowie CI-Sperre in `validate-cells.mjs` (schrittweise mit abnehmender Ausnahmeliste). |
| **ZAM-Fix vor Kanten-Umstellung** | `zam-os/zam` PR [#526](https://github.com/zam-os/zam/pull/526) *(gemergt)* | Claude wies nach, dass `installKvtTile()` abgeleitete `prerequisites` beim Übergang `hard` $\to$ `soft` bisher stehen ließ (Karten blieben blockiert). PR #526 behebt das (inkl. 5 Regressionstests und OKF-Update) und muss **vor** der Veröffentlichung aufgeweichter Zellen aus `#441` ausgeliefert sein (inkl. Rollout-Puffer für Alt-Clients $\le$ `v0.74.0`, die direkt gegen `academy.zam-os.org` aktualisieren). |

---

## 2. Schritt (b) — Offline-Diagnosen A1–A5: nicht tragfähig

Die Diagnosen A1–A5 wurden probeweise und nur lesend auf der Bibliothek einer einzelnen Person ausgeführt. Eine Person trägt weder eine allgemeine Aussage noch eine Parameteränderung. Deshalb stehen hier keine Messwerte, und es wird nichts daraus abgeleitet. Das gilt auch für A3 (erster freier Abruf nach dem Antippen): Die Frage bleibt offen.

Drei Lücken im Protokoll folgen direkt aus dem Code und gelten für jede Bibliothek:

- **Studio und Mobile sind nicht unterscheidbar.** Bewertungen in einer Sitzung stehen bei beiden mit `channel = 'direct'` in `review_attempts`.
- **Abbrüche sind nicht erkennbar.** `abandoned_at` wird nur gesetzt, solange `presented_at` leer ist. Eine gezeigte und dann verlassene Karte bekommt keine Markierung.
- **Der Grund für einen freien Abruf fehlt.** Ob Auto ihn als Probe gewählt hat (`probe`) oder der Lernende den Modus (`mode`), wird mit der Bewertung nicht gespeichert.

**Folge:** Es bleibt bei Baseline 0. A1–A5 lassen sich erst in einem Opt-in-Piloten mit mehreren Personen prüfen.

---

## 3. Schritt (c) — Handgeschriebener Lektions-Pilot (*Funktionen* & *Optik*)

### 3.1 Versuchsdesign, Paarung & Auslosung (ohne Schemafeld)

- **Einheit:** Die einzelne **Academy-Lektion** (1 Atom = 1 Lektion). Es wird **kein** neues Feld in `cell.json` oder in der Datenbank angelegt; der Pilot läuft rein auf Grundlage dieses Handbuchs.
- **Vorwissen:** Eine Lektion kommt nur in den Pilot, wenn ihr Stoff für die Testperson neu ist. Das wird vor der Auslosung mit einer kurzen Frage je Lektion geprüft. Ist eine Lektion schon bekannt, fällt das ganze Paar weg oder wird vor dem Start durch ein neues ersetzt. Bleiben weniger als 6 Paare übrig, werden vor dem Start neue Paare aus der Testperson noch unbekannten Themen geschrieben, statt die Mindestzahl von 6 Paaren abzusenken.
- **Umfang & Teststärke (Onghena & Edgington, 2005; CENT, 2015):**
  - **8 Paare = 16 Lektionen**: 4 Paare aus `mathematik-realschule-8` (`stage-6-funktionen`, 10 Lektionen gesamt) und 4 Paare aus `physik-realschule-8` (`stage-2-optik`, 9 Lektionen gesamt; `op-1-lichtausbreitung` dient als unrandomisierte Aufwärm-Lektion).
  - **Zweiseitiger exakter Randomisierungstest über 8 Paare:** $p_{\min} = 2/2^8 = 0{,}0078$ (auch bei Ausfall von bis zu 2 Paaren bleiben $\ge 6$ Paare mit $p_{\min} = 2/2^6 = 0{,}03125$ erhalten!).
  - **Zweig-II/III-Kompatibilität:** Lernende im Realschul-Zweig II/III bearbeiten *Funktionen* nur bis `fu-5` plus die komplette *Optik* — für sie bilden **M1, M2 und P1–P4** exakt **6 Paare (12 Lektionen, $p_{\min} = 0{,}03125$)**. Ein einzelnes Fach allein (4 Paare, $p_{\min} = 0{,}125$) wird ausdrücklich **nur deskriptiv** ausgewertet.
  - **Strukturelle Sauberkeit der Paarung:** **5 von 8 Paaren (M2, M3, M4, P1, P3)** sind echte Graph-Geschwister mit **identischer Voraussetzung** und null gegenseitiger Abhängigkeit; **P2** hat ebenfalls keine gegenseitige Abhängigkeit (**6/8 Paare ohne gegenseitige Abhängigkeit**). Bei den zwei sequenziellen Paaren (**M1**, **P4**) bleibt die didaktische Reihenfolge fest (`fu-1` vor `fu-2`; `op-8` vor `op-9`), während die Zuweisung **Haken vs. neutraler Kontrolltitel** unabhängig ausgelost wird.
- **Verblindete Vorab-Festlegung:** Alle 16 Phänomen-Haken (jeder $\le 160$ Zeichen, jeder gegen den Themenaustausch-Test geprüft, null Manipulation/Hype/Karrierepredigt nach H6d/H6e & Canning & Harackiewicz, 2015) **und** alle 16 ungesehenen 7-Tage-Transferaufgaben sind **vor dem ersten Münzwurf** vollständig in §3.3–§3.4 fixiert. Keine Transferaufgabe dupliziert bestehende Karten aus `cell.json`.
- **Ablauf je Lektion (in beiden Armen exakt gleich — einziger Unterschied ist der Einstiegstext *Phänomen-Haken* vs. *neutraler Kontrolltitel*):**
  1. **Einstiegskarte:** Zeigt entweder den *Phänomen-Haken* (Arm H) oder den *neutralen Kontrolltitel* (Arm K), bei identischer Position, Typografie und Auswahlmöglichkeit (*Öffnen / Überspringen*).
  2. **Einstiegswahl (ohne Altersprofil, Owner-Entscheidung #2):** `[Erst ein Beispiel]` (kompaktes ausgearbeitetes Beispiel) **vs.** `[Selbst probieren]` (direkte 3-Optionen-Vorhersage ohne `binary_choice`-Verkürzung).
  3. **Inner-episodischer Kontrastfall:** Schärft die kritische Abgrenzung innerhalb derselben Domäne (Brunmair & Richter, 2019).
  4. **Vollständige Auflösung (`resolution`, H6c):** Löst die Ausgangsfrage innerhalb der Episode ehrlich und in sich geschlossen auf — **funktioniert vollwertig auch bei 0 gespeicherten Karten**.
  5. **Ruhiger Stoppscreen (H6b, H6f, Owner-Entscheidung #3):**
     - Keine Vorauswahl (`0` angehakt), kein Autoplay, kein Countdown.
     - Ehrliche Aufnahme-Option auf **ganzes Atom** über `takeUnits()` mit expliziter Kartenzahl (`3` bzw. `4` Karten, z. B. *„Dieses Thema als 3 Karten in ZAM behalten“*).
     - Gleichrangiger Abschluss-Button: `[Fertig für heute]`.
  6. **Verzögerter 7-Tage-Transfer (Tag +7 je Lektion):** Die vorab festgelegte ungesehene Transferaufgabe wird **für alle Lektionen beider Arme erhoben — ausdrücklich auch dann, wenn der Lernende 0 Karten gespeichert hat** (fehlende Antworten werden separat ausgewiesen, nie still ausgeschlossen). Bewertung blind durch Zweitperson/Schlüssel (`0` = falsch/fehlend, `0,5` = teilweise, `1` = vollständig korrekt).
- **Optionaler H2-Ordnungstest (strikt getrennt von H1):** Wird nicht mit H1 vermischt! Wenn H2 getestet wird, erfolgt pro Sitzung eine zufällige Zuweisung (**geblockt** vs. **gemischt**) strikt **auf demselben Material** (z. B. 6 gemischte vs. 6 geblockte Aufgaben aus bereits bearbeiteten *Funktionen*- und *Optik*-Lektionen).
- **Anti-Sucht- & Vitalitäts-Mikroprobe (höchstens nach jeder 5. Episode, stets mit Zähler/Nenner/Skips):**
  - *Handlungskontrolle (H6):* **„Konntest du aufhören, als du wolltest?“** — `[Ja]` · `[Eher nicht]` · `[Überspringen]`
  - *Energie / Vitalität:* **„Wie fühlt sich deine Energie danach an?“** — `[⚡ Wach & klar]` · `[😐 Neutral]` · `[🪫 Erschöpft]`
- **Offene Hypothese *Relatedness*:** Bleibt gemäß Owner-Entscheidung außerhalb dieses Kern-Piloten und wird erst nach Auswertung der 8 Paare optional ergänzt.

### 3.2 Paarungsübersicht & Blanko-Auslosungstabelle

| Paar | Fach / Zweig | Lektion A (`slug`, Karten) | Lektion B (`slug`, Karten) | Graph-Verhältnis | Münzwurf (erst vor Start!) |
|---|---|---|---|---|---|
| **M1** | Mathe 8 (I & II/III) | `fu-1-funktionen` (3) | `fu-2-darstellungen` (3) | Sequenziell (`fu-1` $\to$ `fu-2`) | `[ ] A=H / B=K` · `[ ] A=K / B=H` |
| **M2** | Mathe 8 (I & II/III) | `fu-3-werte-nullstellen` (3) | `fu-4-ursprungsgeraden` (3) | **Echtes Geschwisterpaar** (`hard: fu-2`) | `[ ] A=H / B=K` · `[ ] A=K / B=H` |
| **M3** | Mathe 8 (I) | `fu-5-senkrecht` (3) | `fu-6-geraden` (4) | **Echtes Geschwisterpaar** (`hard: fu-4`) | `[ ] A=H / B=K` · `[ ] A=K / B=H` |
| **M4** | Mathe 8 (I) | `fu-7-geraden-bestimmen` (4) | `fu-9-anwendungen` (3) | **Echtes Geschwisterpaar** (`hard: fu-6`) | `[ ] A=H / B=K` · `[ ] A=K / B=H` |
| **P1** | Physik 8 (II/III) | `op-2-schatten` (3) | `op-4-reflexion` (3) | **Echtes Geschwisterpaar** (`soft: op-1`) | `[ ] A=H / B=K` · `[ ] A=K / B=H` |
| **P2** | Physik 8 (II/III) | `op-3-finsternisse` (3) | `op-5-brechung` (3) | Unabhängig (`soft: op-2` / `op-4`) | `[ ] A=H / B=K` · `[ ] A=K / B=H` |
| **P3** | Physik 8 (II/III) | `op-6-totalreflexion` (3) | `op-7-sammellinse` (3) | **Echtes Geschwisterpaar** (`soft: op-5`) | `[ ] A=H / B=K` · `[ ] A=K / B=H` |
| **P4** | Physik 8 (II/III) | `op-8-abbildung` (3) | `op-9-geraete` (3) | Sequenziell (`op-8` $\to$ `op-9`) | `[ ] A=H / B=K` · `[ ] A=K / B=H` |

*(Unrandomisierte Aufwärm-Lektion für Optik vor P1: `op-1-lichtausbreitung`.)*

---

### 3.3 Handgeschriebenes Material: Mathematik 8 (`stage-6-funktionen`, Paare M1–M4)

#### Paar M1 — Grundbegriff & Darstellungswechsel (Zweig I + II/III)

##### M1a · `fu-1-funktionen` (`m8-fu-1-funktionen`, `01M5JSCGX1N8EGNY8ENZ3ME18R`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/mathematik-realschule-8/#lesson=fu-1-funktionen`
- **Neutraler Kontrolltitel:** *Funktion oder nicht? Eindeutige Zuordnungen und Graphentest*
- **Phänomen-Haken *(153 Zeichen — besteht Themenaustausch-Test: $y$-Doppelwert vs. Rückwärtsschleife)*:**  
  *Ein Datenlogger misst um 14 Uhr 21 °C und um 18 Uhr wieder 21 °C — trotzdem eine Funktion. Warum darf der Graph aber nie eine Schleife nach links drehen?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Körpertemperatur nach Uhrzeit: Um 8 Uhr 36,8 °C und um 20 Uhr wieder 36,8 °C ist eine Funktion (jede Uhrzeit hat genau *eine* Temperatur). Umgekehrt hat „36,8 °C“ zwei Uhrzeiten — keine Funktion.
  - *Selbst probieren (Vorhersage):* Welche Zuordnung ist eine Funktion? **(A)** Uhrzeit $\to$ gemessene Temperatur · **(B)** gemessene Temperatur $\to$ Uhrzeit · **(C)** Kreislinie $x^2 + y^2 = 25$ im Koordinatensystem. *(Erst nach der Antwort zeigen: A ist richtig — auch wenn derselbe Temperaturwert zweimal am Tag auftritt, hat jede Uhrzeit genau eine Temperatur.)*
- **Inner-episodischer Kontrastfall:** Waagerechte Linie schneidet den Graphen zweimal (gleicher $y$-Wert an zwei $x$-Stellen $\to$ **erlaubt!**) vs. senkrechte Parallele zur $y$-Achse schneidet zweimal (zwei $y$-Werte über demselben $x$ $\to$ **keine Funktion!**).
- **Auflösung (`resolution`):** Eine Funktion verlangt nur Eindeutigkeit in *einer* Richtung: zu jedem $x$ höchstens/genau ein $y$. Dass zwei Uhrzeiten dieselbe Temperatur teilen, stört nicht; eine Schleife nach links legt aber zwei $y$-Werte über dasselbe $x$ und fällt beim Senkrechtentest durch. *(Stoppscreen: 0 vorausgewählt · optional Atom `m8-fu-1-funktionen` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (M1a):**  
  *In einer Schulklasse ordnet man (1) jedem Schüler seine Schuhgröße und (2) jeder Schuhgröße die Schüler mit dieser Größe zu. Welche der beiden Zuordnungen ist sicher eine Funktion, welche im Allgemeinen nicht? Begründe kurz in einem Satz.*  
  - **Musterlösung:** (1) Schüler $\to$ Schuhgröße ist sicher eine Funktion (jeder Schüler hat genau eine Schuhgröße); (2) Schuhgröße $\to$ Schüler im Allgemeinen nicht, weil mehrere Schüler dieselbe Schuhgröße haben können.  
  - **Typisches Fehlkonzept:** (1) fälschlich auszuschließen, weil mehrere Schüler denselben $y$-Wert (dieselbe Schuhgröße) besitzen.

##### M1b · `fu-2-darstellungen` (`m8-fu-2-darstellungen`, `01M5JSCGX4F91K6630T9HQ03J5`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/mathematik-realschule-8/#lesson=fu-2-darstellungen`
- **Neutraler Kontrolltitel:** *Darstellungsformen wechseln: Text, Tabelle, Term und Graph*
- **Phänomen-Haken *(147 Zeichen — besteht Themenaustausch-Test: diskrete Stückzahl vs. stetige Zapfsäule)*:**  
  *Am Automaten kostet 1 Flasche 2 €, 2 kosten 4 €, 3 kosten 6 € — warum ist ein Strich zwischen den Punkten falsch, bei einer Zapfsäule aber richtig?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Kinokarten (1 $\to$ 9 €, 2 $\to$ 18 €): 1,5 Karten gibt es nicht $\to$ einzelne Punkte. Wasser in einer Tonne (3 L/min): 1,5 min $\to$ 4,5 L ist sinnvoll $\to$ durchgezogene Linie.
  - *Selbst probieren (Vorhersage):* Wo darfst du die Punkte im Graphen zu einer Linie verbinden? **(A)** Anzahl gekaufter Hefte $\to$ Preis · **(B)** Ladezeit eines Akkus in Minuten $\to$ Ladestand in % · **(C)** Anzahl geschossener Tore $\to$ Punktezahl. *(Richtig: B.)*
- **Inner-episodischer Kontrastfall:** Ein Term, der zum *ersten* Tabellenpaar $(1 \mid 4)$ passt ($y = 4x$ **und** $y = 2x + 2$), versagt ggf. beim zweiten Paar $(2 \mid 6)$ — erst die Prüfung **aller** Paare sichert die Gleichwertigkeit von Tabelle und Term.
- **Auflösung (`resolution`):** Text, Tabelle, Term und Graph beschreiben dieselbe Funktion, aber Zwischenwerte darf der Graph nur verbinden, wenn sie in der Realität existieren (stetige Größen wie Zeit oder Liter, nicht ganze Flaschen). Ein Term passt zu einer Tabelle nur dann, wenn er jedes Wertepaar trifft. *(Stoppscreen: 0 vorausgewählt · optional Atom `m8-fu-2-darstellungen` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (M1b):**  
  *Eine Tabelle zeigt $(1 \mid 5)$, $(2 \mid 8)$, $(3 \mid 11)$ für den Gesamtpreis $y$ (in €) beim Ausleihen von $x$ Kanus (inkl. 2 € Reinigungspauschale). (a) Warum beschreibt $y = 5x$ die Tabelle nicht, obwohl das erste Paar stimmt? Gib den passenden Term an. (b) Darfst du die Punkte im Graphen verbinden? Begründe kurz.*  
  - **Musterlösung:** (a) Für $x = 2$ liefert $y = 5x$ den Wert $10 \neq 8$; passender Term: $y = 3x + 2$ ($3 \cdot 1 + 2 = 5$, $3 \cdot 2 + 2 = 8$, $3 \cdot 3 + 2 = 11$). (b) Nein, Zwischenwerte (z. B. 1,5 Kanus) sind nicht sinnvoll $\to$ einzelne Punkte.  
  - **Typisches Fehlkonzept:** Nur das erste Wertepaar prüfen oder Punkte reflexartig immer verbinden.

---

#### Paar M2 — Echtes Geschwisterpaar (`hard: fu-2`, Zweig I + II/III)

##### M2a · `fu-3-werte-nullstellen` (`m8-fu-3-werte-nullstellen`, `01M5JSCGX5CD2GVEXCFAEWGM5E`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/mathematik-realschule-8/#lesson=fu-3-werte-nullstellen`
- **Neutraler Kontrolltitel:** *Funktionswerte, Nullstellen, Definitions- und Wertemenge*
- **Phänomen-Haken *(148 Zeichen — besteht Themenaustausch-Test: leeres Fass vs. negativer Termwert)*:**  
  *Ein 60-L-Regenfass verliert 4 L/h. Der Term $V(t) = 60 - 4t$ rechnet für $t = 20$ klaglos „$-20$ Liter“ aus — ab welcher Stelle sagt die Nullstelle Stopp?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* „Fass leer“ heißt $V(t) = 0 \Leftrightarrow 60 - 4t = 0 \Leftrightarrow t = 15\text{ h}$. Sinnvoll sind daher $D = [0; 15]$ (Zeit) und $W = [0; 60]$ (Liter); danach liefert der Term nur noch unmögliche negative Zahlen.
  - *Selbst probieren (Vorhersage):* Ein Akku startet bei 80 % und verliert 10 % pro Stunde: $L(t) = 80 - 10t$. Was stimmt? **(A)** Die Nullstelle ist $t = 8$, also $D = [0; 8]$ · **(B)** Die Nullstelle ist $L = 80$ (Startwert auf der $y$-Achse) · **(C)** $D = [0; 80]$, weil 80 % der Startwert ist. *(Richtig: A.)*
- **Inner-episodischer Kontrastfall:** **Nullstelle** ($y = 0$, Schnittpunkt mit der $x$-Achse $\to t = 15$) vs. **$y$-Achsenabschnitt** ($x = 0$, Schnittpunkt mit der $y$-Achse $\to V(0) = 60$) sowie klare Trennung von Eingabe-Intervall $D$ und Ausgabe-Intervall $W$.
- **Auflösung (`resolution`):** Eine Nullstelle ist die $x$-Stelle mit $f(x_0) = 0$ — dort trifft der Graph die $x$-Achse. Bei abnehmenden Größen begrenzt sie oft die sinnvolle Definitionsmenge $D$, während die dazugehörigen Funktionswerte die Wertemenge $W$ festlegen. *(Stoppscreen: 0 vorausgewählt · optional Atom `m8-fu-3-werte-nullstellen` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (M2a):**  
  *Ein 3D-Drucker startet mit einer $240\text{ g}$ schweren Filamentrolle und verbraucht $15\text{ g}$ pro Stunde: $m(t) = 240 - 15t$ ($t$ in h, $m$ in g). Berechne die Nullstelle und gib die sinnvolle Definitionsmenge $D$ sowie Wertemenge $W$ an.*  
  - **Musterlösung:** $240 - 15t = 0 \Leftrightarrow 15t = 240 \Leftrightarrow t = 16\text{ h}$; $D = [0; 16]$, $W = [0; 240]$.  
  - **Typisches Fehlkonzept:** $D$ und $W$ vertauschen oder $240$ als Nullstelle angeben.

##### M2b · `fu-4-ursprungsgeraden` (`m8-fu-4-ursprungsgeraden`, `01M5JSCGX663VYP9B807ESMSG6`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/mathematik-realschule-8/#lesson=fu-4-ursprungsgeraden`
- **Neutraler Kontrolltitel:** *Ursprungsgeraden $y = mx$ und Steigungsdreieck*
- **Phänomen-Haken *(145 Zeichen — besteht Themenaustausch-Test: Richtung vs. Betrag der Steigung $m$)*:**  
  *Ein Bergpfad steigt 3 m auf 4 m Strecke, eine Rutsche fällt 6 m auf 4 m — warum stecken in einer einzigen Zahl $m$ zugleich Richtung und Steilheit?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Ursprungsgerade durch $P(4 \mid 3)$: $m = \frac{y_P}{x_P} = \frac{3}{4} = 0{,}75$ (steigt). Durch $Q(4 \mid -6)$: $m = \frac{-6}{4} = -1{,}5$ (fällt, aber doppelt so steil, weil $|-1{,}5| = 1{,}5 > 0{,}75$).
  - *Selbst probieren (Vorhersage):* Welche Ursprungsgerade ist am **steilsten**? **(A)** $y = 1{,}5x$ · **(B)** $y = -2x$ · **(C)** $y = 0{,}8x$. *(Richtig: B — der Betrag $|-2| = 2$ ist am größten; das Minus bestimmt nur das Fallen.)*
- **Inner-episodischer Kontrastfall:** *Betrag $|m|$ (Steilheit)* vs. *Vorzeichen von $m$ (steigend/fallend)* — und $m = y_P / x_P$ statt $x_P / y_P$.
- **Auflösung (`resolution`):** Bei jeder Ursprungsgeraden $y = mx$ kodiert $m = y_P / x_P$ zwei Informationen auf einmal: Das Vorzeichen entscheidet über Steigen ($+$) oder Fallen ($-$), der Betrag $|m|$ über die Steilheit. Deswegen ist $y = -2x$ steiler als $y = 1{,}5x$, obwohl $-2 < 1{,}5$. *(Stoppscreen: 0 vorausgewählt · optional Atom `m8-fu-4-ursprungsgeraden` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (M2b):**  
  *Die Ursprungsgerade $g$ geht durch $A(5 \mid -4)$, die Ursprungsgerade $h$ durch $B(2 \mid 1)$. (a) Berechne beide Steigungen. (b) Welche Gerade ist steiler? Begründe kurz.*  
  - **Musterlösung:** (a) $m_g = -\frac{4}{5} = -0{,}8$; $m_h = \frac{1}{2} = 0{,}5$. (b) $g$ ist steiler, weil $|-0{,}8| = 0{,}8 > |0{,}5| = 0{,}5$ ($g$ fällt steiler, als $h$ steigt).  
  - **Typisches Fehlkonzept:** $x/y$ bilden oder $h$ für steiler halten, weil $0{,}5 > -0{,}8$.

---

#### Paar M3 — Echtes Geschwisterpaar (`hard: fu-4`, Zweig I)

##### M3a · `fu-5-senkrecht` (`m8-fu-5-senkrecht`, `01M5JSCGX70QGDNMMBJ70W5TXE`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/mathematik-realschule-8/#lesson=fu-5-senkrecht`
- **Neutraler Kontrolltitel:** *Senkrechte Geraden ($m_1 \cdot m_2 = -1$)*
- **Phänomen-Haken *(134 Zeichen — besteht Themenaustausch-Test: Gegenzahl $-\frac{1}{4}$ vs. negativer Kehrwert $-4$)*:**  
  *Eine Straße steigt flach mit $m = \frac{1}{4}$ — warum reicht für eine genau rechtwinklige Kreuzung nicht „Minus davor“ ($-\frac{1}{4}$), sondern erst $-4$?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Dreht man das Steigungsdreieck „4 nach rechts, 1 nach oben“ um $90°$ im Uhrzeigersinn, wird daraus „1 nach rechts, 4 nach unten“: $m_2 = -\frac{4}{1} = -4$. Produkt: $\frac{1}{4} \cdot (-4) = -1$.
  - *Selbst probieren (Vorhersage):* Eine Gerade hat $m_1 = -\frac{3}{5}$. Welche Steigung steht genau senkrecht darauf? **(A)** $+\frac{3}{5}$ · **(B)** $-\frac{5}{3}$ · **(C)** $+\frac{5}{3}$. *(Richtig: C, denn $(-\frac{3}{5}) \cdot \frac{5}{3} = -1$.)*
- **Inner-episodischer Kontrastfall:** *Spiegelung an der $x$-Achse ($m_2 = -m_1$)* erzeugt ein flaches X ohne rechten Winkel (außer bei $m = \pm 1$) vs. *$90°$-Drehung ($m_2 = -1/m_1$)* kippt das Steigungsdreieck auf die Seite.
- **Auflösung (`resolution`):** Bei einer $90°$-Drehung tauschen waagerechter und senkrechter Schritt des Steigungsdreiecks ihre Rollen (Kehrwert), und aus Steigen wird Fallen (Vorzeichenwechsel). Deshalb stehen zwei Geraden genau dann senkrecht aufeinander, wenn $m_1 \cdot m_2 = -1$ gilt. *(Stoppscreen: 0 vorausgewählt · optional Atom `m8-fu-5-senkrecht` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (M3a):**  
  *Die Ursprungsgerade $g$ geht durch $P(5 \mid -2)$. Prüfe rechnerisch, ob $h: y = 0{,}4x$ oder $k: y = 2{,}5x$ senkrecht auf $g$ steht, und begründe kurz.*  
  - **Musterlösung:** $m_g = -\frac{2}{5} = -0{,}4$. Für $h$: $(-0{,}4) \cdot 0{,}4 = -0{,}16 \neq -1$ (nicht senkrecht, nur Gegenzahl). Für $k$: $(-0{,}4) \cdot 2{,}5 = (-\frac{2}{5}) \cdot \frac{5}{2} = -1 \Rightarrow k \perp g$.  
  - **Typisches Fehlkonzept:** Nur das Vorzeichen umdrehen ($h$ wählen) oder den Kehrwert ohne Vorzeichenwechsel bilden.

##### M3b · `fu-6-geraden` (`m8-fu-6-geraden`, `01M5JSCGX8T0H96BHXJN5R9M1D`, **4 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/mathematik-realschule-8/#lesson=fu-6-geraden`
- **Neutraler Kontrolltitel:** *Geraden $y = mx + t$ und achsenparallele Geraden*
- **Phänomen-Haken *(142 Zeichen — besteht Themenaustausch-Test: waagerechte vs. senkrechte Gerade in $y = mx + t$)*:**  
  *Die Linien $y = 4$ und $x = 4$ sind beide völlig gerade, doch nur eine ist eine Funktion. Warum passt $y = 4$ in $y = mx + t$, aber $x = 4$ fliegt raus?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* $y = 4$ ist einfach $y = 0 \cdot x + 4$ (Steigung $m = 0$, $t = 4$, jedes $x$ hat genau einen $y$-Wert). Bei $x = 4$ liegen dagegen $(4|0), (4|1), (4|-3)$ senkrecht übereinander — keine Steigung, keine Funktion.
  - *Selbst probieren (Vorhersage):* Wie entsteht $y = 1{,}5x + 2$ aus $y = 1{,}5x$? **(A)** Sie wird steiler · **(B)** Sie verschiebt sich mit gleicher Steigung um 2 Einheiten nach oben · **(C)** Sie verschiebt sich um 2 Einheiten nach rechts. *(Richtig: B.)*
- **Inner-episodischer Kontrastfall:** *Verschiebung längs der $y$-Achse über $t$* (Steigung bleibt konstant) vs. *waagerechte Gerade ($y = c$, $m = 0$, Funktion)* vs. *senkrechte Gerade ($x = c$, keine Funktion, nicht als $y = mx + t$ schreibbar)*.
- **Auflösung (`resolution`):** In $y = mx + t$ steuert $m$ die Neigung und $t$ schiebt die Gerade senkrecht nach oben oder unten. Selbst waagerechte Linien sind normale Funktionen mit $m = 0$ ($y = t$). Nur eine senkrechte Linie $x = c$ ordnet demselben $x$ unendlich viele $y$-Werte zu und steht daher außerhalb von $y = mx + t$. *(Stoppscreen: 0 vorausgewählt · optional Atom `m8-fu-6-geraden` mit **4 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (M3b):**  
  *Gegeben ist der Punkt $P(-2 \mid 5)$. (a) Gib die Gleichung der waagerechten und der senkrechten Geraden durch $P$ an. (b) Welche der beiden lässt sich in der Form $y = mx + t$ schreiben? Nenne dafür $m$ und $t$.*  
  - **Musterlösung:** (a) Waagerecht: $y = 5$; senkrecht: $x = -2$. (b) Nur die waagerechte Gerade $y = 5$ lässt sich als $y = mx + t$ schreiben, mit $m = 0$ und $t = 5$ ($x = -2$ ist keine Funktion).  
  - **Typisches Fehlkonzept:** $x = -2$ und $y = 5$ vertauschen (weil $x$ „waagerecht“ ist) oder für $x = -2$ eine Steigung angeben.

---

#### Paar M4 — Echtes Geschwisterpaar (`hard: fu-6`, Zweig I)

##### M4a · `fu-7-geraden-bestimmen` (`m8-fu-7-geraden-bestimmen`, `01M5JSCGX9MCC7G4YZ4W1A6A1J`, **4 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/mathematik-realschule-8/#lesson=fu-7-geraden-bestimmen`
- **Neutraler Kontrolltitel:** *Geradengleichungen aus zwei Punkten bestimmen und Punktprobe*
- **Phänomen-Haken *(145 Zeichen — besteht Themenaustausch-Test: Richtungskonsistenz im Differenzenquotienten)*:**  
  *Ein Flugzeug steigt geradlinig von $(2 \mid 10)$ auf $(6 \mid 18)$ — warum liefert $(18 - 10) : (2 - 6)$ plötzlich einen Sinkflug aus denselben Zahlen?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Aus $A(2|10)$ und $B(6|18)$ ergeben sowohl $B - A$ ($\frac{18-10}{6-2} = \frac{8}{4} = 2$) als auch $A - B$ ($\frac{10-18}{2-6} = \frac{-8}{-4} = 2$) exakt $+2$. Danach $A$ einsetzen: $10 = 2 \cdot 2 + t \Rightarrow t = 6$, also $y = 2x + 6$.
  - *Selbst probieren (Vorhersage):* Eine Gerade geht durch $P(1 \mid 5)$ und $Q(4 \mid -1)$. Welche Rechnung gibt die richtige Steigung $m$? **(A)** $\frac{-1 - 5}{4 - 1} = -2$ · **(B)** $\frac{-1 - 5}{1 - 4} = +2$ · **(C)** $\frac{4 - 1}{-1 - 5} = -0{,}5$. *(Richtig: A.)*
- **Inner-episodischer Kontrastfall:** *Einheitliche Richtung ($Q - P$ oder $P - Q$ $\to$ gleiches $m$)* vs. *verdrehte Richtung ($\to$ falsches Vorzeichen)* sowie *Sonderfall $x_1 = x_2$* (Nenner $0 \Rightarrow$ senkrechte Gerade $x = x_1$).
- **Auflösung (`resolution`):** Aus zwei Punkten berechnet man zuerst $m = \frac{y_2 - y_1}{x_2 - x_1}$ — entscheidend ist, dass Zähler und Nenner in *derselben* Richtung subtrahieren (bei $x_1 = x_2$ entsteht Division durch $0$, sofortiges Zeichen für die senkrechte Gerade $x = x_1$). Danach liefert das Einsetzen eines Punktes den Wert $t$; umgekehrt prüft das Einsetzen eines weiteren Punktes in $y = mx + t$ (Punktprobe), ob er auf der Geraden liegt. *(Stoppscreen: 0 vorausgewählt · optional Atom `m8-fu-7-geraden-bestimmen` mit **4 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (M4a):**  
  *Bestimme die Gleichung der Geraden $g$ durch $A(-1 \mid 7)$ und $B(3 \mid -1)$ und prüfe rechnerisch durch eine Punktprobe, ob $C(5 \mid -5)$ auf $g$ liegt.*  
  - **Musterlösung:** $m = \frac{-1 - 7}{3 - (-1)} = \frac{-8}{4} = -2$; mit $B(3|-1)$: $-1 = -2 \cdot 3 + t \Rightarrow t = 5$, also $g: y = -2x + 5$. Punktprobe $C(5|-5)$: $-2 \cdot 5 + 5 = -5$ (wahre Aussage $\Rightarrow C \in g$).  
  - **Typisches Fehlkonzept:** Minus-Minus im Nenner ($3 - (-1) = 4$) als $3 - 1 = 2$ rechnen oder Zähler/Nenner in Gegenrichtung subtrahieren.

##### M4b · `fu-9-anwendungen` (`m8-fu-9-anwendungen`, `01M5JSCGXBMGGH49N4EMZ16FN3`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/mathematik-realschule-8/#lesson=fu-9-anwendungen`
- **Neutraler Kontrolltitel:** *Lineare Funktionen im Alltag: Tarifvergleich und Schnittpunkt*
- **Phänomen-Haken *(136 Zeichen — besteht Themenaustausch-Test: Differenzsteigung $\Delta m$ beim Aufholen der Grundgebühr)*:**  
  *Mit der Sparkarte kostet jeder Schwimmbadbesuch weniger. Wie kann es sein, dass du am Ende des Sommers damit trotzdem mehr bezahlt hast?*
- **Nach dem Öffnen, vor der Wahl (H und K):** Ohne Sparkarte kostet jeder Besuch 5,50 €. Mit Sparkarte zahlst du einmalig 15 € Grundgebühr und dann 3 € pro Besuch.
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Regulär $y_1 = 5{,}5x$, Sparkarte $y_2 = 3x + 15$. Jeder Besuch spart $\Delta m = 5{,}50 - 3{,}00 = 2{,}50\text{ €}$. Gleichstand entsteht bei $15 : 2{,}50 = 6$ Besuchen ($33\text{ €}$ bei beiden); ab dem 7. Besuch spart man wirklich.
  - *Selbst probieren (Vorhersage):* Die Grundgebühr steigt von 15 € auf 20 €. Die Preise pro Besuch bleiben gleich. Wie viele Besuche mehr brauchst du jetzt, bis beide Tarife gleich viel kosten? **(A)** 5 · **(B)** 2 · **(C)** 1. *(Erst nach der Antwort zeigen: B ist richtig. Pro Besuch sparst du 2,50 €. Für die zusätzlichen 5 € brauchst du also 2 weitere Besuche — Gleichstand ist jetzt nach 8 statt nach 6 Besuchen.)*
- **Inner-episodischer Kontrastfall:** *Verschiedene Steigungen ($m_1 \neq m_2$)* liefern genau einen Kipppunkt $x = \Delta t / \Delta m$ vs. *gleiche Steigungen ($m_1 = m_2$, unterschiedliche Grundgebühr)* ergeben parallele Geraden ohne Schnittpunkt — der billigere Starttarif bleibt **immer** vorn.
- **Auflösung (`resolution`):** Im linearen Tarifvergleich zeigt $t$ die Grundgebühr und $m$ den Preis pro Einheit. Gleichsetzen $m_1 x + t_1 = m_2 x + t_2$ teilt den Grundgebühren-Unterschied ($\Delta t$) durch die Ersparnis pro Einheit ($\Delta m$) — genau dort kippt der Vorteil. Bei gleicher Steigung ($\Delta m = 0$) gibt es keinen Kipppunkt. *(Stoppscreen: 0 vorausgewählt · optional Atom `m8-fu-9-anwendungen` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (M4b):**  
  *E-Scooter-Anbieter X verlangt $1{,}20\text{ €}$ Entsperrgebühr und $0{,}25\text{ €}$ je Minute; Anbieter Y hat keine Entsperrgebühr, kostet aber $0{,}40\text{ €}$ je Minute. (a) Ab wie vielen Minuten ist X günstiger? (b) Auf welche Minutenzahl verschiebt sich der Gleichstand, wenn X die Entsperrgebühr um $0{,}30\text{ €}$ senkt?*  
  - **Musterlösung:** (a) $0{,}25x + 1{,}20 = 0{,}40x \Leftrightarrow 0{,}15x = 1{,}20 \Leftrightarrow x = 8\text{ min}$ (beide $3{,}20\text{ €}$; über $8\text{ min}$ ist X günstiger). (b) Senkung um $0{,}30\text{ €}$ verschiebt um $0{,}30 : 0{,}15 = 2\text{ min}$ nach vorn $\Rightarrow$ Gleichstand bei $6\text{ min}$ ($2{,}40\text{ €}$).  
  - **Typisches Fehlkonzept:** Grundgebühr durch $m_1$ statt durch $\Delta m = 0{,}15\text{ €/min}$ teilen.

---

### 3.4 Handgeschriebenes Material: Physik 8 (`stage-2-optik`, Paare P1–P4)

*(Vor Paar P1 absolvieren Lernende ohne Optik-Vorkenntnisse die unrandomisierte Aufwärm-Lektion `op-1-lichtausbreitung`.)*

#### Paar P1 — Echtes Geschwisterpaar (`soft: op-1`, Zweig II/III)

##### P1a · `op-2-schatten` (`ph8-schatten`, `01M4XS6JNJMSQ04YFHCS50GJK1`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/physik-realschule-8/#lesson=op-2-schatten`
- **Neutraler Kontrolltitel:** *Schatten, Kernschatten, Halbschatten und Lochkamera*
- **Phänomen-Haken *(149 Zeichen — besteht Themenaustausch-Test: Mehrfachschatten vs. ausgedehnte Lichtquelle)*:**  
  *Unter Flutlichtmasten wirft ein Fußballer vier Schatten zugleich — warum verschwindet bei einer breiten Leuchtstoffröhre sogar der scharfe Rand ganz?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Eine punktförmige LED wirft einen harten Schatten. Eine breite Leuchtstoffröhre wirkt wie unzählige Lichtpunkte nebeneinander: Wo *kein* Punkt der Röhre hinleuchtet, liegt der dunkle **Kernschatten**; wo noch ein Teil der Röhre hinleuchtet, entsteht der weiche **Halbschatten**.
  - *Selbst probieren (Vorhersage):* Du hebst eine Münze zwischen einer breiten Deckenlampe und dem Tisch immer weiter weg vom Tisch. Was passiert mit dem Kernschatten auf dem Tisch? **(A)** Er wird schärfer und größer · **(B)** Er schrumpft und kann ganz verschwinden, während der Halbschatten breiter wird · **(C)** Er bleibt exakt gleich groß. *(Richtig: B.)*
- **Inner-episodischer Kontrastfall:** *Punktlichtquelle* (nur scharfer Schatten) vs. *ausgedehnte Lichtquelle* (Kern- + Halbschatten) — sowie bei der Lochkamera: *kleines Loch* (scharfes, dunkles, kopfstehendes Bild) vs. *großes Loch* (helleres, aber unscharfes Bild durch überlagerte Lichtkegel).
- **Auflösung (`resolution`):** Weil Licht sich geradlinig ausbreitet, erzeugt jeder Lichtpunkt einen eigenen Schatten. Bei einer ausgedehnten Lichtquelle überlagern sich unzählige Schatten: Nur wo gar kein Teil der Quelle hinleuchtet, bleibt es ganz dunkel (Kernschatten); daneben hellt ein Teil der Quelle den Bereich auf (Halbschatten). *(Stoppscreen: 0 vorausgewählt · optional Atom `ph8-schatten` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (P1a):**  
  *Eine brennende Kerze steht vor einer Lochkamera mit kleinem Loch. (a) Steht das Bild der Flamme auf der Mattscheibe aufrecht oder auf dem Kopf? Begründe kurz mithilfe der Lichtausbreitung. (b) Wie verändern sich Helligkeit und Schärfe des Bildes, wenn du das Loch mit einer Nadel dreimal so groß stichst?*  
  - **Musterlösung:** (a) Auf dem Kopf (umgekehrt), weil sich Licht geradlinig ausbreitet: Strahlen von der Flammenspitze laufen gerade durch das Loch nach unten auf die Mattscheibe, Strahlen vom unteren Ende nach oben. (b) Das Bild wird heller, aber deutlich unschärfer, weil durch das größere Loch breitere Lichtkegel fallen und sich viele gegeneinander verschobene Teilbilder überlagern.  
  - **Typisches Fehlkonzept:** Annehmen, das Bild stehe aufrecht oder ein größeres Loch mache das Bild nicht nur heller, sondern auch schärfer.

##### P1b · `op-4-reflexion` (`ph8-reflexion`, `01M4XS724GAK7Y1KFH7K6XQMTC`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/physik-realschule-8/#lesson=op-4-reflexion`
- **Neutraler Kontrolltitel:** *Reflexionsgesetz, ebenes Spiegelbild und diffuse Reflexion*
- **Phänomen-Haken *(146 Zeichen — besteht Themenaustausch-Test: halbe Spiegelhöhe unabhängig vom Abstand)*:**  
  *Für dein ganzes Spiegelbild von Kopf bis Fuß reicht ein halb so hoher Spiegel — warum nützt es dir überhaupt nichts, einen Schritt zurückzutreten?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Licht von deinen Füßen trifft den Spiegel wegen $\alpha = \alpha'$ (zum Lot) genau auf halber Höhe zwischen Füßen und Augen — egal ob du 1 m oder 3 m davor stehst. Dein Spiegelbild liegt immer genauso weit *hinter* dem Spiegel, wie du davor stehst.
  - *Selbst probieren (Vorhersage):* Du stehst $1{,}5\text{ m}$ vor einem ebenen Spiegel und gehst $0{,}5\text{ m}$ zurück (auf $2{,}0\text{ m}$ Abstand). Wie weit ist dein Spiegelbild jetzt von **dir** entfernt? **(A)** $2{,}0\text{ m}$ · **(B)** $3{,}5\text{ m}$ · **(C)** $4{,}0\text{ m}$. *(Richtig: C — $2{,}0\text{ m}$ davor + $2{,}0\text{ m}$ scheinbar dahinter.)*
- **Inner-episodischer Kontrastfall:** *Gerichtete Reflexion am glatten Spiegel* (alle Lote parallel $\to$ Spiegelbild nur in fester Richtung) vs. *diffuse Reflexion an einer rauen Wand* (auch dort gilt lokal $\alpha = \alpha'$, aber die Mikro-Lote zeigen in alle Richtungen $\to$ Wand aus jedem Blickwinkel sichtbar).
- **Auflösung (`resolution`):** Bei jeder Reflexion gilt Einfallswinkel = Reflexionswinkel (stets zum Lot gemessen). Am glatten ebenen Spiegel liegen alle Lote parallel, sodass das Auge die Strahlen geradlinig nach hinten verlängert: Das Bild sitzt exakt so weit hinter dem Spiegel wie der Gegenstand davor. Raue Oberflächen streuen das Licht diffus in alle Richtungen. *(Stoppscreen: 0 vorausgewählt · optional Atom `ph8-reflexion` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (P1b):**  
  *Ein Laserstrahl trifft unter dem Winkel $35°$ **zur Spiegeloberfläche** auf einen ebenen Spiegel. (a) Wie groß ist der Einfallswinkel $\alpha$ zum Lot, und welchen Winkel schließen einfallender und reflektierter Strahl miteinander ein? (b) Warum sieht man den Laserpunkt auf einer matten Wand von jedem Platz im Raum, auf einem sauberen Spiegel aber fast nur aus einer Richtung?*  
  - **Musterlösung:** (a) $\alpha = 90° - 35° = 55°$; da $\alpha' = 55°$, beträgt der Winkel zwischen beiden Strahlen $55° + 55° = 110°$. (b) Die matte Wand reflektiert diffus in alle Richtungen, der glatte Spiegel gerichtet in genau die Reflexionsrichtung.  
  - **Typisches Fehlkonzept:** Den Winkel zur Oberfläche ($35°$) direkt als Einfallswinkel zum Lot verwenden.

---

#### Paar P2 — Unabhängiges Optik-Paar (Zweig II/III)

##### P2a · `op-3-finsternisse` (`ph8-finsternisse-mondphasen`, `01M4XS6TD1KSF02Y78TTHKEEFV`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/physik-realschule-8/#lesson=op-3-finsternisse`
- **Neutraler Kontrolltitel:** *Finsternisse und Mondphasen*
- **Phänomen-Haken *(151 Zeichen — besteht Themenaustausch-Test: Erdschatten-Fehlkonzept bei Mondphasen)*:**  
  *Halbmond und Mondsichel sehen aus, als läge der Erdschatten auf dem Mond — warum kann der Erdschatten aber gar nicht der Grund für die Mondphasen sein?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Der Erdschatten zeigt immer genau von der Sonne weg (Richtung Vollmond). Bei Halbmond steht der Mond aber $90°$ seitlich — fern vom Erdschatten! Die Sonne beleuchtet immer eine Hälfte des Mondes; wir sehen je nach Umlaufposition nur einen wechselnden Ausschnitt dieser Tagseite.
  - *Selbst probieren (Vorhersage):* Bei welcher Mondphase kann eine **Mondfinsternis** (Mond im Erdschatten) überhaupt nur stattfinden? **(A)** Nur bei Neumond · **(B)** Nur bei Vollmond · **(C)** Bei jeder Mondphase. *(Richtig: B.)*
- **Inner-episodischer Kontrastfall:** *Mondphasen* (jeden Monat, Blickwinkel auf die stets halb beleuchtete Mondkugel) vs. *Mondfinsternis* (selten, nur bei Vollmond im Erdschatten) vs. *Sonnenfinsternis* (selten, nur bei Neumond, Mond zwischen Sonne und Erde — selten wegen der $\approx 5°$-Neigung der Mondbahn).
- **Auflösung (`resolution`):** Mondphasen und Finsternisse haben verschiedene Ursachen: Die Phasen entstehen monatlich durch unseren wechselnden Blick auf die von der Sonne beleuchtete Mondhälfte. Eine Finsternis entsteht erst, wenn Sonne, Erde und Mond fast genau in einer Linie stehen — wegen der um etwa $5°$ geneigten Mondbahn geschieht das nur bei ausgewählten Neu- oder Vollmonden. *(Stoppscreen: 0 vorausgewählt · optional Atom `ph8-finsternisse-mondphasen` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (P2a):**  
  *Stell dir vor, du stehst auf dem Mond und schaust während einer auf der Erde sichtbaren **totalen Mondfinsternis** in Richtung Sonne. Was beobachtest du vom Mond aus, und welche Mondphase herrscht dabei von der Erde aus gesehen?*  
  - **Musterlösung:** Die Erde schiebt sich direkt vor die Sonne — vom Mond aus beobachtet man eine **Sonnenfinsternis** (durch die Erde). Von der Erde aus ist dabei stets **Vollmond**.  
  - **Typisches Fehlkonzept:** Neumond nennen oder Erde und Mond in der Stellung verwechseln.

##### P2b · `op-5-brechung` (`ph8-brechung`, `01M4XS79VZ4YXNV3K6NEDHD169`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/physik-realschule-8/#lesson=op-5-brechung`
- **Neutraler Kontrolltitel:** *Lichtbrechung an Grenzflächen und optische Hebung*
- **Phänomen-Haken *(152 Zeichen — besteht Themenaustausch-Test: Reiher-Fisch-Phänomen durch Brechung vom Lot weg)*:**  
  *Ein Reiher stößt ins klare Wasser genau dorthin, wo er den Fisch sieht — und schnappt daneben. Warum scheint der Fisch flacher zu schwimmen als in echt?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Licht vom Fisch bewegt sich in Luft schneller als in Wasser und knickt beim Austritt aus dem Wasser **vom Lot weg**. Unser Gehirn verfolgt den Strahl geradeaus zurück ins Wasser — der Fisch erscheint höher (optische Hebung).
  - *Selbst probieren (Vorhersage):* Ein Lichtstrahl fällt schräg von **Luft** in einen **Glasblock**. Wie knickt er ab? **(A)** Zum Lot hin · **(B)** Vom Lot weg · **(C)** Gar nicht, erst beim Austritt. *(Erst nach der Antwort zeigen: A ist richtig — Licht ist im Glas langsamer als in Luft und wird deshalb zum Lot hin gebrochen.)*
- **Inner-episodischer Kontrastfall:** *Dünner $\to$ dichter* (Luft $\to$ Wasser/Glas: langsamer, **zum Lot hin**) vs. *dichter $\to$ dünner* (Wasser/Glas $\to$ Luft: schneller, **vom Lot weg**) — sowie *senkrechter Einfall ($\alpha = 0°$)*: Geschwindigkeit ändert sich zwar, aber es gibt **keinen** Knick!
- **Auflösung (`resolution`):** Licht wird an einer Grenzfläche gebrochen, weil sich seine Geschwindigkeit beim Stoffwechsel ändert: Beim Übergang ins optisch dichtere Medium knickt es zum Lot hin, beim Austritt ins dünnere Medium vom Lot weg. Genau deshalb erscheinen Gegenstände unter Wasser gehoben — der Reiher muss tiefer zielen, als der Fisch aussieht. *(Stoppscreen: 0 vorausgewählt · optional Atom `ph8-brechung` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (P2b):**  
  *Du schaust vom Beckenrand ins klare Schwimmbecken. (a) Ist das Becken in Wirklichkeit tiefer oder flacher, als es aussieht? Begründe kurz mit der Richtung der Lichtbrechung. (b) Ein Lichtstrahl trifft exakt senkrecht ($\alpha = 0°$) aus Luft aufs Wasser — wird er abgelenkt? Begründe kurz.*  
  - **Musterlösung:** (a) In Wirklichkeit **tiefer** (optische Hebung): Licht vom Beckenboden läuft beim Austritt aus Wasser in Luft schneller und wird **vom Lot weg** gebrochen; das Auge verlängert die Strahlen geradeaus zurück, sodass der Boden höher erscheint. (b) Nein, bei $\alpha = 0°$ läuft der Strahl ohne Richtungsänderung gerade weiter (obwohl das Licht im Wasser langsamer wird).  
  - **Typisches Fehlkonzept:** Denken, das Becken sei flacher als es wirkt, oder auch bei $\alpha = 0°$ einen Knick vermuten.

---

#### Paar P3 — Echtes Geschwisterpaar (`soft: op-5`, Zweig II/III)

##### P3a · `op-6-totalreflexion` (`ph8-totalreflexion`, `01M4XS7HKENJFEEBEHPS1ZY213`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/physik-realschule-8/#lesson=op-6-totalreflexion`
- **Neutraler Kontrolltitel:** *Totalreflexion, Grenzwinkel und Glasfaser*
- **Phänomen-Haken *(153 Zeichen — besteht Themenaustausch-Test: durchsichtiges Glas als perfekter Spiegel in Kurven)*:**  
  *Eine Glasfaser ist durchsichtig wie ein Fenster — warum läuft ein Lichtblitz darin trotzdem um enge Kurven, statt seitlich aus dem Glas herauszuleuchten?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* In der Glasfaser läuft Licht im optisch dichteren Kern und trifft flach zur Wand (großer Winkel zum Lot, über dem Grenzwinkel $\alpha_g$; bei Glas $\to$ Luft $\approx 41{,}8°$) auf den optisch dünneren Mantel. Es kann nicht austreten und wird vollständig nach innen gespiegelt.
  - *Selbst probieren (Vorhersage):* Wann tritt **Totalreflexion** auf? **(A)** Von Luft in Glas bei großem Einfallswinkel · **(B)** Von Glas in Luft bei Einfallswinkel über dem Grenzwinkel · **(C)** In beiden Richtungen ab $45°$. *(Erst nach der Antwort zeigen: B ist richtig — Totalreflexion verlangt den Übergang vom optisch dichteren in den dünneren Stoff und einen Einfallswinkel zum Lot über dem Grenzwinkel.)*
- **Inner-episodischer Kontrastfall:** *Dichter $\to$ dünner* (Totalreflexion ab $\alpha > \alpha_g$; z. B. Wasser $48{,}8°$, Glas $41{,}8°$, Diamant $24{,}4°$) vs. *dünner $\to$ dichter* (Luft $\to$ Glas: Brechung stets zum Lot hin, Totalreflexion **unmöglich**!).
- **Auflösung (`resolution`):** Totalreflexion braucht zwei Bedingungen zugleich: Übergang vom optisch dichteren in den optisch dünneren Stoff (z. B. Glasfaserkern $\to$ Mantelglas oder Glas $\to$ Luft) **und** ein Einfallswinkel zum Lot über dem Grenzwinkel $\alpha_g$. In der Glasfaser prallt das Licht immer wieder flach an der Wand ab und bleibt selbst in Kurven gefangen — erst ein zu enger Knick unterschreitet $\alpha_g$ und lässt Licht entweichen. *(Stoppscreen: 0 vorausgewählt · optional Atom `ph8-totalreflexion` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (P3a)** *(schließt gezielt die Tier-2-Lücke in `ph8-totalreflexion`)*:  
  *Ein Taucher schaut unter Wasser ($n \approx 1{,}33$, $\alpha_g \approx 48{,}8°$) unter einem Winkel von $60°$ zum Lot nach oben zur glatten Wasseroberfläche und sieht statt des Himmels den gespiegelten Beckenboden. Erkläre physikalisch, warum — und warum ein Schwimmer über Wasser denselben Effekt beim Blick ins Wasser **nie** beobachten kann.*  
  - **Musterlösung:** Beim Blick aus Wasser Richtung Luft geht das Licht vom optisch dichteren ins dünnere Medium, und $60° > 48{,}8°$ ($\alpha > \alpha_g$) $\Rightarrow$ Totalreflexion, die Oberfläche spiegelt vollständig. Umgekehrt (Luft $\to$ Wasser) wechselt Licht vom dünneren ins dichtere Medium und wird stets zum Lot hin gebrochen — Totalreflexion ist unmöglich.  
  - **Typisches Fehlkonzept:** Denken, ab $48{,}8°$ gebe es Totalreflexion in *beiden* Richtungen, oder „flacher zur Oberfläche“ mit „kleiner Winkel zum Lot“ verwechseln.

##### P3b · `op-7-sammellinse` (`ph8-sammellinse-brechkraft`, `01M4XS7SAXJC17JWT4W2KKYS5W`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/physik-realschule-8/#lesson=op-7-sammellinse`
- **Neutraler Kontrolltitel:** *Sammellinse, Brennweite und Brechkraft (Dioptrien)*
- **Phänomen-Haken *(142 Zeichen — besteht Themenaustausch-Test: reziproke Beziehung zwischen Dioptrien und Brennweite)*:**  
  *Eine Brille mit „$+4\text{ dpt}$“ hat eine kürzere Brennweite als eine mit „$+2\text{ dpt}$“ — warum bedeutet eine größere Zahl eigentlich eine kürzere Strecke?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Eine stark gekrümmte Linse knickt paralleles Licht kräftig zusammen — der Brennpunkt liegt schon bei $f = 0{,}25\text{ m}$ ($D = 1 / 0{,}25\text{ m} = +4\text{ dpt}$). Eine schwächere Linse bündelt erst nach $f = 0{,}50\text{ m}$ ($D = +2\text{ dpt}$).
  - *Selbst probieren (Vorhersage):* Welche Linse bündelt Sonnenlicht am **nächsten** hinter dem Glas? **(A)** $D = +1\text{ dpt}$ · **(B)** $D = +5\text{ dpt}$ · **(C)** $D = -5\text{ dpt}$. *(Erst nach der Antwort zeigen: B ist richtig — $+5\text{ dpt}$ bündelt schon nach $f = 1/5\text{ m} = 20\text{ cm}$, während $-5\text{ dpt}$ eine Zerstreuungslinse ist.)*
- **Inner-episodischer Kontrastfall:** *Sammellinse ($D > 0$, bündelt im Brennpunkt)* vs. *Zerstreuungslinse ($D < 0$, weitet auf)* — plus Einheitenfalle **Meter statt Zentimeter** bei $D = 1/f$.
- **Auflösung (`resolution`):** Die Brechkraft $D = \frac{1}{f}$ (mit $f$ in **Metern**) misst, wie kräftig eine Linse umlenkt: Je größer $D$, desto enger biegt sie parallele Strahlen zusammen — und desto **kürzer** ist der Weg bis zum Brennpunkt $f$. *(Stoppscreen: 0 vorausgewählt · optional Atom `ph8-sammellinse-brechkraft` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (P3b):**  
  *Linse A ist eine Sammellinse mit Brennweite $f_A = 20\text{ cm}$, Linse B trägt den Aufdruck $D_B = +2{,}5\text{ dpt}$. (a) Berechne die Brechkraft $D_A$ und die Brennweite $f_B$ in Zentimetern. (b) Welche Linse bündelt paralleles Licht stärker?*  
  - **Musterlösung:** (a) $f_A = 0{,}20\text{ m} \Rightarrow D_A = \frac{1}{0{,}20\text{ m}} = +5\text{ dpt}$; $f_B = \frac{1}{2{,}5}\text{ m} = 0{,}40\text{ m} = 40\text{ cm}$. (b) Linse A bündelt stärker ($5\text{ dpt} > 2{,}5\text{ dpt}$, kürzere Brennweite).  
  - **Typisches Fehlkonzept:** $D_A = 1/20 = 0{,}05\text{ dpt}$ rechnen (cm nicht in m umgerechnet).

---

#### Paar P4 — Optische Bilder & Geräte (`op-8` vor `op-9`, Zweig II/III)

##### P4a · `op-8-abbildung` (`ph8-abbildung-sammellinse`, `01M4XS812C8BJMNS3DJ1TVMGF1`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/physik-realschule-8/#lesson=op-8-abbildung`
- **Neutraler Kontrolltitel:** *Abbildung durch Sammellinsen: reelle und virtuelle Bilder*
- **Phänomen-Haken *(155 Zeichen — besteht Themenaustausch-Test: Brennweite als Kipppunkt zwischen Wandprojektion und Lupe)*:**  
  *Mit derselben Lupe kannst du das Fenster auf dem Kopf an die Wand werfen, aber eine Briefmarke dicht davor steht riesig und aufrecht — wann kippt das Bild?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Steht der Gegenstand weiter weg als die Brennweite ($g > f$), laufen die Strahlen hinter der Linse wirklich wieder zusammen $\to$ **reelles, umgekehrtes Bild**, auf einer Wand auffangbar. Rückt er näher als $f$ ($g < f$), laufen die Strahlen auseinander $\to$ **virtuelles, aufrechtes, vergrößertes** Lupenbild, nicht auf einer Wand auffangbar.
  - *Selbst probieren (Vorhersage):* Du hältst eine Sammellinse mit $f = 10\text{ cm}$ genau $6\text{ cm}$ vor eine Zeichnung und stellst dahinter weißes Papier auf. Was siehst du auf dem Papier? **(A)** Ein scharfes vergrößertes Bild · **(B)** Ein scharfes umgekehrtes Bild · **(C)** Kein scharfes Bild auf dem Papier. *(Erst nach der Antwort zeigen: C ist richtig — bei $g < f$ entsteht ein virtuelles Lupenbild, das nur beim Hindurchblicken sichtbar ist und nicht auf einem Schirm aufgefangen werden kann.)*
- **Inner-episodischer Kontrastfall:** *Gegenstand jenseits von $f$ ($g > f$)* (reell, umgekehrt, Schirmbild: Kamera/Beamer) vs. *Gegenstand innerhalb von $f$ ($g < f$)* (virtuell, aufrecht, vergrößert, kein Schirmbild: Lupe).
- **Auflösung (`resolution`):** Die Brennweite $f$ ist die Kippgrenze jeder Sammellinse: Für $g > f$ kreuzen sich die Strahlen hinter der Linse real und zeichnen ein umgekehrtes Bild auf einen Schirm. Für $g < f$ divergieren sie — das Auge verlängert sie nach hinten zu einem aufrechten, vergrößerten (virtuellen) Lupenbild, das kein Schirm einfangen kann. *(Stoppscreen: 0 vorausgewählt · optional Atom `ph8-abbildung-sammellinse` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (P4a):**  
  *Eine Sammellinse hat die Brennweite $f = 12\text{ cm}$. Ein kleines Dia steht einmal bei $g_1 = 18\text{ cm}$ und einmal bei $g_2 = 8\text{ cm}$ vor der Linse. Gib für beide Fälle an: reell oder virtuell, aufrecht oder umgekehrt, und ob man das Bild auf einer Leinwand auffangen kann.*  
  - **Musterlösung:** $g_1 = 18\text{ cm}$ ($f < g_1 < 2f$): **reelles, umgekehrtes** (vergrößertes) Bild, **auf einer Leinwand auffangbar**. $g_2 = 8\text{ cm}$ ($g_2 < f$): **virtuelles, aufrechtes** (vergrößertes) Lupenbild, **nicht** auf einer Leinwand auffangbar.  
  - **Typisches Fehlkonzept:** Jedes vergrößerte Bild für virtuell (oder jedes Sammellinsenbild für auf einem Schirm auffangbar) halten.

##### P4b · `op-9-geraete` (`ph8-auge-brille-geraete`, `01M4XS88SV8AERW2QEBA61FF1J`, **3 Karten**)
- **Academy-Link:** `https://academy.zam-os.org/physik-realschule-8/#lesson=op-9-geraete`
- **Neutraler Kontrolltitel:** *Auge, Brille und optische Geräte*
- **Phänomen-Haken *(151 Zeichen — besteht Themenaustausch-Test: Paradox „Zerstreuungslinse macht Kurzsichtigkeit scharf“)*:**  
  *Ein kurzsichtiges Auge bricht eigentlich „zu stark“ — warum macht eine Zerstreuungslinse die ferne Tafel scharf, statt das Bild noch weiter zu streuen?*
- **Einstiegswahl:**
  - *Erst ein Beispiel:* Bei Kurzsichtigkeit bündelt das Auge paralleles Licht schon **vor** der Netzhaut — dahinter laufen die Strahlen wieder unscharf auseinander. Eine Zerstreuungslinse vor dem Auge öffnet das Bündel leicht, sodass der Brennpunkt nach hinten genau **auf** die Netzhaut wandert.
  - *Selbst probieren (Vorhersage):* Bei einem weitsichtigen Auge läge das scharfe Bild naher Schrift erst **hinter** der Netzhaut. Welche Linse hilft? **(A)** Zerstreuungslinse · **(B)** Sammellinse · **(C)** Planparallele Glasplatte. *(Erst nach der Antwort zeigen: B ist richtig — die Sammellinse bündelt zusätzlich vor und holt das Bild auf die Netzhaut nach vorn.)*
- **Inner-episodischer Kontrastfall:** *Kurzsichtigkeit* (Brennpunkt **vor** der Netzhaut $\to$ **Zerstreuungslinse**, negative Dioptrien) vs. *Weitsichtigkeit* (Brennpunkt **hinter** der Netzhaut $\to$ **Sammellinse**, positive Dioptrien).
- **Auflösung (`resolution`):** Brille und Augenlinse wirken zusammen: Bei Kurzsichtigkeit bremst die Zerstreuungslinse die zu starke Bündelung des Auges so ab, dass der Brennpunkt von *vor* der Netzhaut exakt *auf* sie rutscht. Bei Weitsichtigkeit gilt das Gegenteil: Eine Sammellinse hilft beim Bündeln und holt den Brennpunkt von *hinter* der Netzhaut nach vorn. *(Stoppscreen: 0 vorausgewählt · optional Atom `ph8-auge-brille-geraete` mit **3 Karten** behalten · „Fertig für heute“.)*
- **Ungesehene 7-Tage-Transferaufgabe (P4b):**  
  *(a) Zwei Brillenpässe nennen $-2{,}5\text{ dpt}$ und $+1{,}5\text{ dpt}$. Ordne Kurzsichtigkeit und Weitsichtigkeit zu und gib an, wo ohne Brille jeweils das scharfe Bild relativ zur Netzhaut läge. (b) In einem Modellauge treffen sich die Lichtstrahlen eines fernen Gegenstands vor der Netzhaut. Du setzt eine Sammellinse direkt vor das Auge. Wandert der Treffpunkt zur Netzhaut hin oder weiter von ihr weg? Begründe.*  
  - **Musterlösung:** (a) $-2{,}5\text{ dpt}$ (Zerstreuungslinse) $\to$ Kurzsichtigkeit (scharfes Bild ohne Brille *vor* der Netzhaut); $+1{,}5\text{ dpt}$ (Sammellinse) $\to$ Weitsichtigkeit (scharfes Bild ohne Brille *hinter* der Netzhaut). (b) Weiter von der Netzhaut weg. Die Sammellinse bündelt die Strahlen zusätzlich; sie treffen sich deshalb noch früher, also noch weiter vor der Netzhaut.  
  - **Typisches Fehlkonzept:** Eine Sammellinse mache jedes unscharfe Bild scharf, egal wo sich die Strahlen vorher treffen (oder Minus-/Plus-Vorzeichen verwechseln).

---

## 4. Auswertungs- & Go/No-Go-Regel vor Schritt (d) (englischer ADR)

Der Pilot liefert für jedes der 8 Paare (bei Zweig II/III: 6 Paare) vier klar getrennte Kennwerte:

1. **Einstieg & Abschluss (H1):** Anteil gestarteter und vollständig bis zur `resolution` durchlaufener Episoden in Arm H (Phänomen-Haken) vs. Arm K (neutraler Kontrolltitel), inkl. früher Ausstiege vor Schritt 2 (*Stop-the-Line #4*: $> 25\,\%$ früher Ausstieg bei Haken gilt als Clickbait-Warnsignal).
2. **Freiwillige Karten-Aufnahme (H5):** Wie viele Atome wurden am ruhigen Stoppscreen *ohne Vorauswahl* über `takeUnits()` übernommen (mit separater Angabe der entstandenen Kartenzahl)?
3. **Verzögerter 7-Tage-Transfer (H3 / gegen *Deslauriers-Falle*):** Paarweiser Vergleich der Punktzahl ($0 / 0{,}5 / 1$) in Arm H vs. Arm K **inkl. 0-Karten-Lektionen**, mit separatem Ausweis fehlender Antworten und **Gleichstände**; exakter zweiseitiger Randomisierungstest über alle Paare ohne Gleichstand ($p_{\min} = 0{,}0078$ bei 8 Paaren ohne Gleichstand; bei 8 Paaren heben 2 Gleichstände $p_{\min}$ auf $0{,}03125$ und 3 Gleichstände auf $0{,}0625$; bei 6 Paaren hebt schon 1 Gleichstand $p_{\min}$ auf $0{,}0625$).
4. **Anti-Sucht- & Vitalitäts-Probe (H6):** Getrennter Ausweis *(Zähler / Nenner / Skips)* für *„Konntest du aufhören, als du wolltest?“* und *„Wie fühlt sich deine Energie danach an?“*.

**Entscheidungsregeln, vor dem ersten Münzwurf festgelegt (vor Schritt d / englischer ADR):**
- **Haken (H1):** Haken kommen nur in Frage, wenn sie beim Einstieg oder beim 7-Tage-Transfer einen Vorteil zeigen, bei keinem von beiden schlechter abschneiden und unter $25\,\%$ früher Ausstieg bleiben. Sonst bleiben die sachlichen Titel. Gleichstände werden mit ausgewiesen; ein nicht signifikantes Ergebnis gilt als „offen“, nicht als „neutral“.
- **Option B und ruhiger Abschluss (H6):** Sie hängen nicht vom Ergebnis der Haken ab. Entscheidend ist, ob Episoden ohne Karten vollständig funktionieren (inkl. freiwilliger Atom-Aufnahme über `takeUnits()` ohne Vorauswahl) und die Testperson aufhören konnte, wann sie wollte.
- **Baseline 0 (Kompass):** Der Pilot testet ihn nicht (alle Lektionen sind vorab festgelegt, nichts wird empfohlen). Der spätere englische ADR begründet Baseline 0 getrennt.
- **Lokales Präsentationsgrund-Logging (`probe` vs. `mode`):** Wird unabhängig vom H1-Ergebnis im ADR vorgesehen, damit A3 in einem späteren Opt-in-Piloten mit mehreren Personen überhaupt prüfbar wird.
