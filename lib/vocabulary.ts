/**
 * Vocabulary Assessment Module
 * Parses AI response for correction markers and tracks vocabulary stats.
 */

export interface VocabCorrection {
  wrong: string;
  correct: string;
}

export interface VocabStats {
  totalWords: number;
  corrections: VocabCorrection[];
  sessionScore: number; // 0-100
}

// Parse corrections from Gemini response — expects markers like:
// [CORRECTION: "wrong" → "correct"] or natural language "you should say X instead of Y"
export function parseCorrections(aiResponse: string): VocabCorrection[] {
  const corrections: VocabCorrection[] = [];

  // Structured marker format
  const markerRegex = /\[CORRECTION:\s*"([^"]+)"\s*→\s*"([^"]+)"\]/gi;
  let match;
  while ((match = markerRegex.exec(aiResponse)) !== null) {
    corrections.push({ wrong: match[1], correct: match[2] });
  }

  // Natural language: "say 'X' instead of 'Y'" or "use 'X' not 'Y'"
  const naturalRegex = /(?:say|use|try)\s+'([^']+)'\s+(?:instead of|not|rather than)\s+'([^']+)'/gi;
  while ((match = naturalRegex.exec(aiResponse)) !== null) {
    corrections.push({ wrong: match[2], correct: match[1] });
  }

  return corrections;
}

let sessionCorrectionCount = 0;
let sessionTotalUtterances = 0;

export function updateStats(corrections: VocabCorrection[]): VocabStats {
  sessionTotalUtterances += 1;
  sessionCorrectionCount += corrections.length;

  const errorRate = sessionCorrectionCount / Math.max(sessionTotalUtterances, 1);
  const sessionScore = Math.round(Math.max(0, Math.min(100, (1 - errorRate * 0.5) * 100)));

  return {
    totalWords: sessionTotalUtterances,
    corrections,
    sessionScore,
  };
}

export function resetStats(): void {
  sessionCorrectionCount = 0;
  sessionTotalUtterances = 0;
}
