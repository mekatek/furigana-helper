import * as wanakana from "wanakana";
import { getTokenizer } from "./tokenizer";
import type { FuriganaResult, FuriganaToken, RenderOptions } from "./types";

/**
 * Generate furigana (ruby annotations) and romaji for Japanese text.
 *
 * Uses lindera WASM for morphological analysis to produce accurate
 * word-level readings. Falls back to wanakana phonetic conversion
 * if the WASM tokenizer fails.
 *
 * @param japaneseText - The Japanese text to annotate
 * @returns HTML with `<ruby>` tags, romaji string, and token-level data
 *
 * @example
 * ```ts
 * const result = await addFuriganaRomaji("今日は良い天気です");
 * console.log(result.furigana);
 * // <ruby>今日<rt>きょう</rt></ruby>は<ruby>良<rt>よ</rt></ruby>い<ruby>天気<rt>てんき</rt></ruby>です
 * console.log(result.romaji);
 * // kyou ha yoi tenki desu
 * ```
 */
export async function addFuriganaRomaji(japaneseText: string): Promise<FuriganaResult> {
  try {
    const tokenizer = await getTokenizer();
    const tokens = tokenizer.tokenize(japaneseText);

    let furiganaHtml = "";
    const romajiParts: string[] = [];
    const tokenData: FuriganaToken[] = [];

    for (const token of tokens) {
      const surface: string = token.surface;
      const reading: string | undefined = token.reading;
      const isNumber = /^[0-9]+$/.test(surface);

      if (reading && reading !== "*" && reading !== surface && !isNumber) {
        const hiraganaReading = wanakana.toHiragana(reading);
        furiganaHtml += `<ruby>${surface}<rt>${hiraganaReading}</rt></ruby>`;
        const tokenRomaji = wanakana.toRomaji(reading);
        if (tokenRomaji && tokenRomaji.trim()) {
          romajiParts.push(tokenRomaji);
          tokenData.push({
            japanese: surface,
            furigana: hiraganaReading,
            romaji: tokenRomaji,
          });
        }
      } else {
        furiganaHtml += surface;

        if (isNumber) {
          romajiParts.push(surface);
          tokenData.push({
            japanese: surface,
            romaji: surface,
          });
        } else {
          const tokenRomaji = wanakana.toRomaji(surface);
          if (tokenRomaji.match(/^[a-zA-Z]+$/)) {
            romajiParts.push(tokenRomaji);
            tokenData.push({
              japanese: surface,
              romaji: tokenRomaji,
            });
          } else if (romajiParts.length > 0 && !tokenRomaji.match(/^\s*$/)) {
            romajiParts[romajiParts.length - 1] += tokenRomaji;
            if (tokenData.length > 0) {
              tokenData[tokenData.length - 1].romaji += tokenRomaji;
            }
          }
        }
      }
    }

    return {
      furigana: furiganaHtml,
      romaji: romajiParts.join(" "),
      tokens: tokenData,
    };
  } catch (error) {
    console.error("Furigana generation error:", error);
    return {
      furigana: japaneseText,
      romaji: wanakana.toRomaji(japaneseText),
    };
  }
}

/**
 * Render an array of `FuriganaToken` objects into an HTML string.
 *
 * With `clickable: true`, each token is wrapped in a `<span>` with
 * `data-word`, `data-reading`, and `data-index` attributes for
 * implementing word-level click handlers (e.g. dictionary lookup).
 *
 * @param tokens - Token array from `addFuriganaRomaji().tokens`
 * @param options - Rendering options
 * @returns HTML string
 *
 * @example
 * ```ts
 * const result = await addFuriganaRomaji("漢字");
 * const html = renderFuriganaHtml(result.tokens!, { clickable: true });
 * // <span class="clickable-word" data-word="漢字" data-reading="かんじ" data-index="0">
 * //   <ruby>漢字<rt>かんじ</rt></ruby>
 * // </span>
 * ```
 */
export function renderFuriganaHtml(
  tokens: FuriganaToken[],
  options: RenderOptions = {}
): string {
  const { clickable = false, className = "clickable-word" } = options;
  let html = "";

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    let tokenHtml: string;

    if (token.furigana) {
      tokenHtml = `<ruby>${token.japanese}<rt>${token.furigana}</rt></ruby>`;
    } else {
      tokenHtml = token.japanese;
    }

    if (clickable) {
      const dataAttrs = [
        `data-word="${token.japanese}"`,
        token.furigana ? `data-reading="${token.furigana}"` : "",
        `data-index="${token.index ?? i}"`,
      ]
        .filter(Boolean)
        .join(" ");

      html += `<span class="${className}" ${dataAttrs}>${tokenHtml}</span>`;
    } else {
      html += tokenHtml;
    }
  }

  return html;
}
