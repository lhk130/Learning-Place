import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, X } from 'lucide-react';
import { Button3D } from './Button3D';
import { PyitTainHtaung } from '../mascot/PyitTainHtaung';
import { useAuth } from '../../context/AuthContext';
import { soundFx } from '../../audio/audioEngine';

interface HeartRefillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartPractice?: () => void;
}

export const HeartRefillModal: React.FC<HeartRefillModalProps> = ({
  isOpen,
  onClose,
  onStartPractice
}) => {
  const { user, refillHearts } = useAuth();

  if (!isOpen) return null;

  const handleFullRefill = async () => {
    soundFx.playCorrect();
    await refillHearts();
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border-4 border-slate-100 flex flex-col items-center text-center"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Mascot Header */}
          <PyitTainHtaung
            expression={user?.hearts === 0 ? 'sad' : 'cheer'}
            size="md"
            className="my-2"
          />

          <h3 className="text-2xl font-black text-slate-800 mt-2">
            {user?.hearts === 0 ? 'အသဲများ ကုန်သွားပါပြီ!' : 'အသဲ ပြန်လည်ဖြည့်မည်'}
          </h3>

          <p className="text-slate-600 text-sm md:text-base mt-2 leading-relaxed">
            {user?.hearts === 0
              ? 'ပစ်တိုင်းထောင်လို ဘယ်နှစ်ကြိမ်လဲလဲ ပြန်ထနိုင်ဖို့ အောက်ပါအတိုင်း အသဲဖြည့်ပါ!'
              : `လက်ရှိ အသဲ ${user?.hearts ?? 5}/5 ခု ရှိပါသည်။ ပြည့်အောင် ပြန်ဖြည့်လိုပါသလား?`}
          </p>

          <div className="flex items-center space-x-2 my-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Heart
                key={i}
                className={`w-7 h-7 ${
                  i <= (user?.hearts ?? 5)
                    ? 'fill-rose-500 text-rose-500 scale-105'
                    : 'text-slate-300 fill-slate-100'
                }`}
              />
            ))}
          </div>

          <div className="w-full space-y-3 mt-2">
            <Button3D
              variant="green"
              size="full"
              onClick={handleFullRefill}
              className="flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              <span>အသဲအားလုံး အခမဲ့ဖြည့်မည် (5/5)</span>
            </Button3D>

            {onStartPractice && (
              <Button3D
                variant="white"
                size="full"
                onClick={() => {
                  onClose();
                  onStartPractice();
                }}
              >
                <span>ပြန်လည်လေ့ကျင့်ပြီး အသဲရယူမည်</span>
              </Button3D>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
