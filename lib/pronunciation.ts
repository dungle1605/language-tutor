/**
 * Pronunciation Assessment Module
 * Uses Levenshtein distance on normalized word tokens to produce a 0-100 score.
 */

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string[], b: string[]): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }
  return dp[m][n];
}

export interface PronunciationResult {
  score: number; // 0-100
  expectedWords: string[];
  spokenWords: string[];
  wordResults: { word: string; correct: boolean }[];
}

export function assessPronunciation(
  expected: string,
  spoken: string
): PronunciationResult {
  const expectedWords = normalize(expected).split(' ');
  const spokenWords = normalize(spoken).split(' ');

  const distance = levenshtein(expectedWords, spokenWords);
  const maxLen = Math.max(expectedWords.length, spokenWords.length, 1);
  const score = Math.round(Math.max(0, (1 - distance / maxLen) * 100));

  // Word-level highlighting: find matched/mismatched words
  const wordResults: { word: string; correct: boolean }[] = expectedWords.map(
    (word, i) => ({
      word,
      correct: spokenWords[i] === word,
    })
  );

  return { score, expectedWords, spokenWords, wordResults };
}
