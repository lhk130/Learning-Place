import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { PyitTainHtaung } from '../mascot/PyitTainHtaung';
import { Button3D } from '../ui/Button3D';
import { Zap, Flame, Target, Award } from 'lucide-react';
import { soundFx } from '../../audio/audioEngine';

interface LessonCompleteModalProps {
  xpEarned: number;
  accuracy: number;
  streak: number;
  onFinish: () => void;
}

export const LessonCompleteModal: React.FC<LessonCompleteModalProps> = ({
  xpEarned,
  accuracy,
  streak,
  onFinish
}) => {
  useEffect(() => {
    soundFx.playFanfare();

    // Trigger colorful confetti celebration
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 }
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 }
        });
      }, 300);
    } catch (e) {
      // ignore
    }
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md flex flex-col items-center text-center"
      >
        {/* Animated Cheerful Mascot */}
        <PyitTainHtaung
          expression="proud"
          size="lg"
          message="သင် အောင်မြင်သွားပါပြီ!"
          className="mb-4"
        />

        <h2 className="text-3xl md:text-4xl font-black text-[#58cc02] tracking-tight">
          သင်ခန်းစာ ပြီးမြောက်ပါပြီ!
        </h2>
        <p className="text-sm md:text-base font-bold text-slate-600 mt-1">
          ပစ်တိုင်းထောင်လို ဇွဲရှိရှိ လေ့လာမှုအတွက် ဂုဏ်ယူပါသည်!
        </p>

        {/* Stats Grid */}
        <div className="w-full grid grid-cols-3 gap-3 my-8">
          {/* XP Card */}
          <div className="p-3.5 bg-amber-50 rounded-2xl border-2 border-amber-200 flex flex-col items-center">
            <div className="p-2 bg-amber-100 rounded-xl text-amber-600 mb-1">
              <Zap className="w-6 h-6 fill-amber-500" />
            </div>
            <span className="text-xs font-bold text-amber-800 uppercase">စုစုပေါင်း</span>
            <span className="text-xl md:text-2xl font-black text-amber-900">+{xpEarned} XP</span>
          </div>

          {/* Accuracy Card */}
          <div className="p-3.5 bg-emerald-50 rounded-2xl border-2 border-emerald-200 flex flex-col items-center">
            <div className="p-2 bg-emerald-100 rounded-xl text-emerald-600 mb-1">
              <Target className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-emerald-800 uppercase">တိကျမှု</span>
            <span className="text-xl md:text-2xl font-black text-emerald-900">{accuracy}%</span>
          </div>

          {/* Streak Card */}
          <div className="p-3.5 bg-orange-50 rounded-2xl border-2 border-orange-200 flex flex-col items-center">
            <div className="p-2 bg-orange-100 rounded-xl text-orange-600 mb-1">
              <Flame className="w-6 h-6 fill-orange-500" />
            </div>
            <span className="text-xs font-bold text-orange-800 uppercase">ရက်ဆက်</span>
            <span className="text-xl md:text-2xl font-black text-orange-900">{streak} ရက်</span>
          </div>
        </div>

        {/* Action Button */}
        <Button3D
          variant="green"
          size="full"
          onClick={onFinish}
          className="text-lg py-4"
        >
          ဆက်လက်လေ့လာမည် (Continue)
        </Button3D>
      </motion.div>
    </div>
  );
};
