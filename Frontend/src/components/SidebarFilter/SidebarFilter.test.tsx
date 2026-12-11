import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import SidebarFilter from "./index";

// Smoke test: the section header is a real button (Enter/Space work natively) wired to its list.
// No DOM environment is installed (vitest runs in node), so the states are checked via defaultOpen.

const props = { title: "Aantal kinderen", filters: [{ name: "Eén", amount: 2 }], selected: [], onToggle: () => {} };
const attr = (html: string, name: string) => [...html.matchAll(new RegExp(`${name}="([^"]*)"`, "g"))].map((m) => m[1]);

describe("SidebarFilter", () => {
  it("closed: a button with aria-expanded=false controlling the inert option list", () => {
    const html = renderToStaticMarkup(<SidebarFilter {...props} />);
    expect(html).toMatch(/<button type="button"[^>]*aria-expanded="false"/);
    const [controls] = attr(html, "aria-controls");
    expect(html).toMatch(new RegExp(`id="${controls}"[^>]*inert=""`));
    expect(html).not.toContain("<label");
    expect(html).not.toContain("<input");
  });

  it("open: aria-expanded=true and the list is reachable", () => {
    const html = renderToStaticMarkup(<SidebarFilter {...props} defaultOpen />);
    expect(html).toContain('aria-expanded="true"');
    expect(html).not.toContain("inert");
  });

  it("two sections with the same title get unique ids", () => {
    const html = renderToStaticMarkup(<><SidebarFilter {...props} /><SidebarFilter {...props} /></>);
    const ids = attr(html, "aria-controls");
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
  });
});
