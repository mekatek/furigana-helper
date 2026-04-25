/** Known Japanese text samples with expected outputs for testing. */

export const FIXTURES = {
  /** Simple kanji with reading */
  simpleKanji: {
    input: "漢字",
    expectedFurigana: /かんじ/,
    expectedRomaji: /kanji/,
  },

  /** Mixed kanji and kana */
  mixed: {
    input: "今日は良い天気です",
    // Should contain ruby tags for 今日, 良, 天気
    expectedRubyCount: 3,
    expectedRomajiWords: ["kyou", "tenki"],
  },

  /** Pure hiragana (no furigana needed) */
  hiragana: {
    input: "ありがとう",
    expectedRomaji: /arigatou/,
  },

  /** Pure katakana */
  katakana: {
    input: "コーヒー",
    expectedRomaji: /ko-hi-/,
  },

  /** Numbers should pass through */
  numbers: {
    input: "123",
    expectedFurigana: "123",
    expectedRomaji: "123",
  },

  /** Empty string */
  empty: {
    input: "",
  },
};
