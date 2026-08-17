import React from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../db';
import { useLiveQuery } from 'dexie-react-hooks';
import { PyitTainHtaung } from '../components/mascot/PyitTainHtaung';
import { P2PExportImport } from '../components/p2p/P2PExportImport';
import { Button3D } from '../components/ui/Button3D';
import { Zap, Flame, CheckCircle, Smartphone, Calendar, LogOut, Heart } from 'lucide-react';
import { soundFx } from '../audio/audioEngine';

export const ProfilePage: React.FC = () => {
  const { user, logout, refillHearts } = useAuth();

  const progressList = useLiveQuery(
    () => (user ? db.userProgress.where('userId').equals(user.id).toArray() : []),
    [user]
  ) || [];

  const completedCount = progressList.filter(p => p.completed).length;

  const handleLogout = () => {
    soundFx.playTap();
    logout();
  };

  return (
    <div className="w-full max-w-xl mx-auto p-4 md:p-6 pb-24 space-y-6">
      {/* Profile Header Card */}
      <div className="p-6 bg-white rounded-3xl border-2 border-slate-200 shadow-sm flex items-center space-x-4">
        <PyitTainHtaung expression="proud" size="sm" />
        <div className="flex-1">
          <h2 className="text-xl md:text-2xl font-black text-slate-800">
            {user?.displayName || 'ကျောင်းသား'}
          </h2>
          <p className="text-xs font-bold text-slate-500 flex items-center gap-1 mt-0.5">
            <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
            {user?.phone ? user.phone : `@${user?.username}`}
          </p>
          <div className="flex items-center space-x-2 mt-2">
            <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[11px] font-extrabold rounded-full">
              ကြေးဝါလိဂ် (Bronze)
            </span>
          </div>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 bg-amber-50 rounded-2xl border-2 border-amber-200 flex flex-col items-center text-center">
          <Zap className="w-6 h-6 text-amber-500 fill-amber-500 mb-1" />
          <span className="text-xs font-bold text-amber-800">ရရှိ XP</span>
          <span className="text-lg md:text-xl font-black text-amber-900">{user?.xp || 0}</span>
        </div>

        <div className="p-4 bg-orange-50 rounded-2xl border-2 border-orange-200 flex flex-col items-center text-center">
          <Flame className="w-6 h-6 text-orange-500 fill-orange-500 mb-1" />
          <span className="text-xs font-bold text-orange-800">ရက်ဆက်</span>
          <span className="text-lg md:text-xl font-black text-orange-900">{user?.streak || 1} ရက်</span>
        </div>

        <div className="p-4 bg-emerald-50 rounded-2xl border-2 border-emerald-200 flex flex-col items-center text-center">
          <CheckCircle className="w-6 h-6 text-emerald-600 mb-1" />
          <span className="text-xs font-bold text-emerald-800">ပြီးမြောက်မှု</span>
          <span className="text-lg md:text-xl font-black text-emerald-900">{completedCount} ခု</span>
        </div>
      </div>

      {/* Daily Streak History Card */}
      <div className="p-5 bg-white rounded-3xl border-2 border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-orange-500" />
            <h3 className="font-black text-slate-800 text-base">နေ့စဉ်လေ့လာမှု ပြက္ခဒိန်</h3>
          </div>
          <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
            {user?.streak} ရက်ဆက်တိုက် လေ့လာထားသည်
          </span>
        </div>

        {/* 7-day visual week bar */}
        <div className="flex justify-between items-center gap-1">
          {['တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ', 'တနင်္ဂနွေ'].map((day, idx) => {
            const isToday = idx === 0; // represent active
            return (
              <div key={day} className="flex flex-col items-center flex-1">
                <div
                  className={`w-9 h-9 md:w-11 md:h-11 rounded-2xl flex items-center justify-center font-black text-xs md:text-sm mb-1.5 transition-transform ${
                    isToday
                      ? 'bg-orange-500 text-white shadow-sm scale-105'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <Flame className={`w-4 h-4 ${isToday ? 'fill-white' : ''}`} />
                </div>
                <span className="text-[10px] font-bold text-slate-500">{day.slice(0, 3)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* P2P Zapya/ShareIt Backup & Share */}
      <P2PExportImport />

      {/* Logout / Switch Account */}
      <div className="pt-2">
        <Button3D
          variant="white"
          size="full"
          onClick={handleLogout}
          className="text-rose-600 border-rose-200 hover:bg-rose-50"
        >
          <LogOut className="w-4 h-4 mr-2" />
          အကောင့်မှ ထွက်မည် / အကောင့်ပြောင်းမည်
        </Button3D>
      </div>
    </div>
  );
};
