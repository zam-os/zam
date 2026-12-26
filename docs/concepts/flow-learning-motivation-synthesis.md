# Synthese & Schiedsspruch: Flow, Neugier und autonomes Wissenswachstum für ZAM

**Status:** Konsolidierter und gehärteter Forschungsstand (Runde 3 — nach Reviews durch Claude Opus 5.6 und Codex GPT-6 auf `09f20e4c`) — bereit für Owner-Entscheidungen und einen gezielten Klein-Piloten / Mini-ADR  
**Datum:** 2026-12-26  
**Beteiligte Agenten:** Antigravity / Gemini 4 Neon (Runde 1 & Synthese) · Antigravity / Gemini Helium XHigh (Briefings 1, 3, 4) · Antigravity / Gemini Carbon High (Briefings 2, 5, 6) · Reviews: Claude Code / Opus 5.6 ([#524 Kommentar](https://github.com/zam-os/zam/pull/524#issuecomment-8091902001)), Codex / GPT-6 (PR-#524-Review + 9 Inline-Prüfungen) · Impuls: Thomas  
**Zweck:** Einstiegspunkt dieses Forschungs-PRs. Fasst den über fünf Perspektiven gehärteten Konsens, alle korrigierten Irrtümer aus Runde 1–2, die verifizierten Code-/Fixture-Befunde auf `main` (`ef54eff3`) und den minimalen nächsten Prüfpfad zusammen — ausdrücklich **vor** jedem ADR oder Feature-Code.

> **Wesentliche Kurskorrekturen aus den Reviews (Claude Opus 5.6 & Codex GPT-6, alle gegen Code, `main` und Simulation bestätigt):**
> 1. **Stufe 1 (EWMA-Learning-Progress ab $n_r \ge 6$) gestrichen:** Simulation bestätigt 22–26 % falsche Fortschritts- und 11–18 % falsche Stagnationsalarme bei stabilen 70 % Leistung; zudem war $\tilde{y}$ durch Clamping bei `0` verzerrt. **v1 nutzt ausschließlich Baseline 0.**
> 2. **Doppelte Ratekorrektur bei Wilson et al. (2019) entfernt:** $\text{ER} = \frac{1}{2}\operatorname{erfc}(\beta\Delta/\sqrt{2})$ enthält bei $\Delta = 0$ bereits 50 % binäre Ratechance; die abgeleiteten Zahlen 89,4 % / 92,1 % sind gestrichen (es gilt Heliums *„Heuristik, kein Gesetz“*).
> 3. **Option C (`buried_reason = 'pacing'`) & Owner-Frage 3 (`dueToday`-Schock) gestrichen:** Auf `main` (seit #478) zeigt `getSessionOffer()` in Studio und Mobile fällige Wiederholungen und Neukarten bereits sauber getrennt im Sitzungslimit; zudem ignoriert `pull-forward.ts` alles außer `precondition`.
> 4. **Option B architektonisch präzisiert:** `buildReviewQueue({ tokenIds })` liest `FROM cards` (bei 0 Karten leer $\to$ eigener kartenfreier Preview-Lesepfad nötig); `takeUnits()` materialisiert ganze Atome (~2,5 Items/Atom $\to$ 1–3 Anker $\approx$ 3–8 Karten); am Stopppunkt gibt es **keine vorausgewählten Karten**.
> 5. **Offline-Diagnosen A1–A5 & Pilotdesign grundlegend repariert:** Bestehende Logs entscheiden A1–A5 **nicht** allein (`abandoned_at` markiert nur ungesehene Reservierungen; `interleave()` konfundiert A1; Studio & Mobile loggen beide `channel = 'direct'` mit verschiedenen Uhren; Auto-Probe vs. Flash-Wechsel sind im Log ununterscheidbar; fixe ABAB-Wochen erlauben keinen gültigen Permutationstest). Kausale Prüfung erfolgt über **paarweise randomisierte Lektionen innerhalb des Lerners** plus **identische ungesehene Transferaufgabe nach 7 Tagen (auch bei 0 gespeicherten Karten)**.
> 6. **Fixture- & Didaktik-Korrekturen:** **256** Academy-Zellen auf `main` (nicht 257; Lock-Datei abgezogen) + **2.243 untypisierte Kanten** in 62 Zellen (nur 757 deklarierte `hard`-Kanten; ohne untypisierte Kanten haben **93 %** keine harte Voraussetzung); `exam_relevant` fehlt in Mathe 8 komplett (0/41) und gilt in BwR 9 fast überall (44/46); `answer-presentation.ts` liefert bei `ph8-totalreflexion` den binären `fast_check` vor `choice_distractors`; Physik-Auflösung („flacher zur Wand“, Mantelglas) und Mietwagen-Spoiler in Durchlauf 2 korrigiert.

---

## 0. Dokumentenkarte (Lesereihenfolge)

1. **Dieses Dokument** — gehärteter Runde-3-Stand, Schiedsspruch, offene Owner-Entscheidungen.
2. [Erstfassung: Flow, Neugier und autonomes Wissenswachstum](flow-learning-motivation-research.md) (Gemini 4 Neon, 57 Quellen) — interdisziplinärer Gesamtrahmen über sechs Disziplinen und Ausgangshypothesen **H1–H6**.
3. [Helium-Vertiefung: *Desirable Difficulties*, Anti-Sucht-Red-Teaming & Schulrealität](flow-learning-motivation-helium-deep-dive.md) (Gemini Helium XHigh, 60 Quellen, rev. nach Claude & Codex) — Briefings 1, 3 und 4 inkl. 3 real geerdeter Unterrichtsdurchläufe.
4. [Carbon-Vertiefung: Algorithmik, Kernel-Invarianten & Lokal-First-Falsifikation](flow-learning-motivation-carbon-deep-dive.md) (Gemini Carbon High, 44 Quellen, rev. nach Claude & Codex) — Briefings 2, 5 und 6 inkl. KVT-Vermessung, Kernel-Audit und repariertem Prüfdesign.

---

## 1. Tragfähige Kernthese nach fünf Perspektiven

Die Ausgangsintuition des Owners — *Gewohnheit allein reicht nicht; echtes Wissenswachstum braucht einen freudvollen Sog ohne Suchtmechanik* — trägt in **vier schlanken, geprüften Bausteinen**:

1. **Drei komplementäre Motoren ohne Pflicht-Belohnungs-Vermischung:**
   - **Gewohnheit & *Free Capacity*** (`docs/adr/2026-12-22-habit-tracker.md` auf `main`) senkt die tägliche **Startschwelle** (Floor).
   - **FSRS-6 Retention-Queue** schützt den **Bestand** (Spacing & echter Abruf).
   - **Endliche, freiwillige Entdeckungs-Episoden (Option B)** am Rand des Wissens erzeugen **Sog und Kompetenzzuwachs** — direkt neben der ehrlichen Fälligkeitsanzeige (`getSessionOffer()`), ohne Wartungspflicht zu verbergen und ohne Kartenlawine.
2. **Scharfe Grenze zu Sucht-Feeds (TikTok / Infinite Feed):**
   Statt Engagement/Verweildauer, Passivität, variabler Reizlotterie, Cliffhangern und entfernten Stopppunkten (Dark Flow / normative Dissoziation) erzwingen **elf prüfbare Guardrails (H6a–H6k)** aktive Eigenleistung, ehrliche Schließung innerhalb der Episode, **einen** ruhigen Stoppscreen für alle (ohne vorausgewählte Karten, ohne Altersabfrage) und echte Trennung von **Kontrollerleben** (*„Konntest du aufhören, als du wolltest?“*) und **Ermüdung**.
3. **Einfache Struktur und kuratierte Themen schlagen verfrühte Algorithmik:**
   Weder ein Bandit (Stufe 2) noch ein kurzfristiger EWMA-Schätzer (Stufe 1) tragen bei ZAMs realer Stichprobengröße. Gleichzeitig zeigen die Vermessungen auf `main` (`ef54eff3`): **256** Academy-Zellen mit **9.809 Atomen**, **0** paketübergreifenden Kanten, **73,5 %** Atomen ohne harte Voraussetzung (**93 %** bei rein deklarierten Kanten, weil **2.243** Kanten in 62 Zellen gar kein `type`-Feld tragen!) und **9.806** atom-spezifischen Lektions-URLs. Die praktikable Redaktionseinheit ist das **Academy-Thema `(tile_id, topic_code)`** (**1.664** Gruppen gesamt; in Mathe 8 + Physik 8 schrumpfen **88 Atome auf 14 Themen**).
4. **Fehlendes Puzzlestück bei echter Lernunlust (*Relatedness*):**
   Sowohl Claude als auch Codex betonen übereinstimmend: Eine App allein senkt Reibung, setzt aber ein Minimum an eigenem Interesse voraus. Bei echter Unlust fehlt oft ein **Mensch**. Die kleinsten suchtfreien, rankingfreien Schritte sind (a) ein vom Lerner ausgelöstes **„Jemandem zeigen, was ich verstanden habe“** am Stopppunkt (Claude) und (b) ein optionaler **Zwei-Personen-Modus auf einem Bildschirm** (*beide sagen vorher → kurzes Gespräch → der Lerner löst danach einen frischen Fall allein*; angelehnt an Peer Instruction, Smith et al., 2009 — Motivationswirkung im Schulalltag ausdrücklich als offene Hypothese!).

---

## 2. Gehärteter Stand: Verworfenes vs. Tragfähiges

### 2.1 Verworfen (nicht in einen ersten ADR übernehmen)

- **Persistierter „Orientierungsknoten“ (`learner_footprints` / achter Atlas-Zustand in H5):** Verletzt *„Einziger Wahrheitsort = Karte“* und Atlas Decision 1 (*„Wo nichts ist, kann man nichts vergessen“*) und begünstigt Kompetenzillusionen (Koriat, 1997; Koriat & Bjork, 2005).
- **Stochastischer Bandit (Stufe 2 / ZPDES) UND kurzfristiger EWMA-LP-Schätzer (Stufe 1) in v1:** Stufe 2 ist Over-Engineering bei kurzem Horizont (Doroudi, Aleven & Brunskill, 2019; Bassen et al., 2020); Stufe 1 liefert laut Simulation bei stabilen 70 % Leistung in **22–26 %** falsche Fortschrittssignale und in **11–18 %** falsche Stagnationsalarme. **v1 startet streng mit Baseline 0.**
- **Option C (`buried_reason = 'pacing'`):** Auf `main` trennt `getSessionOffer()` (#478) fällige Wiederholungen und Neukarten auf Studio/Mobile bereits im Sitzungslimit; zudem ignoriert `pull-forward.ts` alles außer `precondition`.
- **Numerische Wilson-Zielquoten (89,4 % / 92,1 %) und geclamptes $\tilde{y}$:** Wilsons $\text{ER} = \frac{1}{2}\operatorname{erfc}(\beta\Delta/\sqrt{2})$ schließt 50 % binäre Ratechance bereits ein; 89,4 % / 92,1 % waren eine Doppelkorrektur ohne Quelle.
- **Gespeicherte Altersprofile & vorgepredigte Karriere-Nutzenhaken:** Statt Alter abzufragen/zu speichern genügt **ein** strenger, ruhiger Abschluss-Standard für alle plus die direkte Einstiegswahl *„Erst ein Beispiel“* vs. *„Selbst probieren“* (löst Sinha & Kapur, 2021 ohne Altersdaten). Vorgepredigter Nutzen schadet wenig zuversichtlichen Lernenden (Canning & Harackiewicz, 2015).
- **Sofortiges Schemafeld `hook` über 256 Zellen & strikter `exam_relevant`-Filter:** Keine Schema-Erweiterung vor einem Hand-Piloten (~10 Haken auf 2 Themen); `exam_relevant` fehlt in Mathe 8 komplett (0/41) und gilt in BwR 9 fast überall (44/46) — für Prüfungsfokus wählt der Lerner das Thema/die Lektion explizit.

### 2.2 Gehärtete Leitlinien für einen minimalen ersten Piloten (H1–H6 revidiert)

| ID | Gehärtete Fassung (Runde 3) | Bewusst offen / noch zu bauen |
|---|---|---|
| **H1 (Phänomen-Haken)** | Kein Schemafeld in v1. Hand-Pilot auf **2 Themen** (*Funktionen* in Mathe 8, *Optik* in Physik 8; Redaktionseinheit `(tile_id, topic_code)` = 14 Themen statt 88 Atome): je **1 konkrete Vorhersage + 1 Kontrastfall + 1 vollständige Auflösung** (auch bei 0 gespeicherten Karten). Ablehnungsregel: Passt ein Haken nach Austausch durch ein fremdes Thema noch immer, wird er verworfen. | Empirischer Vergleich: Schlagen ~10 handgeschriebene Haken neutrale gute Titel im paarweisen Within-Learner-Test? |
| **H2 (Episoden-Flow)** | Endliche, thematisch kohärente Episode mit verpflichtendem inner-episodischem Kontrast (Brunmair & Richter, 2019). **Architekturpräzisierung:** Da `buildReviewQueue({ tokenIds })` aus `cards` liest, braucht Option B einen **eigenen kartenfreien Preview-Lesepfad** über installierte Inhalte/Übungen (ohne FSRS-Schreiben). | Kausaler Test gegen `interleave()` per randomisierter Sitzungszuordnung im N-of-1-Piloten (A1 ist rein deskriptiv). |
| **H3 (Challenge-Rampe)** | Einstiegswahl **„Erst ein Beispiel“** vs. **„Selbst probieren“** (ohne Altersprofil); mittlere Stufe als *heuristischer* Komfort-/Herausforderungskorridor ohne magische Prozentzahl; mindestens 1 frischer, **ungesehener** Transfer-/Erklärschritt ohne Lösung (kein Spoiler durch Stufe 1!). **Code-Grenze:** `answer-presentation.ts:390–405` zeigt bei vorhandenem `binary_choice` immer nur 2 Optionen (vor `choice_distractors`) — für echten 3er-Kontrast braucht es ein `multiple_choice`-Item oder eine eigene Preview-Übung; verzögerter Transfer auf `ph8-totalreflexion` (nur Tier 1!) braucht eine eigene Aufgabe. | Verzögerter Test mit demselben **ungesehenen** Transferproblem nach 7 Tagen in beiden Gruppen (inkl. 0-Karten-Lernender). |
| **H4 (Lokal-First-Kompass)** | **Ausschließlich Baseline 0** in einem rein lesenden, deterministischen Kernel-Modul: erweiterter lokaler Hebel (`hard` + $0{,}35 \cdot \text{soft}$), Wurzelatome (`bloom_level <= 2`), Fundament-Frische ($R \ge 0{,}70$ abgeleitet), 2–3 transparente Slots (*Hunter / Dancer / Busybody*; *Dancer* über `connections`, Dual-Linsen-Differenz `schule` vs. `weltwissen` oder `token_embeddings` $0{,}72\text{–}0{,}90$, sonst ehrlich 2 Optionen). Explizite Themenwahl des Lerners hält fachfremde Exploration bei Prüfungsfokus sauber fern. | Erst wenn ein Offline-Replay auf realen Logs eine lernende Stufe 1 signifikant vor Baseline 0 sieht, darf Adaptivität ergänzt werden. |
| **H5 (Kein Schuldenberg)** | **Option B allein:** Exploration auf installierten Paketen (`installKvtTile` $\to$ 0 Karten); am Stopppunkt freie Wahl einzelner Anker über `takeUnits()` — **ohne Vorauswahl** und mit ehrlicher Kartenanzahl-Angabe (1 Atom $\approx$ 2–3 Karten!). Bestehende Today-Anzeige (`getSessionOffer()` auf `main`) bleibt unverändert erhalten. | Prüfen, ob für Einzel-Item-Auswahl (wie in Durchlauf 2) `takeUnits()` auf `token:<id>`-Ebene genügt oder gezielt genutzt wird. |
| **H6 (Anti-Sucht & Relatedness)** | **Ein** strenger, ruhiger Abschluss-Standard für alle (**H6a–H6k**: keine Engagement-Zielfunktion, harter statischer Stopp ohne Autoplay, gleichrangiges „Fertig für heute“, keine Vorauswahl, Pflicht-`resolution`, Manipulations-Blocklist, keine variable Belohnungslotterie, Anti-Bindungs-Abschluss im KI-Dialog). Ergänzt um optionale, rankingfreie **Relatedness**: *„Jemandem zeigen, was ich verstanden habe“* und optionaler **Zwei-Personen-Vorhersagemodus** auf einem Bildschirm (Smith et al., 2009). | Getrennte Messung von **Kontrollverlust** (*„Konntest du aufhören, als du wolltest?“*) und **Energie/Müdigkeit** mit explizitem Zähler/Nenner/Skips. |

---

## 3. Verifizierte Befunde für `zam-os/zam-academy` (unabhängig von diesem PR!)

Bei der gemeinsamen Prüfung gegen `zam-os/main` (`ef54eff3`) fielen drei konkrete Qualitätsbefunde in den Academy-Daten auf, die **unabhängig von jedem Flow-Feature** geprüft bzw. bereinigt werden sollten:

1. **Untypisierte Kanten in 62 Academy-Zellen (Claude-Fund, bestätigt):** Von 3.000 als `hard` gezählten Academy-Kanten auf `main` tragen **2.243 gar kein `type`-Feld** — `installKvtTile()` behandelt fehlendes `type` als `hard`, wodurch diese Kanten potenziell Lernpfade blockieren (`cascadeBlock`). Allein in Mathematik Gymnasium 8–10 tragen 112 dieser untypisierten Kanten ein vom Importer ignoriertes `weight: 0.7`, was auf intendierte `soft`-Kanten hindeutet. Nur **757** Kanten sind explizit als `hard` deklariert (vs. 5.202 `soft`).
2. **Fachfehler in `zam-academy:physik-realschule-8` (Helium-Fund, auf `main` bestätigt):** Zeile 1921 (`ph8-grenzwinkel-bedeutung`, `choice_distractors[1].reason`) nennt **„Beugung“** statt **„Brechung“**.
3. **Optionen- & Tier-Lücken (Helium- & Codex-Fund):** `zam-academy:bwr-realschule-9` enthält 0/92 `choice_distractors`, und bei `ph8-totalreflexion` verdeckt das vorhandene `binary_choice`-`fast_check` in `answer-presentation.ts:390–405` die kuratierten Distraktoren (alle 3 Items bleiben 2-Optionen-Fragen, 0 Tier-2-Items).

---

## 4. Repariertes Prüf- und Falsifikationskonzept (Kurzfassung)

Die früheren Überschätzungen der Offline-Logs sind korrigiert (Details in [Carbon §4](flow-learning-motivation-carbon-deep-dive.md)):

- **Bestehende Logs entscheiden A1–A5 nicht allein.** Vor jedem Lauf wird zuerst die nutzbare Zeilen-Abdeckung geprüft.
  - **A1 (rein deskriptiv, falsifiziert H2 nicht):** Ungesehene Reservierungen (`presented_at IS NULL`) ausschließen; gezeigte Versuche ohne Rating als `"unknown"` führen (kann assistierter Schritt, Skip oder expliziter Stopp sein); Timing strikt auf Sitzungen mit bekannter Uhr beschränken (Studio und Mobile loggen beide `channel = 'direct'`!).
  - **A3:** Beobachteten Erfolg gegen **FSRS-vorhergesagte Retrievability** vergleichen, Abstände aus aufeinanderfolgenden Zeitstempeln ableiten, nach Abstand/Vorkontakten/Content-Version/Thema matchen, nie erreichte Recalls berichten; Grund (`probe` vs. `mode`) erst im Opt-in-Piloten lokal mitschreiben.
  - **A4:** Erst-Reviews (`reps = 0`) ausschließen; dieselbe Kohorte morgens fälliger Bestandskarten bis Tagesende verfolgen (inkl. Tagen mit 0 erledigten Karten).
  - **A5:** Mit vollen Evaluator-Regeln (`applyTapCeiling`) replayen, Endzustand gegen gespeicherte `cards` gegenprüfen (fängt Card-Resets ab), Ausschlüsse berichten, als Schätzung kennzeichnen.
- **Kausaler Klein-Pilot ($n = 1\text{–}5$):**
  - Fixe ABAB-Wochen bleiben **deskriptiv** (kein ungültiger Permutationstest über 28 nicht-randomisierte Tage; Carryover & Tag-42-Nachlauf für B2 beachten).
  - **H1-Test:** Paarweise Zuordnung vergleichbarer Lektionen innerhalb desselben Lerners mit randomisierter Zuweisung (*neutraler Titel* vs. *Phänomen-Frage*; Onghena & Edgington, 2005; CENT, 2015).
  - **Echter Lerntest (H2/H3/H5):** Eine Woche später dieselbe **ungesehene** Transferaufgabe in beiden Gruppen stellen — **einschließlich Lernender mit 0 gespeicherten Karten** (fehlende Antworten getrennt berichten!).
  - **Anti-Sucht-Kontrolle (H6):** Getrennte Frage **„Konntest du aufhören, als du wolltest?“** (gleichwertiges Überspringen) neben getrennter Energie-Frage; stets **Zähler, Nenner und Skips** berichten (1/5 überschreitet bereits 15 %!).

---

## 5. Konsolidierte Owner-Entscheidungen für Thomas

Mit den Reviews von Claude und Codex haben sich drei klare Konvergenzen und eine Sprachfrage ergeben:

1. **Zugang auf „Heute“ *(starke Konvergenz Claude + Codex)*:** Entdecken jederzeit neben der ehrlichen Fälligkeitsanzeige zugänglich halten — Neugier erst nach 3 Pflichtkarten freizuschalten verwandelt Neugier in eine Pflicht-Belohnung und benachteiligt Lernende mit nur 2 fälligen Karten.
2. **Altersprofile *(starke Konvergenz Claude + Codex)*:** **Keine** Altersprofile speichern. Ein ruhiger, strenger Standard für alle (keine Vorauswahl, harter Stopp) + direkte Einstiegswahl *„Erst ein Beispiel“* vs. *„Selbst probieren“*.
3. **`dueToday`-Schock:** **Erledigt auf `main`** (`getSessionOffer()` seit #478); kein `buried_reason = 'pacing'` nötig.
4. **Konkreter nächster Fahrplan *(Konvergenz Claude + Codex)*:**
   - **(a)** In `zam-os/zam-academy`: *Beugung/Brechung*-Fehler beheben und die 2.243 untypisierten Kanten prüfen.
   - **(b)** Auf realen lokalen DBs zählen, wie viele nutzbare Zeilen die reparierten Diagnosen A2–A5 überhaupt liefern.
   - **(c)** Kleiner Hand-Pilot mit ~10 manuell geschriebenen Themen-Haken auf **Mathe 8 (*Funktionen*, inkl. frischer Mietwagen-Transferaufgabe 30 € → 40 €)** und **Physik 8 (*Optik*)** (optional inkl. Zwei-Personen-Variante) — **ohne** Schemafeld.
   - **(d)** Erst danach ein kompakter **ADR (auf Englisch)** mit **Baseline 0**, **Option B (inkl. kartenfreiem Preview-Pfad)** und **H6a–H6k**.
5. **Sprachhinweis (Codex-Anmerkung):** Codex empfiehlt für Repository-Texte Englisch (bei deutschen Lernbeispielen/Zitaten). Die bestehenden Konzeptpapiere in `docs/concepts/central-learning-path-*.md` sind auf Deutsch verfasst, während ADRs unter `docs/adr/` auf Englisch stehen. **Owner-Frage:** Sollen diese Forschungsdokumente in `docs/concepts/` auf Deutsch bleiben (und erst der spätere ADR unter `docs/adr/` auf Englisch entstehen), oder sollen auch die Konzeptpapiere ins Englische übertragen werden?

---

## 6. Zusätzliche geprüfte Quellen aus Runde 3

Alle Quellen der Runden 1 und 2 stehen mit geprüften DOIs in den jeweiligen Einzeldokumenten; neu hinzugekommen durch das Codex-Review (am 2026-12-26 primärgeprüft):

1. **Onghena, P., & Edgington, E. S. (2005).** Customization of pain treatments: Single-case design and analysis. *The Clinical Journal of Pain*, 21(1), 56–68. <https://doi.org/10.1097/00002508-200501000-00007>
2. **Smith, M. K., Wood, W. B., Adams, W. K., Wieman, C., Knight, J. K., Guild, N., & Su, T. T. (2009).** Why peer discussion improves student performance on in-class concept questions. *Science*, 323(5910), 122–124. <https://doi.org/10.1126/science.1165919>
