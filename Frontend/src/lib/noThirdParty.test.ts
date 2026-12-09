/// <reference types="node" />
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// Smoke test for the privacy statement's promise: the frontend loads nothing
// from third parties (no Google Fonts, no image CDNs, no trackers), so it needs
// no cookie banner. A new external URL in the source fails this test; if it is
// really needed, add the host below AND update the privacy page.
const ALLOWED_HOSTS = new Set([
  "www.w3.org", // SVG/XML namespaces, never fetched
  "www.gegevensbeschermingsautoriteit.be", // plain link on the privacy page, never fetched
]);

const root = join(import.meta.dirname, "..", "..");
const SCANNED = /\.(css|ts|tsx|html)$/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return SCANNED.test(name) && !name.includes(".test.") ? [path] : [];
  });
}

describe("no third-party requests", () => {
  it("source and index.html only reference allowed hosts", () => {
    const found: string[] = [];
    for (const file of [...files(join(root, "src")), join(root, "index.html")]) {
      const text = readFileSync(file, "utf-8");
      for (const [, host] of text.matchAll(/(?:https?:)?\/\/([a-z0-9.-]+\.[a-z]{2,})/gi)) {
        if (!ALLOWED_HOSTS.has(host.toLowerCase())) {
          found.push(`${relative(root, file)}: ${host}`);
        }
      }
    }
    expect(found).toEqual([]);
  });
});
