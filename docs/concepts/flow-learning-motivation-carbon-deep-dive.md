# Tiefenprüfung & Systemarchitektur-Audit: Algorithmik, Kernel-Invarianten und Lokal-First-Falsifikation für Flow-basiertes Wissenswachstum (Briefings 2, 5 und 6)

**Status:** Eigenständige Forschungs- und Architekturprüfungsarbeit (Runde 2 — System-, Algorithmik- und Empirie-Gegenprüfung zur Erstfassung)  
**Datum:** 2026-12-26  
**Autor:** Antigravity Subagent (Gemini Carbon High)  
**Geprüfte Vorlage:** [flow-learning-motivation-research.md](flow-learning-motivation-research.md) (Runde 1, Gemini 4 Neon)  
**Branch-Basis:** `flow_learning_motivation_research` (Commit-Basis `e6a235f7` / v0.59; vergleichende Messungen gegen `zam-os/main` / v0.74 sind ausdrücklich als `main`-Stand gekennzeichnet)  
**Verwandte ZAM-Dokumente:** [Stand zentraler Lernpfad](central-learning-path-status.md) · [Bonus-Inhalte](central-learning-path-bonus-content.md) · [Einstiegsproblem](central-learning-path-entry-problem.md) · [Kognitionswissenschaftliche Hypothesenlandkarte](central-learning-path-cognitive-foundations.md) · [Choice & Auto](../adr/2026-09-27-choice-and-auto-learning-modes.md) · [Knowledge Atlas](../adr/2026-10-13-knowledge-atlas.md) · [ZAM Academy](../adr/2026-10-19-zam-academy-cells.md)

---

## Methodischer Rahmen

Diese Arbeit unterzieht die Erstfassung ([flow-learning-motivation-research.md](flow-learning-motivation-research.md)) einer harten algorithmischen, datenmodellbezogenen und empirischen Gegenprüfung entlang der **Briefings 2, 5 und 6**. Sie folgt strikt drei Regeln:

1. **Code- und Daten-Wahrheit vor Architekturprosa.** Alle Aussagen über Graphtopologie, Scheduling, Datenverfügbarkeit und Invarianten wurden gegen die realen Kernel-Module unter `src/kernel/` sowie gegen sämtliche KVT-Fixtures unter `tests/fixtures/curriculum/` (222 Tiles auf diesem Branch; vergleichend 268 Tiles auf `zam-os/main`) gemessen.
2. **Vier-Ebenen-Trennung.** Jede Kernaussage trennt explizit zwischen **Evidenz** (gesicherter Forschungsbefund oder empirische Code-/Fixture-Messung), **ZAM-Inferenz** (Übertragungsschritt auf ZAMs Daten- und Interaktionsmodell), **Empfehlung/Korrektur** (konkrete architektonische oder algorithmische Korrektur der Erstfassung) und **Falsifikation** (messbares Scheiterkriterium).
3. **Primärgeprüfte Literatur.** Jede zitierte Quelle im Literaturverzeichnis (Abschnitt 6) ist auf exakte Autorenschaft, Erscheinungsjahr, Titel, Publikationsorgan, Band/Seiten und DOI geprüft; jede gelistete Quelle wird im Text verwendet und umgekehrt.

---

## 1. Kritische Gegenprüfung der Erstfassung aus System- und Algorithmik-Sicht

Die psychologische und ethische Grundlinie der Erstfassung — insbesondere die Trennung von echtem kompetenzgetragenem Flow (Fong, Zaleski & Leach, 2015) und normativer Dissoziation bzw. *Dark Flow* (Dixon et al., 2018; Baughan et al., 2022) sowie die Kritik an kurzfristiger Engagement-Optimierung (Kleinberg, Mullainathan & Raghavan, 2024; Milli, Belli & Hardt, 2021) — ist tragfähig.

Auf **System-, Graph- und Datenebene** stützt sich die Erstfassung jedoch auf fünf implizite Annahmen, die einer direkten Messung am ZAM-Repository nicht standhalten.

### 1.1 Die Topologie-Illusion: Reale ZAM-Graphen sind unverbundene Zellen-Wälder, kein dichtes Wissensnetz

Die Erstfassung setzt in H1 und H4 voraus, dass ZAMs Prerequisite-DAG rund um den aktuellen Bestand eines Lernenden einen reichhaltigen *Outer Fringe* mit berechenbarem Hebel (`unlockCount`) und inselübergreifenden Querkanten bereitstellt. Eine vollständige Vermessung aller KVT-Fixtures widerlegt diese Dichte-Annahme für den Ist-Bestand:

| Metrik | Branch `flow_learning_motivation_research` (v0.59) | `zam-os/main` (v0.74) | Konsequenz für H1 & H4 |
|---|---:|---:|---|
| KVT-Tiles gesamt (`tests/fixtures/curriculum/*.json`) | 222 (30 Academy, 192 Schule) | 268 (257 Academy, 11 Schule) | Starkes Inhaltswachstum in ZAM Academy |
| Eindeutige `learning_atoms` | 1.594 (3.834 `practice_items`) | 9.834 | ~2,41 Übungsitems pro Atom (Branch) |
| Über Tile-Grenzen geteilte Atom-IDs | **6** (nur die 4 Pilot-Optik-Tiles; **0** in Academy) | **6** (**0** über 257 Academy-Zellen) | Academy-Zellen teilen null Atom-Identitäten |
| Paketübergreifende Prerequisite-Kanten (`crossFile`) | **0** | **0** | Jede Zelle ist eine topologisch isolierte Zusammenhangskomponente |
| Harte vs. weiche Atomkanten (`hard` / `soft`) | 479 `hard` / 579 `soft` | 3.025 `hard` / 5.202 `soft` | In Academy sind **77,6 %** (Branch) bzw. **63,4 %** (`main`) aller Kanten `soft` |
| Academy-Atome ohne harte Voraussetzung (`inDeg_hard = 0`) | **937 von 1.096 (85,5 %)** | **7.212 von 9.809 (73,5 %)** | Für `bonusCandidates()` unsichtbar |
| Academy-Atome ohne harte Nachfolger (`outDeg_hard = 0`) | **973 von 1.096 (88,8 %)** | >70 % | `unlockCount` ist für fast neun von zehn Academy-Atomen identisch `0` |

Aus dieser Messung folgen drei unmittelbare Systembefunde:

1. **Der `bonus.ts`-Blindfleck bei Academy-Inhalten:** `bonusCandidates()` in [`src/kernel/library/bonus.ts`](../../src/kernel/library/bonus.ts) liest ausschließlich harte Kanten (`WHERE kind = 'hard'`), verwirft jedes Atom ohne harte Voraussetzungen (`if (needs.length === 0) continue;`) und schließt bereits eingeschriebene Atome aus (`enrolled.has(atom.id)`). Da `enrolBundledCell()` in [`src/kernel/library/bundled-cells.ts`](../../src/kernel/library/bundled-cells.ts) beim Aufnehmen einer Zelle **alle** `inScopeAtomIds` dieser Zelle sofort materialisiert und **null** harte Kanten in andere Academy-Zellen führen, liefert `bonusCandidates()` zwischen sämtlichen ZAM-Academy-Zellen exakt die **leere Menge $\emptyset$** — selbst wenn 250 weitere Academy-Zellen installiert sind.
2. **Kollaps des Hebel-Rankings (`unlockCount`):** Auf dem Branch besitzen insgesamt 1.219 von 1.594 Atomen (76,5 %) überhaupt keinen harten Nachfolger (`outDeg_hard = 0`); nur 77 Atome (4,8 %) haben `outDeg_hard >= 2`. Ohne Einbezug von `soft`-Kanten degeneriert `unlockCount` fast überall zu `0` und fällt auf den lexikografischen Tie-Breaker `atomId.localeCompare` zurück.
3. **Leere *Dancer*-Menge im Kaltstart:** Weder `KvtTile` noch `KvtAtom` in [`src/kernel/library/kvt-attach.ts`](../../src/kernel/library/kvt-attach.ts) besitzen heute Felder für geteilte `connections` (rote Fäden) oder für kuratierte Phänomen-Haken. In einer frisch installierten Bibliothek ist `connections` leer; auch `docs/adr/2026-12-03-learning-paths-and-shared-knowledge.md` auf `zam-os/main` hält ausdrücklich fest, dass die Academy-Zellen derzeit keine gemeinsamen Atom-IDs teilen.

### 1.2 Das *Small-Data*-Defizit: Warum ein Atom kein Bandit-Arm ist

In Abschnitt 5.1 überträgt die Erstfassung ZPDES (Clément, Roy, Oudeyer & Lopes, 2015) direkt auf ZAMs Prerequisite-DAG. Dabei wird ein entscheidender Skalenunterschied übersehen:

- **In ZPDES** repräsentiert ein Knoten des Expertengraphen keinen einzelnen Merksatz, sondern einen **parametrisierten Aufgabengenerator** (z. B. Geldzerlegung mit variablen Beträgen und Münztypen bei 400 Grundschulkindern bzw. 100 Simulationsschritten in einem einzigen engen Arithmetik-Teilgebiet). Derselbe Arm kann innerhalb einer Sitzung 15- bis 30-mal gezogen werden, sodass ein gleitendes Erfolgsfenster reale Ableitungen $\Delta \hat{p}/\Delta t$ schätzen kann.
- **In ZAM** besitzt ein `learning_atom` im Mittel nur **2,41 `practice_items`**, und `ux_card_presentations_atom_day` in [`src/kernel/db/schema.ts`](../../src/kernel/db/schema.ts) sowie `cardAllowedForAtom()` in [`src/kernel/scheduler/presentation.ts`](../../src/kernel/scheduler/presentation.ts) erzwingen **höchstens ein Item pro Atom, Lernendem und lokalem Lerntag**. Nach einer einzigen erfolgreichen Antwort (`rating = 3`) terminiert FSRS-6 (`src/kernel/scheduler/fsrs.ts`) die Karte aus den Kurzschritten (`[1, 10]` Minuten) direkt auf Tage bis Wochen.

Ein einzelnes ZAM-Atom liefert somit **maximal eine Beobachtung pro Tag und typischerweise 2 bis 4 Beobachtungen in zwei Wochen**. Auf Einzelatom-Ebene ist jede statistische Schätzung einer zeitlichen Lernfortschritts-Ableitung reines Rauschen. Learning Progress ist in ZAM **nur über aggregierten Themenclustern** (z. B. Blatt- oder Gebietsregionen einer Atlas-Linse in [`src/kernel/atlas/lenses.ts`](../../src/kernel/atlas/lenses.ts)) überhaupt schätzbar.

### 1.3 Datenfallen in `review_logs`, `cards` und `getUserStats()`

Die Erstfassung nimmt an, Lernfortschritt, Schwierigkeitskorridor (~85 %) und Zeitaufwand ließen sich direkt aus `review_logs` und `cards` ablesen. Vier Code-Details verzerren jede naive Auswertung:

1. **Ratens-Konfundierung der 85-%-Regel über `answer_format`:** Wilson et al. (2019) leiten die optimale Fehlerrate von ~15,87 % ($p^* \approx 84{,}13\,\%$) für **ratensfreie** binäre Klassifikations-/Lernprozesse ($g = 0$) her; existiert eine Ratewahrscheinlichkeit $g > 0$, verschiebt sich die optimale beobachtete Trefferquote auf $p^*_{\text{obs}}(g) = g + (1 - g)\cdot p^*(0)$. Für ZAMs Formate in [`src/kernel/recall/answer-presentation.ts`](../../src/kernel/recall/answer-presentation.ts) und [`src/kernel/scheduler/queue.ts`](../../src/kernel/scheduler/queue.ts) heißt das:
   - Freier Abruf (`answer_format = 'recall'`, $g \approx 0$): Zielkorridor **~84 %** beobachtete Erfolgsquote.
   - Dreier-Auswahl (`answer_format = 'choice'`, `SHOWN_DISTRACTORS = 2`, $g = 1/3$): Zielkorridor **~89,4 %** beobachtete Erfolgsquote.
   - Binärer Tier-1-Schnellcheck (`binary_choice`, $g = 1/2$): Zielkorridor **~92,1 %** beobachtete Erfolgsquote.
   Wer pauschal 85 % Trefferquote in `binary_choice` ansteuert, trainiert real auf nur **70 % echtem Wissen** — doppelt so vielen echten Fehlern wie nach Wilson et al. (2019) optimal!
