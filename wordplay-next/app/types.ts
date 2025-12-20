export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'conjunction'
  | 'determiner'
  | 'preposition'
  | 'adverb'
  | 'invariant'
  | 'interjection'
  | 'det_pronoun'
  | 'pronoun'
  | 'participle'
  | 'numeral';

export interface ClassifiedWords {
  noun: string[];
  verb: string[];
  adjective: string[];
  conjunction: string[];
  determiner: string[];
  preposition: string[];
  adverb: string[];
  invariant: string[];
  interjection: string[];
  det_pronoun: string[];
  pronoun: string[];
  participle: string[];
  numeral: string[];
}

export interface WordplayState {
  inputWord: string;
  anagrams: string[];
  classifiedWords: ClassifiedWords;
  sentences: string[];
  isListening: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AnagramResponse {
  all: string[];
}

export interface DictionaryDefinition {
  text: string;
  pos: string;
}

export interface DictionaryResponse {
  def: DictionaryDefinition[];
}

export function createEmptyClassifiedWords(): ClassifiedWords {
  return {
    noun: [],
    verb: [],
    adjective: [],
    conjunction: [],
    determiner: [],
    preposition: [],
    adverb: [],
    invariant: [],
    interjection: [],
    det_pronoun: [],
    pronoun: [],
    participle: [],
    numeral: [],
  };
}
