import __wbg_init, { initSync, TokenizerBuilder } from "lindera-wasm-web-ipadic";

// Cached instances to avoid reloading WASM/dictionary on every call
let tokenizerCache: any = null;
let tokenizerPromise: Promise<any> | null = null;

function buildTokenizer(): any {
  const builder = new TokenizerBuilder();
  builder.setDictionary("embedded://ipadic");
  builder.setMode("normal");
  return builder.build();
}

/**
 * Get the lindera tokenizer, initializing the WASM module on first call.
 * Subsequent calls return the cached instance.
 *
 * In browser environments, the WASM binary is loaded via `fetch`.
 */
export async function getTokenizer(): Promise<any> {
  if (tokenizerCache) {
    return tokenizerCache;
  }

  if (tokenizerPromise) {
    return tokenizerPromise;
  }

  tokenizerPromise = (async () => {
    await __wbg_init();
    tokenizerCache = buildTokenizer();
    return tokenizerCache;
  })();

  return tokenizerPromise;
}

/**
 * Initialize the tokenizer synchronously with a WASM buffer.
 * Use this in Node.js or test environments where `fetch` is unavailable.
 *
 * @param wasmBuffer - The WASM binary as a Buffer or ArrayBuffer
 *
 * @example
 * ```ts
 * import { readFileSync } from "fs";
 * import { initTokenizerSync } from "@mekatek/furigana";
 *
 * const wasm = readFileSync("node_modules/lindera-wasm-web-ipadic/lindera_wasm_bg.wasm");
 * initTokenizerSync(wasm);
 * ```
 */
export function initTokenizerSync(wasmBuffer: BufferSource): void {
  initSync({ module: wasmBuffer });
  tokenizerCache = buildTokenizer();
  tokenizerPromise = Promise.resolve(tokenizerCache);
}

/**
 * Reset the cached tokenizer. Useful for testing.
 */
export function resetTokenizer(): void {
  tokenizerCache = null;
  tokenizerPromise = null;
}