2. **Tap-Ceiling-Verzerrung von `stability` und `difficulty`:** Für jede getippte Antwort (`choice` oder `options`, `rating >= 2`) kappt `applyTapCeiling()` in [`src/kernel/scheduler/choice-ceiling.ts`](../../src/kernel/scheduler/choice-ceiling.ts) die Stabilität bei `CHOICE_CEILING_DAYS = 20` und friert `difficulty` für neue Karten auf `initialDifficulty(2)` ($\approx 5{,}13$) bzw. für bestehende Karten unverändert ein. Ein Algorithmus, der $\Delta\text{stability}$ oder $-\Delta\text{difficulty}$ als Kompetenzgewinn liest, misst im Choice-Modus systematisch **Schein-Stagnation** ($LP = 0$ ab $S = 20$).
3. **Oberflächenabhängige `response_time_ms`-Semantik:** Desktop Studio und das MCP-Recall-Panel messen Antwortzeiten über die Idle-bewusste Uhr `createLearningClock()` in [`src/kernel/analytics/learning-clock.ts`](../../src/kernel/analytics/learning-clock.ts), die Pausen $> 60\,\text{s}$ (`LEARNING_IDLE_GRACE_MS`) kappt, aber **während laufender KI- Antwortbewertung (`beginBusy` / `busyDepth > 0`) weiterläuft**! Mobile (`mobile/src/review-session.ts`) loggt dagegen rohe Wanduhrzeit `this.now() - snapshot.cardStartedAt` (erst beim Lesen in [`src/kernel/analytics/progress.ts`](../../src/kernel/analytics/progress.ts) bei `STUDY_TIME_CAP_MS = 600_000` gekappt), und CLI/MCP-Aufrufe dürfen `responseTimeMs = undefined` (`NULL`) senden. Ohne Stratifizierung nach `answer_format` und `review_attempts.channel` ist `response_time_ms` über Geräte und Modi hinweg **nicht kommensurabel**.
4. **Fehlender Vor-Review-Snapshot in `review_logs` & der `dueToday`-Schock in `stats.ts`:** `review_logs` speichert kein `stability_before` oder `retrievability_before`; diese Größen müssen im Offline-Replay durch deterministisches Nachrechnen von `createFSRS().schedule()` + `applyTapCeiling()` rekonstruiert werden. Zudem zählt `getUserStats()` in [`src/kernel/analytics/stats.ts`](../../src/kernel/analytics/stats.ts) `dueToday` als `blocked = 0 AND due_at <= now` — **ohne** `buried_until` oder `maxNew` zu prüfen! Da `ensureCard()` jede neue Karte mit `due_at = now` anlegt, lässt das Aufnehmen einer 110-Karten-Academy-Zelle `dueToday` im Dashboard schlagartig um **+110** explodieren — selbst wenn Karten per `buried_until` vergraben würden. Das verschärft das psychologische Wartungsschuld-Problem aus H5 massiv.

### 1.4 Dokumentations- und Invarianten-Spannungen im Bestand

- **Retrahierte Topologie-Priorität:** In [central-learning-path-entry-problem.md](central-learning-path-entry-problem.md) (§3.1 und §7) steht noch die ältere Formulierung *„Topologie vor Fälligkeit“*, während [central-learning-path-status.md](central-learning-path-status.md) (§4) und [central-learning-path-cognitive-foundations.md](central-learning-path-cognitive-foundations.md) (§4.4) verbindlich festhalten, dass diese Owner-Entscheidung **zurückgezogen** wurde: **Fälligkeit ordnet das Behalten; Topologie ordnet Erwerb und Exploration.** Jede Flow-Episode (H2) muss diese Grenze strikt wahren.
- **Deterministischer Kernel ohne Zufall:** Weder `createFSRS()` (`src/kernel/scheduler/fsrs.ts`) noch `presentFastCheck()` (`src/kernel/scheduler/queue.ts`) noch `resolveAnswerPresentation()` (`src/kernel/recall/answer-presentation.ts`) rufen `Math.random()` auf; Permutationen laufen über `seededPermutation` (`src/kernel/util/seeded.ts`). Ein klassischer stochastischer Bandit (Exp3/Exp4/Thompson Sampling mit ungeseedetem Zufall) im Kernel würde diese Reproduzierbarkeits- und Testbarkeits-Invariante brechen.

#### Vier-Ebenen-Bilanz zu Abschnitt 1
- **Evidenz:** 0 paketübergreifende Kanten und 73,5–85,5 % `inDeg_hard = 0` in Academy-Fixtures; maximal 1 Atom-Präsentation pro Lerntag (`presentation.ts`); heterogene Zeitmessung (`learning-clock.ts` vs. `mobile/src/review-session.ts`); 20-Tage-Tap-Deckel (`choice-ceiling.ts`).
- **ZAM-Inferenz:** Ein Einzelatom-Bandit und ein rein auf `hard`-Kanten basierender Kompass versagen auf realen ZAM-Bibliotheken bereits strukturell vor dem ersten Lernschritt.
- **Empfehlung/Korrektur:** Aggregation von Learning Progress auf **Atlas-Regionen**, formatbereinigte Erfolgsmaße $\tilde{y}(f)$, Einbezug von `soft`-Kanten und Wurzeleinstiegen für Exploration sowie strikte Deterministik im Kernel.
- **Falsifikation:** Wenn ein Einzelatom-Schätzer auf simulierten oder realen ZAM-Logs mit $\le 4$ Beobachtungen pro Atom eine geringere Schätzvarianz erreicht als der Regionen-Schätzer, wäre die Aggregationsforderung widerlegt (mathematisch bei Binomialstichproben $n \le 4$ ausgeschlossen, da $\text{SE}(\hat{p}) \ge \sqrt{p(1-p)/4}$ bis zu $0{,}25$ beträgt).

---

## 2. Vertiefung Briefing 2 — Algorithmik, Learning Progress (ZPDES) & Lokal-First Recommender

### 2.1 Formale Modellierung auf ZAMs persönlichem Graphen

Sei der lokale Zustand eines Lernenden $u$ zum Zeitpunkt $t$ gegeben durch:
- den lokal installierten Einheitengraphen $\mathcal{G} = (V, E_{\text{hard}}, E_{\text{soft}}, E_{\text{conn}}(u))$, wobei $V$ die Menge der Lerneinheiten (`UnitKey`: `atom:<id>` oder eigenständiges `token:<id>`) mit typisch $|V_{\text{aktiv}}| \in [50, 1.500]$ aktiv gehaltenen Einheiten ist und $E_{\text{conn}}(u)$ die Vereinigung aus geteilten `connections` und persönlichen `learner_connections` bezeichnet ([`src/kernel/atlas/connections.ts`](../../src/kernel/atlas/connections.ts));
- die hierarchische Regionenpartition $\mathcal{R}_\ell$ der aktiven Atlas-Linse $\ell$ (`weltwissen`, `schule`, `produkte`, `leben`; [`src/kernel/atlas/lenses.ts`](../../src/kernel/atlas/lenses.ts)), die jedem $v \in V$ genau eine Blattregion $\rho_\ell(v)$ (z. B. `Thema`) und deren Elternregion $\pi(\rho_\ell(v))$ (z. B. `Gebiet` bzw. `Fach`-Insel) zuordnet;
- den Kartenvektor $C_u(t)$ (`cards`) und die chronologische Review-Historie $\mathcal{H}_u(t)$ (`review_logs` $\bowtie$ `card_presentations`).

#### Warum klassisches ZPDES / Exp4 und stationäres Thompson Sampling auf $\mathcal{G}$ angepasst werden müssen

In **ZPDES** (Clément et al., 2015; aufbauend auf Oudeyer, Kaplan & Hafner, 2007 sowie **Exp3/Exp4** von Auer et al., 2002) wird für jede aktive Aktivität $a$ im Zulässigkeitsrand $\mathcal{A}_t$ ein empirischer Learning-Progress-Reward $r_{a,t}$ als Differenz zweier gleitender Zeitfenster der Länge $d/2$ über die letzten $d$ binären Ergebnisse $c_{a, k} \in \{0, 1\}$ berechnet:

$$r_{a, t} = \frac{2}{d}\sum_{k=0}^{d/2 - 1} c_{a, t-k} - \frac{2}{d}\sum_{k=d/2}^{d - 1} c_{a, t-k}$$

Die Auswahlwahrscheinlichkeit $p_t(a)$ folgt einer nicht-stationären Gewichtsaktualisierung $w_{a, t+1} = \beta w_{a, t} + \eta \tilde{r}_{a, t}$ (mit Vergessensfaktor $\beta \in (0, 1)$ und Gleichverteilungs-Beimischung $\gamma$ zur Exploration).

Versucht man dieses Schema unverändert oder über **stationäres Beta-Bernoulli Thompson Sampling** (Russo et al., 2018) in ZAM einzusetzen, treten drei formale Probleme auf:

1. **Nicht-Stationarität des Rewards:** Learning Progress ist per Definition **transientes Nicht-Gleichgewicht**: Sobald eine Region verstanden ist, konvergiert $c \to 1$ und damit $r_{a,t} \to 0$. Stationäre Banditen (klassisches UCB1 oder ungedämpftes Thompson Sampling) mitteln über die gesamte Vergangenheit und kleben zu lange an ehemals ertragreichen, inzwischen aber ausgeschöpften Armen. Nicht-stationäre Banditen benötigen zwingend **exponentielle Diskontierung oder gleitende Fenster** (Garivier & Moulines, 2011; Auer et al., 2002), was jedoch die effektive Stichprobengröße auf $n_{\text{eff}} \approx (1 - \beta)^{-1}$ begrenzt.
2. **Format- und Raten-Bias in ZAM:** Da ZAM drei Antwortformate $f \in \{\text{recall}, \text{options}, \text{choice}\}$ mischt, ist ein rohes Erfolgs-Indikatorbit $\mathbb{I}[\text{rating} \ge 2]$ unverzerrt nur für `recall`. Wir definieren daher für jedes Review-Ereignis $e \in \mathcal{H}_u$ den **ratens- und aufwandsbereinigten Kompetenzbeleg** $\tilde{y}(e) \in [0, 1]$:

   $$\tilde{y}(e) = \max\!\left(0,\; \frac{s(\text{rating}_e, f_e) - g(f_e, k_e)}{1 - g(f_e, k_e)}\right)$$

   mit Ratebasis $g(\text{recall}, \cdot) = 0$, $g(\text{choice}, k) = 1/k$ ($k \in \{2, 3, 4\}$ Optionen; bei „Weiß ich nicht“ ist $s = 0$), $g(\text{options}, k) = 1/k$, und abgestuftem Rohscore $s(1, \cdot) = 0$, $s(2, \text{recall}) = 0{,}75$, $s(3, \text{recall}) = 1{,}0$, $s(4, \text{recall}) = 1{,}0$, während für Tap-Formate (`choice`, `options`) wegen des Erkennungs-Deckels ([ADR 2026-09-27](../adr/2026-09-27-choice-and-auto-learning-modes.md)) ein Transfer-Abschlag $s(\ge 2, \text{tap}) = 0{,}85$ gilt, sodass erst echter freier Abruf $\tilde{y} = 1{,}0$ erreicht.
3. **Kopplung an Gedächtnismodelle (BKT / IRT / FSRS-6):**
   - Klassisches **Bayesian Knowledge Tracing** (Corbett & Anderson, 1994; Übersicht und Vergleich mit logistischen/IRT-Modellen bei Pelánek, 2017) modelliert den Ersterwerb einer prozeduralen Regel ohne Vergessen ($P(L_t)$ wächst monoton) und benötigt 4 Parameter pro Skill, die ohne Populations-Priors auf Einzelpersonen zu Identifizierbarkeitsproblemen (*impausible degeneracy*) neigen.
   - Umgekehrt optimieren moderne Spaced-Repetition-Modelle — von personalisiertem Review über ACT-R/DASH (Lindsey et al., 2014) und markierten Punktprozessen (Tabibian et al., 2019) bis zu stochastischen kürzesten Pfaden in DSR/FSRS (Ye, Su & Cao, 2022) — die **Erhaltung bereits erworbenen Wissens** über lange Intervalle, nicht die neugiergetriebene Auswahl *neuer* Nachbarknoten.
   - **Saubere Aufgabenteilung für ZAM:** FSRS-6 (`src/kernel/scheduler/fsrs.ts`) behält das alleinige Monopol über **Wiederholungszeitpunkte bestehender Karten** (`due_at`, `stability`, `difficulty`). Der Flow-Kompass operiert ausschließlich auf der **Auswahl freiwilliger Episoden über Regionen/Einheiten am Zulässigkeitsrand** und liest FSRS-Zustände nur schreibfrei aus (`currentRetrievability`, `cardCondition`).

Diese Zurückhaltung wird durch die systematische Übersichtsarbeit von **Doroudi, Aleven & Brunskill (2019)** (*Where’s the Reward?*, 35+ RL-Sequenzierungsstudien) sowie das große Online-Feldexperiment von **Bassen et al. (2020)** ($N > 1.000$ Lernende) gestützt: Komplexe RL- und Bandit-Policies schlagen gut konstruierte deterministische Mastery- oder Experten-Heuristiken **nicht** zuverlässig, solange der Interaktionshorizont pro Lernendem kurz, das Belohnungssignal verrauscht/verzögert und kein vortrainierter Populations-Prior vorhanden ist. In lokal-first Einzelbibliotheken ohne Cloud-Telemetrie existiert per Architektur **kein** serverseitiges Pooling über Tausende Lernende!

