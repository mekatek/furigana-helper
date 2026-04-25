# @mekatek/furigana

Japanese furigana and romaji generation using WASM morphological analysis.

Takes Japanese text, tokenizes it with [lindera](https://github.com/lindera/lindera-wasm) (IPADIC dictionary), and produces HTML with `<ruby>` annotations plus romaji transliteration.

## Install

```bash
npm install @mekatek/furigana lindera-wasm-web-ipadic
```

`lindera-wasm-web-ipadic` is a peer dependency (13MB WASM + dictionary). You install it alongside this package.

## Usage

```ts
import { addFuriganaRomaji } from "@mekatek/furigana";

const result = await addFuriganaRomaji("今日は良い天気です");

result.furigana;
// <ruby>今日<rt>きょう</rt></ruby>は<ruby>良<rt>よ</rt></ruby>い<ruby>天気<rt>てんき</rt></ruby>です

result.romaji;
// kyou ha yoi tenki desu

result.tokens;
// [{ japanese: "今日", furigana: "きょう", romaji: "kyou" }, ...]
```

### Clickable words

Use `renderFuriganaHtml` to wrap tokens in `<span>` elements with data attributes for dictionary lookup or click handlers:

```ts
import { addFuriganaRomaji, renderFuriganaHtml } from "@mekatek/furigana";

const result = await addFuriganaRomaji("漢字を読む");
const html = renderFuriganaHtml(result.tokens!, { clickable: true });
// <span class="clickable-word" data-word="漢字" data-reading="かんじ" data-index="0">
//   <ruby>漢字<rt>かんじ</rt></ruby>
// </span>...
```

Options:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `clickable` | `boolean` | `false` | Wrap tokens in clickable spans |
| `className` | `string` | `"clickable-word"` | CSS class for clickable spans |

### Using tokens directly (React, Vue, etc.)

The `tokens` array gives you structured data to build your own components:

```tsx
const result = await addFuriganaRomaji("東京タワー");

result.tokens?.map((token, i) => (
  <ruby key={i}>
    {token.japanese}
    {token.furigana && <rt>{token.furigana}</rt>}
  </ruby>
));
```

## API

### `addFuriganaRomaji(text: string): Promise<FuriganaResult>`

Main function. Tokenizes Japanese text and returns furigana HTML, romaji, and token data.

The WASM tokenizer is lazily initialized on first call and cached for subsequent calls.

Falls back to [wanakana](https://github.com/WaniKani/WanaKana) phonetic conversion if the WASM tokenizer fails to load.

### `renderFuriganaHtml(tokens: FuriganaToken[], options?: RenderOptions): string`

Renders a token array into an HTML string. Optionally wraps tokens in clickable spans with data attributes.

### `resetTokenizer(): void`

Clears the cached WASM tokenizer. Primarily useful for testing.

## Types

```ts
interface FuriganaResult {
  furigana: string;          // HTML with <ruby> tags
  romaji: string;            // Space-separated romaji
  tokens?: FuriganaToken[];  // Token-level data
}

interface FuriganaToken {
  japanese: string;          // Surface form
  furigana?: string;         // Hiragana reading (if kanji)
  romaji: string;            // Romaji reading
  index?: number;            // Token index
}
```

## Bundler Configuration

The `lindera-wasm-web-ipadic` peer dependency loads a WASM binary at runtime. Most bundlers need to be told not to pre-bundle it.

### Vite

```ts
// vite.config.ts
export default defineConfig({
  optimizeDeps: {
    exclude: ["lindera-wasm-web-ipadic"],
  },
});
```

### Webpack

Add a rule to handle `.wasm` files as assets, or use the `experiments.asyncWebAssembly` option.

## License

MIT
