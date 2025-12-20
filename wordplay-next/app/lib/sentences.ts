import { ClassifiedWords } from '../types';

function getRandomElement<T>(arr: T[]): T | undefined {
  if (arr.length === 0) return undefined;
  return arr[Math.floor(Math.random() * arr.length)];
}

// Sentence structure: noun verb noun
function sentenceStruc1(noun1: string, verb: string, noun2: string): string {
  return `${noun1} ${verb} ${noun2}`;
}

// Sentence structure: determiner noun verb
function sentenceStruc2(determiner: string, noun: string, verb: string): string {
  return `${determiner} ${noun} ${verb}`;
}

// Sentence structure: adverb verb noun verb
function sentenceStruc3(adverb: string, verb1: string, noun: string, verb2: string): string {
  return `${adverb} ${verb1} ${noun} ${verb2}`;
}

// Sentence structure: adverb noun
function sentenceStruc4(adverb: string, noun: string): string {
  return `${adverb} ${noun}`;
}

// Sentence structure: determiner noun
function sentenceStruc5(determiner: string, noun: string): string {
  return `${determiner} ${noun}`;
}

// Sentence structure: verb determiner noun verb
function sentenceStruc6(verb1: string, determiner: string, noun: string, verb2: string): string {
  return `${verb1} ${determiner} ${noun} ${verb2}`;
}

export function generateSentence(words: ClassifiedWords, clickCount: number): string | null {
  const { noun, verb, determiner, adverb } = words;

  // Alternate between different sentence structures based on click count
  if (clickCount % 2 === 0) {
    // Try sentenceStruc6 first
    if (noun.length > 0 && determiner.length > 0 && verb.length >= 2) {
      const v1 = getRandomElement(verb)!;
      const det = getRandomElement(determiner)!;
      const n = getRandomElement(noun)!;
      const v2 = getRandomElement(verb)!;
      return sentenceStruc6(v1, det, n, v2);
    }
    // Fallback to sentenceStruc3
    if (adverb.length > 0 && verb.length >= 2 && noun.length > 0) {
      const adv = getRandomElement(adverb)!;
      const v1 = getRandomElement(verb)!;
      const n = getRandomElement(noun)!;
      const v2 = getRandomElement(verb)!;
      return sentenceStruc3(adv, v1, n, v2);
    }
  } else {
    // Try sentenceStruc3 first
    if (adverb.length > 0 && verb.length >= 2 && noun.length > 0) {
      const adv = getRandomElement(adverb)!;
      const v1 = getRandomElement(verb)!;
      const n = getRandomElement(noun)!;
      const v2 = getRandomElement(verb)!;
      return sentenceStruc3(adv, v1, n, v2);
    }
    // Fallback to sentenceStruc6
    if (noun.length > 0 && determiner.length > 0 && verb.length >= 2) {
      const v1 = getRandomElement(verb)!;
      const det = getRandomElement(determiner)!;
      const n = getRandomElement(noun)!;
      const v2 = getRandomElement(verb)!;
      return sentenceStruc6(v1, det, n, v2);
    }
  }

  // Additional fallbacks for simpler sentences
  if (noun.length >= 2 && verb.length > 0) {
    const n1 = getRandomElement(noun)!;
    const v = getRandomElement(verb)!;
    const n2 = getRandomElement(noun)!;
    return sentenceStruc1(n1, v, n2);
  }

  if (determiner.length > 0 && noun.length > 0 && verb.length > 0) {
    const det = getRandomElement(determiner)!;
    const n = getRandomElement(noun)!;
    const v = getRandomElement(verb)!;
    return sentenceStruc2(det, n, v);
  }

  if (adverb.length > 0 && noun.length > 0) {
    const adv = getRandomElement(adverb)!;
    const n = getRandomElement(noun)!;
    return sentenceStruc4(adv, n);
  }

  if (determiner.length > 0 && noun.length > 0) {
    const det = getRandomElement(determiner)!;
    const n = getRandomElement(noun)!;
    return sentenceStruc5(det, n);
  }

  return null;
}
