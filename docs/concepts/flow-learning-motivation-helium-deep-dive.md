# Forschungs- und Gegenprüfungsarbeit (Briefings 1, 3 und 4): *Desirable Difficulties*, Anti-Sucht-Red-Teaming und Schulrealität

**Status:** Interdisziplinäre Vertiefung und kritische Gegenprüfung (Runde 2 — rev. nach Reviews von Claude Opus 5.6 & Codex GPT-6 am 2026-12-26)  
**Datum:** 2026-12-26  
**Autor:** Antigravity Subagent (Gemini Helium XHigh)  
**Bezugsdokument (Erstfassung):** [Forschungsarbeit: Flow, Neugier und autonomes Wissenswachstum](flow-learning-motivation-research.md)  
**Geprüfte ZAM-Grundlagen:** [Kognitionswissenschaftliche Hypothesenlandkarte](central-learning-path-cognitive-foundations.md) · [Bonus-Inhalte am Rand des Wissens](central-learning-path-bonus-content.md) · [Status & Arbeitsregel](central-learning-path-status.md) · [ADR Choice & Auto](../adr/2026-09-27-choice-and-auto-learning-modes.md) · [ADR ZAM Academy](../adr/2026-10-19-zam-academy-cells.md) · [`src/kernel/library/bonus.ts`](../../src/kernel/library/bonus.ts)  
**Geprüfte reale Zellen-Fixtures:** [`zam-academy-physik-realschule-8-kvt.json`](../../tests/fixtures/curriculum/zam-academy-physik-realschule-8-kvt.json) (`v2026.10.4`) · [`zam-academy-mathematik-realschule-8-kvt.json`](../../tests/fixtures/curriculum/zam-academy-mathematik-realschule-8-kvt.json) (`v2026.10.1`) · [`zam-academy-bwr-realschule-9-kvt.json`](../../tests/fixtures/curriculum/zam-academy-bwr-realschule-9-kvt.json) (`v2026.10.1`)

> **Methodische Disziplin.** Alle neu hinzugezogenen Quellen wurden am 2026-12-26 per Webrecherche auf Autorenschaft, Jahr, Titel, Zeitschrift, Band/Ausgabe, Seitenzahlen und DOI geprüft; bereits in der Erstfassung, in den kognitionswissenschaftlichen Grundlagen oder im Choice/Auto-ADR geprüfte Quellen sind im Literaturverzeichnis entsprechend gekennzeichnet. Wo Aussagen auf ZAM übertragen werden, trennt dieser Text ausdrücklich zwischen **Evidenz**, **ZAM-Inferenz**, **Empfehlung/Korrektur** und **Falsifikation**.

---

## 0. Kurzfassung der wichtigsten Ergebnisse

Diese Gegenprüfung stützt die Grundrichtung der Erstfassung — **Phänomen-Haken am Rand des Wissens, endliche Episoden statt Endlos-Queue, harte Anti-Sucht-Grenzen** —, deckt aber **fünf belastbare Schwachstellen** auf, die vor jeder Produktentscheidung korrigiert werden müssen:

1. **H3 überdehnt die „85-%-Regel“.** Wilson et al. (2019) leiten $\text{ER}^* = \frac{1}{2}\operatorname{erfc}(1/\sqrt{2}) \approx 15{,}87\,\%$ für **binäre Klassifikation mit stochastischem Gradientenabstieg unter Gauß-Rauschen** her — nicht für mehrschrittiges menschliches Konzeptlernen, Transfer oder Affektregulation. Zudem vernachlässigt die Erstfassung den **Expertise-Reversal-Effekt** (Kalyuga et al., 2003) und die Altersgrenze von **Productive Failure**: Bei Grundschulkindern (2.–5. Klasse) schnitt *Instruction-first* (I-PS) in der Metaanalyse von Sinha & Kapur (2021) sogar *besser* ab als *Problem-Solving-first* (PS-I)!
2. **H2 unterschätzt die Rolle von Ähnlichkeit beim Interleaving.** Brunmair & Richter (2019) zeigen, dass Interleaving nicht per se besser ist ($g = 0{,}42$ gesamt), sondern massiv von der **Ähnlichkeit zwischen Kategorien** abhängt — für Mathematik moderat ($g = 0{,}34$), für visuelle Kategorien stark ($g = 0{,}67$), für *Wörter* sogar **negativ** ($g = -0{,}39$). Thematische Episoden (H2) und Interleaving widersprechen sich daher *nicht* pauschal, sondern erfordern **inner-episodische Diskrimination verwandter Konzepte** bei gleichzeitigem Verzicht auf hartes Fächer-Hopping.
3. **H5 unterschätzt die Kompetenzillusion (Cue-Utilization) und verschärft einen realen Repo-Befund.** „Nur gesehene“ Orientierungsknoten nähren über Vertrautheit und Fluenz systematisch falsche *Judgments of Learning* (Koriat, 1997; Koriat & Bjork, 2005; Roediger & Karpicke, 2006). Gleichzeitig zeigt der Blick in [`bonus.ts`](../../src/kernel/library/bonus.ts), dass ZAM schon heute ein Atom als `held` markiert, sobald `c.reps >= 1` gilt — **einschließlich eines einzelnen geratenen `binary_choice`-Taps**! Darauf weitere Phänomen-Haken aufzubauen, verstärkt Schein-Fundamente.
4. **H1 und H6 lassen subtile Dark Patterns und Altersrisiken offen.** Ein „guter Haken“ kann ohne Schranken in **D-Typ-Neugierschuld**, **Clickbait-Diskrepanz**, **versteckte Verlust-Rhetorik** oder **Übernutzung bei geringer exekutiver Kontrolle** (Grundschule ~8–10 J., frühe Adoleszenz mit entwicklungsabhängigen Sensitivitätsfenstern laut Orben et al., 2022) kippen. Die sechs Prosa-Regeln in H6 müssen zu **technisch und redaktionell prüfbaren Invarianten (H6a–H6k)** geschärft werden.
5. **Reale Academy-Fixtures zeigen drei konkrete Lücken zwischen Theorie und Bestand:**
   - `physik-realschule-8` (`v2026.10.4`): 47 Atome, davon **0 mit `hard`- und 38 mit `soft`-Kanten** — für den `hard`-gebundenen `unlockCount` in `bonus.ts` ist die gesamte Optik-Reihe unsichtbar! Außerdem enthält `ph8-grenzwinkel-bedeutung` einen **echten Fachfehler** in der Distraktorbegründung (*„Beugung“* statt *„Brechung“*).
   - `bwr-realschule-9` (`v2026.10.1`): **92 von 92** `practice_items` haben **keine `choice_distractors`** — Stufe 2 der Challenge-Rampe bricht ohne KI-Modell auf binäre Schnellchecks oder freien Abruf zurück.
   - `mathematik-realschule-8` (`v2026.10.1`): 41 Atome (30 `hard`, 4 `soft`) mit durchgehend gepflegten `choice_distractors` — das bislang reifste Modell für die Challenge-Rampe.

---

## 1. Kritische Würdigung & Schwachstellenanalyse der Erstfassung

### 1.1 Was die Erstfassung stark macht

Die Erstfassung ([flow-learning-motivation-research.md](flow-learning-motivation-research.md)) leistet drei unverzichtbare Klärungen:

- Sie entzaubert die populäre Kurzschlussformel *„Challenge = Skill → Flow“* korrekt mithilfe der Metaanalyse von Fong, Zaleski & Leach (2015; Bildungskontext $z = 0{,}32$ vs. Freizeit $z = 0{,}73$).
- Sie trennt neurophysiologisch sauber zwischen Entspannung und Flow (hohe sympathische Aktivierung bei positivem Affekt; Opportunitätskosten-Modell nach Kurzban et al., 2013; *Want-to* vs. *Have-to* nach Inzlicht, Schmeichel & Macrae, 2014).
- Sie benennt den Kernunterschied zwischen Engagement-Optimierung und Lernen präzise (System 1 vs. System 2 nach Kleinberg, Mullainathan & Raghavan, 2024; *Dark Flow* nach Dixon et al., 2018; *Learning Progress* nach Oudeyer, Kaplan & Hafner, 2007).

### 1.2 Wo Übertragungen zu optimistisch, unscharf oder empirisch unterbestimmt sind

| Stelle in der Erstfassung | Art der Schwachstelle | Konkrete Kritik |
|---|---|---|
| **H3** („~80–85-%-Erfolgskorridor“) | **Zu starke Übertragung** | Wilson et al. (2019) wird als allgemeine Zielgröße für eine 3-stufige Lernrampe herangezogen, obwohl der Beweis eng auf binäre Klassifikation per Gradientenabstieg beschränkt ist. Gerade für **produktives Scheitern / Pretesting** (Kornell, Hays & Bjork, 2009; Sinha & Kapur, 2021) liegt die *lernausschöpfende* Erfolgsquote auf Stufe 1 oft **weit unter 50 %**! |
| **H2** („thematische Episoden vs. gemischte Queue“) | **Verkürzte Dichotomie** | Die Erstfassung stellt Episoden-Flow gegen domänenübergreifendes Interleaving, lässt aber **inner-thematisches Interleaving** (kontrastierende Aufgaben *innerhalb* derselben Episode, z. B. `«include»` vs. `«extend»` oder Brechung vs. Totalreflexion) unausgearbeitet. Genau dort liegt laut Brunmair & Richter (2019) der belastbare Vorteil! |
| **H5** („Orientierungsknoten“ im Atlas) | **Empirisch unterbestimmt** | Dass „bloß angefasste“ Orientierungsknoten bereits tragfähige **Schemata** aufbauen (mit Analogie zu Tse et al., 2007!), ist ein großer Sprung: Bei Tse et al. (2007) hatten Ratten wochenlang *trainierte, konsolidierte* Raum-Geschmacks-Schemata — kein 90-Sekunden-Überfliegen eines Konzepts. Flüchtige Sichtkontakte stärken *Familiarity*, nicht zwingend ein konsolidiertes Schema. |
| **H1 + §5.2** (Phänomen-Haken) | **Motivationspsychologische Lücke** | *Canning & Harackiewicz (2015)* zeigen, dass **direkt vorgegebene** Nutzen- und Relevanzbotschaften (*„Das brauchst du später für…“*) bei Lernenden mit **geringer Erfolgserwartung** sogar *bedrohlich* wirken und Interesse **senken** können. Die Erstfassung behandelt Haken implizit als universell positiv wirksam. |
| **H1 / H4** × Ist-Code ([`bonus.ts`](../../src/kernel/library/bonus.ts)) | **Fehlende Code-Erdung** | Die Erstfassung behandelt `held` und den *Outer Fringe* als verlässliche Wissensgrenze. Im Code genügt `c.reps >= 1` (ohne Prüfung von `answer_format`), und `hardEdges()` ignoriert `soft`-Kanten vollständig — was in `physik-realschule-8` (0 `hard`-Kanten) das gesamte Rand-Ranking verzerrt. |
| **§4.2** (SDT bei Pflichtstoff) | **Unterbelichteter Kosten-Term** | Bei trockenem Pflichtstoff unter Zeitdruck zählt in der *Situated Expectancy-Value Theory* (Eccles & Wigfield, 2020) nicht nur *Utility/Interest Value*, sondern auch **Cost** (Anstrengungs-, Opportunitäts- und emotionale Kosten). Flow senkt *subjektive* Mühe erst *nach* dem Einstieg; vor dem Start wirken antizipierte Kosten als Barriere. |
| **§7.5** (Altersgruppen) | **Pauschal statt gestuft** | „Kinder brauchen mehr Schutz“ bleibt abstrakt. Es fehlen konkrete Entwicklungsdifferenzen für **Grundschule (~8–10 J.)**, **Mittelstufe (~11–15 J.)** und **Oberstufe/Erwachsene (ab ~16 J.)** — auch didaktisch (Sinha & Kapur, 2021: Umkehrung für 2.–5. Klasse!). |

### 1.3 Echte Widersprüche und Spannungsfelder zwischen H1–H6

Die sechs Hypothesen sind nicht widerspruchsfrei kombinierbar. Vier echte Zielkonflikte müssen explizit aufgelöst statt geglättet werden:

```mermaid
flowchart TD
    H1["H1: Phänomen-Haken\n(starke Neugier-Lücke)"] <-->|"Spannung A:\nI-Typ vs. D-Typ /\nClickbait"| H6["H6: Anti-Sucht-Invarianten\n(kein Zwang, keine offenen Schleifen)"]
    H2["H2: Thematische Episode\n(geringe Wechselkosten)"] <-->|"Spannung B:\nBlocken vs. Diskriminieren\n(Brunmair & Richter, 2019)"| H3["H3: Desirable Difficulties\n(Retrieval, Interleaving, Reibung)"]
    H3 <-->|"Spannung C:\nEchter Abruf kostet\nund wirkt härter"| H5["H5: Entdecken ohne\nFSRS-Pflichtlast"]
    H4["H4: Stil- & LP-Kompass\n(adaptive Pfadwahl)"] <-->|"Spannung D:\nPersonalisiert = intransparent\noder 'Engagement-Drift'"| H6
```

