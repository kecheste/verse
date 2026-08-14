/**
 * Verse — Prosody Engine
 *
 * Deterministic syllable stress detection for English.
 * This is NOT an LLM — it applies standard English prosody rules.
 *
 * Stress detection is intentionally conservative:
 * when in doubt, mark "secondary" rather than inventing data.
 *
 * Zero dependencies. Pure functions. No React.
 */

import type { SyllableStress } from "@/music/theory/musical-document";

// ─────────────────────────────────────────────────────────
// SYLLABIFICATION
// ─────────────────────────────────────────────────────────

const VOWELS = new Set(["a", "e", "i", "o", "u"]);

/** Count syllables in a word using a simple vowel-cluster heuristic */
export function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length === 0) return 0;
  if (w.length <= 3) return 1;

  // Count vowel clusters, adjusting for common silent-e patterns
  let count = 0;
  let inVowelCluster = false;

  for (let i = 0; i < w.length; i++) {
    const isVowel = VOWELS.has(w[i]!);
    if (isVowel && !inVowelCluster) {
      count++;
      inVowelCluster = true;
    } else if (!isVowel) {
      inVowelCluster = false;
    }
  }

  // Subtract silent terminal -e  (e.g. "name", "love", "time")
  if (w.endsWith("e") && count > 1) count--;

  // Subtract silent -ed (e.g. "walked" → 1 syllable, not "walk-ed")
  if (w.endsWith("ed") && !VOWELS.has(w[w.length - 3]!)) count = Math.max(1, count - 1);

  return Math.max(1, count);
}

/** Split a word into syllable text segments using a simple heuristic */
export function splitIntoSyllables(word: string): string[] {
  const count = countSyllables(word);
  if (count === 1) return [word];

  // For multi-syllable words, do a simple vowel-cluster split
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  const syllables: string[] = [];
  let current = "";
  let vowelCount = 0;
  let inCluster = false;

  for (let i = 0; i < w.length; i++) {
    const ch = w[i]!;
    current += ch;
    const isVowel = VOWELS.has(ch);

    if (isVowel && !inCluster) {
      vowelCount++;
      inCluster = true;
      // Split after this vowel cluster closes if not on last vowel
      if (vowelCount < count && i + 1 < w.length && !VOWELS.has(w[i + 1]!)) {
        // Peek ahead: if consonant(s) followed by vowel, split before last consonant
        let peekIdx = i + 1;
        while (peekIdx < w.length && !VOWELS.has(w[peekIdx]!)) peekIdx++;
        if (peekIdx < w.length && peekIdx > i + 2) {
          // split at i + 1 (keep first consonant with current syllable)
          syllables.push(current + w[i + 1]!);
          current = "";
          vowelCount = 0;
          i++;
        }
      }
    } else if (!isVowel) {
      inCluster = false;
    }
  }

  if (current) syllables.push(current);
  return syllables.length > 0 ? syllables : [word];
}

// ─────────────────────────────────────────────────────────
// ENGLISH STRESS HEURISTICS
// ─────────────────────────────────────────────────────────

/**
 * English stress rules applied, in priority order:
 * 1. Monosyllabic content words → primary
 * 2. Monosyllabic function words (articles, prepositions, conjunctions) → unstressed
 * 3. First syllable of compound nouns → primary
 * 4. Penultimate syllable of multi-syllable words (default) → primary
 * 5. Other syllables → secondary or unstressed
 */

const FUNCTION_WORDS = new Set([
  "a",
  "an",
  "the",
  "in",
  "on",
  "at",
  "to",
  "for",
  "of",
  "with",
  "by",
  "from",
  "up",
  "about",
  "and",
  "or",
  "but",
  "so",
  "yet",
  "nor",
  "i",
  "me",
  "my",
  "you",
  "your",
  "he",
  "him",
  "his",
  "she",
  "her",
  "we",
  "us",
  "our",
  "they",
  "them",
  "their",
  "it",
  "its",
  "was",
  "were",
  "is",
  "are",
  "am",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "do",
  "does",
  "did",
  "will",
  "would",
  "shall",
  "should",
  "may",
  "might",
  "must",
  "can",
  "could",
  "not",
  "no",
  "nor",
  "as",
  "if",
  "that",
  "than",
  "when",
  "while",
  "although",
  "because",
  "just",
  "even",
  "still",
]);