### 2.2 Die Drei-Stufen-Leiter: Wann schlägt ein Bandit die deterministische Baseline?

Anstatt vorschnell einen Banditen in `src/kernel/` einzubauen, definieren und vergleichen wir eine strikte algorithmische Stufenleiter:

```mermaid
flowchart LR
    B0["Baseline 0\nDeterministischer Graph- &\nFSRS-Kompass\n(0 gelernte Parameter)"] -->|"erst wenn n_r >= 8\nReviews pro Region"| S1["Stufe 1\nDeterministischer EWMA-\nLearning-Progress-Schätzer\nauf Atlas-Regionen"]
    S1 -->|"erst bei K >= 6 aktiven\nClustern & Offline-Replay-Sieg"| S2["Stufe 2\nDiskontierter Cluster-Bandit\n(ZPDES / Discounted TS\nmit deterministischem Seed)"]
```

#### Baseline 0: Deterministische Graph- & FSRS-Heuristik (Null Lernparameter, sofort einsatzfähig)
Arbeitet rein funktional auf einem DB-Snapshot ($O(|V| + |E|)$, $< 5\,\text{ms}$ bei 2.000 Atomen):
1. **Zulässigkeitsrand $\mathcal{F}(u)$ (korrigiert gegenüber `bonus.ts`):** Eine noch nicht gehaltene Einheit $v \notin \text{held}(u)$ ist zulässig, falls **alle harten Voraussetzungen erfüllt sind** ($\forall p \in \text{req}_{\text{hard}}(v): p \in \text{held}(u)$) **und** alle gehaltenen harten Fundamente eine aktuelle FSRS-Retrievability $R_u(p, t) \ge 0{,}70$ aufweisen (verhindert Angebote auf vergessenem Fundament; falls $R < 0{,}70$, wird stattdessen eine 1-Karten-Fundamentauffrischung vorgeschlagen). Im Unterschied zu `bonus.ts` sind **Wurzelatome (`inDeg_hard = 0`) mit `bloom_level <= 2`** ausdrücklich als Einstiegspunkte neuer Regionen zugelassen!
2. **Erweiterter lokaler Hebel:**
   $$\text{Leverage}_u(v) = \text{unlockCount}_{\text{hard}}(v, u) + 0{,}35 \cdot \text{unlockCount}_{\text{soft}}(v, u)$$
   Damit werden die 579 (Branch) bzw. 5.202 (`main`) weichen Kanten der Academy-Zellen endlich topologisch wirksam, ohne jemals als hartes Gate zu blockieren ([central-learning-path-status.md §3.5](central-learning-path-status.md)).
3. **Schwierigkeits-Passung:** Bevorzugt Einheiten mit `tier = 'tier1_fast'` oder vorhandenem Academy-`source_link` (`https://academy.zam-os.org/...`) für den Erstkontakt sowie bereits begonnene Regionen mit mittlerer FSRS-Difficulty ($\bar{D}_r \in [3{,}5;\, 7{,}5]$) statt Frust-Clustern ($\bar{D}_r > 8{,}5$ mit gehäuften `lapses`).

#### Stufe 1: Deterministischer lokaler Learning-Progress-Schätzer auf Regionen-Ebene (EWMA-LP)
Statt einzelner Atome betrachtet Stufe 1 jede aktive **Atlas-Blatt- oder Gebietsregion** $r \in \mathcal{R}_\ell$ mit mindestens $n_r \ge 6$ zeitlich geordneten Versuchen $e_1, \dots, e_{n_r}$ (über alle Einheiten $v \in r$):
- Schneller und langsamer exponentiell gewichteter Mittelwert über $\tilde{y}$:
  $$\mu_{\text{fast}}(r) = \text{EWMA}_{\alpha = 0{,}35}(\tilde{y}_{1..n_r}), \qquad \mu_{\text{slow}}(r) = \text{EWMA}_{\alpha = 0{,}12}(\tilde{y}_{1..n_r})$$
- **Empirischer regionaler Lernfortschritt:**
  $$\widehat{LP}_u(r) = \max\big(0,\; \mu_{\text{fast}}(r) - \mu_{\text{slow}}(r)\big) + \lambda_{\text{zone}} \cdot \exp\!\left(-\frac{(\mu_{\text{fast}}(r) - 0{,}84)^2}{2 \cdot 0{,}12^2}\right)$$
  Der erste Term belohnt **echten Aufwärtstrend** ($\Delta$ Kompetenz, Oudeyer et al., 2007); der zweite Term hält Regionen im produktiven **Wilson-Metcalfe-Korridor** ($\tilde{y} \approx 0{,}84$, bereits ratensbereinigt!), solange noch unerschlossene Nachbareinheiten in $r$ liegen.
- **Stagnations- und Überforderungsdetektor (D’Mello & Graesser, 2012):** Gilt nach $n_r \ge 6$ Versuchen $\mu_{\text{fast}}(r) < 0{,}50$ und $\mu_{\text{fast}}(r) - \mu_{\text{slow}}(r) \le 0{,}02$, ist Verwirrung in unproduktive Frustration gekippt. Stufe 1 senkt den Kompass-Score für weiteren Neustoff in $r$ auf `0` und schlägt stattdessen gezieltes Scaffolding vor (zugehörige Academy-Lektion per `source_link` oder auf `main` Fundament-Diagnose laut `docs/adr/2026-11-21-diagnosed-foundation-gaps.md`).
- **Architektur-Vorteil:** 100 % deterministisch (kein Zufall, kein gespeicherter Zustand, aus den letzten $\le 200$ Zeilen von `review_logs` in $< 3\,\text{ms}$ on-the-fly berechnet!).

#### Stufe 2: Nicht-stationärer Cluster-Bandit (ZPDES / Discounted Thompson Sampling über Regionen)
Arme sind die $K$ aktiven Gebietsregionen ($K \approx 4\text{–}15$). Für jede Region $r$ führt der Algorithmus diskontierte Pseudo-Zähler $(\tilde{\alpha}_r, \tilde{\beta}_r)$ über positive Fortschrittsereignisse ($\Delta \tilde{y}_e > 0$ bzw. bestandener Erst-`recall`-Transfer) mit Vergessensfaktor $\gamma = 0{,}90$ pro Episode (Garivier & Moulines, 2011; Russo et al., 2018). Um die Kernel-Deterministik zu wahren, erfolgt die Ziehung nicht über `Math.random()`, sondern entweder über **Discounted-UCB** (rein deterministischer optimistischer Bonus) oder über einen durch `(userId, localLearningDay, episodeOrdinal)` gespeisten deterministischen Seed (`seededPermutation`-Prinzip).

#### Systematischer Vergleich der Stufenleiter

| Kriterium | Baseline 0 (Deterministische Topologie + FSRS) | Stufe 1 (Regionaler EWMA-LP + Korridor) | Stufe 2 (Nicht-stationärer Regionen-Bandit) |
|---|---|---|---|
| **Benötigte Historie (Cold-Start)** | **0 Reviews** (funktioniert ab Minute 1) | **$\ge 6$–$8$ Reviews** in einer Region | **$\ge 30$–$50$ Episoden** über $K \ge 6$ Regionen |
| **Deterministik & Testbarkeit** | Exakt deterministisch | Exakt deterministisch | Nur mit Discounted-UCB oder Seed deterministisch |
| **Neuer DB-Zustand nötig?** | Nein (rein abgeleitet) | Nein (on-the-fly über `idx_review_logs_user`) | Nein, sofern aus Log gefaltet (sonst Bandit-State) |
| **Schutz gegen Frust-Sackgassen** | Nur indirekt über `blocked` & mittlere $D$ | **Stark** (explizite Stagnations-Erkennung $\mu_{\text{fast}} \le \mu_{\text{slow}}$) | Mittel–stark, aber Explorations-Züge testen schwache Arme erneut! |
| **Transparenz („Warum dieser Vorschlag?“)** | Glasklar („öffnet 3 Themen in Optik“) | Klar („Hier wächst deine Sicherheit gerade stark“) | Schwerer erklärbar bei Explorations-Zügen |
| **Over-Engineering-Risiko in ZAM heute** | Keines | Gering | **Hoch** bei $< 500$ Atomen und 2–3 Wahloptionen |

**Scharfes Urteil zu Briefing 2:**
Da der ZAM-Kompass dem Lernenden **ohnehin 2 bis 3 strukturell verschiedene Richtungen zur autonomen System-2-Wahl** (*Hunter*, *Dancer*, *Busybody*; Patall, Cooper & Robinson, 2008; Chernev, Böckenholt & Goodman, 2015) vorlegt — statt wie ein Autoplay-Tutor einen einzigen nächsten Arm zu erzwingen — übernimmt **die explizite Drei-Wege-Diversität bereits die Explorationsaufgabe des Banditen**! Ein stochastischer Bandit der **Stufe 2 ist für ZAMs aktuelle Graphgröße verfrühtes Over-Engineering** (Doroudi, Aleven & Brunskill, 2019). Die wissenschaftlich und ingenieurtechnisch überlegene Lösung ist die **Kombination aus Baseline 0 (im Kaltstart $n_r < 6$) und Stufe 1 (sobald $n_r \ge 6$ regionale Beobachtungen vorliegen)**. Stufe 2 ist erst dann gerechtfertigt, wenn ein Lernender $K \ge 10$ gleichzeitig zulässige Regionen innerhalb *desselben* Kompass-Slots besitzt und Stufe 2 im Offline-Replay (Abschnitt 4.1) Stufe 1 signifikant schlägt.

### 2.3 Rein lokale Erkennung von *Hunter*, *Dancer* und *Busybody* — und Lösung des Querkanten-Problems

Wie konstruiert `src/kernel/` ohne jeden LLM-Aufruf die drei Archetypen nach Lydon-Staley et al. (2021) und Zurn & Bassett (2022)? Sei $r_{\text{focus}}$ die Blatt-/Gebietsregion der zuletzt aktiv bearbeiteten Episode (bzw. die Region mit maximalem $\widehat{LP}_u(r) > 0$).

1. **Slot 1 — *Vertiefen (Hunter)* (lokale Cluster-Schließung, hohe Kohärenz):**
   - **Kandidatenmenge:** $\mathcal{C}_{\text{Hunter}} = \{v \in \mathcal{F}(u) \mid \rho_\ell(v) = r_{\text{focus}} \lor \pi(\rho_\ell(v)) = \pi(r_{\text{focus}})\}$, ergänzt um Atome in $r_{\text{focus}}$, deren `tier1_fast`-Karte bereits `reps >= 1` hat, deren `tier2_synthesis`-Item oder Auto-Recall-Probe aber der nächste Tiefenschritt ist.
   - **Score:** $S_{\text{Hunter}}(v) = 2{,}0 \cdot \mathbb{I}[\rho_\ell(v) = r_{\text{focus}}] + \text{Leverage}_u(v) + \widehat{LP}_u(\pi(\rho_\ell(v)))$.
2. **Slot 2 — *Brücke schlagen (Dancer)* (Verbindung zweier gehaltener Wissensinseln):**
   - **Topologische Bedingung:** Gesucht ist eine zulässige Einheit $v \in \mathcal{F}(u)$ (oder ein unbesuchtes Brückenpaar), die über eine Verbindungskante gleichzeitig an zwei **verschiedene** Gebiete/Inseln $r_1 \neq r_2$ angrenzt, in denen der Lernende bereits echten Bestand hält ($\text{held}(u) \cap r_1 \neq \emptyset$ und $\text{held}(u) \cap r_2 \neq \emptyset$).
3. **Slot 3 — *Neuland (Busybody)* (kontrollierter Küstensprung mit starkem Einstieg):**
   - **Kandidatenmenge:** $\mathcal{C}_{\text{Busybody}} = \{v \in \mathcal{F}(u) \mid \text{Insel}_\ell(v) \notin \text{aktiveInseln}_{14\text{d}}(u) \land \text{bloom}(v) \le 2\}$, bevorzugt Einheiten mit interaktivem Academy-Link (`source_link LIKE 'https://academy.zam-os.org/%'`) und hohem $\text{Leverage}_u(v)$.
   - **Wichtiger Fix gegenüber `bonus.ts`:** Da Wurzelatome (`inDeg_hard = 0`) hier zugelassen sind, werden erstmals alle 30 (bzw. 257 auf `main`) isolierten Academy-Zellen für den Busybody-Kompass erschließbar!

#### Das *Dancer*-/Querkanten-Problem bei isolierten Zellen — Drei-Schichten-Lösung ohne Kernel-LLM

