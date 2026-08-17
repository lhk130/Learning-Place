import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Sparkles, Lightbulb } from 'lucide-react';
import { Button3D } from '../ui/Button3D';

interface FeedbackDrawerProps {
  isOpen: boolean;
  isCorrect: boolean;
  correctAnswerText?: string;
  explanation?: string;
  onContinue: () => void;
}

export const LessonFeedbackDrawer: React.FC<FeedbackDrawerProps> = ({
  isOpen,
  isCorrect,
  correctAnswerText,
  explanation,
  onContinue
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className={`fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 border-t-2 shadow-2xl ${
          isCorrect
            ? 'bg-[#d7ffb8] border-[#58cc02] text-[#2e6e00]'
            : 'bg-[#ffdfe0] border-[#ff4b4b] text-[#ea2b2b]'
        }`}
      >
        <div className="max-w-xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-start space-x-3 w-full">
            {isCorrect ? (
              <div className="w-10 h-10 rounded-full bg-[#58cc02] flex items-center justify-center text-white shrink-0 mt-0.5 shadow-sm">
                <CheckCircle2 className="w-6 h-6 stroke-[3]" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#ff4b4b] flex items-center justify-center text-white shrink-0 mt-0.5 shadow-sm">
                <XCircle className="w-6 h-6 stroke-[3]" />
              </div>
            )}

            <div className="flex-1">
              <h3 className="text-xl md:text-2xl font-black">
                {isCorrect ? 'မှန်ကန်ပါသည်! (Awesome!)' : 'မှားယွင်းနေပါသည်'}
              </h3>

              {!isCorrect && correctAnswerText && (
                <p className="text-sm md:text-base font-bold text-slate-800 mt-1">
                  မှန်ကန်သောအဖြေ: <span className="text-[#ea2b2b]">{correctAnswerText}</span>
                </p>
              )}

              {explanation && (
                <div className="flex items-start gap-1 text-xs md:text-sm font-semibold text-slate-700 mt-1.5 opacity-90">
                  <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{explanation}</span>
                </div>
              )}
            </div>
          </div>

          <div className="w-full md:w-auto shrink-0">
            <Button3D
              variant={isCorrect ? 'green' : 'red'}
              size="lg"
              className="w-full md:w-48"
              onClick={onContinue}
            >
              ရှေ့သို့ဆက်သွားမည်
            </Button3D>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