1. **Spannung A (H1 × H6 — Neugier-Sog vs. D-Typ-Bindung):** Je prägnanter ein Haken eine Informationslücke aufreißt („Warum knickt Licht im Glas nie ab?“), desto stärker verschiebt er sich von entspannter **I-Typ-Neugier** in drängende **D-Typ-Spannung** (Litman, 2008). Ein gut geschriebener Haken *am Ende* einer Episode ist funktional kaum von einem Cliffhanger zu unterscheiden, wenn er vor dem inneren Abschluss erscheint.
2. **Spannung B (H2 × H3 — Episoden-Fluenz vs. Diskriminations-Schwierigkeit):** Eine extrem runde, eng geführte Episode minimiert Wechselkosten (gut für Flow), verleitet aber zum **Blocken gleichartiger Aufgaben** — Lernende lösen Aufgabe 3–5 per Kurzzeit-Muster (*„ach, wieder die gleiche Formel“*), nicht durch Strategie-Wahl. Genau davor warnen Rohrer & Taylor (2007) und Brunmair & Richter (2019).
3. **Spannung C (H3 × H5 — Nachweis von Kompetenz vs. lastfreies Entdecken):** H3 fordert am Episodenende eine generative Bewährungsprobe (um *Feeling of Learning* zu brechen); H5 will gleichzeitig verhindern, dass jedes entdeckte Konzept sofort als FSRS-Last endet. Wenn ein Lernender aber die Bewährungsprobe von H3 auslässt, um „nur zu orientieren“, produziert H5 genau die **Familiarity-Spuren**, gegen die H3 antritt — und wenn er sie absolviert, ist unklar, warum ein *erfolgreich* abgerufenes Konzept nicht als Karte zählt.
4. **Spannung D (H4 × H6 — Lokale Optimierung vs. verdeckte Engagement-Optimierung):** Der *Learning-Progress*-Kompass (H4) braucht Beobachtungsdaten (Erfolg, Zeit, Abbrüche). Sobald ein System Abbruchraten minimiert oder Themen bevorzugt, die *schneller* erledigt werden, optimiert es leicht auf **kurzfristige Leichtigkeit** statt auf echten Transfer — eine verdeckte Rückkehr von System-1-Optimierung unter dem Etikett „Lernfortschritt“.

---

## 2. Vertiefung Briefing 1 — Kognitionswissenschaft, *Desirable Difficulties* & Gedächtnis

### 2.1 Systematische Matrix: Flow-Bedingungen versus *Desirable Difficulties*

Flow sucht **Handlungsfluss, klares unmittelbares Feedback und erlebte Passung** (Nakamura & Csikszentmihalyi, 2014). *Desirable Difficulties* (Bjork, 1994; Bjork & Bjork, 2011; Soderstrom & Bjork, 2015) steigern langfristige **Speicherstärke (*storage strength*)** gerade dadurch, dass sie die kurzfristige **Abrufstärke und Performanz (*retrieval strength / fluency*)** senken. Die Unterscheidung von **Lernen vs. Performanz** (Soderstrom & Bjork, 2015) ist deshalb das zentrale Korrektiv gegen naive Flow-Pädagogik:

| Lernprinzip | Empirische Hauptquellen (geprüft) | Wirkung auf unmittelbare Flow-Fluenz | Wirkung auf Langzeitlernen / Transfer | Passung in einer ZAM-Flow-Episode |
|---|---|---|---|---|
| **Retrieval Practice** (Testing Effect) | Roediger & Karpicke (2006); Dunlosky et al. (2013); Rowland (2014); Yang et al. (2021) | **Niedriger** als Wiederlesen; deckt Lücken sofort auf | **Sehr hoch** (Dunlosky: *high utility*; Roediger & Karpicke Exp. 2: 1 Woche nach `STTT` 61 % vs. `SSSS` 40 %) | Unverzichtbar als **Abschlussprobe** (Stufe 3) und für **FSRS-Übernahme**; nicht zu Beginn einer unbekannten Episode ohne Hilfestellung. |
| **Spacing** (verteiltes Üben) | Dunlosky et al. (2013); Soderstrom & Bjork (2015) | **Mittel–niedrig** (Wiederbegegnung nach Vergessen fühlt sich zäh an) | **Sehr hoch** (*high utility*; Kernprinzip von FSRS-6) | **Zwischen** Episoden durch FSRS-6 — *nicht* innerhalb einer 8-Min.-Episode künstlich erzwingbar. |
| **Interleaving** (gemischtes Üben) | Rohrer & Taylor (2007); Kornell & Bjork (2008); Brunmair & Richter (2019) | **Niedrig** (fühlt sich fehleranfälliger an; Kornell & Bjork: Mehrheit schätzt *blocking* fälschlich besser ein) | **Stark moderiert!** Gesamt $g = 0{,}42$; Bilder $g = 0{,}67$; Mathe $g = 0{,}34$; *Wörter* $g = -0{,}39$ | **Inner-episodisch kontrastierend** (verwandte Konzepte derselben Insel!), *nicht* als zufälliges Fächer-Ping-Pong. |
| **Generation Effect** | Slamecka & Graf (1978) | **Mittel** (eigene Erzeugung verlangt Aktivierung, stützt aber *Agency*) | **Robust positiv** gegenüber bloßem Lesen | Ideal als **Mini-Vorhersage** (*„Was glaubst du passiert, wenn…?“*) und **eigene 1-Satz-Synthese**. |
| **Pretesting / fehlerbehaftetes Raten** | Kornell, Hays & Bjork (2009); Metcalfe (2017); Pan & Sana (2021); Pan & Rivers (2023) | **Niedrig** (anfängliches Scheitern!), **aber** hohe Neugier, wenn Rahmen sicher ist | **Positiv mit Feedback** (Pan & Sana, 2021: Pretesting oft gleich oder besser als Posttesting bei Fakten/Konzepten; Pan & Rivers, 2023: metakognitive Unterschätzung sinkt erst durch Aufklärung!) | Stark für **Stufe 1 (Phänomen-Vorhersage)** — zwingend gekoppelt an unmittelbares, nicht-beschämendes Feedback (Butler & Roediger, 2008; Metcalfe, 2017). |
| **Productive Failure (PS-I)** | Kapur (2008); Sinha & Kapur (2021) | **Niedrig–sehr niedrig** (bewusste Sackgasse vor der Instruktion) | **Gesamt $g = 0{,}36$** (53 Studien, 166 Vergleiche; hohe PF-Treue $g = 0{,}37\text{–}0{,}58$ für Konzeptwissen/Transfer), **aber alters- und inhaltsabhängig!** | **Nicht für Grundschule (2.–5. Kl.)** und nicht für rein prozedurale/allgemeine Fertigkeiten ohne Instruktion! Geeignet ab Mittelstufe bei konzeptuellen Kernideen mit sauberer anschließender Konsolidierung. |
| **Cognitive Load / Expertise Reversal** | Sweller, van Merriënboer & Paas (2019); Kalyuga et al. (2003) | Zu hohe *extraneous load* zerstört Flow sofort; Über-Scaffolding langweilt Fortgeschrittene | Steuerung der *intrinsic load* entscheidet, ob *germane* Verarbeitung überhaupt stattfindet | **Adaptiver Abbau** der Stützen: Novizen bekommen klare Schrittführung und Academy-Visualisierung; Fortgeschrittene springen direkt zur offenen Transferaufgabe! |

**Evidenz-Hinweis zu Pan & Rivers (2023):** Selbst wenn Lernende vom Pretesting profitieren, unterschätzen sie dessen Wirkung systematisch, solange sie keine explizite metakognitive Einordnung erhalten (*„Dass dein erster Tipp daneben lag, macht dir die richtige Lösung merkbarer“*). Diese kurze Erklärung ist für Flow zentral: Sie verhindert, dass das anfängliche Scheitern als Kompetenzverlust erlebt wird.

**Evidenz-Hinweis zu Roediger & Karpicke (2006, Experiment 2):** Unmittelbar nach 5 Minuten schnitt viermaliges Lesen (`SSSS`, ~83 %) besser ab als einmaliges Lesen plus dreimaliges Testen (`STTT`, ~71 %). Nach **einer Woche** kehrte sich das Bild drastisch um (`STTT`: **61 %**, `SSST`: **56 %**, `SSSS`: **40 %**). Gleichzeitig sagten `SSSS`-Lernende die *höchste* künftige Behaltensleistung vorher — ein Lehrbuchfall für den Gegensatz zwischen unmittelbarem Performanzgefühl und tatsächlichem Langzeitgedächtnis.

### 2.2 Präzise Prüfung von H2: Thematische Episoden vs. Interleaving

- **Evidenz.** Brunmair & Richter (2019; 59 Studien, 238 Effektstärken, 158 Stichproben) zeigen eine klare **Ähnlichkeits-Moderation**: Interleaving wirkt **dann besonders stark**, wenn die **Ähnlichkeit *zwischen* Kategorien hoch** ist (Verwechslungsgefahr!) und die **Variabilität *innerhalb* einer Kategorie hoch** ist (Beispiele derselben Regel sehen unterschiedlich aus). Bei *unverbundenen* Themen oder bei einfachen *Wortpaaren* ($g = -0{,}39$) kehrt sich der Vorteil um oder verschwimmt. Ergänzend bleiben die Task-Switching-Kosten (Monsell, 2003) zwischen unverbundenen Kontexten bestehen.
- **ZAM-Inferenz.** Die Erstfassung vermischte zwei verschiedene Arten von „Interleaving“:
  1. **Domänenübergreifendes Mischen** (Physik → Englisch → BwR — in ZAMs Queue über `interleave` üblich, aber empirisch ungesichert; vgl. [cognitive-foundations §4.3–4.4](central-learning-path-cognitive-foundations.md)).
  2. **Inner-domänisches diskriminatives Mischen** (z. B. Reflexion vs. Brechung vs. Totalreflexion; Ursprungsgerade vs. verschobene Gerade vs. senkrechte Gerade).
  Eine *zu reine* thematische Episode, die fünfmal nacheinander dasselbe Konzept mit oberflächlichen Zahlvarianten abfragt, erzeugt **Schein-Flow durch Muster-Automatisierung**. Eine thematisch kohärente Episode, die **ein Kernkonzept gegen 1–2 naheliegende Verwechslungskandidaten** kontrastiert, bewahrt den mentalen Rahmen (niedrige Wechselkosten) *und* erntet den diskriminativen Interleaving-Vorteil (Rohrer & Taylor, 2007; Brunmair & Richter, 2019)!
- **Empfehlung / Korrektur an H2.** Formuliere H2 schärfer als **„Kohärente Themen-Episode mit verpflichtendem Kontrast-Schritt“**:
  - Kein hartes Fächer-Hopping innerhalb einer 5–12-Minuten-Episode.
  - Mindestens **1 Diskriminationsaufgabe** gegen das naheliegendste Vorgänger- oder Nachbarkonzept derselben Insel (z. B. *„Warum tritt hier Totalreflexion auf — und im nächsten Bild normale Brechung?“*).
  - Für reines Fakten-/Vokabeltraining (*Wörter*) bleibt geblocktes Erst-Begegnen erlaubt; FSRS sorgt anschließend für zeitliche Verteilung.
- **Falsifikation.** Vergleich innerhalb derselben Domäne (z. B. Optik oder Lineare Funktionen): Verzögertes Diskriminationstesten (7–14 Tage) nach *kontrastiven* Episoden vs. *reinen* Ein-Konzept-Episoden; scheiden kontrastive Episoden nicht besser ab oder erhöhen sie die Abbruchrate in der Episode signifikant ohne Transfergewinn, ist der Pflicht-Kontrast zu lockern.

### 2.3 Präzise Prüfung von H3: Die Grenzen der „85-%-Regel“ und der Challenge-Rampe

- **Evidenz (Grenzen von Wilson et al., 2019).** Die vielzitierte 85-%-Regel (*Nature Communications*, 2019) beweist exakt:
  $$\operatorname{ER}^* = \frac{1}{2}\operatorname{erfc}\!\left(\frac{1}{\sqrt{2}}\right) \approx 0{,}1587 \quad (\approx 84{,}13\,\% \text{ Trefferquote})$$
  Dieser Wert gilt **unter vier engen Modellannahmen**:
  1. **Binäre Klassifikation** (2 Klassen, Entscheidungsgrenze $0/1$ — kein mehrstufiger Beweis, keine freie Erklärung, kein Rechenweg mit Folgefehler).
  2. **Glatte, graduelle Gewichtsanpassung** (stochastischer Gradientenabstieg / Delta-Regel) — kein sprunghaftes Einsichtslernen (*Aha-Moment*), kein relationales Schema-Umstrukturieren.
  3. **Idealisiertes Gauß-Rauschen** um die Entscheidungsgrenze mit stationärer Aufgabe — in realen Lernsituationen ändert sich der Kompetenzraum *während* des Lernens, und Ablenkungen/Distraktoren sind nicht symmetrisch normalverteilt.
  4. **Rein informationstheoretische Optimierung** ohne menschliche Affekt-, Erschöpfungs- und Selbstwertkosten (eine 16-%-Fehlerquote in einer mehrschrittigen Prüfungsaufgabe kann bei Prüfungsangst anders wirken als bei einer schnellen Perzeptionsübung).
  Hinzu kommt der **Expertise-Reversal-Effekt** (Kalyuga et al., 2003; Sweller, van Merriënboer & Paas, 2019): Instruktionale Hilfen, die für **Novizen** unerlässlich sind (z. B. ausgearbeitete Beispiele, visuelle Laborführung), *behindern* **Fortgeschrittene**, indem sie redundante Verarbeitung erzeugen und *extraneous load* erhöhen.
