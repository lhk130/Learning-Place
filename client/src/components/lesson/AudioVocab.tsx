import React from 'react';
import { type Question } from '../../db';
import { Volume2, Snail } from 'lucide-react';
import { soundFx } from '../../audio/audioEngine';

interface AudioVocabProps {
  question: Question;
  selectedOptionId: string | null;
  onSelectOption: (optionId: string) => void;
  disabled?: boolean;
}

export const AudioVocab: React.FC<AudioVocabProps> = ({
  question,
  selectedOptionId,
  onSelectOption,
  disabled = false
}) => {
  const handlePlayAudio = (rate: number = 0.95) => {
    const textToSpeak = question.audioText || question.englishText || '';
    if (textToSpeak) {
      soundFx.speak(textToSpeak, 'en-US', rate);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center">
      {/* Question Prompt */}
      <h2 className="text-xl md:text-2xl font-black text-slate-800 text-center mb-6">
        {question.prompt}
      </h2>

      {/* Dual Audio Player Controls (Normal Speed + Snail/Slow Speed) */}
      <div className="flex items-center space-x-4 mb-8">
        <button
          onClick={() => handlePlayAudio(0.95)}
          className="w-20 h-20 bg-[#1cb0f6] hover:bg-[#1899d6] text-white rounded-3xl border-b-6 border-[#1899d6] flex flex-col items-center justify-center shadow-md active:translate-y-1 active:border-b-0 transition-transform"
          title="အသံနားထောင်မည် (ပုံမှန်အမြန်နှုန်း)"
        >
          <Volume2 className="w-8 h-8" />
          <span className="text-[10px] font-bold mt-1">အသံ</span>
        </button>

        <button
          onClick={() => handlePlayAudio(0.65)}
          className="w-16 h-16 bg-amber-400 hover:bg-amber-500 text-amber-950 rounded-2xl border-b-4 border-amber-600 flex flex-col items-center justify-center shadow-md active:translate-y-1 active:border-b-0 transition-transform"
          title="အသံ ဖြည်းဖြည်းနားထောင်မည်"
        >
          <Snail className="w-6 h-6" />
          <span className="text-[9px] font-bold mt-0.5">ဖြည်းဖြည်း</span>
        </button>
      </div>

      {question.phonetic && (
        <p className="text-xs md:text-sm font-semibold text-slate-500 mb-6 bg-slate-100 px-3 py-1.5 rounded-full">
          အသံထွက်: <span className="text-slate-800 font-bold">{question.phonetic}</span>
        </p>
      )}

      {/* Options */}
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