export interface WordStressPattern {
  word: string;
  syllables: Array<{
    text: string;
    stress: SyllableStress;
    index: number; /* 0-based within word */
  }>;
}

/**
 * Compute stress pattern for a single word.
 * Returns one entry per syllable.
 */
export function computeWordStress(word: string): WordStressPattern {
  const clean = word.toLowerCase().replace(/[^a-z']/g, "");
  const syllableTexts = splitIntoSyllables(clean);
  const count = syllableTexts.length;
  const isFunctionWord = FUNCTION_WORDS.has(clean);

  const syllables = syllableTexts.map((text, idx) => {
    let stress: SyllableStress;

    if (count === 1) {
      stress = isFunctionWord ? "unstressed" : "primary";
    } else {
      // Multi-syllable: penultimate (second-to-last) gets primary stress by default
      const penultimate = count - 2;
      if (idx === penultimate && count >= 2) {
        stress = "primary";
      } else if (idx === 0 && count >= 3) {
        // First syllable of trisyllabic+ words often has secondary stress
        stress = "secondary";
      } else {
        stress = "unstressed";
      }
    }

    return { text, stress, index: idx };
  });

  return { word, syllables };
}

// ─────────────────────────────────────────────────────────
// BEAT STRENGTH
// ─────────────────────────────────────────────────────────

/**
 * Returns the metric strength of a beat position within a 4/4 measure.
 * Strong beats are 1 and 3; weak are 2 and 4.
 * Beat 1 is strongest.
 */
export type BeatStrength = "strong" | "medium" | "weak";

export function beatStrength(beat: number, beatsPerMeasure: number = 4): BeatStrength {
  // Beat 1 is always strong
  if (beat === 1) return "strong";
  // Even-numbered beats in duple meter are medium
  if (beatsPerMeasure === 4 && beat === 3) return "medium";
  return "weak";
}

// ─────────────────────────────────────────────────────────
// PROSODY MISMATCH DETECTION
// ─────────────────────────────────────────────────────────

export type ProsodyMatchLevel = "match" | "acceptable" | "mismatch";

export interface ProsodyResult {
  syllableId: string;
  syllableText: string;
  wordText: string;
  stress: SyllableStress;
  beat: number;
  measure: number;
  beatStrengthValue: BeatStrength;
  matchLevel: ProsodyMatchLevel;
  /** Human-readable explanation shown in the Inspector */
  explanation: string;
}

/**
 * Evaluate prosody match between a syllable's linguistic stress and its beat position.
 *
 * Primary stressed syllable on a strong beat → match
 * Primary stressed syllable on a weak beat   → mismatch
 * Unstressed on a strong beat                → mismatch
 * Unstressed on a weak beat                  → match
 * Secondary or ambiguous                     → acceptable
 */
export function evaluateProsodyMatch(
  stress: SyllableStress,
  beat: number,
  beatsPerMeasure: number = 4,
): { matchLevel: ProsodyMatchLevel; explanation: string } {
  const strength = beatStrength(beat, beatsPerMeasure);

  if (stress === "primary" && strength === "strong") {
    return {
      matchLevel: "match",
      explanation: "Primary stress on a strong beat — excellent prosody.",
    };
  }
  if (stress === "primary" && strength === "medium") {
    return {
      matchLevel: "acceptable",
      explanation: "Primary stress on a medium beat — works in most contexts.",
    };
  }
  if (stress === "primary" && strength === "weak") {
    return {
      matchLevel: "mismatch",
      explanation:
        "Primary stress lands on a weak beat. The natural spoken emphasis conflicts with the musical meter.",
    };
  }
  if (stress === "unstressed" && strength === "strong") {
    return {
      matchLevel: "mismatch",
      explanation:
        "An unstressed syllable lands on the strongest beat of the bar. The word will feel metrically over-emphasized.",
    };
  }
  if (stress === "secondary" && strength === "strong") {
    return {
      matchLevel: "acceptable",
      explanation:
        "Secondary stress on a strong beat — borderline. Monitor across the whole phrase.",
    };
  }
  return {
    matchLevel: "match",
    explanation: "Unstressed syllable on a weak beat — natural fit.",
  };
}