- **ZAM-Inferenz.** Die „85-%-Rampe“ darf in ZAM **niemals als starre numerische Kennzahl** über alle drei Stufen der Episode gelegt werden:
  - **Stufe 1 (Vorhersage / Anschauung / Academy-Mikroexperiment):** Hier ist *errorful generation* (Kornell, Hays & Bjork, 2009; Pan & Sana, 2021) erwünscht — die „richtige“ Erst-Trefferquote darf **30–60 %** betragen, solange der Irrtum sicher, neugierfördernd und sofort mit Begründung aufgelöst wird. *(Ausnahme Grundschule: vgl. Sinha & Kapur, 2021 — dort kurzes Modell/Beispiel vor dem eigenen Versuch!)*
  - **Stufe 2 (Anwendung / Diskrimination / Auswahl-Schritte):** Nur *hier* — bei schnellen Diskriminationsschritten — ist ein grober Erfolgskorridor von **~75–90 %** (Richtung ~85 %, ausdrücklich **Heuristik, kein Gesetz**) brauchbar gegen Langeweile und Frustration. *(Korrektur nach Claude-Review: In Wilson et al., 2019 gilt $\text{ER} = \frac{1}{2}\operatorname{erfc}(\beta\Delta/\sqrt{2})$, sodass bei $\Delta = 0$ bereits 50 % binäre Ratechance im Modell enthalten ist — ~84 % beobachtet ist im binären Modell also schon das Optimum; eine zusätzliche Hochrechnung auf 89,4 % / 92,1 % wäre eine Doppelkorrektur und ist gestrichen. Für mehr als zwei Optionen nennt Wilson et al. die Erweiterung als offen. Gleichzeitig bleibt didaktisch wichtig, dass bloßes Wiedererkennen in `choice` weniger über freien Abruf aussagt als ungestütztes Erinnern.)*
  - **Stufe 3 (Generative Bewährungsprobe / Transfer / freie Erklärung):** Hier zählt nicht eine 85-%-Trefferquote, sondern das **eigene Konstruieren** (Chi et al., 1989; Fiorella & Mayer, 2016; Soderstrom & Bjork, 2015) — ein teilweises Scheitern mit anschließendem elaboriertem Feedback (Van der Kleij et al., 2015; $d = 0{,}49$ vs. $0{,}05$ bei bloßem richtig/falsch) ist wertvoller als ein zu leichter Durchmarsch.
- **Empfehlung / Korrektur an H3.**
  1. Streiche „85 %“ als generelles Etikett für die *ganze* Rampe und beschränke die Heuristik auf **Stufe 2**, unter expliziter **Ratekorrektur** und Kennzeichnung als *heuristischer Korridor (Analogie, kein Gesetz)*.
  2. Integriere einen **Expertise-Bypass**: Wer die Vorgänger-Atome im freien Abruf (nicht per Choice-Tap!) sicher beherrscht, darf Stufe 1 abkürzen und direkt auf Stufe 2/3 einsteigen (Schutz vor dem Expertise-Reversal-Effekt, Kalyuga et al., 2003).
  3. **Sonderbefund für das bestehende Choice/Auto-System ([ADR 2026-09-27](../adr/2026-09-27-choice-and-auto-learning-modes.md)):** Die 20-Tage-Deckelung bei Choice ist eine kluge Vorsichtsmaßnahme; allerdings sind geratene `binary_choice`-Erfolge *innerhalb* einer Flow-Episode mit besonderer Vorsicht zu behandeln (vgl. `heldAtomIds` in Abschnitt 2.4).
- **Falsifikation.** (a) Vergleiche die Rate des ersten freien Abrufs nach 7–14 Tagen (`answer_format = 'recall'`) zwischen Episoden mit **niedrigerer** und **höherer** Stufe-2-Trefferquote; wenn 95 %+ in Stufe 2 zu schlechterem späteren Recall führen als ~75–85 %, bestätigt das Überleichtigkeit. (b) Wenn Fortgeschrittene Stufe 1 häufig überspringen *und* danach in Stufe 3 gleich gut abschneiden, stützt das den Expertise-Bypass.

### 2.4 Präzise Prüfung von H5: „Orientierungsknoten“ vs. Kompetenzillusion (*Cue-Utilization*)

- **Evidenz.** Koriat (1997) unterscheidet im **Cue-Utilization-Framework** drei Hinweisreize, auf die Menschen ihre eigenen *Judgments of Learning* (JOLs) stützen: *intrinsische* (z. B. wahrgenommene Einfachheit des Materials), *extrinsische* (Lernbedingungen) und *mnemonische* (Abrufbarkeit, **Verarbeitungsfluenz**). Problematisch sind vor allem **unreife, sofortige Fluenz-Cues**: Koriat & Bjork (2005) zeigen *Illusions of Competence*, weil Lernende in Anwesenheit der Antwort oder unmittelbar nach der Erklärung das Gefühl *„klar, hab ich kapiert!“* als verlässliche Vorhersage für späteren freien Abruf fehldeuten — *gerade weil ihnen die künftige Abrufsituation ohne Stichwort fehlt*. Roediger & Karpicke (2006) sowie Deslauriers et al. (2019) belegen denselben Effekt in Bildungsmaterialien: Passiv-flüssige Exposition hebt subjektive Sicherheit, *senkt* aber relative Langzeitleistung.
- **ZAM-Inferenz (doppelte Gefahr!).**
  1. **Gefahr 1 — Visuelle Illusion im Atlas:** Ein Atlas-Knoten mit Status „kennengelernt / Orientierung“ droht selbst dann, wenn wir „nicht abgefragt“ danebenschreiben, visuell als *halb-geschafft* gelesen zu werden (Completion-Effekt, vgl. [bonus-content §2](central-learning-path-bonus-content.md)). Nach Koriat (1997) verstärkt jeder grüne/gefärbte Atlas-Punkt die *extrinsische/mnemonische Fluenz-Illusion*: *„Da war ich ja schon, das kann ich.“*
  2. **Gefahr 2 — Existierendes Schein-Fundament im Code ([`bonus.ts`](../../src/kernel/library/bonus.ts)):** `heldAtomIds()` zählt jedes Atom als `held`, dessen Repräsentant `c.reps >= 1` hat und nicht blockiert ist — **unabhängig davon, ob dieser eine `rep` ein geratener `binary_choice`-Tap (`50 %` Trefferwahrscheinlichkeit!) oder ein echter freier Abruf war**. Wenn darauf bereits H1-Brücken und H5-Orientierung basieren, entsteht eine Kette auf wackeligem Grund: *Tipp → `held` → Bonus-Haken → Orientierungsknoten → falsches Kompetenzgefühl*.
- **Empfehlung / Korrektur an H5.**
  1. **Kein zweiter Mastery-Status — und keine „abgehakt“-Optik für bloße Sichtkontakte.** Statt eines persistenten „Orientierungsknoten“-Status im Kernel sollten nicht-aufgenommene Episoden-Atome höchstens als **neutrale, verblassende Lese-/Verlaufsspur** („zuletzt besucht am … — *noch nicht überprüft*“) oder noch einfacher als **Auswahlfilter *vor* der FSRS-Aufnahme** behandelt werden (*„Welche 1–3 Kernideen dieser Episode möchtest du festigen?“*). Damit bleibt die ZAM-Invariante *„Einziger Wahrheitsort für Können = echte Karte mit Abruf“* unangetastet!
  2. **Verzögerter Reality-Check statt sofortiger JOL-Abfrage:** Nach Koriat (1997) und Koriat & Bjork (2005) taugt eine sofortige Frage *„Hast du das verstanden?“* nichts. Sinnvoll ist höchstens ein **ohne Lösungshinweis gestellter Kurz-Abruf** (*closed-book*, 1 Frage) am Episodenende — *als ehrlicher Spiegel* für die Entscheidung, ob der Baustein in FSRS gehört.
  3. **Empfohlene Härtung für `heldAtomIds` (Prüfvorschlag für Briefing 5):** Langfristig sollte unterschieden werden zwischen *„angestoßen“* (z. B. `choice`/`options`-Tap) und *„frei abgerufen“* (`recall`), bevor Brücken-Haken behaupten *„Du **kannst** X schon“* — ehrlicher wäre bei reinem Tap: *„Du hast X schon **angesehen** — prüf kurz, ob …“*!
- **Falsifikation.** Zeigen Pilot-Nutzer bei „nur besuchten“ Themen systematisch höhere Selbstsicherheit (Confidence) als Trefferquote in einem unangekündigten 7-Tage-Kurztest (Kalibrationsfehler > +25 Prozentpunkte), erzeugt die Orientierungsspur aktiv eine Kompetenzillusion und muss visuell weiter zurückgenommen oder ganz entfernt werden.

### 2.5 Kognitive Mindestanforderungen an eine Flow-Episode (*Anti-„Feeling-of-Learning“-Checkliste*)

Damit eine Episode nicht in flüssige Unterhaltung ohne Langzeitgewinn (*Deslauriers et al., 2019*) abrutscht, sollte jede Flow-Episode **alle sechs Bedingungen** erfüllen:

1. **Aktive Vorhersage oder Problemaktivierung (nicht nur Lesen/Klicken):** Jede Episode startet mit einer eigenen Erwartung (*Generation Effect*, Slamecka & Graf, 1978; *Pretesting*, Pan & Sana, 2021) — *ab Klasse 6+* bei konzeptuellen Themen ggf. als kurzes PS-I (Sinha & Kapur, 2021); *Grundschule (Kl. 2–5)*: erst klares, kurzes Beispiel, dann unmittelbares eigenes Handeln.
2. **Elaboriertes, nicht bloß binäres Feedback:** Bei Fehlern *warum* falsch und *was* das unterscheidende Merkmal ist (Van der Kleij et al., 2015: $d = 0{,}49$ vs. $0{,}05$ für bloßes richtig/falsch; Butler, Godbole & Marsh, 2013).
3. **Mindestens 1 diskriminativer Kontrastschritt:** Vergleich mit einem verwechselbaren Konzept derselben Wissensinsel (Brunmair & Richter, 2019; Rohrer & Taylor, 2007).
4. **Mindestens 1 offener / produktiver Schritt *ohne sichtbare Lösung*:** Kurze eigene Erklärung, Rechnung oder Entscheidung — bricht Fluenz-Illusionen (Koriat & Bjork, 2005; Chi et al., 1989; Fiorella & Mayer, 2016).
5. **Ehrliche Benennung von Nicht-Beherrschung:** Ein abgeschlossenes Labor oder eine besuchte Episode wird **nie** als „gemeistert“ deklariert, sondern sauber als *„ausprobiert“* vs. *„später frei abgerufen“* getrennt (Soderstrom & Bjork, 2015).
6. **Stützungs-Abbau (Fading) statt Dauer-Hilfe:** Academy-Visualisierung und Hinweise helfen beim *Einstieg*, müssen aber vor einer FSRS-Langzeitbestätigung schrittweise ausgeblendet werden (Wood, Bruner & Ross, 1976; Kalyuga et al., 2003).

---

## 3. Vertiefung Briefing 3 — Ethik, HCI, Jugendschutz & Anti-Sucht-Red-Teaming

### 3.1 Red-Teaming von H1 (Phänomen-Haken) und H6 (Anti-Sucht-Invarianten)

Selbst wohlmeinende Bildungstechnologie nutzt oft Muster aus dem Repertoire manipulativen Designs. **Gray et al. (2018)** ordnen solche Dark Patterns u. a. den Kategorien *Nagging*, *Obstruction*, *Sneaking*, *Interface Interference* und *Forced Action* zu. **Radesky et al. (2022)** fanden in einer Untersuchung der 133 am häufigsten von Vorschulkindern (3–5 Jahre, $N = 160$) genutzten Apps in **80 %** mindestens ein manipulatives Designmerkmal — selbst in als „Lern-Apps“ vermarkteten Angeboten! **Lyngs et al. (2019)** zeigen im Dual-Systems-Rahmen, dass digitale Selbstkontrolle vor allem dann gelingt, wenn Tools **System-2-Ziele explizit stützen** (Barrieren gegen gedankenloses Weitermachen, sichtbare Zielerinnerung) statt an Willenskraft zu appellieren.

Im Folgenden ein gezieltes **Red-Teaming** gegen H1 und H6 — sechs reale Kipppunkte, an denen „gute Absicht“ unbemerkt zur Sucht- oder Druckmechanik wird:

| Angriff / Kipppunkt | Wo er in H1–H6 entsteht | Psychologischer Schadenmechanismus | Konkretes Negativbeispiel (vermeiden!) |
|---|---|---|---|
| **1. D-Typ-Clickbait-Falle** | H1 (Phänomen-Haken) | Künstliche Verknappung oder Rätsel-Drift weckt unangenehme **D-Typ-Spannung** (Litman, 2008) statt offener I-Typ-Freude; Enttäuschung bei banaler Auflösung zerstört Vertrauen. | *„90 % der Schüler fallen auf diese eine Optik-Falle rein — schau sofort nach!“* |
| **2. Sequenz-Cliffhanger („One More Arc“)** | H1 × H2 (Übergang nach Episode) | Ein neuer Haken *vor* oder *mitten in* der Abschlussansicht verhindert psychologische Sättigung und erzeugt **normative Dissoziation** (Baughan et al., 2022) — auch ohne Infinite Scroll! | Abschlussbildschirm zeigt groß: *„Warte — jetzt weißt du noch gar nicht, warum Diamanten funkeln! [Weiter →]“* |
| **3. Subtile „Confirmshaming“- / Schuld-Sprache** | H6 (Abgrenzung bei Abbruch) | *Interface Interference* (Gray et al., 2018): Aufhören wird visuell abgewertet, Weitermachen hervorgehoben. Erzeugt **introjizierte** statt integrierte Regulation (Deci et al., 1994) und obsessive Tendenz (Vallerand et al., 2003). | Riesiger Akzent-Button *„Noch eine Etappe!“* neben blassem *„Nein, ich höre jetzt schon auf“*. |
| **4. Versteckte Verlust- & FOMO-Indikatoren** | H4 / H5 (Kompass, Orientierung) | Auch ohne Punkte/Streaks wirken **Warnfarben, „verblasst“-Animationen, rote Punkte oder „3 Brücken warten auf dich“** als Verlustandrohung (*Nagging*). | *„Dein Physik-Wissen wartet seit 4 Tagen!“* oder blinkende Outer-Fringe-Knoten im Atlas. |
| **5. Social-Norm- & Tempo-Druck** | H1 / H3 (Feedback, Vergleich) | Vergleiche mit Gleichaltrigen oder Normzeiten treffen Jugendliche in sensiblen Entwicklungsfenstern hart (Orben et al., 2022) und zerstören den Schutzraum für produktives Scheitern. | *„Die meisten in Klasse 8 schaffen das in 4 Minuten.“* oder *„Nur noch 2 Tage bis zum Klassen-Ziel!“* |
| **6. Versteckte Engagement-Optimierung & Auto-Start** | H4 (adaptive Auswahl) | Wenn ein lokaler Empfehlungsalgorithmus still bevorzugt vorschlägt, was *lange gehalten* oder *oft angeklickt* wurde, driftet er trotz bester Absicht in **System-1-Kapern** (Kleinberg et al., 2024; Lukoff et al., 2021). | Ein „Weiter-Timer“ (5…4…3…) zwischen zwei Episoden oder heimliche Neugewichtung nach Verweildauer. |

