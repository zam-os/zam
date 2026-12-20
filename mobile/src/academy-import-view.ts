import { t, tf } from "./i18n.js";

export interface AcademyImportRow {
  action: HTMLButtonElement;
  meta: HTMLElement;
  held: boolean;
  items: number;
  collect?: boolean;
}

export function academyImportAction(item: {
  held: boolean;
  newer: boolean;
  newItems: number;
  version: string;
}) {
  if (!item.held) return { kind: "take", label: t("academy_take") };
  if (item.newer) {
    return { kind: "update", label: tf("academy_update_to", { version: item.version }) };
  }
  if (item.newItems > 0) {
    return { kind: "collect", label: tf("academy_collect_remaining", { count: item.newItems }) };
  }
  return { kind: "taken", label: t("academy_taken") };
}

/** „Vorschau · …“ on a cell whose content no teacher has reviewed yet. */
export function academyPreviewLabel(): HTMLElement {
  const label = document.createElement("p");
  label.className = "academy-preview-label";
  label.textContent = t("academy_preview");
  return label;
}

/** Update the existing row from the saved version, without refetching the catalog. */
export function completeAcademyImportRow(
  row: AcademyImportRow,
  result: { version: string; name: string; cardsCreated: number; newItems?: number },
): string {
  row.meta.textContent = tf("academy_row_meta", {
    items: row.items,
    version: result.version,
  });
  const remaining = result.newItems ?? 0;
  row.action.disabled = remaining === 0;
  const updated = row.held && !row.collect;
  row.action.textContent = remaining > 0
    ? tf("academy_collect_remaining", { count: remaining })
    : updated
      ? tf("academy_updated", { version: result.version })
      : t("academy_taken");
  return updated
    ? tf(result.cardsCreated === 1 ? "academy_updated_result_one" : "academy_updated_result", {
        name: result.name,
        version: result.version,
        count: result.cardsCreated,
      })
    : tf(result.cardsCreated === 1 ? "academy_taken_result_one" : "academy_taken_result", {
        name: result.name,
        count: result.cardsCreated,
      });
}
