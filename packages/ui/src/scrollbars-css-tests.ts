// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Guard for `src/styles/scrollbars.css` (spec: brand-theme, Scrollbars). jsdom does not draw
 * scrollbars, so this checks the rules that keep the look working: in Chromium a standard scrollbar
 * property turns the `::-webkit-scrollbar` styles off, so the two blocks must never overlap.
 */

const read = (path: string) =>
  readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    "",
  );

const index = read("./styles/index.css");
const css = read("./styles/scrollbars.css");

/** The content of the first `{ … }` block that follows `start`, with its nested blocks. */
function block(source: string, start: string): string {
  const from = source.indexOf(start);
  if (from < 0) throw new Error(`"${start}" not found`);
  const open = source.indexOf("{", from);
  let depth = 0;
  for (let position = open; position < source.length; position++) {
    if (source[position] === "{") depth++;
    if (source[position] === "}") depth--;
    if (depth === 0) return source.slice(open + 1, position);
  }
  throw new Error(`"${start}" is not closed`);
}

const styled = block(css, "@supports selector(::-webkit-scrollbar)");
const standard = block(css, "@supports not selector(::-webkit-scrollbar)");
const standardValues = (source: string) =>
  [...source.matchAll(/scrollbar-(?:width|color):\s*([^;]+);/g)].map((match) => match[1]);

describe("scrollbars.css", () => {
  it("is part of the package stylesheet", () => {
    expect(index).toContain('@import "./scrollbars.css";');
  });

  it("leaves forced-colors mode to the system", () => {
    const outside = css.replace(block(css, "@media not (forced-colors: active)"), "");
    expect(outside).not.toMatch(/scrollbar/);
  });

  it("sets no standard property where the parts are styled, only resets to auto", () => {
    expect(block(styled, "@layer base")).not.toMatch(/scrollbar-(?:width|color):/);
    expect(new Set(standardValues(styled))).toEqual(new Set(["auto"]));
  });

  it("uses the thin standard scrollbar in the other browsers", () => {
    expect(standardValues(block(standard, "@layer base"))).toEqual([
      "thin",
      "var(--primary) transparent",
    ]);
    expect(standard).not.toContain("::-webkit-scrollbar");
  });

  it("keeps the global rules easy to override: base layer and no specificity", () => {
    const selectors = [...block(styled, "@layer base").matchAll(/([^{};]+)\{/g)].flatMap((match) =>
      (match[1] as string).split(/,(?![^(]*\))/).map((selector) => selector.trim()),
    );
    expect(selectors.length).toBeGreaterThan(5);
    for (const selector of selectors) expect(selector).toMatch(/^:where\(\*\)::-webkit-scrollbar/);
  });

  it.each([
    "vertical:decrement",
    "vertical:increment",
    "horizontal:decrement",
    "horizontal:increment",
  ])("draws the %s arrow with the primary color", (direction) => {
    expect(block(styled, `::-webkit-scrollbar-button:single-button:${direction}`)).toContain(
      "var(--primary)",
    );
  });

  it.each(["code-block-content", "message-scroller-viewport"])(
    "keeps the edge fade of %s off its scrollbar",
    (slot) => {
      const rules = [...styled.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
      const fade = rules.find(
        ([, selector, body]) =>
          (selector as string).includes(`[data-slot="${slot}"]`) &&
          (body as string).includes("mask-image"),
      );
      expect(fade?.[2]).toContain("var(--scroll-fade-mask");
      expect(fade?.[2]).toMatch(/mask-composite:\s*add;/);
    },
  );

  it("only names shadcn parts and classes that exist", () => {
    const folder = fileURLToPath(new URL("./shadcn/ui/", import.meta.url));
    const shadcn = readdirSync(folder)
      .map((file) => readFileSync(`${folder}${file}`, "utf8"))
      .join("\n");
    const slots = [...css.matchAll(/data-slot="([^"]+)"/g)].map((match) => match[1] as string);
    expect(new Set(slots)).toEqual(
      new Set([
        "code-block-content",
        "message-scroller-viewport",
        "scroll-area-scrollbar",
        "scroll-area-thumb",
      ]),
    );
    for (const slot of slots) expect(shadcn).toContain(`data-slot="${slot}"`);
    expect(css).toContain(".scrollbar-thin");
    expect(shadcn).toMatch(/\bscrollbar-thin\b/);
    expect(shadcn).toMatch(/\bdata-autoscrolling:/);
  });
});

describe("components", () => {
  it("the app layout sidebar does not ask for the browser's scrollbar", () => {
    const classes = read("./components/app-layout/utils/app-layout-classes.ts");
    expect(classes).not.toMatch(/scrollbar-width:(?!none)|scrollbar-color|scrollbar-thin/);
  });
});