**Wichtige Nebenbeobachtung zu *Socratic Hints* & KI-Haken:** Auch ein KI-Dialog nach einem Fehler kann als **unbeabsichtigter Bindungshaken** wirken (soziale Wärme, endloses Nachfragen, „Hast du noch eine Frage?“ nach jeder Antwort). Sprachmodelle sind auf Gesprächsfortführung optimiert — ein **harter Abschluss** gehört deshalb auch in den Lern-Dialog!

### 3.2 Entwicklungs- und Jugendschutz-Perspektive über drei Altersbänder

> [!NOTE]
> **Einordnung aus Runde 3 (Claude & Codex) & Owner-Entscheidung (2026-12-26):** Die untenstehenden Entwicklungsunterschiede bleiben fachlich gültig, aber ZAM führt **keine gespeicherten Altersprofile** ein, sondern **einen** gemeinsamen strengen, ruhigen Standard für alle plus die direkte Einstiegswahl *„Erst ein Beispiel“* vs. *„Selbst probieren“* (siehe [flow-learning-motivation-synthesis.md §5](flow-learning-motivation-synthesis.md)).

Die Erstfassung zitiert überwiegend Jugend- und Erwachsenenstudien. Die Entwicklungspsychologie und soziale Neurowissenschaft begründen hohe Schutzstandards besonders für jüngere Zielgruppen:

- **Evidenzbasis:**
  - **Best & Miller (2010)** zeigen, dass zentrale exekutive Funktionen (**Inhibition, Arbeitsgedächtnis, kognitive Flexibilität**) sich *gestaffelt* entwickeln: Grundlegende Inhibition verbessert sich im Vorschul- und Grundschulalter rasch, während komplexe Selbststeuerung, Zielabschirmung und Fehleranpassung bis in die **späte Adoleszenz und das frühe Erwachsenenalter** reifen.
  - **Steinberg (2008)** beschreibt das **Dual-Systems-Ungleichgewicht der Adoleszenz**: Sozioemotionale Belohnungssysteme (Dopamin-Reaktivität, Sensibilität für Neuheit und Peer-Reize) fahren in der frühen bis mittleren Pubertät stark hoch, während präfrontale Kontrollsysteme deutlich langsamer nachreifen.
  - **Orben, Przybylski, Blakemore & Kievit (2022; *Nature Communications*, $N = 84.011$, längsschnittlich $n = 17.409$)** liefern eine wichtige, **unaufgeregte** Präzisierung: Empfindlichkeit gegenüber negativen Wirkungen digitaler Reize (hier Social Media → spätere Lebenszufriedenheit) tritt nicht gleichförmig auf, sondern in **geschlechts- und altersspezifischen Entwicklungsfenstern** — bei Mädchen **11–13 Jahre**, bei Jungen **14–15 Jahre**, und bei beiden erneut um **19 Jahre** (biografische Umbruchphase).
  - **Sinha & Kapur (2021)** warnen didaktisch vor Überforderung bei Jüngeren: Für **2.–5. Klasse** war *Instruction-first* (I-PS) wirksamer als *Productive Failure* (PS-I)!
  - **Patall, Cooper & Robinson (2008)** zeigen zwar bei Kindern besonders starke positive Effekte sinnvoller Wahlfreiheit, **aber** nur bei klar gerahmten, nicht belohnungsgekoppelten Optionen — zu offene Wahl erzeugt Überforderung (Chernev et al., 2015).

| Dimension | Grundschule (~8–10 J., Kl. 2–5) | Mittelstufe (~11–15 J., Kl. 6–9) | Oberstufe / Erwachsene (ab ~16 J.) |
|---|---|---|---|
| **Exekutive & Impulskontrolle** | Begrenzte Inhibition und Zeitschätzung; anfällig für visuelle Reize und schnelle Tipps (Best & Miller, 2010; Radesky et al., 2022). | Starke Belohnungs-/Neuheits-Reaktivität bei noch reifender präfrontaler Bremse (Steinberg, 2008); **Sensitivitätsfenster** 11–13 J. (w) / 14–15 J. (m) (Orben et al., 2022). | Reifere Selbstregulation, aber noch Umbruch-Sensitivität um ~19 J. (Orben et al., 2022); chronischer Zeit- und Prüfungsdruck. |
| **Maximale empfohlene Episodenlänge** *(Gestaltungshypothese)* | **3–6 Minuten**, harte Einzel-Episode mit sichtbarem Ende. | **5–10 Minuten**, klares Ende + optionale bewusste Pause. | **8–15 Minuten**, selbst wählbarer Rahmen, kein Endlos-Strom. |
| **Start nach Episode** | **Immer harter Stopp** — keine direkte „Nächste Episode“-Karte auf dem Abschlussbild; erst nach Rückkehr zur Übersicht oder gemeinsamem OK (Eltern/Lehrkraft). | Ruhige Zusammenfassung; **gleichberechtigte** Wahl zwischen „Fertig für heute“ und *höchstens 2* ruhigen Pfadkarten (ohne Dringlichkeit). | Ruhige Zusammenfassung; 2–3 transparente Kompass-Pfade auf ausdrücklichen Wunsch; volle Atlas-Navigation. |
| **Phänomen-Haken & PS-I** | **Anschaulich, warm, konkret** — *erst kurzes Vorbild/Beispiel*, dann eigenes Probieren (kein kaltes PS-I; Sinha & Kapur, 2021!). | **Alltagsnah, überraschend, selbstwirksam** — kurze Vorhersage erlaubt; strikt **ohne** Bewertungs- oder Leistungsdrohung (Canning & Harackiewicz, 2015). | **Konzeptuell, brückenbauend** — auch kontrafaktische Fragen und produktive Sackgassen mit klarem Auflösungsbogen. |
| **Soziale Vergleiche & Töne** | **Vollständig verboten.** Keine Perzentile, keine Normzeiten, keine Ranglisten. | **Vollständig verboten** in der Lern-Episode (Schutz in den Fenstern 11–15 J.). Nur Vergleich mit dem *eigenen* vorherigen Versuch. | Kein Wettbewerbs-Ranking; eigene Fortschrittsspur auf Wunsch. |
| **Kompass / Optionenzahl** | **Max. 2** bildhafte, konkrete Optionen (Vermeidung von *Choice Overload*; Chernev et al., 2015). | **2–3** klar begründete Optionen (*Vertiefen / Brücke / Neuland*). | **2–3** Optionen plus freier Atlas-Sprung. |
| **Co-Regulation / Elternrolle** | Einverständnis und einfache, nicht-überwachende Rahmenzeit durch Eltern/Lehrkraft (ruhige Empfehlung statt hartem Zwangsschloss als Standard). | Transparente Selbststeuerungs-Werkzeuge (*System-2-Stützen*; Lyngs et al., 2019), z. B. freiwillige Sitzungsgrenze. | Volle Eigenkontrolle, exportier- und abschaltbare Vorschläge. |

> [!WARNING]
> **Ethische Grenze zu Überwachung.** Jugendschutz in ZAM darf **nicht** über heimliches Verhaltens-Profiling oder Eltern-Spionage laufen (vgl. ZAMs Grundsatz *Observation without content*). Gemäß Owner-Entscheidung (2026-12-26) gibt es **keine** Altersprofile, sondern einen gemeinsamen strengen Standard ohne Altersabfrage; sollten sie irgendwann erneut erwogen werden, wären sie strikt eine **lokale, offene UI-Einstellung**, keine Datensammlung.

### 3.3 Geschärfte Anti-Sucht-Invarianten (H6a–H6k): technisch und redaktionell prüfbar

Die sechs Prosa-Sätze in H6 der Erstfassung sind wertvoll, aber **zu weich für Code-Reviews und automatisierte Tests**. Ich schlage vor, sie in **elf prüfbare Invarianten** aufzuspalten:

| ID | Invariante | Fehlt in alter H6? | Konkretes Prüf- / Testkriterium (lokal, ohne Telemetrie) |
|---|---|---|---|
| **H6a** | **Verbot von Engagement-Zielfunktionen** | Präzisiert | Code-Review/Typvertrag des Kernels: Weder Ranking noch Bandit erhält Sitzungsdauer, Klickzahl, Tagesöffnungen oder Scrolltiefe als Belohnungssignal. Zulässig sind nur Lernfortschritt/Evidenz (z. B. `reps`, Korrektheit bei `recall`, `unlockCount`). |
| **H6b** | **Harte Endlichkeit & kein Autoplay** | Präzisiert | UI-Test: Jede Episode deklariert vor Start `stepCount` und Richtdauer; am letzten Schritt *muss* ein statischer Abschlussscreen erscheinen — **kein Timer, kein Auto-Advance, kein Infinite Scroll**. |
| **H6c** | **Abkühl- und Gleichrangigkeits-Abschluss** | **Neu!** | UI-Test: Auf dem Abschlussscreen ist „Fertig für heute“ visuell **mindestens gleich prominent** (gleiche Größe/Kontrastklasse, kein abgeschwächter Link) wie jede Fortsetzungsoption. Neue Haken werden *unterhalb* oder in einer **aufgeklappten Zweitaktion** („Noch etwas entdecken“) gezeigt — nie als modale Unterbrechung vor dem Abschied. |
| **H6d** | **Pflicht zur ehrlichen Schließung (Anti-D-Typ)** | Geschärft | Inhalts-Lint / Review: Jeder Phänomen-Haken besitzt ein explizites `resolution`-Feld, das *in derselben Episode* beantwortet wird. Verboten sind offene Teaser auf unzugängliche Inhalte („Den Rest erfährst du…“). |
| **H6e** | **Blocklist für Manipulations- & Schuld-Rhetorik** | **Neu!** | Redaktioneller Lint auf kuratierte/generierte Texte: Keine Dringlichkeits-, Knappheits-, Verlust-, Vergleichs- oder Confirmshaming-Muster („nur heute“, „verpasse nicht“, „90 % scheitern“, „bist du sicher, dass du aufgeben willst?“, „Streak“, „fällig seit X Tagen in Rot“). |
| **H6f** | **Keine variable Belohnungslotterie** | **Neu!** | UI-/Logik-Check: Keine Überraschungstrophen, Konfetti-Lotterien, Zufalls-Badges, Lootbox-Effekte oder künstlichen „Bonus-Treffer“-Animationen (Vermeidung von *Wanting/Liking*-Entkopplung; Berridge & Robinson, 2016). Feedback bleibt sachlich-freundlich und proportional zur Antwort. |
| **H6g** | **Aktive Eigenleistung je Schritt** | Vorhanden | Struktur-Check: Eine Episode darf höchstens *einen* reinen Orientierungs-/Bildschirm ohne Nutzerhandlung enthalten; ab Schritt 2 verlangt jeder Schritt Vorhersage, Entscheidung, Zeichnung/Laborhandlung oder freie Erklärung. |
| **H6h** | **Transparenz & Ein-Klick-Widerspruch (Agency)** | Geschärft | UI-Test: Jeder Kompass-Vorschlag trägt eine 1-Satz-Begründung aus realen Daten („Knüpft an X an“ / „Öffnet Y“); ein „Kein Interesse“-/„Ausblenden“-Befehl entfernt das Thema ohne Rückfrage und ohne Straf-Gewichtung. |
| **H6i** | **Sitzungs-Ruhepuffer für Kinderprofile** | **Neu!** | UI-Test (Grundschulprofil): Nach einer Episode führt die Standardaktion zurück in die Ruhe-/Heimatansicht; eine optionale nächste Episode ist nicht direkt vorselektiert. |
| **H6j** | **Anti-Bindungs-Abschluss im KI-Dialog** | **Neu!** | Prompt-/UI-Vertrag für Socratic Hints / Rückfragen: Nach Auflösung der konkreten Rückfrage endet die KI-Antwort ruhig und **stellt keine neue, themenfremde Gegenfrage**, um das Gespräch künstlich zu verlängern. |
| **H6k** | **Keine Verwechslung von App-Zeit mit Erfolg** | Vorhanden | Dokumentations- und Analytics-Test: ZAM zeigt **keine** „Tages-Lernzeit-Ziele“, keine „X Minuten heute“-Fortschrittskreise und keine Rückkehr-Hinweise bei Inaktivität. (Erfolgsmaß bleibt Können + optionale freiwillige Vitalitätsfrage.) |

> [!IMPORTANT]
> **Normatives Geständnis.** Keine dieser elf Invarianten beweist empirisch *null* Risiko. Sie sind **architektonische Mindestschranken**, die bekannte Dark-Pattern-Klassen (Gray et al., 2018; Radesky et al., 2022) und Dissoziationstreiber (Baughan et al., 2022; Lukoff et al., 2021) bereits im Entwurf ausschließen.

---

## 4. Vertiefung Briefing 4 — Didaktik, Schulrealität & ZAM Academy

### 4.1 Der Pflichtstoff-Stresstest: Klassenarbeit in 5 Tagen, geringe Lust, wenig Zuversicht

