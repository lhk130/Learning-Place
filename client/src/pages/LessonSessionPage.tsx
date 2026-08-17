import React, { useState } from 'react';
import { type Lesson, type Question, type UserProgress } from '../db';
import { useAuth } from '../context/AuthContext';
import { syncManager } from '../db/syncManager';
import { soundFx } from '../audio/audioEngine';
import { MultipleChoice } from '../components/lesson/MultipleChoice';
import { WordBank } from '../components/lesson/WordBank';
import { AudioVocab } from '../components/lesson/AudioVocab';
import { LessonFeedbackDrawer } from '../components/lesson/LessonFeedbackDrawer';
import { LessonCompleteModal } from '../components/lesson/LessonCompleteModal';
import { HeartRefillModal } from '../components/ui/HeartRefillModal';
import { Button3D } from '../components/ui/Button3D';
import { X, Heart, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface LessonSessionPageProps {
  lesson: Lesson;
  onExit: () => void;
}

export const LessonSessionPage: React.FC<LessonSessionPageProps> = ({
  lesson,
  onExit
}) => {
  const { user, updateUserStats, refillHearts } = useAuth();
  const questions: Question[] = lesson.questions || [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [selectedWordIndices, setSelectedWordIndices] = useState<number[]>([]);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState(false);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [showHeartRefill, setShowHeartRefill] = useState(false);

  const currentQuestion = questions[currentIndex];
  const progressPercent = Math.round(((currentIndex) / Math.max(1, questions.length)) * 100);

  // Check if answer is ready to be validated
  const isAnswerReady = () => {
    if (!currentQuestion) return false;
    if (currentQuestion.type === 'word_bank') {
      return selectedWordIndices.length > 0;
    }
    return selectedOptionId !== null;
  };

  // Validate answer logic
  const handleCheckAnswer = async () => {
    if (!currentQuestion || isAnswerChecked) return;

    let correct = false;

    if (currentQuestion.type === 'word_bank') {
      const placedWords = selectedWordIndices.map(idx => (currentQuestion.words || [])[idx]);
      const correctOrder = currentQuestion.correctOrder || [];
      correct = placedWords.length === correctOrder.length &&
        placedWords.every((w, i) => w === correctOrder[i]);
    } else {
      const selected = currentQuestion.options?.find(o => o.id === selectedOptionId);
      correct = !!selected?.isCorrect;
    }

    setIsCurrentCorrect(correct);
    setIsAnswerChecked(true);

    if (correct) {
      soundFx.playCorrect();
    } else {
      soundFx.playIncorrect();
      setMistakesCount(prev => prev + 1);

      // Deduct 1 heart
      const currentHearts = user?.hearts ?? 5;
      if (currentHearts > 1) {
        await updateUserStats(0, -1);
      } else {
        // Run out of hearts
        await updateUserStats(0, -currentHearts);
        setTimeout(() => {
          setShowHeartRefill(true);
        }, 800);
      }
    }
  };

  // Advance to next question or complete
  const handleContinue = async () => {
    setIsAnswerChecked(false);
    setSelectedOptionId(null);
    setSelectedWordIndices([]);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Lesson completed!
      const finalXp = lesson.xpReward || 30;
      const accuracy = Math.max(0, Math.round(((questions.length - mistakesCount) / questions.length) * 100));

      if (user) {
        const progressRecord: UserProgress = {
          id: crypto.randomUUID(),
          userId: user.id,
          unitId: lesson.unitId,
          lessonId: lesson.id,
          completed: true,
          score: accuracy,
          xpEarned: finalXp,
          mistakes: mistakesCount,
          completedAt: new Date().toISOString(),
          synced: false
        };

        // Update stats and queue sync
        await updateUserStats(finalXp, 0);
        await syncManager.queueProgress(user.id, progressRecord, {
          ...user,
          xp: user.xp + finalXp
        });
      }

      setIsComplete(true);
    }
  };

  const getCorrectAnswerText = () => {
    if (!currentQuestion) return '';
    if (currentQuestion.type === 'word_bank') {
      return currentQuestion.correctOrder?.join(' ') || '';
    }
    const correctOpt = currentQuestion.options?.find(o => o.isCorrect);
    return correctOpt?.text || '';
  };

  if (isComplete) {
    const accuracy = Math.max(0, Math.round(((questions.length - mistakesCount) / questions.length) * 100));
    return (
      <LessonCompleteModal
        xpEarned={lesson.xpReward || 30}
        accuracy={accuracy}
        streak={user?.streak || 1}
        onFinish={onExit}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between">
      {/* Top Progress & Hearts Header */}
      <div className="w-full max-w-2xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        {/* Exit button */}
        <button
          onClick={onExit}
          className="p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors"
          title="ထွက်မည်"
        >
          <X className="w-6 h-6 stroke-[2.5]" />
        </button>

        {/* Progress Bar */}
        <div className="flex-1 h-3.5 bg-slate-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-[#58cc02] rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Hearts */}
        <div
          onClick={() => setShowHeartRefill(true)}
          className="flex items-center space-x-1 cursor-pointer"
        >
          <Heart className="w-6 h-6 fill-rose-500 text-rose-500" />
          <span className="font-black text-rose-600 text-base">{user?.hearts ?? 5}</span>
        </div>
      </div>

      {/* Main Question Area */}
      <div className="flex-1 flex flex-col justify-center px-4 py-6">
        {currentQuestion && (
          <>
            {currentQuestion.type === 'multiple_choice' && (
              <MultipleChoice
                question={currentQuestion}
                selectedOptionId={selectedOptionId}
                onSelectOption={setSelectedOptionId}
                disabled={isAnswerChecked}
              />
            )}

            {currentQuestion.type === 'word_bank' && (
              <WordBank
                question={currentQuestion}
                selectedWordIndices={selectedWordIndices}
                onSelectWord={(idx) => setSelectedWordIndices(prev => [...prev, idx])}
                onRemoveWord={(placedIdx) => setSelectedWordIndices(prev => prev.filter((_, i) => i !== placedIdx))}
                disabled={isAnswerChecked}
              />
            )}

            {currentQuestion.type === 'audio_vocab' && (
              <AudioVocab
                question={currentQuestion}
                selectedOptionId={selectedOptionId}
                onSelectOption={setSelectedOptionId}
                disabled={isAnswerChecked}
              />
            )}
          </>
        )}
      </div>

      {/* Bottom Check Button Bar (Visible when feedback drawer is not open) */}
      {!isAnswerChecked && (
        <div className="w-full border-t-2 border-slate-200 p-4 pb-6 bg-white">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-4">
            <Button3D
              variant="white"
              size="md"
              onClick={handleContinue}
              className="text-slate-400 font-bold"
            >
              ကျော်မည် (Skip)
            </Button3D>

            <Button3D
              variant={isAnswerReady() ? 'green' : 'white'}
              size="lg"
              disabled={!isAnswerReady()}
              onClick={handleCheckAnswer}
              className="flex-1"
            >
              စစ်ဆေးမည် (Check)
            </Button3D>
          </div>
        </div>
      )}

      {/* Sliding Feedback Drawer */}
      <LessonFeedbackDrawer
        isOpen={isAnswerChecked}
        isCorrect={isCurrentCorrect}
        correctAnswerText={getCorrectAnswerText()}
        explanation={currentQuestion?.explanation}
        onContinue={handleContinue}
      />

      {/* Heart Refill Modal */}
      <HeartRefillModal
        isOpen={showHeartRefill}
        onClose={() => setShowHeartRefill(false)}
        onStartPractice={async () => {
          await refillHearts();
          setShowHeartRefill(false);
        }}
      />
    </div>
  );
};
