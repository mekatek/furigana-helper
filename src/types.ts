/** Result of furigana/romaji generation for a Japanese text string. */
export interface FuriganaResult {
  /** HTML string with `<ruby>` tags for furigana display */
  furigana: string;
  /** Space-separated romaji transliteration */
  romaji: string;
  /** Token-level breakdown for word-by-word rendering */
  tokens?: FuriganaToken[];
}

/** A single morphological token with its readings. */
export interface FuriganaToken {
  /** The original Japanese surface form */
  japanese: string;
  /** Hiragana reading (present when the token contains kanji) */
  furigana?: string;
  /** Romaji transliteration */
  romaji: string;
  /** Token index for click/interaction handling */
  index?: number;
}

/** @deprecated Use `FuriganaResult` instead. */
export type FuriganaRomaji = FuriganaResult;

/** Options for `renderFuriganaHtml`. */
export interface RenderOptions {
  /** Wrap tokens in clickable `<span>` elements with data attributes. Default: `false` */
  clickable?: boolean;
  /** CSS class name for clickable spans. Default: `"clickable-word"` */
  className?: string;
}