Die härteste Realität für ZAM ist kein neugieriger Hobby-Lernender am Sonntagmorgen, sondern ein **14-jähriger Realschüler am Dienstagabend**: *„Freitag BwR-Schulaufgabe über Lieferantenkredit, Zinsen und Effektivzins — ich hab keine Lust und checke eh die Hälfte nicht.“*

Drei geprüfte Theorielinien greifen hier präzise ineinander — und korrigieren eine romantisierte Vorstellung von „reinem Flow“:

1. **SDT-Internalisierung statt Spaß-Zwang (Ryan & Deci, 2000, 2020; Deci, Eghrari, Patrick & Leone, 1994):**
   Für trockenen Pflichtstoff ist **intrinsische Motivation** oft unrealistisch; das ehrliche Ziel heißt **identifizierte oder integrierte Regulation** (*„Ich mache das nicht, weil es mir gerade Spaß macht, sondern weil **ich** verstehe, warum es mir hilft / mich selbstständig macht“*). Deci et al. (1994) belegen experimentell, dass Internalisierung dann gelingt, wenn **drei kontextuelle Faktoren gemeinsam** vorliegen:
   - **Sinnvolle Begründung** (*meaningful rationale*),
   - **Anerkennung negativer Gefühle** (*acknowledging feelings* — z. B. *„Zinsformeln wirken trocken; wir nehmen genau den Fall, in dem sich Rechnen lohnt“*, statt aufgesetztem *„Mathe macht mega Spaß!“*),
   - **Wahlfreiheit / Minimierung kontrollierender Sprache** (*conveying choice*, kein „du musst“, stattdessen Wahl von Reihenfolge, Beispiel oder Einstiegstiefe).
2. **Situated Expectancy-Value Theory & Kosten-Term (Eccles & Wigfield, 2020):**
   Handlungsbereitschaft ergibt sich situativ nicht allein aus Wert (*Intrinsic, Attainment, Utility Value*), sondern aus dem Verhältnis zu **Erfolgserwartung (*Expectancy of Success*)** und **wahrgenommenen Kosten (*Cost*: Aufwand, Zeit, emotionale Frustration, verpasste Freizeit)**. Unter 5-Tage-Prüfungsdruck sind **Kosten und niedrige Erfolgserwartung** die primären Abbruchgründe! Eine kurze, sichtbare **Erfolgserfahrung in den ersten 90 Sekunden** (z. B. ein überschaubares Academy-Labor) senkt die gefühlten Kosten drastisch stärker als jede Motivationsrede.
3. **Utility-Value-Interventionen — und ihre gefährliche Kehrseite! (Hulleman & Harackiewicz, 2009; Canning & Harackiewicz, 2015; Lazowski & Hulleman, 2016):**
   - **Lazowski & Hulleman (2016)** zeigen über **74 Arbeiten (92 Effektstärken, $N = 38.377$)** eine mittlere Gesamteffektstärke von **$d = 0{,}49$** (95 %-KI $[0{,}43;\,0{,}56]$) für theoriebasierte Motivationsinterventionen im Bildungskontext.
   - **Hulleman & Harackiewicz (2009, *Science*)** fanden, dass kurze Nutzen-Reflexionen vor allem Schülerinnen und Schülern mit **niedriger Erfolgserwartung** halfen (Interesse und Schulnote stiegen).
   - **Aber — entscheidende Warnung aus Canning & Harackiewicz (2015, *„Teach It, Don’t Preach It“*):** Wird der Nutzen **direkt von außen vorgepredigt** (*„Das brauchst du später unbedingt für deine Karriere / deinen Job!“*), hilft das *zuversichtlichen* Lernenden — kann aber bei **wenig zuversichtlichen Lernenden** als **bedrohlich** erlebt werden und Interesse sowie Leistung sogar **untergraben**! Erst **selbst generierter, niedrigschwelliger Alltagsbezug** (kleines, nicht-bedrohliches Beispiel aus der eigenen Welt) drehte den Effekt ins Positive.
   - **Konsequenz für ZAMs Haken-Sprache (H1):** Keine belehrenden Karriere- oder Prüfungsdroh-Haken (*„Super wichtig für dein Berufsleben!“*). Stattdessen **konkrete, niedrigschwellige Alltagsfragen** + optional *ein* freiwilliger, kurzer Selbstbezug (*„Wo hast du so einen Preisvergleich / Rabatt schon mal gesehen?“*).

**Prüfungsdruck-Modus (5 Tage bis zur Klassenarbeit) — warum Flow hier zweitrangig ist:**
In den letzten 5 Tagen vor einer Prüfung muss ein **ehrlicher Prüfungsfahrplan** Vorrang vor breitem *Busybody*-Entdecken haben. *(Korrektur nach Codex-Review: Ein strikter `exam_relevant`-Filter ist im aktuellen Datenbestand unbrauchbar — in `mathematik-realschule-8` tragen **0 von 41** Atomen das Flag, in `bwr-realschule-9` dagegen **44 von 46** über fünf Themen hinweg! Der Prüfungs-Scope muss daher aus der **expliziten Themen- oder Lektionswahl** des Lernenden kommen, z. B. „Lineare Funktionen“; `exam_relevant` dient höchstens als weicher Startvorschlag.)* Autonomie entsteht **innerhalb** dieser festen Stoffgrenze: *„Welches der offenen Prüfungsthemen willst du heute zuerst knacken?“* Die ZAM-Architektur darf gewählten Prüfungsfokus und fachfremde Exploration **niemals vermischen**!

### 4.2 Die Rolle der interaktiven ZAM-Academy-Apps im Phasenübergang

Nach [ADR 2026-10-19](../adr/2026-10-19-zam-academy-cells.md) paart ZAM Academy ausdrücklich zwei Lernphasen (*Hands-on-App → ZAM-Zelle mit `source_link`*). Im Lichte dieser Vertiefung übernimmt die Academy-App **vier präzise kognitive Rollen** — und eine klare **Grenze**:

```mermaid
flowchart LR
    A["Phase 1: Interaktive Academy-App\n(Labore, Zeichnen, Schieberegler)\n→ Vorhersage, Anschauung, sofortiges\nvisuelles Feedback, geringe Kosten"] --> B["Phase 2: Flow-Episode (Brücke)\n→ Diskrimination (Kontrast)\n→ 1 offener Schritt ohne Visualisierung\n→ ehrliche Auflösung + Stopppunkt"]
    B --> C["Phase 3: FSRS-6-Festigung\n(bewusste Aufnahme 1–3 Kern-Atome)\n→ Choice/Auto → freier Abruf\n→ bei Irrtum: Link zurück zur Lektion"]
    C -.->|"source_link:\n#lesson=<id>\n(Re-Grounding bei\nsteckengebliebener Verwirrung)"| A
```

1. **Kostensenkung & konkrete Anschauung vor der Formel:** Im Labor (z. B. Winkel-Schieberegler, Geraden-Verschieben, Skonto-Vergleich) sehen Lernende *unmittelbares* Ursache-Wirkungs-Feedback, bevor abstrakte Notation Arbeitsgedächtnis frisst (*Sweller, van Merriënboer & Paas, 2019*).
2. **Sicherer Raum für produktive Vorhersagefehler:** Ein falscher Winkel im Labor ist folgenlos, sichtbar korrigierbar und nicht beschämend (D’Mello & Graesser, 2012; Metcalfe, 2017).
3. **Brücke für steckengebliebene Verwirrung (Rückweg!):** Jede ZAM-Karte trägt `https://academy.zam-os.org/<app>/#lesson=<lesson-id>` — kippt Verwirrung im späteren FSRS-Review in Frustration, führt *ein* Klick direkt zurück ins interaktive Modell (statt nur statischen Lösungstext zu wiederholen).
4. **Die harte Grenze:** **Labornutzung ist *kein* Gedächtnisnachweis!** Ein Lernender kann 10 Minuten begeistert im Optik-Labor Regler schieben (*hohes Feeling of Learning*) und drei Tage später den Grenzwinkel nicht mehr benennen. Deshalb *muss* die Academy-Phase über **Phase 2 (Fading + offene Kurzprobe)** in **Phase 3 (FSRS)** übergehen — ohne automatische Massen-Einschreibung aller 46 Karten einer Zelle!

### 4.3 Empirischer Bestands-Check an drei realen ZAM-Academy-Fixtures

Bevor didaktische Durchläufe entworfen werden, zeigt der direkte Blick in die drei realen Fixtures dieses Branches wesentliche **Voraussetzungs- und Qualitätsunterschiede**:

| Fixture (`tile_id`, `version`) | Atome | Atome mit `hard`-Kante | Atome mit `soft`-Kante | `choice_distractors` | Befund für H1–H3 |
|---|---:|---:|---:|---|---|
| `zam-academy:physik-realschule-8` (`v2026.10.4`) | 47 | **0** | 38 | Vorhanden (Stichprobe) | **Graph-Blindheit:** `hardEdges()` in [`bonus.ts`](../../src/kernel/library/bonus.ts) sieht 0 Voraussetzungen! **Fachfehler gefunden:** siehe Durchlauf 1 (`Beugung` statt `Brechung`). |
| `zam-academy:mathematik-realschule-8` (`v2026.10.1`) | 41 | 30 | 4 | Vorhanden (Stichprobe) | **Gute Strukturbasis** für H1–H3 (`m8-fu-4` → `m8-fu-6` → `m8-fu-9` sauber `hard`-verknüpft; `choice_distractors` mit klaren Fehlerursachen). |
| `zam-academy:bwr-realschule-9` (`v2026.10.1`) | 46 | 23 | 0 | **0 / 92 Items!** | **Offline-Rampe bricht ein:** Ohne KI-Generierung gibt es keine 3-Optionen-Choice-Stufe — nur `binary_choice` in `tier1_fast` und reinen Freitext in `tier2_synthesis`! |

### 4.4 Drei voll ausgearbeitete didaktische Durchläufe (real im Repo geerdet)

> **Prüfhinweis:** Alle `atom_id`/`slug`/`source_link`-Angaben, vorhandenen Fragestellungen und Distraktoren stammen exakt aus den genannten Fixture-Dateien. Die **Phänomen-Haken** und **Episoden-Rahmungen** sind *neue didaktische Entwürfe* gemäß H1–H6k (noch *nicht* im Repo gespeichert). Die **Lehrplan-/App-Seiten** hinter den URLs selbst konnten in diesem Durchlauf nicht live im Browser inspiziert werden — die App-Schritte orientieren sich daher exakt an den im Fixture dokumentierten Lektionstiteln und Inhalten.

---

#### Durchlauf 1 — Physik 8 Realschule (Optik): *Totalreflexion und Glasfaser*

- **Reale Zelle / Ziel-Atom:** [`zam-academy-physik-realschule-8-kvt.json`](../../tests/fixtures/curriculum/zam-academy-physik-realschule-8-kvt.json) (`v2026.10.4`), Atom `ph8-totalreflexion` (`01M4XS7HKENJFEEBEHPS1ZY213`), `source_link`: `https://academy.zam-os.org/physik-realschule-8/#lesson=op-6-totalreflexion`, `exam_relevant: true` (LehrplanPLUS Realschule Physik 8, Zweig II/III, `lb2` Optik).
- **Voraussetzung im Fixture:** `ph8-brechung` (`01M4XS79VZ4YXNV3K6NEDHD169`, `type: "soft"`, `#lesson=op-5-brechung`). *(Architekturbefund: Da `soft`, nicht `hard`, sperrt/priorisiert `bonus.ts` diese Kante nicht!)*
- **Schwacher Lehrplan-Titel (heute):** *„Physik 8 · LB2 Optik: Totalreflexion und Grenzwinkel“*
- **Fachlich sauberer Phänomen-Haken (H1, I-Typ, Anti-D-Typ-Check):**
  > *„Du weißt schon: Trifft Licht schräg auf Glas, knickt es ab. Aber warum bleibt das Licht in einer gebogenen Glasfaser — ganz ohne Metallspiegel innen — trotzdem gefangen?“*
  - *Check H6d/H6e:* Kein „90 % liegen falsch!“, keine Karriere-Drohung, klare Verknüpfung an `ph8-brechung`, ehrliche Auflösung in derselben Episode. *(Hinweis: Bei `ph8-brechung` muss geprüft sein, ob echtes Vorwissen vorliegt — bei bloßem `binary_choice`-Tap lautet der Einstieg vorsichtiger: „Schauen wir kurz auf die Brechung zurück…“)*
- **Academy-Phasenübergang (ca. 3 Min., `#lesson=op-6-totalreflexion`):**
  1. **Stufe 1 — Vorhersage vor dem Experiment** (*Generation/Pretesting*, ca. 1 Min.): *„Licht läuft **im Glas** auf die Grenze **zu Luft** zu. Du machst den Einfallswinkel immer flacher (immer größer zum Lot). Was passiert irgendwann?“* (Optionen als eigene Tipp-Vorhersage + sofortige Einordnung: *„Kein Problem, falls dein Tipp daneben lag — gleich siehst du den Kipppunkt.“*)
  2. **Interaktiver Laborschritt:** Winkel in der Lektion `#lesson=op-6-totalreflexion` hochziehen → beobachten, wie der gebrochene Strahl ab **≈ 42° (Glas → Luft)** bzw. **≈ 48,8° (Wasser → Luft)** die Grenzfläche streift und danach *vollständig reflektiert* wird. (Umkehrtest: Von **Luft → Wasser** gibt es *nie* Totalreflexion!)