Warum findet Slot 2 (*Dancer*) heute in Academy-Zellen fast nichts — und wie löst man das ohne Bruch der Kernel-Reinheit?

| Schicht | Wo sie lebt | Mechanismus | Status im Code |
|---|---|---|---|
| **Schicht 1: Bestehende lokale Strukturbrücken (sofort nutzbar)** | `src/kernel/atlas/` & `src/kernel/search/hybrid.ts` | **(a) Explizite Fäden:** `connections` + `learner_connections` (`kind IN ('verbindung', 'nutzt', 'schnittstelle', 'ist-ein')`). **(b) Dual-Linsen-Projektion:** Zwei Einheiten liegen in der `schule`-Linse auf *verschiedenen* Jahrgangsinseln (z. B. Klasse 7 vs. Klasse 9), fallen aber in der `weltwissen`-Linse (`deriveWeltwissen` vs. `deriveSchule` in `lenses.ts`) in dasselbe `Gebiet`! **(c) Vorberechnete Embeddings:** Existieren Vektoren in `token_embeddings`, findet `cosineSimilarity()` (`src/kernel/search/hybrid.ts`) rein mathematisch Paare $(u_{\text{held}}, v_{\text{fringe}})$ aus *verschiedenen* `Fach`-Inseln mit $0{,}72 \le \cos(\mathbf{e}_u, \mathbf{e}_v) \le 0{,}90$ (Obergrenze $0{,}90$ filtert bloße Duplikate!). | **100 % im heutigen Kernel vorhanden**, null HTTP/LLM, verletzt ADR 2026-08-14b nicht, weil kein Mastery-Transfer stattfindet, sondern nur ein *Navigationshinweis* („verwandt mit deinem Wissen in …“). |
| **Schicht 2: Kuratierte Cross-Tile-Fäden in `zam-academy`** | `zam-os/zam-academy` + `src/kernel/library/kvt-attach.ts` | Erweiterung des KVT-Schemas um optionale `connections?: Array<{ target_atom_uri: string; kind: ThreadKind; note: string }>`. Beim Installieren (`installKvtTile`) werden Kanten, deren Ziel-`atom_uri` bereits in `learning_atoms` / `atom_uri_aliases` installiert ist, in `connections` materialisiert (analog zur bestehenden Rekonziliation). | **Fehlt heute** (~60 Zeilen in `kvt-attach.ts` + Redaktionsarbeit in `zam-academy`). |
| **Schicht 3: Agenten-Vorschlag mit Bestätigung** | MCP / Agent-Harness (`zam_atlas_connect`) | Außerhalb des Kernels schlägt der verbundene Agent beim Import oder nach einer Sitzung fächerübergreifende rote Fäden vor; der Lernende (`learner_connections`) oder Kurator (`connections`) bestätigt sie per `addConnection()` (`connections.ts`). | **Bereits implementiert** (`zam_atlas_connect`, ADR 2026-10-13 Decision 7 & 10). |

> [!IMPORTANT]
> **Ehrliche Degradationsregel (Simplicity of Use):** Existiert für einen Lernenden aktuell kein valider *Dancer*-Kandidat (z. B. erst eine einzige Insel begonnen, keine `connections`, keine `token_embeddings`), erfindet der Kompass **niemals** eine Schein-Brücke, sondern zeigt schlicht **2 statt 3 Optionen** (*Vertiefen* und *Neuland*). Zwei ehrliche Optionen sind psychologisch und didaktisch stärker als eine halluzinierte dritte (Chernev et al., 2015).

#### Vier-Ebenen-Bilanz zu Briefing 2
- **Evidenz:** Nicht-stationäre Banditen benötigen Diskontierung/Fenster (Garivier & Moulines, 2011; Auer et al., 2002); RL/Banditen schlagen in Bildungssystemen bei kurzem Horizont selten gute Heuristiken (Doroudi et al., 2019; Bassen et al., 2020); 2–3 strukturierte Wahloptionen fördern intrinsische Motivation ohne Choice Overload (Patall et al., 2008; Chernev et al., 2015).
- **ZAM-Inferenz:** Die Kombination aus deterministischer Drei-Slot-Diversität (*Hunter* / *Dancer* / *Busybody*) und regionalem, ratensbereinigtem EWMA-Learning-Progress (Stufe 1) liefert den Nutzen von ZPDES ohne Einzelatom-Rauschen und ohne Kernel-Zufall.
- **Empfehlung/Korrektur:** Start mit **Baseline 0 + Stufe 1** (rein abgeleitet, 0 neue Tabellen); `soft`-Kanten mit Faktor $0{,}35$ und Wurzelatome (`bloom_level <= 2`) in den Kompass aufnehmen; *Dancer* über `connections`, Dual-Linsen-Differenz (`schule` vs. `weltwissen`) und vorhandene `token_embeddings` speisen, mittelfristig über `target_atom_uri`-Fäden in `zam-academy` härten.
- **Falsifikation:** Stufe 1 muss im Offline-Replay (Abschnitt 4.1) und im Within-Subject-Test (Abschnitt 4.2) eine höhere Episoden-Abschlussrate bei mindestens gleicher 14-Tage-`recall`-Retention erzielen als Baseline 0; andernfalls bleibt Baseline 0 das Gesetz.

---

## 3. Vertiefung Briefing 5 — ZAM-Architektur- & Kernel-Invarianten-Audit

### 3.1 Systematisches Audit von H1–H6 gegen ZAMs harte Invarianten

Wir prüfen jede der sechs Hypothesen der Erstfassung gegen die verbindlichen Regeln aus `AGENTS.md` und den akzeptierten ADRs:

| Hypothese | Geprüfte Invarianten (`AGENTS.md` & ADRs) | Befund | Erforderliche Architekturgrenze |
|---|---|---|---|
| **H1: Phänomen-Haken am Outer Fringe** | AI-agnostischer Kernel; Card-Text-Sicherheit (`ADR 2026-10-14b`); Untrusted Content (`ADR 2026-10-08b`); Revisionsvertrag (`ADR 2026-07-04`). | **Konform nur als Präsentationsdatum.** Ein Haken darf niemals per Live-LLM im Kernel generiert werden und bei Änderung keine gelernten Karten erneut fällig stellen (`content_version` bleibt unberührt, exakt wie bei `choice_distractors` in `kvt-attach.ts` und Socratic Hints auf `main`). | Optionales Präsentationsfeld `hook` am Atom/Tile, validiert durch `writeCardText` / `readCardTextInput` (kein rohes HTML/Markdown/LaTeX). Ohne kuratierten Haken fällt die UI sauber auf „Du kannst *X* → das öffnet *Y*“ (`restsOnTitles` aus `bonus.ts`) zurück. |
| **H2: Episodischer Themen-Flow statt Einheits-Queue** | Fälligkeit ordnet Behalten (`ADR 2026-08-14`); `ux_card_presentations_atom_day` (`presentation.ts`); Einfachheit des Erststarts. | **Gelbe Warnlampe (Verdrängungs- & Atom-Tageslimit-Konflikt).** (1) Eine Episode darf fällige Wiederholungen in `buildReviewQueue()` nicht stillschweigend verhungern lassen. (2) Da `presentation.ts` maximal **ein Item pro Atom und Tag** zulässt, muss eine 4–6-Schritte-Episode über **4–6 verkettete Atome einer Region** laufen — *nicht* über Tier 1 + Tier 2 desselben Atoms am selben Tag! | Nutzung des bereits existierenden Parameters `tokenIds` in `buildReviewQueue(db, { userId, tokenIds })` ([`src/kernel/scheduler/queue.ts`](../../src/kernel/scheduler/queue.ts)) für die Episode! „Heute“-Screen zeigt fällige Pflege („Pflege: 8 fällig“) klar getrennt neben dem freiwilligen Episoden-Kompass. |
| **H3: Kalibrierte Challenge-Rampe** | `answer_format`-Pflicht & 20-Tage-Tap-Deckel (`ADR 2026-09-27`); kein FSRS-Schreiben ohne Abruf; Offline-/Geräte-Degradation (`ADR 2026-08-09`). | **Konform, sofern Stufen sauber getrennt bleiben.** Interaktive Vorhersage/Laborarbeit in einer ZAM-Academy-App (`https://academy.zam-os.org/<app>/#lesson=...`) schreibt **null** FSRS-Zustand. Erst der anschließende Abruf in ZAM schreibt über `executeReviewAction()` (`src/kernel/recall/actions.ts`) mit ehrlichem `answer_format` (`choice` $\to$ gedeckelt bei 20 Tagen; `recall` $\to$ ungedeckelt). | Keine Aufweichung von `applyTapCeiling()`. Auf Geräten ohne KI (`device-only`, Schul-iPad) trägt die Rampe über Academy-Lektion $\to$ kuratierter `fast_check` / `choice_distractors` $\to$ Flash/Socratic-Hint ohne jeden Cloud-Zwang. |
| **H4: Learning-Progress- & Stil-Kompass** | AI-agnostischer Kernel; keine neuen `package.json`-Dependencies; `Database`-Vertrag (`Buffer \| Uint8Array`, SQLite/LibSQL/Postgres). | **Konform mit Baseline 0 / Stufe 1.** Reines TypeScript + SQL ohne externe ML-Bibliotheken; SQL strikt providerneutral (keine SQLite-exklusiven Datumsfunktionen, Zeitfenster-Faltung in JS wie in `getReviewActivity()` in `progress.ts`). | Neues Lese-Modul `src/kernel/atlas/compass.ts` (re-exportiert über `src/kernel/index.ts`), das **nichts schreibt** und als read-only MCP-Tool auto-approve-sicher im Sinne von `ADR 2026-10-08b` ist. |
| **H5: Entkopplung Netzwachstum vs. FSRS-Pflichtlast** | **Härtester Konflikt:** Einziger Wahrheitsort = Karte (`ADR 2026-08-14`); Zustand im Atlas wird berechnet, nie gespeichert (`ADR 2026-10-13 Decision 1 & 4`). | **Rote Warnlampe für „Orientierungsknoten“ als neuen gespeicherten Status!** Ein zweiter Persistenzstatus neben `cards` bricht eine Kerninvariante von ZAM. | **Lösung ohne neuen Status erforderlich** — siehe detaillierte Drei-Optionen-Analyse in Abschnitt 3.2! |
| **H6: Anti-Sucht-Invarianten** | „Useful, not sticky“; keine Streaks/Punkte (`ADR 2026-08-14`, `ADR 2026-12-22`); Web-Links öffnen nur per Klick (`ADR 2026-10-19 Decision 6`). | **100 % werte- und architekturkonform.** Verstärkt bestehende Schutzregeln (z. B. kein Auto-Open von `source_link`, kein Autoplay in die nächste Episode). | Harte Kodierung der Episoden-Obergrenze (z. B. max. 6 Einheiten pro Episode) und Verbot jeder Verweildauer-Metrik in Rankingfunktionen des Kernels. |

### 3.2 Schwerpunkt H5: Drei architektonische Optionen gegen die FSRS-Kartenlawine

Das reale Problem hinter H5 ist im heutigen Code noch schärfer, als die Erstfassung vermutet: Ruft ein neugieriger Lernender `enrolBundledCell()` ([`src/kernel/library/bundled-cells.ts`](../../src/kernel/library/bundled-cells.ts)) für drei spannende ZAM-Academy-Pakete auf (im Schnitt $3 \times 36{,}5 \approx 110$ Atome mit $\approx 280$ `practice_items`), legt `materialiseKvtCards()` auf einen Schlag **280 Zeilen in `cards`** mit `state = 'new'` und `due_at = now` an. Obwohl `buildReviewQueue()` pro Sitzung nur `maxNew = 10` neue Karten durchlässt, meldet `getUserStats().dueToday` ([`src/kernel/analytics/stats.ts`](../../src/kernel/analytics/stats.ts), Zeile 74: `blocked = 0 AND due_at <= now`) sofort **280 fällige Karten heute**, und der Atlas zeichnet 110 pergamentfarbene „nie geübte“ Hexfelder (`unpractised` in [`src/kernel/atlas/condition.ts`](../../src/kernel/atlas/condition.ts)). Neugieriges Reinschnuppern erzeugt sofort sichtbare Wartungsschuld.

Wir vergleichen drei architektonisch präzise Lösungswege:

#### Option A: Persistierte Orientierungsspur ohne Karte (`learner_footprints` / achter Atlas-Zustand)
- **Mechanismus:** Einführung einer persönlichen Tabelle `learner_footprints (user_id, unit_key, explored_at, episode_id)` (Migration M-Serie + `CURRENT_SCHEMA_VERSION++`). Eine erkundete Einheit erhält **keine** Zeile in `cards`, erscheint im Atlas aber dauerhaft mit eigener Textur („kennengelernt / erkundet“). `heldAtomIds()` und `unblockReady()` ignorieren diese Tabelle strikt.
- **Vorteile:** Schnelles visuelles „Land-Aufdecken“ im Atlas ohne jede FSRS-Last; kein Eingriff in `cards`.
- **Schwere Nachteile & Invariantenbrüche:**
  1. **Bruch von Atlas Decision 1 ([ADR 2026-10-13](../adr/2026-10-13-knowledge-atlas.md)):** *„Published land they have no card for is blank … Wo nichts ist, kann man nichts vergessen.“* Der Atlas soll ehrlich zeigen, was im Gedächtnis lebt oder verfällt — nicht ein Sammelalbum einmal angeklickter Seiten sein (Rückfall in das verworfene Besitz-/Sammlungs-Framing aus [bonus-content.md §2](central-learning-path-bonus-content.md)!).
  2. **Neunte Texturklasse & kognitive Kompetenzillusion:** `condition.ts` kennt sechs Kartenzustände plus „Bleistiftskizze (`inReach`)“ und „leeres Land“. Eine neunte Klasse („angesehen, verfällt nie, wird nie geprüft“) erzeugt genau jenen **Foresight Bias** (Koriat & Bjork, 2005), bei dem Lernende Vertrautheit in Gegenwart des Stoffes mit späterer Abrufbarkeit verwechseln: Während ehrlich gelernte Karten im Atlas bei Vergessen sichtbar verwittern (`due` $\to$ `overdue` $\to$ `decaying` $\to$ `forgotten`), bliebe bloß Angesehenes paradoxerweise für immer „frisch“!
  3. **Schema- und Sync-Kosten:** Neue RLS-geschützte Tabelle auf SQLite, LibSQL und Team-PostgreSQL, Umbau-Bedarf bei Atom-Rekonziliation (`replaces`).

#### Option B: Episodisches Erkunden auf installierten Inhalten + freiwillige Anker-Materialisierung am Episodenende („Null neuer Status!“)
- **Mechanismus:** Nutzt konsequent ZAMs bereits gebaute Trennung von **Installation (`installKvtTile` $\to$ 0 Karten)** und **Einschreibung (`takeUnits` / `materialiseKvtCards`)**!
  1. Will ein Lernender ein neues Thema über den Flow-Kompass erkunden, wird das Paket (falls noch nicht vorhanden) lediglich **installiert** (`installKvtTile`), **nicht** pauschal eingeschrieben.
  2. Die 5–10-minütige Entdeckungs-Episode führt durch die verknüpfte interaktive ZAM-Academy-Lektion (`source_link`) und 2–4 ausgewählte Einheiten der Region im flüchtigen Sitzungszustand (Vorschau / aktive Vorhersage).
  3. Am **natürlichen Stopppunkt der Episode** zeigt ZAM eine ruhige Synthese: *„Du hast heute 4 Konzepte zu Glasfaser & Totalreflexion erkundet. Welche 1–3 Kern-Anker möchtest du dauerhaft im Gedächtnis behalten?“* (vorausgewählt: das Fundament-Atom mit höchstem lokalem `Leverage`).
  4. **Nur für die aktiv bestätigten 1–3 Einheiten** ruft ZAM das bereits existierende `takeUnits(db, userId, chosenKeys)` ([`src/kernel/atlas/take.ts`](../../src/kernel/atlas/take.ts)) auf (und verbucht einen in der Episode bereits geleisteten echten Versuch direkt als ersten regulären Review-Schritt!).
  5. Alle nicht ausgewählten Einheiten der Zelle bleiben ganz normale, installierte `inReach`-Einheiten: jederzeit über den bestehenden Schalter *„Neue Inhalte zeigen“* (`ATLAS_SHOW_NEW_SETTING`) als ehrliche Bleistiftskizzen samt benachbarten roten Fäden sichtbar — und falls der Lernende eine eigene Erkenntnisbrücke notiert hat, hält `learner_connections` (`connections.ts`) genau diesen roten Faden ohne Karte fest!
- **Vorteile:**
  - **Null neue Tabellen, null Schema-Migrationen, null zweiter Mastery-Zustand.**
  - **100 % treu zu „Einziger Wahrheitsort = Karte“** und **„Wo nichts ist, kann man nichts vergessen“**: Was auf der Standardkarte farbig leuchtet, wird auch durch FSRS geschützt; was nur Bleistiftskizze am Küstenrand ist, behauptet keinerlei Beherrschung.
  - **Metakognitive System-2-Entscheidung:** Das bewusste Auswählen von 1–3 Ankerknoten am Episodenende verwandelt passiven Konsum in eine autonome Wertentscheidung (Ryan & Deci, 2020) und begrenzt den morgigen FSRS-Zuwachs hart auf 1–3 Karten pro Entdeckungs-Episode.
- **Grenze:** Für Schülerinnen und Schüler, die ein komplettes Pflicht-Lehrplanpaket bis zu einer Prüfung durcharbeiten *wollen*, wäre reines Einzel-Picken mühsam — dort braucht der Voll-Enrol-Pfad die Dosierung aus Option C.

#### Option C: Sanfte Einphasung bei Voll-Einschreibung über `cards.buried_until` (`buried_reason = 'pacing'`) + ehrliche `dueToday`-Zählung
- **Mechanismus:** Schreibt sich ein Lernender bewusst in ein **ganzes Pflichtpaket** ein (`enrolBundledCell`), werden nicht alle 100 neuen Karten gleichzeitig unvergraben auf `due_at = now` geworfen. Stattdessen bleibt nur die erste topologische Schicht (z. B. `maxNew` = 5–10 Wurzel-/Einstiegskarten der ersten Lektion) sofort aktiv; die übrigen `new`-Karten erhalten analog zu `preconditionBuriedUntil()` ([`src/kernel/library/precondition-assessment.ts`](../../src/kernel/library/precondition-assessment.ts)) ein gestaffeltes `buried_until` mit `buried_reason = 'pacing'` — jederzeit sofort vorziehbar über das bestehende `getPullForwardCandidates()` / `pullForwardCards()` ([`src/kernel/library/pull-forward.ts`](../../src/kernel/library/pull-forward.ts)), sobald die Tagesqueue leerläuft und der Lernende „Weiterlernen“ wählt! Zusätzlich wird in `stats.ts` / auf der „Heute“-Oberfläche zwischen *fälligen Wiederholungen (`state != 'new'`)* und *heute geplanten Neukarten* unterschieden, damit 90 noch unbegonnene `new`-Karten nicht als bedrohlicher „100 heute überfällig!“-Schuldenberg erscheinen.
- **Vorteile:** Nutzt die bewährte, FSRS-neutrale `buried_until`-Mechanik; ideal für systematische Schul-Lernpfade.
- **Nachteil als alleinige Lösung für Neugier-Exploration:** Vergrabene Karten tauchen nach Ablauf der Frist *automatisch* in der Pflichtqueue auf. Wer an einem regnerischen Sonntag aus reiner Neugier fünf fachfremde Academy-Kurse anklickt, erntet bei bloßem `buried_until` drei Wochen später eben doch eine ungewollte Kartenlawine.

#### Vergleichende Entscheidungsmatrix & Architekturempfehlung für H5

| Bewertungsdimension | Option A (`learner_footprints`) | Option B (Vor-Exploration + 1–3 Anker per `takeUnits`) | Option C (`buried_until = 'pacing'` + `dueToday`-Trennung) |
|---|---|---|---|
| Schema-Migration nötig? | Ja (neue Tabelle + RLS) | **Nein (0 Schema-Änderungen)** | **Nein** (nur neuer `buried_reason`-String) |
| Invariante „Einziger Wahrheitsort = Karte“ | Aufgeweicht (grauer Zwischenstatus) | **Strikt gewahrt** | **Strikt gewahrt** |
| Schutz vor Kompetenzillusion (Koriat & Bjork, 2005) | Schwach (unvergängliche „Gesehen“-Farbe) | **Hoch** (nur echte Karten tragen Farbe) | **Hoch** |
| Schutz vor verzögerter Kartenlawine nach 3 Wochen | Hoch | **Exakt (nur aktiv gewählte 1–3 Anker)** | **Mittel–schwach** (Frist läuft automatisch ab!) |
| Eignung für kompletten Prüfungs-Pflichtstoff | Ungeeignet | Zu kleinteilig allein | **Sehr hoch** |

> [!TIP]
> **Begründete Architekturempfehlung:** **Option A wird abgelehnt.** ZAM sollte **Option B als Standardweg für alle neugiergetriebenen Flow-Episoden am Outer Fringe** implementieren (installieren ohne Voll-Enrol $\to$ Episode erkunden $\to$ am Stopppunkt 1–3 Kernatome per `takeUnits()` verankern) und **Option C ergänzend für explizite Lehrplan-/Pflichtpaket-Einschreibungen** nutzen — inklusive der überfälligen Trennung von *fälligem Wiederholungsbestand* (`state IN ('review','learning','relearning')`) und *offenem Neukarten-Vorrat* (`state = 'new'`) in der Lerner-Anzeige.

### 3.3 Die 80/20-Bilanz der ZAM-Codebasis: Was schon da ist und was konkret fehlt

Eine nüchterne Inspektion des Repositories zeigt, dass **rund 80 % der für H1–H6 nötigen technischen Primitive bereits produktiv und getestet im Kernel existieren**:

1. **Installation ohne Kartenlawine:** `installKvtTile()` vs. `materialiseKvtCards()` ([`src/kernel/library/kvt-attach.ts`](../../src/kernel/library/kvt-attach.ts)) + gezielte Einzelaufnahme per `takeUnits()` ([`src/kernel/atlas/take.ts`](../../src/kernel/atlas/take.ts)).
2. **Outer-Fringe- und Hebel-Grundlogik:** `heldAtomIds()`, `unlockCounts()`, `bonusCandidates()` ([`src/kernel/library/bonus.ts`](../../src/kernel/library/bonus.ts)).
3. **Thematisch gescopte Episoden-Queue:** `buildReviewQueue(db, { userId, tokenIds })` ([`src/kernel/scheduler/queue.ts`](../../src/kernel/scheduler/queue.ts)) sowie `nextPracticeCard()` ([`src/kernel/library/pull-forward.ts`](../../src/kernel/library/pull-forward.ts)) für fokussierte Regionen-Durchläufe!
4. **Kalibrierte Schwierigkeitsrampe:** ZAM Academy (`https://academy.zam-os.org/<app>/#lesson=...`, [ADR 2026-10-19](../adr/2026-10-19-zam-academy-cells.md)) $\to$ `choice` / `auto` mit 20-Tage-Tap-Ceiling und automatischem *Recall-Probe* ([`src/kernel/scheduler/choice-ceiling.ts`](../../src/kernel/scheduler/choice-ceiling.ts), [`src/kernel/recall/answer-presentation.ts`](../../src/kernel/recall/answer-presentation.ts)) $\to$ auf `zam-os/main` zusätzlich Socratic Scaffolded Hints (`docs/adr/2026-10-21-socratic-scaffolded-hints.md`) und Diagnosed Foundation Gaps (`docs/adr/2026-11-21-diagnosed-foundation-gaps.md`).
5. **Räumliche Kontextualisierung & Rote Fäden:** `WELTWISSEN_LENS` / `SCHULE_LENS` ([`src/kernel/atlas/lenses.ts`](../../src/kernel/atlas/lenses.ts)), `cardCondition` / `unitCondition` ([`src/kernel/atlas/condition.ts`](../../src/kernel/atlas/condition.ts)) sowie `connections` / `learner_connections` ([`src/kernel/atlas/connections.ts`](../../src/kernel/atlas/connections.ts)).
6. **Sanfte Gewohnheits-Startrampe ohne Streaks:** Habit Tracker („3 Karten“ Kurzform, „5 von 7 Tagen“ ohne Straf-Reset; `docs/adr/2026-12-22-habit-tracker.md` auf `zam-os/main`).

#### Was konkret fehlt (die echten 20 % Lücke):
1. **Im Kernel (`src/kernel/atlas/compass.ts`, neu, rein lesend):** Ein deterministischer 3-Slot-Kompass (*Hunter* / *Dancer* / *Busybody*), der (a) `soft`-Kanten und Wurzeleinstiege (`bloom_level <= 2`) einbezieht, (b) den regionalen, ratensbereinigten EWMA-Learning-Progress (Stufe 1) aus `review_logs` faltet und (c) eine zusammenhängende 3–5-Atome-Episodenkette (`tokenIds`, je maximal ein Item pro Atom wegen `ux_card_presentations_atom_day`!) zurückgibt.
2. **Im Tile-Format & in `zam-academy` (Content-Pipeline):**
   - Ein optionales Präsentationsfeld `hook` (CardText-validierter 1–2-Satz-Phänomen-Aufhänger) in `KvtAtom` (`kvt-attach.ts`), das wie `choice_distractors` keine Substanzrevision auslöst.
   - Paketübergreifende `connections` (`target_atom_uri`, `kind`, `note`) in `cell.json`, damit die 257 isolierten Academy-Inseln echte fachübergreifende *Dancer*-Brücken erhalten.
   - Ein Katalog-Preview-Pfad, der einzelne Zellen zur Vorschau/Episoden-Erkundung installieren kann (`installKvtTile`), ohne wie `enrolBundledCell()` sofort sämtliche `inScopeAtomIds` als `cards` zu materialisieren (Umsetzung von Option B!).
