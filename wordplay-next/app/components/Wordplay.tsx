'use client';

import { useState, useEffect, useRef } from 'react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { WordplayCanvas } from './WordplayCanvas';
import { classifyWords } from '../lib/wordClassifier';
import { generateSentence } from '../lib/sentences';
import { ClassifiedWords, createEmptyClassifiedWords } from '../types';

export function Wordplay() {
  const [anagrams, setAnagrams] = useState<string[]>([]);
  const [sentences, setSentences] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clickCountRef = useRef(0);
  const classifiedWordsRef = useRef<ClassifiedWords>(createEmptyClassifiedWords());
  const lastProcessedWordRef = useRef<string>('');

  const {
    isListening,
    transcript,
    error: speechError,
    isSupported,
    startListening,
  } = useSpeechRecognition();

  useEffect(() => {
    if (!transcript || transcript === lastProcessedWordRef.current) {
      return;
    }

    lastProcessedWordRef.current = transcript;

    const processWord = async (word: string) => {
      setIsLoading(true);
      setError(null);

      try {
        // Fetch anagrams
        const anagramResponse = await fetch(`/api/anagrams?word=${encodeURIComponent(word)}`);
        if (!anagramResponse.ok) {
          const data = await anagramResponse.json();
          throw new Error(data.error || 'Failed to fetch anagrams');
        }
        const anagramData = await anagramResponse.json();
        const newAnagrams = anagramData.all as string[];

        setAnagrams((prev) => [...prev, ...newAnagrams]);

        // Fetch dictionary definitions for all anagrams
        const dictResponse = await fetch('/api/dictionary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ words: newAnagrams }),
        });

        if (!dictResponse.ok) {
          throw new Error('Failed to fetch dictionary data');
        }

        const dictData = await dictResponse.json();
        const newClassified = classifyWords(dictData.results);

        // Merge new classified words with existing (using ref to avoid stale closure)
        const currentWords = classifiedWordsRef.current;
        const mergedWords: ClassifiedWords = {
          noun: [...currentWords.noun, ...newClassified.noun],
          verb: [...currentWords.verb, ...newClassified.verb],
          adjective: [...currentWords.adjective, ...newClassified.adjective],
          conjunction: [...currentWords.conjunction, ...newClassified.conjunction],
          determiner: [...currentWords.determiner, ...newClassified.determiner],
          preposition: [...currentWords.preposition, ...newClassified.preposition],
          adverb: [...currentWords.adverb, ...newClassified.adverb],
          invariant: [...currentWords.invariant, ...newClassified.invariant],
          interjection: [...currentWords.interjection, ...newClassified.interjection],
          det_pronoun: [...currentWords.det_pronoun, ...newClassified.det_pronoun],
          pronoun: [...currentWords.pronoun, ...newClassified.pronoun],
          participle: [...currentWords.participle, ...newClassified.participle],
          numeral: [...currentWords.numeral, ...newClassified.numeral],
        };

        // Update the ref with merged words
        classifiedWordsRef.current = mergedWords;

        const sentence = generateSentence(mergedWords, clickCountRef.current);
        if (sentence) {
          setSentences((prev) => [...prev, sentence]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    processWord(transcript);
  }, [transcript]);

  const handleListen = () => {
    clickCountRef.current += 1;
    startListening();
  };

  return (
    <div className="relative min-h-screen">
      <WordplayCanvas anagrams={anagrams} sentences={sentences} />

      <div className="fixed top-4 left-4 z-10 flex flex-col gap-2">
        <button
          onClick={handleListen}
          disabled={isListening || isLoading || !isSupported}
          className="px-4 py-2 text-white bg-black border border-gray-700 rounded hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isListening ? 'Listening...' : isLoading ? 'Processing...' : 'Listen'}
        </button>

        {!isSupported && (
          <p className="text-red-500 text-sm">
            Speech recognition is not supported in this browser
          </p>
        )}

        {(error || speechError) && (
          <p className="text-red-500 text-sm">{error || speechError}</p>
        )}

        {transcript && (
          <p className="text-gray-400 text-sm">Heard: {transcript}</p>
        )}
      </div>
    </div>
  );
}