- **3-stufige Challenge-Rampe (ca. 4–5 Min., nutzt reale Items des Fixtures — mit wichtigem Code-Befund aus dem Codex-Review!):**
  - **Code- & Inhaltsgrenze in `ph8-totalreflexion` (Codex-Prüfung, bestätigt):** Alle drei Items des Atoms sind `tier1_fast` und besitzen einen kuratierten `binary_choice`-`fast_check` **plus** zwei `choice_distractors`. Weil [`answer-presentation.ts`](../../src/kernel/recall/answer-presentation.ts) (Zeilen 390–405) den `fast_check` **vor** `choice_distractors` zurückgibt, rendern alle drei Items in `Auto` heute als **2-Optionen-Fragen**, nicht als 3er-Auswahl! Ein echter 3-Wege-Kontrast erfordert entweder ein kuratiertes `multiple_choice`-`fast_check` oder eine eigene Preview-Übung; zudem hat `ph8-totalreflexion` **kein Tier-2-Item** — eine verzögerte Transferaufgabe braucht einen eigenen Prompt.
  - **Stufe 2a — Begriffs- & Richtungs-Diskrimination (Kontrast zu `ph8-brechung`!):**
    - Item `ph8-totalreflexion-bedingung` (`01M4Y07T6ESGA48T5672KN1S5W`): *„Unter welchen Bedingungen tritt Totalreflexion auf?“* — Kontrast zu Luft→Wasser (*normale Brechung*) und senkrechtem Einfall (*ungebrochen*).
    - Item `ph8-glasfaser-anwendung` (`01M4Y089NC13QXXCHY7QD183ZJ`): *„Warum bleibt Licht in einer Glasfaser auch in Kurven gefangen?“* (echte Distraktoren im Fixture: *Absorption/Wiederabgabe* vs. *Metallspiegel-Beschichtung* — für 3er-Anzeige als `multiple_choice` oder Preview-Übung zu nutzen).
  - **Stufe 2b — Diskriminations-Check mit realem Qualitätsbefund:**
    - Item `ph8-grenzwinkel-bedeutung` (`01M4Y081XX3SVGF0M7X34ZMEQB`): *„Was bedeutet der Grenzwinkel bei der Totalreflexion?“*
    - **Realer Qualitätsbefund im Fixture:** Im zweiten Distraktor (`choice_distractors[1]`) steht wörtlich: *„Der Grenzwinkel gehört zum Übergang von **Beugung** zu Reflexion, nicht zur stärksten Brechung.“* — **Fachfehler!** *Beugung* (Wellenoptik an Spalten/Hindernissen) ist etwas völlig anderes als *Brechung* (Übergang zwischen Medien mit unterschiedlicher Lichtgeschwindigkeit). **Konsequenz:** Dieses Feedback würde ein Fehlkonzept neu einpflanzen (vgl. Roediger & Marsh, 2005; Butler & Roediger, 2008). Korrekturhinweis für `zam-os/zam-academy` (hier bewusst *nicht* geändert): *„… Übergang von **Brechung** zu (Total-)Reflexion …“*.
  - **Stufe 3 — Offene Kurzprobe *ohne* Labor (ca. 1–2 Min., bricht Fluenz-Illusion; eigener Prompt, da Fixture kein Tier-2-Item enthält):**
    - *„Erkläre in 2 eigenen Sätzen einem Freund: Warum klappt der Licht-Trick bei Glas→Luft, aber nicht, wenn eine Taschenlampe von Luft schräg ins Schwimmbecken scheint?“* (Anschließend Selbstabgleich mit der Kernidee: dichter → dünner + Einfallswinkel zum Lot > Grenzwinkel; *kein* bloßes Richtig/Falsch.)
- **Sauberer Stopppunkt (H6b/H6c/H5):**
  - *Auflösung (H6d, korrigiert nach Claude-Review):* „Deshalb schickt eine Glasfaser Daten auch um Kurven: Solange die Krümmung sanft bleibt, trifft der Lichtstrahl **flach genug auf die Wand** — sein Einfallswinkel **zum Lot** bleibt größer als der Grenzwinkel — und wird ohne Metallspiegel immer wieder total reflektiert. *(Hinweis zur Realität: ~42° gilt für Glas gegen Luft; echte Glasfasern haben um den Kern ein Mantelglas mit kleinerem Brechungsindexunterschied und daher einen größeren Grenzwinkel.)*“
  - *FSRS-Auswahl (kein Automatismus, keine Vorauswahl; korrigiert nach Claude-Review):* „Willst du das Atom **Totalreflexion & Grenzwinkel** dauerhaft festigen? (`takeUnits()` legt für dieses Atom **3 Karten** an — alle drei Items.)“
  - *Gleichrangiger Abschied:* **`Fertig für heute`** (gleich groß, ruhig) neben **`Noch eine kurze Etappe`** (z. B. optionale Alltagsbrücke *Sammellinse* `#lesson=op-7-sammellinse`, aber **erst auf Wunsch**, ohne Cliffhanger).

---

#### Durchlauf 2 — Mathematik 8 Realschule (Lineare Funktionen): *„Klassenarbeit in 5 Tagen“ — Tarifvergleich*

- **Reale Zelle / Ziel-Atom:** [`zam-academy-mathematik-realschule-8-kvt.json`](../../tests/fixtures/curriculum/zam-academy-mathematik-realschule-8-kvt.json) (`v2026.10.1`), Atom `m8-fu-9-anwendungen` (`01M5JSCGXBMGGH49N4EMZ16FN3`), `source_link`: `https://academy.zam-os.org/mathematik-realschule-8/#lesson=fu-9-anwendungen`.
- **Voraussetzungen im Fixture (sauber `hard`!):** `m8-fu-6-geraden` (`01M5JSCGX8T0H96BHXJN5R9M1D`, *„Geraden $y = mx + t$“*), das selbst `hard` auf `m8-fu-4-ursprungsgeraden` (`01M5JSCGX663VYP9B807ESMSG6`) ruht.
- **Kontext:** *Pflichtstoff-Stresstest!* Klassenarbeit in 5 Tagen, niedrige Anfangslust („Textaufgaben mit $y = mx + t$ nerven“).
- **Schwacher Lehrplan-Titel (heute):** *„Mathematik 8 · LB6 Lineare Funktionen: Anwendungen“*
- **Autonomie- und Internalisierungs-Rahmung (Deci et al., 1994; Eccles & Wigfield, 2020):**
  - *Gefühle anerkennen:* „Textaufgaben mit zwei Geraden wirken oft nach trockenem Umstellen.“
  - *Niedrigschwellige Wahl im Pflichtrahmen:* „Du hast zwei Optionen für die nächsten 8 Minuten: **(A) Direkt an der Mietwagen-Falle knobeln** oder **(B) Erst kurz die Grundgebühr an einer Geraden schieben (`#lesson=fu-6-geraden`)**.“ *(Expertise-Bypass für Fortgeschrittene nach Kalyuga et al., 2003!)*
- **Fachlich sauberer Phänomen-Haken (H1, Alltags-Dilemma ohne Bedrohung):**
  > *„Mietwagen A verlangt 30 € Grundgebühr + 0,20 €/km, Mietwagen B nur 10 € + 0,30 €/km. Wann kippt das vermeintliche Schnäppchen — und warum siehst du den exakten Kipppunkt im Bild sofort?“*
  - *Self-Generated Utility Option (Canning & Harackiewicz, 2015):* Freiwillig 1 Zeile vor oder nach dem Rechnen: *„Wo kennst du selbst ‚niedrige Grundgebühr, höherer Preis pro Stück/Fahrt‘ (Handytarif, E-Scooter, Streaming, Drucken)?“* — kein vorgepredigter Karriere-Vortrag!
- **3-stufige Challenge-Rampe (ca. 6–8 Min., echte Items des Fixtures):**
  - **Stufe 1 — Visuelle Schätzung / Vorhersage (Academy `#lesson=fu-9-anwendungen`):**
    - Schätze *vor* dem Rechnen: Bei **50 km**, **200 km** oder **400 km** sind beide gleich teuer? (Produktives Schätzen + sofort im Diagramm prüfen: beide Geraden schneiden sich bei **(200 | 70)**!)
  - **Stufe 2 — Diskriminations- & Fehlerdiagnose-Choice (inner-episodischer Kontrast zu `m8-fu-6-geraden`!):**
    - Kontrast-Item `m8-gerade-verschieben` (`01M5JSCGXZ4T3V70KFD6YZ55F1`, aus `m8-fu-6-geraden`): *„Wie entsteht $y = 2x - 3$ aus $y = 2x$?“* (trennt Verschiebung in $y$ sauber von Rechtsverschiebung/Drehung!).
    - Anwendungs-Item aus `m8-fu-9-anwendungen`: *„Wie findest du heraus, bei welcher Menge zwei lineare Tarife gleich viel kosten?“* (Optionen: *Terme gleichsetzen* vs. *Grundgebühren vergleichen* vs. *Preise addieren und durch 2 teilen*).
  - **Stufe 3 — Frische, ungesehene Transfer- & Rechenprobe (korrigiert nach Codex-Review — kein Spoiler aus Stufe 1!):**
    - *Warum die frühere Fassung korrigiert wurde:* Stufe 1 zeigte bereits den exakten Schnittpunkt $(200 \mid 70)$ des Standard-Mietwagen-Items (`m8-tarifvergleich-mietwagen`, `01M5JSCGY96K79V749A1659AXB`) — dieselbe Aufgabe in Stufe 3 wäre nur Nachsprechen gewesen, kein echter Transfer!
    - *Frischer Fall vor dem neuen Graphen:* **„Was passiert mit dem Schnittpunkt, wenn Mietwagen A die Grundgebühr von 30 € auf 40 € erhöht (weiterhin 0,20 €/km vs. B: 10 € + 0,30 €/km)?“** — Erst eigene Vorhersage & Rechnung, dann erst Kontrolle am Schieberegler: Die +10 € Mehr-Grundgebühr brauchen bei 0,10 €/km Preisvorteil weitere **+100 km** zum Aufholen → neuer Schnittpunkt **(300 | 100)**; A ist erst **über 300 km** günstiger! *(Elaborierte Rückmeldung fängt auch den klassischen Steigungs-Additionsfehler $30 : 0{,}5 = 60$ ab.)*
- **Sauberer Stopppunkt (Prüfung & Alltag):**
  - *Auflösung (H6d, Formel korrigiert nach Claude-Follow-up):* „Der Schnittpunkt ist genau der Kipppunkt: Davor gewinnt die kleine Grundgebühr ($t$), danach die flachere Steigung ($m$). Jeder zusätzliche Euro Grundgebühr bei A schiebt den Kipppunkt um $1 / \Delta m$ weiter nach rechts (hier $1 / 0{,}10 = 10\,\text{km}$; bei $+10\,\text{€}$ also um $\Delta t_A / \Delta m = 100\,\text{km}$ von 200 km auf 300 km).“
  - *Prüfungs-Realismus (ohne FOMO, ohne Vorauswahl; korrigiert nach Claude-Follow-up):* Nüchterner Status: *„Damit hast du die Schnittpunkt-Aufgabe an einem neuen Fall selbst durchgerechnet. Möchtest du das Atom **Anwendungen linearer Funktionen** (`m8-fu-9-anwendungen` — `takeUnits()` legt dafür **3 Karten** an) ins Wiederholen legen?“* *(Hinweis: `takeUnits()` unterstützt für Academy-Atome nur ganze `atom:<id>`-Einheiten; der `token:`-Zweig akzeptiert in `take.ts` nur eigene Karten mit `atom_id IS NULL`. Eine Einzel-Item-Aufnahme für Academy-Atome wäre neuer Kernel-Code.)*
  - *Gleichrangiger Abschied:* **`Fertig für heute`** gleich prominent neben **`Nächstes Prüfungsthema wählen`**. Kein „Du schaffst das sonst nicht bis Freitag!“.

---

#### Durchlauf 3 — BwR 9 Realschule (Finanzierung): *Der „kostenlose“ Lieferantenkredit — trockener Pflichtstoff*

- **Reale Zelle / Ziel-Atom:** [`zam-academy-bwr-realschule-9-kvt.json`](../../tests/fixtures/curriculum/zam-academy-bwr-realschule-9-kvt.json) (`v2026.10.1`), Atom `bwr9-fi-lieferantenkredit` (`01M5FKJXZG22ADWNBNRNGZ70SW`), `source_link`: `https://academy.zam-os.org/bwr-realschule-9/#lesson=fi-lieferantenkredit`, `exam_relevant: true` (LehrplanPLUS Realschule BwR 9, Zweig II, `lb3` Möglichkeiten der Finanzierung).
- **Voraussetzung im Fixture (sauber `hard`!):** `bwr9-fi-zinsrechnung` (`01M5FKJXZGNAE986VXN8NMZ2MA`, `#lesson=fi-zinsrechnung`: Tageszinsformel 30/360 und Restschuld).
- **Schwacher Lehrplan-Titel (heute):** *„BwR 9 · LB3 Finanzierung: Skonto gegen Kontokorrentzinsen abwägen (Lieferantenkredit)“* — Lehrbuchbeispiel für „trocken, weltfremd, wozu brauch ich das?“.
- **Realer Fixture-Engpass (wichtig für H3!):** Im gesamten `bwr-realschule-9`-Fixture fehlen `choice_distractors` bei **allen 92 von 92 Items**. Auf einem Offline-Schul-iPad ohne KI-Modell schrumpft `bwr9-fi-lieferantenkredit-check` deshalb auf `binary_choice` (50 % Ratechance!), und `bwr9-fi-lieferantenkredit-kern` geht sofort in freien Abruf. Der folgende Entwurf benennt diesen Mangel ausdrücklich, statt ihn zu überspielen.
- **Fachlich sauberer Phänomen-Haken (H1, Alltags-Überraschung ohne Fachjargon-Wand):**
  > *„Ein Lieferant schreibt auf die 10.000-€-Rechnung (netto): ‚2 % Skonto in 10 Tagen, sonst 30 Tage netto‘ — und verlangt null Zinsen. Ist das wirklich billiger, als für 20 Tage 10 % Kontokorrentzinsen bei der Bank zu zahlen?“*
  - *Check Deci et al. (1994) & Canning & Harackiewicz (2015):* Kurzer, ehrlicher Satz: „Rechnungswesen-Sätze wirken oft sperrig — hier steckt ein echter Rechen-Trick drin, den fast jeder zuerst unterschätzt.“ Keine Karriere-Predigt!
