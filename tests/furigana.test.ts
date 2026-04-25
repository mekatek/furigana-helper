import { readFileSync } from "fs";
import { resolve } from "path";
import { describe, it, expect, beforeAll } from "vitest";
import { addFuriganaRomaji, renderFuriganaHtml, initTokenizerSync } from "../src/index";
import type { FuriganaToken } from "../src/types";

// ---- renderFuriganaHtml (pure function, no WASM needed) ----

describe("renderFuriganaHtml", () => {
  const sampleTokens: FuriganaToken[] = [
    { japanese: "漢字", furigana: "かんじ", romaji: "kanji", index: 0 },
    { japanese: "を", romaji: "wo", index: 1 },
    { japanese: "読", furigana: "よ", romaji: "yo", index: 2 },
    { japanese: "む", romaji: "mu", index: 3 },
  ];

  it("renders plain ruby HTML by default", () => {
    const html = renderFuriganaHtml(sampleTokens);
    expect(html).toContain("<ruby>漢字<rt>かんじ</rt></ruby>");
    expect(html).toContain("を");
    expect(html).toContain("<ruby>読<rt>よ</rt></ruby>");
    expect(html).toContain("む");
    expect(html).not.toContain("clickable-word");
    expect(html).not.toContain("<span");
  });

  it("renders clickable spans when clickable: true", () => {
    const html = renderFuriganaHtml(sampleTokens, { clickable: true });
    expect(html).toContain('class="clickable-word"');
    expect(html).toContain('data-word="漢字"');
    expect(html).toContain('data-reading="かんじ"');
    expect(html).toContain('data-index="0"');
  });

  it("uses custom className", () => {
    const html = renderFuriganaHtml(sampleTokens, {
      clickable: true,
      className: "my-word",
    });
    expect(html).toContain('class="my-word"');
    expect(html).not.toContain("clickable-word");
  });

  it("omits data-reading for tokens without furigana", () => {
    const html = renderFuriganaHtml(sampleTokens, { clickable: true });
    const woSpanMatch = html.match(/<span[^>]*data-word="を"[^>]*>/);
    expect(woSpanMatch).toBeTruthy();
    expect(woSpanMatch![0]).not.toContain("data-reading");
  });

  it("handles empty token array", () => {
    expect(renderFuriganaHtml([])).toBe("");
  });

  it("falls back to array index when token.index is undefined", () => {
    const tokens: FuriganaToken[] = [
      { japanese: "猫", furigana: "ねこ", romaji: "neko" },
    ];
    const html = renderFuriganaHtml(tokens, { clickable: true });
    expect(html).toContain('data-index="0"');
  });
});

// ---- addFuriganaRomaji (integration — requires WASM) ----

describe("addFuriganaRomaji (integration)", () => {
  beforeAll(() => {
    const wasmPath = resolve(
      "node_modules/lindera-wasm-web-ipadic/lindera_wasm_bg.wasm"
    );
    const wasmBuffer = readFileSync(wasmPath);
    initTokenizerSync(wasmBuffer);
  });

  it("generates ruby tags for kanji", async () => {
    const result = await addFuriganaRomaji("漢字");
    expect(result.furigana).toContain("<ruby>");
    expect(result.furigana).toContain("<rt>");
    expect(result.furigana).toContain("漢字");
    expect(result.romaji).toBeTruthy();
  });

  it("returns tokens array", async () => {
    const result = await addFuriganaRomaji("東京");
    expect(result.tokens).toBeDefined();
    expect(result.tokens!.length).toBeGreaterThan(0);
    expect(result.tokens![0].japanese).toBeTruthy();
    expect(result.tokens![0].romaji).toBeTruthy();
  });

  it("passes through numbers without ruby tags", async () => {
    const result = await addFuriganaRomaji("123");
    expect(result.furigana).toBe("123");
    expect(result.romaji).toBe("123");
  });

  it("handles pure hiragana", async () => {
    const result = await addFuriganaRomaji("ありがとう");
    // Lindera provides katakana readings even for hiragana words,
    // so ruby tags may still be generated (reading != surface).
    // The key assertion is that romaji is produced.
    expect(result.romaji).toBeTruthy();
    expect(result.furigana).toContain("ありがとう");
  });

  it("handles empty string", async () => {
    const result = await addFuriganaRomaji("");
    expect(result.furigana).toBe("");
    expect(result.romaji).toBe("");
  });

  it("handles mixed kanji and kana", async () => {
    const result = await addFuriganaRomaji("今日は良い天気です");
    expect(result.furigana).toContain("<ruby>");
    expect(result.tokens).toBeDefined();
    expect(result.tokens!.length).toBeGreaterThan(1);
  });

  it("produces furigana readings in hiragana", async () => {
    const result = await addFuriganaRomaji("漢字");
    // The reading should be in hiragana, not katakana
    expect(result.furigana).toMatch(/[\u3040-\u309F]/); // hiragana range
  });

  it("renderFuriganaHtml works with real tokens", async () => {
    const result = await addFuriganaRomaji("漢字を読む");
    const html = renderFuriganaHtml(result.tokens!, { clickable: true });
    expect(html).toContain('class="clickable-word"');
    expect(html).toContain("<ruby>");
    expect(html).toContain("data-word");
  });
});
