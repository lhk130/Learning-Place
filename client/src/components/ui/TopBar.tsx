import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSync } from '../../context/SyncContext';
import { Flame, Zap, Heart, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TopBarProps {
  onOpenHeartModal?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenHeartModal }) => {
  const { user } = useAuth();
  const { isOnline, pendingCount, isSyncing, syncNow } = useSync();
  const [showSyncTooltip, setShowSyncTooltip] = useState(false);

  const streak = user?.streak || 1;
  const xp = user?.xp || 0;
  const hearts = user?.hearts ?? 5;

  return (
    <header className="sticky top-0 z-30 w-full bg-white border-b-2 border-slate-200 px-4 py-2.5 flex items-center justify-between shadow-xs">
      {/* Brand & Mascot Icon */}
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center border border-amber-300">
          <span className="text-lg">🏮</span>
        </div>
        <div className="hidden sm:block">
          <h1 className="font-extrabold text-slate-800 text-sm md:text-base leading-tight">
            ပစ်တိုင်းထောင်
          </h1>
          <p className="text-[10px] text-slate-500 font-medium -mt-0.5">Pyit Tain Htaung</p>
        </div>
      </div>

      {/* Gamification Stats */}
      <div className="flex items-center space-x-3 md:space-x-6">
        {/* Streak */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-orange-50 text-orange-600 border border-orange-200 cursor-pointer"
          title={`ရက်ဆက်တိုက်: ${streak} ရက်`}
        >
          <Flame className="w-5 h-5 fill-orange-500 text-orange-500 animate-pulse-subtle" />
          <span className="font-black text-sm md:text-base">{streak}</span>
        </motion.div>

        {/* XP Points */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-600 border border-amber-200"
          title={`စုစုပေါင်း XP: ${xp}`}
        >
          <Zap className="w-5 h-5 fill-amber-500 text-amber-500" />
          <span className="font-black text-sm md:text-base">{xp}</span>
        </motion.div>

        {/* 5-Heart System */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          onClick={onOpenHeartModal}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded-xl border cursor-pointer ${
            hearts <= 1
              ? 'bg-rose-50 text-rose-600 border-rose-300 animate-pulse'
              : 'bg-rose-50/70 text-rose-500 border-rose-200'
          }`}
          title="အသဲအရေအတွက် (နှိပ်၍ ပြန်လည်ဖြည့်ပါ)"
        >
          <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
          <span className="font-black text-sm md:text-base">{hearts}/5</span>
        </motion.div>

        {/* Offline / Online Sync Pill */}
        <div className="relative">
          <button
            onClick={() => {
              setShowSyncTooltip(!showSyncTooltip);
              if (isOnline && pendingCount > 0) syncNow();
            }}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-xl text-xs font-bold transition-all border ${
              isOnline
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                : 'bg-slate-100 text-slate-600 border-slate-300'
            }`}
          >
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-slate-500" />
            )}
            <span className="hidden md:inline">
              {isOnline ? 'အွန်လိုင်း' : 'အော့ဖ်လိုင်း'}
            </span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.2 bg-blue-500 text-white rounded-full text-[10px] font-black">
                {pendingCount}
              </span>
            )}
            {isSyncing && <RefreshCw className="w-3 h-3 animate-spin text-emerald-600" />}
          </button>

          {/* Sync Tooltip */}
          <AnimatePresence>
            {showSyncTooltip && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="absolute right-0 mt-2 w-64 p-3 bg-white rounded-2xl border-2 border-slate-200 shadow-xl text-xs text-slate-700 z-50"
              >
                <div className="font-bold flex items-center justify-between mb-1 text-slate-800">
                  <span>{isOnline ? '🟢 အွန်လိုင်း ချိတ်ဆက်ထားသည်' : '⚪ အော့ဖ်လိုင်း မုဒ်'}</span>
                  {isOnline && (
                    <button
                      onClick={syncNow}
                      disabled={isSyncing}
                      className="text-blue-600 font-bold hover:underline flex items-center gap-1"
                    >
                      <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                      ဆင့်ခ်
                    </button>
                  )}
                </div>
                <p className="text-slate-500 leading-relaxed">
                  {pendingCount > 0
                    ? `ဆာဗာသို့ ပေးပို့ရန် ကျန်ရှိသော မှတ်တမ်း: ${pendingCount} ခု`
                    : 'အချက်အလက်များအားလုံး စက်ထဲတွင် လုံခြုံစွာ သိမ်းဆည်းထားပါသည်။'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