- **3-stufige Challenge-Rampe (ca. 6–8 Min.):**
  - **Stufe 1 — Intuition prüfen + Academy-Labor (`#lesson=fi-lieferantenkredit`):**
    - *Vorhersage:* „Was kostet mehr: auf **2 % Skonto** verzichten — oder **10 % Jahreszins** bei der Bank nehmen?“ (Typische Erst-Intuition: *„2 % ist viel kleiner als 10 %!“* — produktiver Vorhersagefehler nach Kornell, Hays & Bjork, 2009!)
    - *Labor-Vergleich (30/360-Netto-Schulkonvention, exakt transparent mit den Modellgrenzen aus dem Fixture!):*
      - Zusätzliche Zeitspanne: $30 - 10 = \mathbf{20\text{ Tage}}$ (nicht 30!).
      - Nettoskonto (= Preis des Verzichts): $10.000 \times 2\,\% = \mathbf{200{,}00\,\text{€}}$.
      - Zu finanzierender Nettobetrag nach Skontoabzug: $10.000 - 200 = \mathbf{9.800{,}00\,\text{€}}$.
      - Kontokorrentzins für 20 Tage (10 % p. a., 360-Tage-Basis): $9.800 \times \frac{10}{100} \times \frac{20}{360} \approx \mathbf{54{,}44\,\text{€}}$.
      - **Aha-Ergebnis:** Skonto nutzen und kurz über Bank finanzieren spart **145,56 €**! Auf ein Jahr hochgerechnet entspricht der „kostenlose“ Lieferantenkredit $\frac{200}{9.800} \times \frac{360}{20} \approx \mathbf{36{,}73\,\%\text{ p. a.}}$!
      - *Ehrliche Modellgrenze (exakt wie in der Fixture-`sample_solution`!):* Nettovergleich mit vollem Vorsteuerabzug; durch Umsatzsteuer kann der kurzfristige Liquiditätsbedarf höher sein, und ein Kontokorrentrahmen ist nicht unbegrenzt garantiert.
  - **Stufe 2 — Diskrimination (Voraussetzung + Kernfehler):**
    - Vor-Check (Kontrast `bwr9-fi-zinsrechnung-check`): *„Worauf werden Zinsen nach einer Tilgung berechnet?“* → Restschuld.
    - Kern-Check (`bwr9-fi-lieferantenkredit-check`): *„Welche Zeitspanne ist entscheidend?“* → *Zahlungsziel minus Skontofrist (20 Tage)*, nicht das volle Zahlungsziel (30 Tage). *(Korrektur nach Codex-Review: Weil `answer-presentation.ts:390–405` ein `binary_choice`-`fast_check` vor `choice_distractors` bevorzugt, reicht das bloße Ergänzen von `choice_distractors` nicht — für eine 3-Optionen-Anzeige braucht es in `zam-os/zam-academy` ein `multiple_choice`-`fast_check` oder eine eigene Preview-Übung, z. B. mit dem dritten Distraktor „Nur die Skontofrist, also 10 Tage“.)*
  - **Stufe 3 — Offene Kurzbegründung (`bwr9-fi-lieferantenkredit-kern`):**
    - *„Warum kann ein Lieferantenkredit trotz fehlender gesonderter Zinsrechnung teuer sein — und welche Einschränkung des Schulmodells musst du beim Übertragen auf einen echten Betrieb beachten?“*
    - Keine reine Formel-Abfrage, sondern Konzept + Modellkritik (verhindert Schein-Verständnis!).
- **Sauberer Stopppunkt (H6b/H6c/H5):**
  - *Auflösung (H6d):* „2 % für nur 20 Tage klingt klein, entspricht aber **über 36 % Jahreszins** — deshalb vergleicht man immer auf denselben Zeitraum (20 Tage) oder auf das Jahr (p. a.).“
  - *Freiwillige FSRS-Übernahme:* „Willst du nur die **entscheidende Zeitspanne** oder auch die **Begründung** (2 Karten) festigen?“ — der Lernende wählt bewusst; kein automatischer Import der ganzen LB3-Untergruppe.
  - *Gleichrangiger Abschied:* **`Fertig für heute`** neben **`Zurück zur Finanzierungs-Übersicht`**.

---

## 5. Synthese: Konkrete Änderungsanträge an H1–H6 & offene Streitpunkte

### 5.1 Änderungsanträge für Runde 3 (Konsolidierung)

| Hypothese | Empfohlene Präzisierung / Korrektur | Quelle / Begründung |
|---|---|---|
| **H1** | Um **Anti-Bedrohungs-Regel** ergänzen: Keine Karriere- oder Prüfungsdroh-Haken; alltagsnahe I-Typ-Fragen + optionaler Selbstbezug; *Pflicht-`resolution`* in derselben Episode. | Canning & Harackiewicz (2015); Litman (2008) |
| **H2** | Umbenennen in **„Thematisch kohärente Episode mit Diskriminations-Kontrast“** (mind. 1 Vergleich gegen verwechselbares Nachbarkonzept; kein pauschales Gegenüberstellen von Flow vs. Interleaving). | Brunmair & Richter (2019); Rohrer & Taylor (2007) |
| **H3** | „85-%-Regel“ strikt als **grobe Heuristik (kein Gesetz, ohne Doppel-Ratekorrektur)** auf Stufe 2 begrenzen; Wilson et al. (2019)-Modellgrenzen explizit nennen; **Stufe 1** über direkte Einstiegswahl (*„Erst ein Beispiel“* vs. *„Selbst probieren“* statt Altersprofil!) öffnen; **Expertise-Bypass** und **frischen, ungesehenen Transfer** auf Stufe 3 verlangen. | Wilson et al. (2019); Sinha & Kapur (2021); Kalyuga et al. (2003); Claude- & Codex-Review |
| **H4** | Harte Trennung zwischen **Entdecker-Kompass** und **explizit gewähltem Prüfungs-Thema** (kein strikter `exam_relevant`-Filter!); harte Sperre gegen indirekte Verweildauer-/Klick-Optimierung; Klärung von `soft` vs. `hard` / untypisierten Kanten in Zellen. | Kleinberg et al. (2024); Fixture-Befund `physik-realschule-8`; Codex- & Claude-Review |
| **H5** | **Keinen** persistenten zweiten Mastery-Status („Orientierungsknoten“) einführen; Auswahl *ohne Vorauswahl* vor FSRS-Erzeugung (mit ehrlicher Item-Anzahl). Parallel prüfen, ob `heldAtomIds()` zwischen `choice`-Tap und `recall` sprachlich unterscheiden muss. | Koriat (1997); Koriat & Bjork (2005); [`bonus.ts`](../../src/kernel/library/bonus.ts) |
| **H6** | Ersetzen durch die **elf prüfbaren Invarianten H6a–H6k**; **ein einziger strenger Standard ohne Altersprofile** (Runde-3-Empfehlung von Claude & Codex, per Owner-Entscheidung am 2026-12-26 übernommen, siehe [Synthese §5](flow-learning-motivation-synthesis.md)). | Gray et al. (2018); Radesky et al. (2022); Best & Miller (2010); Orben et al. (2022); Claude- & Codex-Review |

### 5.2 Offene Streitpunkte für die Gesamt-Synthese (und den Owner)

1. **`held`-Prädikat vs. Flow-Ehrlichkeit:** ZAM hält `held` (`reps >= 1`, egal welches `answer_format`) bewusst als einfache, einzige Definition fest ([bonus-content §6.1](central-learning-path-bonus-content.md)). *Streitpunkt:* Soll eine geratene `binary_choice`-Antwort wirklich ausreichen, damit der Kompass sagt „Du kannst X schon“ — oder braucht es eine sprachliche/logische Abstufung ohne zweite Wahrheitsquelle?
2. **PS-I (Vorhersage/Scheitern) vs. unmittelbare Erfolgserfahrung:** Bei Schülern mit **sehr geringer** Erfolgserwartung und hohem Prüfungsstress (5 Tage vor Klassenarbeit) kann selbst ein sanftes Vorhersage-Scheitern auf Stufe 1 frustrieren, obwohl Pretesting (Pan & Sana, 2021) und Productive Failure (Sinha & Kapur, 2021) mittelfristig überlegen sind. *Offen:* Wann sollte ZAM *sofort* mit einem kurzen Lösungsbeispiel starten (wie in *Worked Examples*, Sweller et al., 2019)?
3. **Altersprofil — explizite Wahl oder globaler strengster Standard? *(entschieden am 2026-12-26, siehe [Synthese §5](flow-learning-motivation-synthesis.md))*:** Ein Grundschul-Schutzstandard (z. B. *immer* harter Stopp ohne direkte Folgekarten) ist am sichersten und speichert kein Alter — Thomas hat die Runde-3-Empfehlung (Claude & Codex) übernommen: **keine Altersprofile**, sondern ein gemeinsamer strenger, ruhiger Abschluss-Standard für alle plus die direkte Einstiegswahl *„Erst ein Beispiel“* vs. *„Selbst probieren“*.
4. **Kurations-Realität vor Algorithmik:** Die drei Stichproben-Fixtures zeigen: **Qualitätssicherung** (Fachfehler `Beugung`/`Brechung` in Physik 8), **vollständige `choice_distractors`** (0/92 in BwR 9!) und **saubere `hard`- vs. `soft`-Semantik** (0 `hard`-Kanten in Physik 8!) liefern vermutlich *größere* sofortige Verbesserungen für Flow und Lernen als jeder ausgeklügelte Bandit-Algorithmus in H4. *(Wichtig: Diese Beobachtungen gelten für den Branch-Stand `e6a235f7` / v0.59 und müssen vor Änderungen an `zam-os/zam-academy` gegen den aktuellen Stand dort abgeglichen werden.)*

---

## 6. Literaturverzeichnis

Alle Quellen sind alphabetisch geordnet und am **2026-12-26** geprüft. *Hinweis:* `[Neu]` kennzeichnet in dieser Arbeit erstmals primärgeprüfte Quellen; `[Erstfassung]` bzw. `[ZAM-Bestand]` verweist auf bereits am 2026-08-14 / 2026-09-27 / 2026-12-26 im Repository dokumentierte, primärgeprüfte Quellen. Jede Quelle im Verzeichnis wird im Text zitiert und umgekehrt.

