import React from 'react';
import { type Question } from '../../db';
import { Volume2 } from 'lucide-react';
import { soundFx } from '../../audio/audioEngine';
import { motion, AnimatePresence } from 'framer-motion';

interface WordBankProps {
  question: Question;
  selectedWordIndices: number[];
  onSelectWord: (index: number) => void;
  onRemoveWord: (placedIndex: number) => void;
  disabled?: boolean;
}

export const WordBank: React.FC<WordBankProps> = ({
  question,
  selectedWordIndices,
  onSelectWord,
  onRemoveWord,
  disabled = false
}) => {
  const words = question.words || [];

  const handleAudio = () => {
    if (question.englishText) {
      soundFx.speak(question.englishText, 'en-US');
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center">
      {/* Prompt */}
      <h2 className="text-xl md:text-2xl font-black text-slate-800 text-center mb-4">
        {question.prompt}
      </h2>

      {/* Target prompt box */}
      <div className="w-full p-4 bg-slate-100/80 rounded-2xl border-2 border-slate-200 flex items-center space-x-3 mb-6">
        {question.englishText && (
          <button
            onClick={handleAudio}
            className="p-2.5 bg-[#58cc02] text-white rounded-xl shadow-xs transition-transform active:scale-95 shrink-0"
            title="အသံနားထောင်မည်"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        )}
        <div>
          <p className="text-lg md:text-xl font-bold text-slate-800">
            {question.englishText || question.burmeseText}
          </p>
        </div>
      </div>

      {/* Answer Slots Area */}
      <div className="w-full min-h-[90px] p-3 bg-white rounded-2xl border-2 border-dashed border-slate-300 flex flex-wrap items-center gap-2 mb-8 transition-colors">
        {selectedWordIndices.length === 0 ? (
          <span className="text-slate-400 font-medium text-sm mx-auto">
            အောက်ပါ စကားလုံးများကို နှိပ်၍ ဤနေရာတွင် စီပါ...
          </span>
        ) : (
          <AnimatePresence>
            {selectedWordIndices.map((wordIndex, placedIdx) => (
              <motion.button
                key={`${wordIndex}-${placedIdx}`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                disabled={disabled}
                onClick={() => {
                  soundFx.playTap();
                  onRemoveWord(placedIdx);
                }}
                className="chip-word bg-sky-50 text-sky-800 border-sky-300 border-b-sky-400 hover:bg-sky-100"
              >
                {words[wordIndex]}
              </motion.button>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Word Bank Pool */}
      <div className="w-full flex flex-wrap justify-center gap-2.5">
        {words.map((word, idx) => {
          const isSelected = selectedWordIndices.includes(idx);
          return (
            <div key={idx} className="relative">
              {isSelected ? (
                <div className="chip-word-placeholder">
                  {word}
                </div>
              ) : (
                <button
                  disabled={disabled}
                  onClick={() => {
                    soundFx.playTap();
                    onSelectWord(idx);
                  }}
                  className="chip-word"
                >
                  {word}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
