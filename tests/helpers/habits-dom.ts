import { AcademyElement } from "./academy-dom.js";

/** What the painter needs of a browser, and no more. */
export class PageElement extends AcademyElement {
  static focused: PageElement | null = null;
  hidden = false;
  checked = false;
  href = "";
  hreflang = "";
  maxLength = 0;
  scrolled = 0;
  override focus(): void {
    PageElement.focused = this;
  }
  /** As in a browser, what leaves the page loses the focus. */
  override remove(): void {
    if (this.contains(PageElement.focused)) PageElement.focused = null;
    super.remove();
  }
  scrollIntoView(): void {
    this.scrolled++;
  }
  contains(other: AcademyElement | null): boolean {
    for (let node = other; node; node = node.parentElement) {
      if (node === this) return true;
    }
    return false;
  }
  querySelectorAll(): PageElement[] {
    return (this.all("input") as PageElement[]).filter((box) => box.checked);
  }
  attribute(name: string): string | undefined {
    return this.attributes.get(name);
  }
  /** The text a learner sees. */
  words(): string {
    if (this.hidden) return "";
    return [
      this.textContent,
      ...this.children.map((c) => (c as PageElement).words()),
    ]
      .filter(Boolean)
      .join(" | ");
  }
}