1. **Baughan, A., Zhang, M. R., Rao, R., Lukoff, K., Schaadhardt, A., Butler, L. D., & Hiniker, A. (2022).** “I Don’t Even Remember What I Read”: How Design Influences Dissociation on Social Media. In *Proceedings of the 2022 CHI Conference on Human Factors in Computing Systems (CHI ’22)*, Article 359, 1–13. <https://doi.org/10.1145/3491102.3501899> `[Erstfassung]`
2. **Berridge, K. C., & Robinson, T. E. (2016).** Liking, wanting, and the incentive-sensitization theory of addiction. *American Psychologist*, 71(8), 670–679. <https://doi.org/10.1037/amp0000059> `[Erstfassung]`
3. **Best, J. R., & Miller, P. H. (2010).** A developmental perspective on executive function. *Child Development*, 81(6), 1641–1660. <https://doi.org/10.1111/j.1467-8624.2010.01499.x> `[Neu]`
4. **Bjork, E. L., & Bjork, R. A. (2011).** Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning. In M. A. Gernsbacher, R. W. Pew, L. M. Hough, & J. R. Pomerantz (Hrsg.), *Psychology and the Real World: Essays Illustrating Fundamental Contributions to Society* (S. 56–64). Worth Publishers. `[Neu]`
5. **Bjork, R. A. (1994).** Memory and metamemory considerations in the training of human beings. In J. Metcalfe & A. P. Shimamura (Hrsg.), *Metacognition: Knowing about knowing* (S. 185–205). MIT Press. `[ZAM-Bestand]`
6. **Brunmair, M., & Richter, T. (2019).** Similarity matters: A meta-analysis of interleaved learning and its moderators. *Psychological Bulletin*, 145(11), 1029–1052. <https://doi.org/10.1037/bul0000209> `[Neu]`
7. **Butler, A. C., Godbole, N., & Marsh, E. J. (2013).** Explanation feedback is better than correct answer feedback for promoting transfer of learning. *Journal of Educational Psychology*, 105(2), 290–298. <https://doi.org/10.1037/a0031026> `[ZAM-Bestand]`
8. **Butler, A. C., & Roediger, H. L. (2008).** Feedback enhances the positive effects and reduces the negative effects of multiple-choice testing. *Memory & Cognition*, 36(3), 604–616. <https://doi.org/10.3758/MC.36.3.604> `[ZAM-Bestand]`
9. **Canning, E. A., & Harackiewicz, J. M. (2015).** Teach it, don’t preach it: The differential effects of directly-communicated and self-generated utility-value information. *Motivation Science*, 1(1), 47–71. <https://doi.org/10.1037/mot0000015> `[Neu]`
10. **Chernev, A., Böckenholt, U., & Goodman, J. (2015).** Choice overload: A conceptual review and meta-analysis. *Journal of Consumer Psychology*, 25(2), 333–358. <https://doi.org/10.1016/j.jcps.2014.08.002> `[Erstfassung]`
11. **Chi, M. T. H., Bassok, M., Lewis, M. W., Reimann, P., & Glaser, R. (1989).** Self-explanations: How students study and use examples in learning to solve problems. *Cognitive Science*, 13(2), 145–182. <https://doi.org/10.1207/s15516709cog1302_1> `[ZAM-Bestand]`
12. **Deci, E. L., Eghrari, H., Patrick, B. C., & Leone, D. R. (1994).** Facilitating internalization: The self-determination theory perspective. *Journal of Personality*, 62(1), 119–142. <https://doi.org/10.1111/j.1467-6494.1994.tb00797.x> `[Neu]`
13. **Deslauriers, L., McCarty, L. S., Miller, K., Callaghan, K., & Kestin, G. (2019).** Measuring actual learning versus feeling of learning in response to being actively engaged in the classroom. *Proceedings of the National Academy of Sciences (PNAS)*, 116(39), 19251–19257. <https://doi.org/10.1073/pnas.1821936116> `[Erstfassung]`
14. **Dixon, M. J., Stange, M., Larche, C. J., Graydon, C., Fugelsang, J. A., & Harrigan, K. A. (2018).** Dark flow, depression and multiline slot machine play. *Journal of Gambling Studies*, 34(3), 735–752. <https://doi.org/10.1007/s10899-017-9695-1> `[Erstfassung]`
15. **D’Mello, S., & Graesser, A. (2012).** Dynamics of affective states during complex learning. *Learning and Instruction*, 22(2), 145–157. <https://doi.org/10.1016/j.learninstruc.2011.10.001> `[Erstfassung]`
16. **Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013).** Improving students’ learning with effective learning techniques: Promising directions from cognitive and educational psychology. *Psychological Science in the Public Interest*, 14(1), 4–58. <https://doi.org/10.1177/1529100612453266> `[Neu]`
17. **Eccles, J. S., & Wigfield, A. (2020).** From expectancy-value theory to situated expectancy-value theory: A developmental, social cognitive, and sociocultural perspective on motivation. *Contemporary Educational Psychology*, 61, 101859. <https://doi.org/10.1016/j.cedpsych.2020.101859> `[Neu]`
18. **Fiorella, L., & Mayer, R. E. (2016).** Eight ways to promote generative learning. *Educational Psychology Review*, 28(4), 717–785. <https://doi.org/10.1007/s10648-015-9348-9> `[ZAM-Bestand]`
19. **Fong, C. J., Zaleski, D. J., & Leach, J. K. (2015).** The challenge–skill balance and antecedents of flow: A meta-analytic investigation. *The Journal of Positive Psychology*, 10(5), 425–446. <https://doi.org/10.1080/17439760.2014.967799> `[Erstfassung]`
20. **Gray, C. M., Kou, Y., Battles, B., Hoggatt, J., & Toombs, A. L. (2018).** The dark (patterns) side of UX design. In *Proceedings of the 2018 CHI Conference on Human Factors in Computing Systems (CHI ’18)*, Paper 534, 1–14. <https://doi.org/10.1145/3173574.3174108> `[Neu]`
21. **Hulleman, C. S., & Harackiewicz, J. M. (2009).** Promoting interest and performance in high school science classes. *Science*, 326(5958), 1410–1412. <https://doi.org/10.1126/science.1177067> `[Neu]`
22. **Inzlicht, M., Schmeichel, B. J., & Macrae, C. N. (2014).** Why self-control seems (but may not be) limited. *Trends in Cognitive Sciences*, 18(3), 127–133. <https://doi.org/10.1016/j.tics.2013.12.009> `[Erstfassung]`
23. **Kalyuga, S., Ayres, P., Chandler, P., & Sweller, J. (2003).** The expertise reversal effect. *Educational Psychologist*, 38(1), 23–31. <https://doi.org/10.1207/S15326985EP3801_4> `[Neu]`
24. **Kapur, M. (2008).** Productive failure. *Cognition and Instruction*, 26(3), 379–424. <https://doi.org/10.1080/07370000802212669> `[Neu]`
25. **Kleinberg, J., Mullainathan, S., & Raghavan, M. (2024).** The challenge of understanding what users want: Inconsistent preferences and engagement optimization. *Management Science*, 70(9), 6336–6355. <https://doi.org/10.1287/mnsc.2022.03683> `[Erstfassung]`
26. **Koriat, A. (1997).** Monitoring one’s own knowledge during study: A cue-utilization approach to judgments of learning. *Journal of Experimental Psychology: General*, 126(4), 349–370. <https://doi.org/10.1037/0096-3445.126.4.349> `[Neu]`
27. **Koriat, A., & Bjork, R. A. (2005).** Illusions of competence in monitoring one’s knowledge during study. *Journal of Experimental Psychology: Learning, Memory, and Cognition*, 31(2), 187–194. <https://doi.org/10.1037/0278-7393.31.2.187> `[Neu]`
28. **Kornell, N., & Bjork, R. A. (2008).** Learning concepts and categories: Is spacing the “enemy of induction”? *Psychological Science*, 19(6), 585–592. <https://doi.org/10.1111/j.1467-9280.2008.02127.x> `[ZAM-Bestand]`
29. **Kornell, N., Hays, M. J., & Bjork, R. A. (2009).** Unsuccessful retrieval attempts enhance subsequent learning. *Journal of Experimental Psychology: Learning, Memory, and Cognition*, 35(4), 989–998. <https://doi.org/10.1037/a0015729> `[Neu]`
30. **Kurzban, R., Duckworth, A., Kable, J. W., & Myers, J. (2013).** An opportunity cost model of subjective effort and task performance. *Behavioral and Brain Sciences*, 36(6), 661–679. <https://doi.org/10.1017/S0140525X12003196> `[Erstfassung]`
31. **Lazowski, R. A., & Hulleman, C. S. (2016).** Motivation interventions in education: A meta-analytic review. *Review of Educational Research*, 86(2), 602–640. <https://doi.org/10.3102/0034654315617832> `[Neu]`
32. **Litman, J. A. (2008).** Interest and deprivation factors of epistemic curiosity. *Personality and Individual Differences*, 44(7), 1585–1595. <https://doi.org/10.1016/j.paid.2008.01.014> `[Erstfassung]`
33. **Lukoff, K., Lyngs, U., Zade, H., Liao, J. V., Choi, J., Fan, K., Munson, S. A., & Hiniker, A. (2021).** How the design of YouTube influences user sense of agency. In *Proceedings of the 2021 CHI Conference on Human Factors in Computing Systems (CHI ’21)*, Article 368, 1–17. <https://doi.org/10.1145/3411764.3445467> `[Erstfassung]`
34. **Lyngs, U., Lukoff, K., Slovak, P., Binns, R., Slack, A., Inzlicht, M., Van Kleek, M., & Shadbolt, N. (2019).** Self-control in cyberspace: Applying dual systems theory to a review of digital self-control tools. In *Proceedings of the 2019 CHI Conference on Human Factors in Computing Systems (CHI ’19)*, Paper 131, 1–18. <https://doi.org/10.1145/3290605.3300361> `[Neu]`
35. **Metcalfe, J. (2017).** Learning from errors. *Annual Review of Psychology*, 68, 465–489. <https://doi.org/10.1146/annurev-psych-010416-044022> `[Neu]`
36. **Monsell, S. (2003).** Task switching. *Trends in Cognitive Sciences*, 7(3), 134–140. <https://doi.org/10.1016/s1364-6613(03)00028-7> `[Erstfassung]`
37. **Nakamura, J., & Csikszentmihalyi, M. (2014).** The concept of flow. In *Flow and the Foundations of Positive Psychology: The Collected Works of Mihaly Csikszentmihalyi* (S. 239–263). Springer. <https://doi.org/10.1007/978-94-017-9088-8_16> `[Erstfassung]`
38. **Orben, A., Przybylski, A. K., Blakemore, S.-J., & Kievit, R. A. (2022).** Windows of developmental sensitivity to social media. *Nature Communications*, 13, 1649. <https://doi.org/10.1038/s41467-022-29296-3> `[Neu]`
39. **Oudeyer, P.-Y., Kaplan, F., & Hafner, V. V. (2007).** Intrinsic motivation systems for autonomous mental development. *IEEE Transactions on Evolutionary Computation*, 11(2), 265–286. <https://doi.org/10.1109/TEVC.2006.890271> `[Erstfassung]`
40. **Pan, S. C., & Rivers, M. L. (2023).** Metacognitive awareness of the pretesting effect improves with self-regulation support. *Memory & Cognition*, 51(6), 1461–1480. <https://doi.org/10.3758/s13421-022-01392-1> `[Neu]`
41. **Pan, S. C., & Sana, F. (2021).** Pretesting versus posttesting: Comparing the pedagogical benefits of errorful generation and retrieval practice. *Journal of Experimental Psychology: Applied*, 27(2), 237–257. <https://doi.org/10.1037/xap0000345> `[Neu]`
42. **Patall, E. A., Cooper, H., & Robinson, J. C. (2008).** The effects of choice on intrinsic motivation and related outcomes: A meta-analysis of research findings. *Psychological Bulletin*, 134(2), 270–300. <https://doi.org/10.1037/0033-2909.134.2.270> `[Erstfassung]`
43. **Radesky, J., Hiniker, A., McLaren, C., Akgun, E., Schaller, A., Weeks, H. M., Campbell, S. W., & Gearhardt, A. N. (2022).** Prevalence and characteristics of manipulative design in mobile applications used by children. *JAMA Network Open*, 5(6), e2217641. <https://doi.org/10.1001/jamanetworkopen.2022.17641> `[Neu]`
44. **Roediger, H. L., & Karpicke, J. D. (2006).** Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science*, 17(3), 249–255. <https://doi.org/10.1111/j.1467-9280.2006.01693.x> `[Neu]`
45. **Roediger, H. L., & Marsh, E. J. (2005).** The positive and negative consequences of multiple-choice testing. *Journal of Experimental Psychology: Learning, Memory, and Cognition*, 31(5), 1155–1159. <https://doi.org/10.1037/0278-7393.31.5.1155> `[ZAM-Bestand]`
46. **Rohrer, D., & Taylor, K. (2007).** The shuffling of mathematics problems improves learning. *Instructional Science*, 35(6), 481–498. <https://doi.org/10.1007/s11251-007-9015-8> `[ZAM-Bestand]`
47. **Rowland, C. A. (2014).** The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. *Psychological Bulletin*, 140(6), 1432–1463. <https://doi.org/10.1037/a0037559> `[ZAM-Bestand]`
48. **Ryan, R. M., & Deci, E. L. (2000).** Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. *American Psychologist*, 55(1), 68–78. <https://doi.org/10.1037/0003-066X.55.1.68> `[ZAM-Bestand]`
49. **Ryan, R. M., & Deci, E. L. (2020).** Intrinsic and extrinsic motivation from a self-determination theory perspective: Definitions, theory, practices, and future directions. *Contemporary Educational Psychology*, 61, 101860. <https://doi.org/10.1016/j.cedpsych.2020.101860> `[Erstfassung]`
50. **Sinha, T., & Kapur, M. (2021).** When problem solving followed by instruction works: Evidence for productive failure. *Review of Educational Research*, 91(5), 761–798. <https://doi.org/10.3102/00346543211019105> `[Neu]`
51. **Slamecka, N. J., & Graf, P. (1978).** The generation effect: Delineation of a phenomenon. *Journal of Experimental Psychology: Human Learning and Memory*, 4(6), 592–604. <https://doi.org/10.1037/0278-7393.4.6.592> `[Neu]`
52. **Soderstrom, N. C., & Bjork, R. A. (2015).** Learning versus performance: An integrative review. *Perspectives on Psychological Science*, 10(2), 176–199. <https://doi.org/10.1177/1745691615569000> `[Neu]`
53. **Steinberg, L. (2008).** A social neuroscience perspective on adolescent risk-taking. *Developmental Review*, 28(1), 78–106. <https://doi.org/10.1016/j.dr.2007.08.002> `[Neu]`
54. **Sweller, J., van Merriënboer, J. J. G., & Paas, F. (2019).** Cognitive architecture and instructional design: 20 years later. *Educational Psychology Review*, 31(2), 261–292. <https://doi.org/10.1007/s10648-019-09465-5> `[Neu]`
55. **Tse, D., Langston, R. F., Kakeyama, M., Bethus, I., Spooner, P. A., Wood, E. R., Witter, M. P., & Morris, R. G. M. (2007).** Schemas and memory consolidation. *Science*, 316(5821), 76–82. <https://doi.org/10.1126/science.1135935> `[Erstfassung]`
56. **Vallerand, R. J., Blanchard, C. M., Mageau, G. A., Koestner, R., Ratelle, C., Léonard, M., Gagné, M., & Marsolais, J. (2003).** Les passions de l’âme: On obsessive and harmonious passion. *Journal of Personality and Social Psychology*, 85(4), 756–767. <https://doi.org/10.1037/0022-3514.85.4.756> `[Erstfassung]`
57. **Van der Kleij, F. M., Feskens, R. C. W., & Eggen, T. J. H. M. (2015).** Effects of feedback in a computer-based learning environment on students’ learning outcomes: A meta-analysis. *Review of Educational Research*, 85(4), 475–511. <https://doi.org/10.3102/0034654314564881> `[ZAM-Bestand]`
58. **Wilson, R. C., Shenhav, A., Straccia, M. A., & Cohen, J. D. (2019).** The Eighty Five Percent Rule for optimal learning. *Nature Communications*, 10, 4646. <https://doi.org/10.1038/s41467-019-12552-4> `[Erstfassung]`
59. **Wood, D., Bruner, J. S., & Ross, G. (1976).** The role of tutoring in problem solving. *Journal of Child Psychology and Psychiatry*, 17(2), 89–100. <https://doi.org/10.1111/j.1469-7610.1976.tb00381.x> `[ZAM-Bestand]`
60. **Yang, C., Luo, L., Vadillo, M. A., Yu, R., & Shanks, D. R. (2021).** Testing (quizzing) boosts classroom learning: A systematic and meta-analytic review. *Psychological Bulletin*, 147(4), 399–435. <https://doi.org/10.1037/bul0000309> `[ZAM-Bestand]`