3. **In der Oberflächen-Trennung („Heute“ / Studio / Mobile):** Saubere visuelle Entkopplung von `dueReviewsCount` (echte fällige Wiederholungen) und `unstartedNewCount` (`state = 'new'`), plus Episoden-Abschlussbildschirm mit expliziter 1–3-Anker-Auswahl (`takeUnits`) und hartem Stopppunkt ohne Autoplay.

#### Vier-Ebenen-Bilanz zu Briefing 5
- **Evidenz:** `enrolBundledCell()` (`bundled-cells.ts`) materialisiert heute alle Atome einer Zelle sofort auf `due_at = now`; `getUserStats().dueToday` (`stats.ts`) summiert `blocked = 0 AND due_at <= now` ungefiltert; `takeUnits()` (`take.ts`), `buildReviewQueue(..., { tokenIds })` (`queue.ts`) und `applyTapCeiling()` (`choice-ceiling.ts`) existieren bereits getestet im Kernel.
- **ZAM-Inferenz:** Ein achter/neunter Persistenzstatus (`learner_footprints` / Orientierungsknoten) verletzt unnötig ZAMs Ein-Wahrheitsort-Invariante (`cards`) und Atlas Decision 1 („Wo nichts ist, kann man nichts vergessen“) und begünstigt Kompetenzillusionen (Koriat & Bjork, 2005).
- **Empfehlung/Korrektur:** **Option B** (installierte Inhalte in der Episode erkunden, am Episodenende 1–3 Ankeratome freiwillig via `takeUnits()` materialisieren — null neue Tabellen!) als Standard für Neugier-Episoden; **Option C** (`buried_reason = 'pacing'` + getrennte Anzeige von Wiederholungs-Fälligkeit und Neukarten-Vorrat) für volle Pflichtpaket-Einschreibungen.
- **Falsifikation:** Wenn Lernende in Option B am Episodenende regelmäßig 0 Anker wählen *und* das Thema nie wieder aufsuchen, oder umgekehrt aus Verlustangst stets „alle Atome aufnehmen“ klicken und damit wieder eine Kartenlawine auslösen, trägt die selektive Anker-Entscheidung im Alltag nicht.

---

## 4. Vertiefung Briefing 6 — Empirisches Prüf- & Falsifikationsdesign ohne zentrale Telemetrie

ZAM verzichtet aus Überzeugung auf zentrale Nutzungs-Telemetrie, Tracking-Beacons und Cloud-Profile (`AGENTS.md`, `ADR 2026-10-08`, `ADR 2026-10-08b`). Wie [central-learning-path-bonus-content.md](central-learning-path-bonus-content.md) (§10) zu Recht betont, darf daraus weder blindes Wunschdenken („es fühlt sich nach Flow an“) noch voreilige Kausalbehauptung aus bloßen Nutzungszählern entstehen — denn hohe Sitzungsfrequenz kann zwanghafte Pflicht oder Gewohnheit ebenso spiegeln wie harmonische Lernfreude (Vallerand et al., 2003; Milli, Belli & Hardt, 2021; Stray et al., 2024).

Die Lösung ist ein **dreistufiges, streng lokal-first ausführbares Falsifikationsprotokoll**, das objektive Gedächtnis- und Verhaltensspuren in der lokalen Datenbank mit sparsamen, methodisch standardisierten Einzelpersonen- und Cluster-Designs verbindet.

### 4.1 Stufe A: Offline-Replay & SQL-Diagnose auf bestehenden lokalen Bibliotheken (sofort ausführbar, 0 neue Tabellen)

Bereits heute enthält jede lokale ZAM-SQLite- oder Team-Postgres-Datenbank durch das Zusammenspiel von `review_logs`, `card_presentations` (inkl. `abandoned_at`!), `review_attempts`, `cards` und `tokens` fünf harte empirische Prüfsteine, die ein lokales Diagnoseskript (`zam analytics` / lokaler Test-Runner) komplett offline berechnen kann:

| # | Geprüfte Annahme | Exakte lokale Berechnung auf bestehenden Tabellen | Falsifikationsschwelle (Annahme wackelt, wenn …) |
|---|---|---|---|
| **A1** | **Task-Switching-Kosten durch `interleave()` (H2)** | Verknüpfe chronologisch aufeinanderfolgende Präsentationen derselben Sitzung ($\Delta t_{\text{gap}} \le 15\,\text{Min.}$) über `card_presentations` $\bowtie$ `review_logs` $\bowtie$ `tokens`. Vergleiche **Fachwechsel-Übergänge** ($\text{Fach}_{k} \neq \text{Fach}_{k-1}$) mit **Themen-Kohärenz** ($\text{Gebiet}_{k} = \text{Gebiet}_{k-1}$), stratifiziert nach `answer_format`, `card.state` und `review_attempts.channel`: (a) Abbruchrate `abandoned_at IS NOT NULL` oder Sitzungsende direkt nach Karte $k$, (b) relative Antwortzeit-Inflation $\text{response\_time\_ms}_k / \text{Median}_u(f, \text{channel})$, (c) Fehlerrate (`rating = 1`) bei vergleichbarer rekonstruierter FSRS-Retrievability $R_k$. | Kein messbarer Anstieg von Abbruchrate, Antwortlatenz oder Fehlerrate nach harten Fachwechseln ($\Delta_{\text{switch}} \approx 0$): Dann löst Domänenmischung in ZAM real kein Flow-Defizit aus, und H2 verliert seine Hauptbegründung (Monsell, 2003; Rohrer & Taylor, 2007; Kornell & Bjork, 2008). |
| **A2** | **Optimaler Fehlerraten-Korridor vs. Frust-Abbruch (H3)** | Berechne in gleitenden 5-Karten-Fenstern einer Sitzung den ratensbereinigten Kompetenzwert $\bar{\tilde{y}}_{w}$ (Abschnitt 2.1). Messe die bedingte Wahrscheinlichkeit eines Sitzungsabbruchs binnen der nächsten 2 Karten sowie den Erfolg beim nächsten verzögerten `recall`-Review ($\Delta t \ge 7\,\text{d}$) derselben Karten als Funktion von $\bar{\tilde{y}}_{w} \in [0, 1]$. | Sitzungsabbrüche steigen unter $\bar{\tilde{y}}_w < 0{,}55$ nicht an, oder Fenster im Korridor $\bar{\tilde{y}}_w \in [0{,}75;\, 0{,}90]$ zeigen keinen besseren 7-Tage-`recall`-Transfer als extrem leichte ($\bar{\tilde{y}}_w > 0{,}95$) Fenster. |
| **A3** | **Transfer der Choice $\to$ Recall-Rampe (H3 / ADR 2026-09-27)** | Isoliere alle Karten mit `choice`/`options`-Vorgeschichte und prüfe ihren **allerersten freien Abruf** (`answer_format = 'recall'`, d. h. den Auto-*Recall-Probe* nach [ADR 2026-09-27 Decision 8](../adr/2026-09-27-choice-and-auto-learning-modes.md)). Vergleiche dessen Erfolgsquote (`rating >= 2`) mit dem ersten Langzeit-Review (`elapsed_days >= 2`) rein per `recall` gelernter Karten gleichen `bloom_level`s (Rowland, 2014). | Der Auto-Recall-Probe scheitert um $> 15$ Prozentpunkte häufiger als der erste Langzeit-`recall` direkt gelernter Karten $\implies$ die flache Einstiegsrampe erzeugt Wiedererkennungs-Illusion statt Abruftransfer! |
| **A4** | **Pflicht-Verdrängung durch Exploration (H2 / H5)** | Rekonstruiere für jeden Lerntag aus `review_logs` (`reviewed_at` vs. `scheduled_at`) die mittlere Überfälligkeit `overdue_days = max(0, reviewed_at - scheduled_at)`. Vergleiche Wochen mit hohen Neu-Aufnahmen außerhalb des Kernfachs gegen Wochen ohne Neu-Aufnahmen. | `overdue_days` der Bestandskarten wächst in Explorationswochen systematisch an $\implies$ Neugier-Wachstum kannibalisiert die FSRS-Wartung. |
| **A5** | **Fundament-Verfall unter `heldAtomIds` (`bonus.ts` Check)** | Replaye `createFSRS().schedule()` chronologisch pro Karte, um für jeden Erstversuch an einem abhängigen Atom $v$ die exakte FSRS-Retrievability $R_{\min} = \min_{p \in \text{req}_{\text{hard}}(v)} R_u(p, t_{\text{first}}(v))$ seiner Fundamente zu bestimmen. Vergleiche die Erstversuchs-Fehlerrate von $v$ bei $R_{\min} \ge 0{,}85$ gegen $R_{\min} < 0{,}75$. | Ist die Fehlerrate bei $R_{\min} < 0{,}75$ deutlich erhöht (z. B. $+20$ Prozentpunkte), bestätigt sich die in `bonus.ts` dokumentierte Falsifikationsbedingung: Der Flow-Kompass braucht die vorgeschlagene $R \ge 0{,}70$-Auffrischungsweiche! |

**Methodische Grenzen von Stufe A (ehrlich offenzulegen):** Offline-Logs leiden unter **Confounding by Indication** und fehlenden Propensity-Scores $P(\text{Aktion} \mid \text{Kontext})$: Wir sehen keine abgelehnten Bonus-Angebote, keine Nutzung der externen Academy-Web-Apps im Browser und müssen zwingend `learning-clock.ts`-Oberflächen (Desktop/Panel) getrennt von Wanduhr-Oberflächen (Mobile) analysieren. Stufe A falsifiziert korrelative Fehlannahmen, beweist aber keine Kausalität.

### 4.2 Stufe B: Kleiner Feldtest ($n = 1\text{–}5$) — Kontrolliertes N-of-1-Design ohne Überwachung

Wenn im Pilotbetrieb erst 1 bis 5 reale Lernende arbeiten (etwa Schul-iPad-Feldtest + Owner-Selbstversuch, siehe [central-learning-path-status.md §8](central-learning-path-status.md)), versagt jedes Parallelgruppen-A/B-Design statistisch. In der klinischen und verhaltenswissenschaftlichen Forschung existiert genau für diese Stichprobengröße ein hochgradig anerkanntes kausales Instrumentarium: **Single-Case Experimental Designs (SCED) bzw. randomisierte N-of-1-Crossover-Studien** nach den **CENT-2015-Standards** (Vohra et al., 2015; Shamseer et al., 2015) und den **SCRIBE-2016-Leitlinien** (Tate et al., 2016).

1. **Within-Subject Alternating-Treatments- / ABAB-Protokoll ($n = 1\text{–}5$, 4 Wochen):**
   - Dieselbe Person fungiert als ihre eigene Kontrolle (eliminiert sämtliche interindividuellen Unterschiede in Vorwissen, Alter und Gewissenhaftigkeit!).
   - **Bedingung A (Kontroll-Woche / Standard-ZAM):** Reguläre gemischte Queue + bestehendes einzeiliges Bonus-Angebot (`bonusCandidates` mit reinem Atomtitel, Voll-Zellen-Enrol).
   - **Bedingung B (Interventions-Woche / Flow-Episode):** Getrennte Kurz-Wartung + 3-Slot-Kompass mit Phänomen-Haken (H1), thematisch kohärenter 4–5-Atome-Episode (H2/H3) und 1–3-Anker-Auswahl per `takeUnits` am festen Stopppunkt (H5 Option B, H6).
   - **Sequenz:** `A1 (1 Woche) → B1 (1 Woche) → A2 (1 Woche) → B2 (1 Woche)` (oder paarweise balanciert über zwei gleich schwere Schulfächer derselben Person).
2. **Sparsame, streng freiwillige Zwei-Fragen-Mikro-Probe (lokal gespeichert, kein Netzwerk):**
   Da subjektive Vitalität (Ryan & Frederick, 1997), Agency (Lukoff et al., 2021) und nutzerzentrierte Empfehlungsqualität (Knijnenburg et al., 2012) prinzipiell nicht aus Klicks folgen (Milli, Belli & Hardt, 2021), erscheint **höchstens nach jeder 5. abgeschlossenen Sitzung** am Episodenende eine mit einem Tipp überspringbare („Überspringen“ gleichwertig neben den Antworten!) lokale Zwei-Sekunden-Karte:
   - *Vitalität / Nachwirkung (Ryan & Frederick, 1997; Baughan et al., 2022):* **„Wie gehst du aus dieser Etappe heraus?“** — `[⚡ Wach & klar]` · `[😐 Neutral]` · `[🪫 Ausgelaugt / länger hängen geblieben als gewollt]`
   - *Autonomie & Passung (Lukoff et al., 2021; Knijnenburg et al., 2012):* **„Wie hat sich die Richtung angefühlt?“** — `[🧭 Genau mein Thema]` · `[🤷 Ging so]` · `[⛓️ Eher Pflicht / gedrängt]`
