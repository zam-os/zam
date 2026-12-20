import { afterEach, describe, expect, it, vi } from "vitest";
import {
  type AcademyImportRow,
  academyImportAction,
  academyPreviewLabel,
  completeAcademyImportRow,
} from "../../mobile/src/academy-import-view.js";
import { setLocale } from "../../mobile/src/i18n.js";
import { academyDom } from "../helpers/academy-dom.js";

afterEach(() => {
  setLocale("de");
  vi.unstubAllGlobals();
});

describe("Mobile Academy preview label", () => {
  it.each([
    ["de", "Vorschau · noch nicht von einer Lehrkraft geprüft"],
    ["en", "Preview · not yet reviewed by a teacher"],
  ] as const)("says what is missing in %s", (locale, text) => {
    vi.stubGlobal("document", academyDom().document);
    setLocale(locale);
    const label = academyPreviewLabel();
    expect(label.className).toBe("academy-preview-label");
    expect(label.textContent).toBe(text);
  });
});

function row(held: boolean): AcademyImportRow {
  return {
    action: { textContent: "", disabled: false } as HTMLButtonElement,
    meta: { textContent: "26 cards · version 2026.9.1" } as HTMLElement,
    items: 26,
    held,
  };
}

describe("Mobile Academy completion", () => {
  it("offers a local collection only for held packages without a newer version", () => {
    setLocale("de");
    const item = {
      held: true,
      newer: false,
      newItems: 3,
      version: "2026.12.1",
    };
    expect(academyImportAction(item)).toEqual({
      kind: "collect",
      label: "Neue Karten holen · 3 offen",
    });
    expect(academyImportAction({ ...item, newer: true }).kind).toBe("update");
    expect(academyImportAction({ ...item, held: false }).kind).toBe("take");
    expect(academyImportAction({ ...item, newItems: 0 }).kind).toBe("taken");
    const view = { ...row(true), collect: true };
    for (const remaining of [2, 1]) {
      completeAcademyImportRow(view, {
        version: item.version,
        name: "UML",
        cardsCreated: 1,
        newItems: remaining,
      });
      expect(view.action.textContent).toBe(
        `Neue Karten holen · ${remaining} offen`,
      );
      expect(view.action.disabled).toBe(false);
    }
    const message = completeAcademyImportRow(view, {
      version: item.version,
      name: "UML",
      cardsCreated: 1,
      newItems: 0,
    });
    expect(view.action.textContent).toBe("Aufgenommen");
    expect(view.action.disabled).toBe(true);
    expect(message).toBe("UML · 1 Karte hinzugefügt.");
  });

  it.each(["de", "en"] as const)(
    "labels an update with the saved version in %s",
    (locale) => {
      setLocale(locale);
      const view = row(true);
      const status = completeAcademyImportRow(view, {
        version: "2026.10.2",
        name: "UML",
        cardsCreated: 1,
      });
      expect(view.action.disabled).toBe(true);
      expect(view.action.textContent).toBe(
        locale === "de" ? "Aktualisiert auf 2026.10.2" : "Updated to 2026.10.2",
      );
      expect(view.meta.textContent).toContain("26");
      expect(view.meta.textContent).toContain("2026.10.2");
      expect(view.meta.textContent).not.toContain("2026.9.1");
      expect(status).toContain("UML");
      expect(status).toContain("2026.10.2");
      expect(status).toContain("1");
    },
  );

  it("keeps first-time enrolment labelled as taken", () => {
    const view = row(false);
    expect(
      completeAcademyImportRow(view, {
        version: "2026.10.1",
        name: "UML",
        cardsCreated: 26,
      }),
    ).toBe("UML: 26 Karten hinzugefügt.");
    expect(view.action.textContent).toBe("Aufgenommen");
    expect(view.meta.textContent).toBe("26 Karten · Version 2026.10.1");
  });
});
