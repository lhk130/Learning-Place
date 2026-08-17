import React from 'react';
import { type Question } from '../../db';
import { Volume2, Volume1 } from 'lucide-react';
import { soundFx } from '../../audio/audioEngine';

interface MultipleChoiceProps {
  question: Question;
  selectedOptionId: string | null;
  onSelectOption: (optionId: string) => void;
  disabled?: boolean;
}

export const MultipleChoice: React.FC<MultipleChoiceProps> = ({
  question,
  selectedOptionId,
  onSelectOption,
  disabled = false
}) => {
  const handlePlayAudio = (rate: number = 0.95) => {
    if (question.audioText) {
      soundFx.speak(question.audioText, 'en-US', rate);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center">
      {/* Question Prompt */}
      <h2 className="text-xl md:text-2xl font-black text-slate-800 text-center mb-4">
        {question.prompt}
      </h2>

      {/* Target Word / Sentence with Audio */}
      {question.englishText && (
        <div className="flex items-center space-x-3 p-4 bg-emerald-50/70 border-2 border-emerald-200 rounded-2xl mb-6 shadow-xs">
          <button
            onClick={() => handlePlayAudio(0.95)}
            className="p-3 bg-[#58cc02] hover:bg-[#46a302] text-white rounded-xl shadow-sm transition-transform active:scale-90"
            title="အသံနားထောင်ပါ"
          >
            <Volume2 className="w-6 h-6" />
          </button>
          <div>
            <p className="text-xl md:text-2xl font-black text-slate-800">{question.englishText}</p>
            {question.phonetic && (
              <p className="text-xs md:text-sm font-semibold text-emerald-800">{question.phonetic}</p>
            )}
          </div>
        </div>
      )}

      {/* Target Burmese Word if translating Burmese to English */}
      {question.burmeseText && !question.englishText && (
        <div className="p-4 bg-amber-50/70 border-2 border-amber-200 rounded-2xl mb-6 shadow-xs text-center">
          <p className="text-2xl md:text-3xl font-black text-slate-800">{question.burmeseText}</p>
        </div>
      )}

      {/* Options Grid */}
      <div className="w-full grid grid-cols-1 gap-3">
        {question.options?.map((option, idx) => {
          const isSelected = selectedOptionId === option.id;
          return (
            <button
              key={option.id}
              disabled={disabled}
              onClick={() => {
                soundFx.playTap();
                onSelectOption(option.id);
              }}
              className={`w-full p-4 rounded-2xl border-2 border-b-4 text-left transition-all flex items-center justify-between font-bold text-base md:text-lg ${
                isSelected
                  ? 'bg-sky-50 border-[#1cb0f6] border-b-[#1899d6] text-[#1899d6] shadow-sm'
                  : 'bg-white border-slate-200 border-b-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center space-x-3">
                <span className="w-7 h-7 rounded-xl border border-slate-300 flex items-center justify-center text-xs font-black text-slate-500">
                  {idx + 1}
                </span>
                <span>{option.text}</span>
              </div>

              {isSelected && (
                <div className="w-4 h-4 rounded-full bg-[#1cb0f6] flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-white" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