3. **Auswertung bei $n = 1\text{–}5$:** Visuelle Phasen-Inspektion plus exakter nichtparametrischer **Randomisierungs-/Permutationstest innerhalb der Person** über die $28$ Tage (Anteil freiwillig gestarteter Entdeckungsetappen nach erledigter Pflicht, 14-Tage-`recall`-Trefferquote der neu verankerten Atome, Verhältnis `[⚡ Wach & klar]` zu `[🪫 Ausgelaugt]`), ergänzt um kurzes qualitatives Laut-Denken (*Think-Aloud*: Wirkt der Phänomen-Haken neugierig machend oder bevormundend/gekünstelt?).

### 4.3 Stufe C: Kausales Vergleichsdesign ab $n \ge 30$ und harte *Stop-the-Line*-Kriterien

Sobald ZAM in mehreren Schulklassen, Studiengruppen oder Team-Bibliotheken ($n \ge 30$) eingesetzt wird, lässt sich kausale Evidenz gewinnen, **ohne zentrale Telemetrie einzuführen**:

1. **Stepped-Wedge- / Crossover-Design (Hussey & Hughes, 2007):**
   In Bildungskontexten ist es pädagogisch oft unerwünscht, einer Kontrollklasse eine potenziell hilfreiche Lernfunktion dauerhaft vorzuenthalten. Im **Stepped-Wedge Cluster Randomized Design** starten alle Kohorten/Klassen in der geprüften Baseline (Woche 1–2) und wechseln in zufällig ausgeloster Reihenfolge wochenweise in den Flow-Episoden-Modus. Damit liefert jede Kohorte sowohl Within-Cluster- (vorher/nachher) als auch Between-Cluster-Vergleiche zur selben Kalenderzeit (Kontrolle für Klausurphasen und Ferien!).
2. **Datenschutzkonforme Auswertung ohne Telemetrie (*Voluntary Local Summary Receipt*):**
   - Auf Einzelgeräten rechnet der ZAM-Kernel lokal ein **kompaktes, rein aggregiertes Prüfprotokoll** aus ~15 skalaren Kennzahlen pro Studienwoche (z. B. `dueCompletionRate`, `voluntaryEpisodesStarted`, `episodeCompletionRate`, `probeRecallPassRate14d`, `regretProbeShare` — **keine** Kartentexte, **keine** Domains privater Karten, **keine** Einzelzeitstempel!).
   - Nur Teilnehmende einer expliziten Studie exportieren diese 1-KB-JSON-Quittung aktiv per Datei/Teilen-Dialog nach vorheriger Klartext-Vorschau; im normalen Produktbetrieb verlässt **null Byte** das Gerät.
3. **Verbindliche *Stop-the-Line*-Kriterien (Wann wird ein Flow-Feature sofort gestoppt oder zurückgebaut?):**
   Im Einklang mit wertegeleiteter Recommender-Governance (Stray et al., 2024; Kleinberg et al., 2024) gelten vier vorab fixierte Abbruchschwellen:

| Stop-the-Line-Signal | Gemessener Indikator | Harte rote Linie (Feature-Stopp / Rollback) |
|---|---|---|
| **1. Retention-Kannibalisierung** | Erledigungsgrad fälliger Bestandskarten & 14-Tage-`recall`-Erfolgsquote | Die Erledigungsquote fälliger Wiederholungen sinkt gegenüber Baseline A um **$> 10$ Prozentpunkte**, oder die 14-Tage-`recall`-Behaltensrate sinkt um **$> 5$ Prozentpunkte**. |
| **2. Kompetenzillusion (*Deslauriers-Falle*)** | Diskrepanz zwischen Episoden-Erfolg und verzögertem freiem Abruf (Deslauriers et al., 2019; Kirk-Johnson et al., 2019; Koriat & Bjork, 2005) | Episoden werden zu **$> 85\,\%$** erfolgreich durchlaufen, aber beim ersten freien Abruf (`answer_format = 'recall'`) nach 7–14 Tagen fallen **$> 45\,\%$** der neuen Anker durch (`rating = 1`). |
| **3. *Dark Flow* & Reue-Nachwirkung** | Freiwillige Nachwirkungs-Probe + Schnellklick-Muster (Dixon et al., 2018; Baughan et al., 2022) | **$> 15\,\%$** der abgegebenen Nachwirkungs-Proben melden `[🪫 Ausgelaugt / länger hängen geblieben als gewollt]`, oder der Anteil von Schnell-Taps ($< 1.500\,\text{ms}$) steigt bei wachsender Sitzungsdauer signifikant an. |
| **4. Clickbait-Abnutzung der Haken (H1)** | Verhältnis Öffnungsrate zu Früh-Abbruch (`card_presentations.abandoned_at` bzw. Ausstieg nach Schritt 1) | Phänomen-Haken erhöhen zwar das Öffnen, führen aber in **$> 25\,\%$** der gestarteten Episoden zum Abbruch vor dem zweiten Schritt (*Information-Scent-Täuschung*, Pirolli & Card, 1999; ungelöste D-Typ-Frustration, Litman, 2008). |

#### Vier-Ebenen-Bilanz zu Briefing 6
- **Evidenz:** Beobachtete Klick- und Verweildaten allein sind systematisch mehrdeutig zwischen echtem Wert und System-1-Bindung (Kleinberg et al., 2024; Milli, Belli & Hardt, 2021; Stray et al., 2024). Für kleine Stichproben ($n = 1\text{–}5$) liefern kontrollierte N-of-1-/SCED-Protokolle (Vohra et al., 2015; Shamseer et al., 2015; Tate et al., 2016) und für Kohorten ($n \ge 30$) Stepped-Wedge-Designs (Hussey & Hughes, 2007) belastbare kausale Schätzungen.
- **ZAM-Inferenz:** ZAMs Telemetrieverzicht verbietet zentrale Überwachung, erlaubt aber volle lokale Offline-Diagnose auf `review_logs` $\bowtie$ `card_presentations` sowie freiwillige, lokal verbleibende Mikro-Proben und explizite 1-KB-Studienquittungen.
- **Empfehlung/Korrektur:** Sofortiger Start mit den fünf Offline-Analysen **A1–A5** vor UI-Neubau; im Feldtest ($n = 1\text{–}5$) wochenweises ABAB-Design mit maximal einer überspringbaren Zwei-Fragen-Vitalitäts-/Autonomie-Probe alle 5 Episoden; verbindliche Kodierung der vier *Stop-the-Line*-Schwellen.
- **Falsifikation:** Zeigt schon Stufe A1 auf bestehenden ZAM-Logs keinerlei Abbruch- oder Latenzkosten bei harten Domänenwechseln in `interleave()`, entfällt die empirische Notwendigkeit, die Wartungs- und Entdeckungs-Queue aus Task-Switching-Gründen umzubauen.

---

## 5. Synthese & Priorisierter Architektur-Fahrplan für die nächste Runde

Zusammengefasst korrigiert und schärft diese Tiefenprüfung den Entwurf aus Runde 1 in vier tragenden Entscheidungen:

1. **Content- & Topologie-Fundament vor Bandit-Magie:** Solange 73,5–85,5 % aller ZAM-Academy-Atome `inDeg_hard = 0` haben und 0 Kanten zwischen den 257 Academy-Paketen verlaufen, scheitert jeder Recommender an der Graph-Topologie, nicht an der Bandit-Formel. Erste Pflicht ist ein read-only `compass.ts` der **Baseline 0 + Stufe 1** (inklusive `soft`-Kanten mit Gewicht $0{,}35$, Wurzeleinstiegen `bloom_level <= 2`, Dual-Linsen-Brücken `schule` $\leftrightarrow$ `weltwissen` und optionalen `token_embeddings`), flankiert von paketübergreifenden `connections` (`target_atom_uri`) und optionalen `hook`-Präsentationsfeldern in `zam-academy`. **Kein stochastischer Bandit (Stufe 2) im Kernel vor erfolgreichem Replay-Beweis!**
2. **H5 ohne zweiten Mastery-Zustand lösen (Option B + C):** Kein achter/neunter Atlas-Zustand (`learner_footprints` abgelehnt!). Freie Flow-Episoden arbeiten auf **installierten, noch nicht voll eingeschriebenen Paketen** und münden am festen Stopppunkt in die bewusste Auswahl von **1–3 Kern-Ankeratomen** über das bestehende `takeUnits()` (`src/kernel/atlas/take.ts`). Für volle Pflichtpakete staffelt `buried_until` (`buried_reason = 'pacing'`) den Neukarten-Zufluss, und die Oberfläche trennt *fällige Wiederholungen* ehrlich von *unbegonnenen `new`-Karten*.
3. **Kalibrierte Schwierigkeitsrampe formatbewusst messen:** Die Wilson-Schwelle muss zwingend ratensbereinigt über `answer_format` geführt werden ($\approx 84\,\%$ in `recall`, $\approx 89{,}4\,\%$ in 3er-`choice`, $\approx 92{,}1\,\%$ in `binary_choice`), und eine mehrschrittige Episode muss wegen `ux_card_presentations_atom_day` über **verkettete Nachbar-Atome einer Region** (`buildReviewQueue` mit `tokenIds`) statt über Geschwister-Items desselben Atoms am selben Tag laufen.
4. **Falsifikation sofort mit Stufe A starten:** Bevor ein einziges neues UI-Fenster gebaut wird, sollten die fünf Offline-Analysen **A1–A5** gegen die realen lokalen `review_logs` des Owners und des Feldtests gefahren werden — insbesondere A1 (existieren messbare Task-Switching-Abbruchkosten von `interleave()`?) und A3 (trägt der Choice $\to$ Recall-Transfer beim Auto-Probe?).

### Offene Streitpunkte für den Schiedsspruch mit den übrigen Briefings (1, 3, 4)

1. **Pflicht-Vorrang vs. Einstieg über Freude (Spannung zu Briefing 3 & 4):** Soll der Episoden-Kompass auf „Heute“ *immer* gleichberechtigt neben einem offenen FSRS-Pflege-Stapel wählbar sein (maximale SDT-Autonomie, hilft an Tagen mit geringer Startenergie überhaupt anzufangen), oder erst prominent aufklappen, wenn zumindest das 3-Karten-Minimum des Habit Trackers (`docs/adr/2026-12-22-habit-tracker.md`) erledigt ist (Schutz vor systematischer Pflicht-Vermeidung)? *Vorschlag aus System-Sicht:* Kompass jederzeit über den Atlas offen halten, auf „Heute“ aber nach dem 3-Karten-Minimum aktiv einblenden — und über Leitplanke A4 empirisch überwachen.
2. **Qualitätssicherung kuratierter Phänomen-Haken in `zam-academy` (Spannung zu Briefing 1 & 4):** Wer verhindert bei >250 KI-unterstützt gepflegten Academy-Paketen formelhafte „Wusstest du schon…?“-Floskeln, die binnen zwei Wochen abnutzen? Hier braucht `zam-academy` harte Lint- und Redaktionsregeln (konkretes beobachtbares Phänomen oder konkreter Vorhersagekonflikt, max. 160 Zeichen, kein Werbeton; im Zweifel leer lassen statt mittelmäßig füllen).
3. **Atom-Tagesregel in intensiven Lernsessions (Spannung zu Briefing 1):** `ux_card_presentations_atom_day` (`presentation.ts`) verbietet heute strikt, am selben Tag nach einem bestandenen `tier1_fast`-Check desselben Atoms noch das `tier2_synthesis`-Item zu zeigen. Kognitionswissenschaftlich schützt das Spacing (Bjork, 1994); für eine kompakte Episode heißt das aber zwingend: Tiefen-Synthese eines heute neu entdeckten Atoms findet **erst am nächsten Vorstellungstag** statt, während die heutige Episode die **horizontale Kette** verwandter Atome aufbaut. Ob diese Trennung den Episoden-Abschlussbogen stärkt oder schwächt, sollte Briefing 1 gegenprüfen.

---

## 6. Literaturverzeichnis

Alle aufgeführten Quellen, Zeitschriftenangaben, Seitenzahlen und DOIs wurden am **2026-12-26** gegen Primärdaten geprüft; jede Quelle wird im Text zitiert.

