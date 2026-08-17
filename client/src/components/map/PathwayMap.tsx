import React from 'react';
import { type Unit, type Lesson, type UserProgress } from '../../db';
import { PyitTainHtaung } from '../mascot/PyitTainHtaung';
import { Check, Lock, Star, Trophy, Sparkles, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { soundFx } from '../../audio/audioEngine';

interface PathwayMapProps {
  units: Unit[];
  lessons: Lesson[];
  progressList: UserProgress[];
  onSelectLesson: (lesson: Lesson) => void;
}

export const PathwayMap: React.FC<PathwayMapProps> = ({
  units,
  lessons,
  progressList,
  onSelectLesson
}) => {
  // Map progress lookup
  const completedLessonIds = new Set(
    progressList.filter(p => p.completed).map(p => p.lessonId)
  );

  // Determine current active (next unlockable) lesson
  let activeFound = false;
  let activeLessonId: string | null = null;

  for (const unit of units) {
    const unitLessons = lessons.filter(l => l.unitId === unit.id);
    for (const lesson of unitLessons) {
      if (!completedLessonIds.has(lesson.id) && !activeFound) {
        activeLessonId = lesson.id;
        activeFound = true;
        break;
      }
    }
    if (activeFound) break;
  }

  // If all completed, active is the first one or last
  if (!activeLessonId && lessons.length > 0) {
    activeLessonId = lessons[0].id;
  }

  // Sine wave x-offsets for Duolingo serpentine curve
  const getOffsetClass = (index: number) => {
    const pattern = [
      'translate-x-0',
      '-translate-x-8 md:-translate-x-12',
      'translate-x-8 md:translate-x-12',
      '-translate-x-6 md:-translate-x-8',
      'translate-x-0'
    ];
    return pattern[index % pattern.length];
  };

  return (
    <div className="w-full max-w-xl mx-auto py-6 px-4 pb-24">
      {units.map((unit) => {
        const unitLessons = lessons.filter(l => l.unitId === unit.id);
        const completedInUnit = unitLessons.filter(l => completedLessonIds.has(l.id)).length;
        const isUnitCompleted = completedInUnit === unitLessons.length && unitLessons.length > 0;

        return (
          <div key={unit.id} className="mb-14">
            {/* Unit Header Card */}
            <div className={`p-5 rounded-3xl bg-gradient-to-r ${unit.color} text-white shadow-lg mb-8 relative overflow-hidden border-2 border-white/20`}>
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider bg-black/20 px-3 py-1 rounded-full w-fit mb-2">
                    <span>{unit.badge}</span>
                    <span>အခန်း {unit.number} (Unit {unit.number})</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-black">{unit.title}</h3>
                  <p className="text-xs md:text-sm font-semibold opacity-90 mt-1">{unit.description}</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl md:text-3xl font-black">
                    {completedInUnit}/{unitLessons.length}
                  </span>
                  <p className="text-[10px] uppercase font-bold tracking-wider opacity-80">ပြီးမြောက်မှု</p>
                </div>
              </div>

              {/* Decorative background glow */}
              <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
            </div>

            {/* Lesson Nodes Path */}
            <div className="flex flex-col items-center space-y-7 relative">
              {unitLessons.map((lesson, idx) => {
                const isCompleted = completedLessonIds.has(lesson.id);
                const isActive = lesson.id === activeLessonId;
                const isLocked = !isCompleted && !isActive;
                const offsetClass = getOffsetClass(idx);

                return (
                  <div
                    key={lesson.id}
                    className={`relative flex flex-col items-center ${offsetClass}`}
                  >
                    {/* Active Mascot Cheering next to the active node */}
                    {isActive && (
                      <div className="absolute -left-28 md:-left-36 top-1/2 -translate-y-1/2 z-20">
                        <PyitTainHtaung
                          expression="cheer"
                          size="sm"
                          message="စတင်လိုက်ပါ!"
                        />
                      </div>
                    )}

                    {/* Lesson Node Button */}
                    <div className="relative">
                      {/* Active pulsating beacon ring */}
                      {isActive && (
                        <div className="absolute inset-0 rounded-full bg-emerald-400/40 animate-ping" />
                      )}

                      <button
                        onClick={() => {
                          if (!isLocked) {
                            soundFx.playTap();
                            onSelectLesson(lesson);
                          }
                        }}
                        disabled={isLocked}
                        className={`pathway-node ${
                          isCompleted
                            ? 'pathway-node-completed'
                            : isActive
                            ? 'pathway-node-active'
                            : 'pathway-node-locked'
                        }`}
                        title={lesson.title}
                      >
                        {isCompleted ? (
                          <Check className="w-8 h-8 md:w-10 md:h-10 text-white stroke-[3.5]" />
                        ) : isActive ? (
                          <Star className="w-8 h-8 md:w-10 md:h-10 text-white fill-white animate-bounce-short" />
                        ) : lesson.isCheckpoint ? (
                          <Trophy className="w-7 h-7 text-slate-400" />
                        ) : (
                          <Lock className="w-7 h-7 text-slate-400" />
                        )}
                      </button>

                      {/* Small Star Badge on top of completed */}
                      {isCompleted && (
                        <div className="absolute -top-1 -right-1 bg-amber-400 text-amber-950 p-1 rounded-full border-2 border-white shadow-xs">
                          <Sparkles className="w-3.5 h-3.5 fill-amber-950" />
                        </div>
                      )}
                    </div>

                    {/* Node Title & Description Label */}
                    <div className="mt-2 text-center max-w-[170px]">
                      <span className="font-bold text-xs md:text-sm text-slate-800 line-clamp-1 block">
                        {lesson.title}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 line-clamp-1">
                        +{lesson.xpReward} XP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
