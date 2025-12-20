import { ClassifiedWords, createEmptyClassifiedWords } from '../types';

interface DictionaryDef {
  text: string;
  pos: string;
}

interface DictionaryResult {
  def: DictionaryDef[];
}

export function classifyWords(results: DictionaryResult[]): ClassifiedWords {
  const classified = createEmptyClassifiedWords();

  for (const result of results) {
    if (!result.def || result.def.length === 0) continue;

    const { text, pos } = result.def[0];

    switch (pos) {
      case 'noun':
        classified.noun.push(text);
        break;
      case 'verb':
        classified.verb.push(text);
        break;
      case 'adjective':
        classified.adjective.push(text);
        break;
      case 'conjunction':
        classified.conjunction.push(text);
        break;
      case 'determiner':
        classified.determiner.push(text);
        break;
      case 'preposition':
        classified.preposition.push(text);
        break;
      case 'adverb':
        classified.adverb.push(text);
        break;
      case 'invariant':
        classified.invariant.push(text);
        break;
      case 'interjection':
        classified.interjection.push(text);
        break;
      case 'determiner / pronoun':
        classified.det_pronoun.push(text);
        break;
      case 'pronoun':
        classified.pronoun.push(text);
        break;
      case 'participle':
        classified.participle.push(text);
        break;
      case 'numeral':
        classified.numeral.push(text);
        break;
    }
  }

  return classified;
}