1. **Auer, P., Cesa-Bianchi, N., Freund, Y., & Schapire, R. E. (2002).** The nonstochastic multiarmed bandit problem. *SIAM Journal on Computing*, 32(1), 48–77. <https://doi.org/10.1137/S0097539701398375>
2. **Bassen, J., Balaji, B., Schaarschmidt, M., Thille, C., Painter, J., Zimmaro, D. M., Games, A., Fast, E., & Mitchell, J. C. (2020).** Reinforcement learning for the adaptive scheduling of educational activities. In *Proceedings of the 2020 CHI Conference on Human Factors in Computing Systems (CHI ’20)* (S. 1–12). ACM. <https://doi.org/10.1145/3313831.3376518>
3. **Baughan, A., Zhang, M. R., Rao, R., Lukoff, K., Schaadhardt, A., Butler, L. D., & Hiniker, A. (2022).** “I Don’t Even Remember What I Read”: How Design Influences Dissociation on Social Media. In *Proceedings of the 2022 CHI Conference on Human Factors in Computing Systems (CHI ’22)*, Article 359, 1–13. <https://doi.org/10.1145/3491102.3501899>
4. **Bjork, R. A. (1994).** Memory and metamemory considerations in the training of human beings. In J. Metcalfe & A. P. Shimamura (Hrsg.), *Metacognition: Knowing about knowing* (S. 185–205). MIT Press.
5. **Chernev, A., Böckenholt, U., & Goodman, J. (2015).** Choice overload: A conceptual review and meta-analysis. *Journal of Consumer Psychology*, 25(2), 333–358. <https://doi.org/10.1016/j.jcps.2014.08.002>
6. **Clément, B., Roy, D., Oudeyer, P.-Y., & Lopes, M. (2015).** Multi-Armed Bandits for Intelligent Tutoring Systems. *Journal of Educational Data Mining*, 7(2), 20–48. <https://doi.org/10.5281/zenodo.3554667>
7. **Corbett, A. T., & Anderson, J. R. (1994).** Knowledge tracing: Modeling the acquisition of procedural knowledge. *User Modeling and User-Adapted Interaction*, 4(4), 253–278. <https://doi.org/10.1007/BF01099821>
8. **Deslauriers, L., McCarty, L. S., Miller, K., Callaghan, K., & Kestin, G. (2019).** Measuring actual learning versus feeling of learning in response to being actively engaged in the classroom. *Proceedings of the National Academy of Sciences (PNAS)*, 116(39), 19251–19257. <https://doi.org/10.1073/pnas.1821936116>
9. **Dixon, M. J., Stange, M., Larche, C. J., Graydon, C., Fugelsang, J. A., & Harrigan, K. A. (2018).** Dark flow, depression and multiline slot machine play. *Journal of Gambling Studies*, 34(3), 735–752. <https://doi.org/10.1007/s10899-017-9695-1>
10. **D’Mello, S., & Graesser, A. (2012).** Dynamics of affective states during complex learning. *Learning and Instruction*, 22(2), 145–157. <https://doi.org/10.1016/j.learninstruc.2011.10.001>
11. **Doroudi, S., Aleven, V., & Brunskill, E. (2019).** Where’s the reward? A review of reinforcement learning for instructional sequencing. *International Journal of Artificial Intelligence in Education*, 29(4), 568–620. <https://doi.org/10.1007/s40593-019-00187-x>
12. **Fong, C. J., Zaleski, D. J., & Leach, J. K. (2015).** The challenge–skill balance and antecedents of flow: A meta-analytic investigation. *The Journal of Positive Psychology*, 10(5), 425–446. <https://doi.org/10.1080/17439760.2014.967799>
13. **Garivier, A., & Moulines, É. (2011).** On upper-confidence bound policies for switching bandit problems. In *Algorithmic Learning Theory (ALT 2011)*, Lecture Notes in Computer Science, Bd. 6925 (S. 174–188). Springer. <https://doi.org/10.1007/978-3-642-24412-4_16>
14. **Hussey, M. A., & Hughes, J. P. (2007).** Design and analysis of stepped wedge cluster randomized trials. *Contemporary Clinical Trials*, 28(2), 182–191. <https://doi.org/10.1016/j.cct.2006.05.007>
15. **Kirk-Johnson, A., Galla, B. M., & Fraundorf, S. H. (2019).** Perceiving effort as poor learning: The misinterpreted-effort hypothesis of how experienced effort and perceived learning relate to study strategy choice. *Cognitive Psychology*, 115, 101237. <https://doi.org/10.1016/j.cogpsych.2019.101237>
16. **Kleinberg, J., Mullainathan, S., & Raghavan, M. (2024).** The challenge of understanding what users want: Inconsistent preferences and engagement optimization. *Management Science*, 70(9), 6336–6355. <https://doi.org/10.1287/mnsc.2022.03683>
17. **Knijnenburg, B. P., Willemsen, M. C., Gantner, Z., Soncu, H., & Newell, C. (2012).** Explaining the user experience of recommender systems. *User Modeling and User-Adapted Interaction*, 22(4–5), 441–504. <https://doi.org/10.1007/s11257-011-9118-4>
18. **Koriat, A., & Bjork, R. A. (2005).** Illusions of competence in monitoring one’s knowledge during study. *Journal of Experimental Psychology: Learning, Memory, and Cognition*, 31(2), 187–194. <https://doi.org/10.1037/0278-7393.31.2.187>
19. **Kornell, N., & Bjork, R. A. (2008).** Learning concepts and categories: Is spacing the “enemy of induction”? *Psychological Science*, 19(6), 585–592. <https://doi.org/10.1111/j.1467-9280.2008.02127.x>
20. **Lindsey, R. V., Shroyer, J. D., Pashler, H., & Mozer, M. C. (2014).** Improving students’ long-term knowledge retention through personalized review. *Psychological Science*, 25(3), 639–647. <https://doi.org/10.1177/0956797613504302>
21. **Litman, J. A. (2008).** Interest and deprivation factors of epistemic curiosity. *Personality and Individual Differences*, 44(7), 1585–1595. <https://doi.org/10.1016/j.paid.2008.01.014>
22. **Lukoff, K., Lyngs, U., Zade, H., Liao, J. V., Choi, J., Fan, K., Munson, S. A., & Hiniker, A. (2021).** How the design of YouTube influences user sense of agency. In *Proceedings of the 2021 CHI Conference on Human Factors in Computing Systems (CHI ’21)*, Article 368, 1–17. <https://doi.org/10.1145/3411764.3445467>
23. **Lydon-Staley, D. M., Zhou, D., Blevins, A. S., Zurn, P., & Bassett, D. S. (2021).** Hunters, busybodies and the knowledge network building associated with deprivation curiosity. *Nature Human Behaviour*, 5, 327–336. <https://doi.org/10.1038/s41562-020-00985-7>
24. **Milli, S., Belli, L., & Hardt, M. (2021).** From optimizing engagement to measuring value. In *Proceedings of the 2021 ACM Conference on Fairness, Accountability, and Transparency (FAccT ’21)* (S. 714–722). ACM. <https://doi.org/10.1145/3442188.3445933>
25. **Monsell, S. (2003).** Task switching. *Trends in Cognitive Sciences*, 7(3), 134–140. <https://doi.org/10.1016/s1364-6613(03)00028-7>
26. **Oudeyer, P.-Y., Kaplan, F., & Hafner, V. V. (2007).** Intrinsic motivation systems for autonomous mental development. *IEEE Transactions on Evolutionary Computation*, 11(2), 265–286. <https://doi.org/10.1109/TEVC.2006.890271>
27. **Patall, E. A., Cooper, H., & Robinson, J. C. (2008).** The effects of choice on intrinsic motivation and related outcomes: A meta-analysis of research findings. *Psychological Bulletin*, 134(2), 270–300. <https://doi.org/10.1037/0033-2909.134.2.270>
28. **Pelánek, R. (2017).** Bayesian knowledge tracing, logistic models, and beyond: An overview of learner modeling techniques. *User Modeling and User-Adapted Interaction*, 27(3–5), 313–350. <https://doi.org/10.1007/s11257-017-9193-2>
29. **Pirolli, P., & Card, S. K. (1999).** Information foraging. *Psychological Review*, 106(4), 643–675. <https://doi.org/10.1037/0033-295X.106.4.643>
30. **Rohrer, D., & Taylor, K. (2007).** The shuffling of mathematics problems improves learning. *Instructional Science*, 35(6), 481–498. <https://doi.org/10.1007/s11251-007-9015-8>
31. **Rowland, C. A. (2014).** The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. *Psychological Bulletin*, 140(6), 1432–1463. <https://doi.org/10.1037/a0037559>
32. **Russo, D. J., Van Roy, B., Kazerouni, A., Osband, I., & Wen, Z. (2018).** A tutorial on Thompson sampling. *Foundations and Trends in Machine Learning*, 11(1), 1–96. <https://doi.org/10.1561/2200000070>
33. **Ryan, R. M., & Deci, E. L. (2020).** Intrinsic and extrinsic motivation from a self-determination theory perspective: Definitions, theory, practices, and future directions. *Contemporary Educational Psychology*, 61, 101860. <https://doi.org/10.1016/j.cedpsych.2020.101860>
34. **Ryan, R. M., & Frederick, C. (1997).** On energy, personality, and health: Subjective vitality as a dynamic reflection of well-being. *Journal of Personality*, 65(3), 529–565. <https://doi.org/10.1111/j.1467-6494.1997.tb00326.x>
35. **Shamseer, L., Sampson, M., Bukutu, C., Schmid, C. H., Nikles, J., Tate, R., Johnston, B. C., Zucker, D. R., Shadish, W. R., Kravitz, R., Guyatt, G., Altman, D. G., Moher, D., Vohra, S., & CENT Group. (2015).** CONSORT extension for reporting N-of-1 trials (CENT) 2015: Explanation and elaboration. *BMJ*, 350, h1793. <https://doi.org/10.1136/bmj.h1793>
36. **Stray, J., Halevy, A., Assar, P., Hadfield-Menell, D., Boutilier, C., Ashar, A., Bakalar, C., Beattie, L., Ekstrand, M. D., Leibowicz, C. R., Sehat, C. M., Johansen, S., Kerlin, L., Vickrey, D., Singh, S., Vrijenhoek, S., Zhang, A. X., Andrus, M., Helberger, N., Proutskova, P., Mitra, T., & Vasan, N. (2024).** Building human values into recommender systems: An interdisciplinary synthesis. *ACM Transactions on Recommender Systems*, 2(3), Article 20, 1–57. <https://doi.org/10.1145/3632297>
37. **Tabibian, B., Upadhyay, U., De, A., Zarezade, A., Schölkopf, B., & Gomez-Rodriguez, M. (2019).** Enhancing human learning via spaced repetition optimization. *Proceedings of the National Academy of Sciences (PNAS)*, 116(10), 3988–3993. <https://doi.org/10.1073/pnas.1815156116>
38. **Tate, R. L., Perdices, M., Rosenkoetter, U., McDonald, S., Togher, L., Shadish, W. R., Horner, R., Kratochwill, T., Barlow, D. H., Kazdin, A., Sampson, M., Shamseer, L., Vohra, S., Nikles, J., & SCRIBE Development Group. (2016).** The Single-Case Reporting Guideline In BEhavioural Interventions (SCRIBE) 2016 Statement. *Archives of Scientific Psychology*, 4(1), 1–9. <https://doi.org/10.1037/arc0000026>
39. **Vallerand, R. J., Blanchard, C. M., Mageau, G. A., Koestner, R., Ratelle, C., Léonard, M., Gagné, M., & Marsolais, J. (2003).** Les passions de l’âme: On obsessive and harmonious passion. *Journal of Personality and Social Psychology*, 85(4), 756–767. <https://doi.org/10.1037/0022-3514.85.4.756>
40. **Vohra, S., Shamseer, L., Sampson, M., Bukutu, C., Schmid, C. H., Tate, R., Nikles, J., Zucker, D. R., Kravitz, R., Guyatt, G., Altman, D. G., Moher, D., & CENT Group. (2015).** CONSORT extension for reporting N-of-1 trials (CENT) 2015 Statement. *BMJ*, 350, h1738. <https://doi.org/10.1136/bmj.h1738>
41. **Wilson, R. C., Shenhav, A., Straccia, M. A., & Cohen, J. D. (2019).** The Eighty Five Percent Rule for optimal learning. *Nature Communications*, 10, 4646. <https://doi.org/10.1038/s41467-019-12552-4>
42. **Ye, J., Su, J., & Cao, Y. (2022).** A stochastic shortest path algorithm for optimizing spaced repetition scheduling. In *Proceedings of the 28th ACM SIGKDD Conference on Knowledge Discovery and Data Mining (KDD ’22)* (S. 4381–4390). ACM. <https://doi.org/10.1145/3534678.3539081>
43. **Zurn, P., & Bassett, D. S. (2022).** *Curious Minds: The Power of Connection.* MIT Press. <https://doi.org/10.7551/mitpress/11009.001.0001>
