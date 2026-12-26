import { describe, expect, it } from 'vitest';

import {
  supportsVoiceInput,
  supportsTextToSpeech,
  getVoiceRecognitionCtor,
  speakText,
  extractVoiceTranscript,
} from '../src/utils/voice.js';

describe('voice utilities', () => {
  it('detects browser speech recognition support', () => {
    const fakeWindow = {
      SpeechRecognition: function DummySpeechRecognition() {},
    };

    expect(supportsVoiceInput(fakeWindow)).toBe(true);
    expect(getVoiceRecognitionCtor(fakeWindow)).toBe(fakeWindow.SpeechRecognition);
  });

  it('detects browser text-to-speech support', () => {
    const fakeWindow = {
      speechSynthesis: {
        speak: () => {},
      },
    };

    expect(supportsTextToSpeech(fakeWindow)).toBe(true);
  });

  it('falls back safely when speech synthesis is unavailable', () => {
    const fakeWindow = {};

    expect(() => speakText(fakeWindow, 'Hello there')).not.toThrow();
    expect(supportsVoiceInput(fakeWindow)).toBe(false);
    expect(supportsTextToSpeech(fakeWindow)).toBe(false);
  });

  it('uses the current speech result instead of repeating earlier partial phrases', () => {
    const fakeEvent = {
      resultIndex: 2,
      results: [
        [{ transcript: 'What' }],
        [{ transcript: 'What can' }],
        [{ transcript: 'What can you do for me' }],
      ],
    };

    expect(extractVoiceTranscript(fakeEvent)).toBe('What can you do for me');
  });
});
