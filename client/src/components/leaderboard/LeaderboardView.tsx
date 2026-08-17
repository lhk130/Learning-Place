import React, { useState, useEffect } from 'react';
import { db, type User } from '../../db';
import { useAuth } from '../../context/AuthContext';
import { useSync } from '../../context/SyncContext';
import { Trophy, Flame, Zap, Crown, Medal, UserCheck, Globe, Smartphone } from 'lucide-react';
import { soundFx } from '../../audio/audioEngine';

interface LeaderboardEntry {
  rank: number;
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  xp: number;
  streak: number;
  league: string;
  badge: string;
}

export const LeaderboardView: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { isOnline } = useSync();
  const [tab, setTab] = useState<'local' | 'online'>('online');
  const [onlineList, setOnlineList] = useState<LeaderboardEntry[]>([]);
  const [localList, setLocalList] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load both local and online leaderboards
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        // 1. Fetch Local Dexie users
        const localUsers = await db.users.orderBy('xp').reverse().toArray();
        const formattedLocal: LeaderboardEntry[] = localUsers.map((u, idx) => ({
          rank: idx + 1,
          id: u.id,
          username: u.username,
          displayName: u.displayName,
          avatar: u.avatar || 'mascot-cheer',
          xp: u.xp,
          streak: u.streak,
          league: idx === 0 ? 'ပတ္တမြားလိဂ် (Ruby)' : idx <= 2 ? 'ရွှေလိဂ် (Gold)' : 'ကြေးဝါလိဂ် (Bronze)',
          badge: idx === 0 ? '💎' : idx === 1 ? '🥇' : idx === 2 ? '🥈' : '🥉'
        }));
        setLocalList(formattedLocal);

        // 2. Fetch server leaderboard if online
        if (isOnline) {
          try {
            const res = await fetch('/api/leaderboard?limit=25');
            if (res.ok) {
              const data = await res.json();
              if (data.leaderboard) {
                setOnlineList(data.leaderboard);
              }
            }
          } catch (e) {
            console.warn('Could not reach online leaderboard, using local:', e);
          }
        }
      } catch (err) {
        console.error('Error loading leaderboard:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [isOnline, currentUser]);

  const activeList = tab === 'online' && isOnline && onlineList.length > 0 ? onlineList : localList;

  return (
    <div className="w-full max-w-xl mx-auto p-4 md:p-6 pb-24">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex p-3 bg-amber-100 rounded-3xl text-amber-600 mb-2 shadow-xs border border-amber-300">
          <Trophy className="w-8 h-8" />
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-slate-800">
          ထိပ်တန်း လေ့လာသူများ စာရင်း
        </h2>
        <p className="text-xs md:text-sm font-semibold text-slate-500 mt-1">
          ပစ်တိုင်းထောင် လိဂ်အဆင့်သတ်မှတ်ချက်
        </p>
      </div>

      {/* Tabs Switcher */}
      <div className="flex bg-slate-200/80 p-1.5 rounded-2xl mb-6">
        <button
          onClick={() => {
            soundFx.playTap();
            setTab('online');
          }}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs md:text-sm transition-all flex items-center justify-center gap-1.5 ${
            tab === 'online'
              ? 'bg-white text-slate-800 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>ဗဟိုဆာဗာ စာရင်း (Online)</span>
        </button>

        <button
          onClick={() => {
            soundFx.playTap();
            setTab('local');
          }}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs md:text-sm transition-all flex items-center justify-center gap-1.5 ${
            tab === 'local'
              ? 'bg-white text-slate-800 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span>စက်တွင်း စာရင်း (Local)</span>
        </button>
      </div>

      {/* Top 3 Podium (if we have at least 3) */}
      {activeList.length >= 3 && (
        <div className="flex items-end justify-center gap-2 md:gap-4 mb-8 pt-4">
          {/* 2nd Place */}
          <div className="flex flex-col items-center flex-1 max-w-[120px]">
            <div className="text-lg">🥈</div>
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-slate-200 border-2 border-slate-300 flex items-center justify-center font-black text-slate-700 shadow-xs mb-1">
              {activeList[1].displayName.slice(0, 2)}
            </div>
            <p className="text-xs font-bold text-slate-800 line-clamp-1 text-center">
              {activeList[1].displayName}
            </p>
            <span className="text-[11px] font-black text-amber-600">{activeList[1].xp} XP</span>
            <div className="w-full h-16 bg-slate-200 rounded-t-2xl mt-2 flex items-center justify-center font-black text-slate-500">
              2
            </div>
          </div>

          {/* 1st Place */}
          <div className="flex flex-col items-center flex-1 max-w-[130px] -mt-4">
            <div className="text-2xl animate-bounce-short">👑</div>
            <div className="w-16 h-16 md:w-18 md:h-18 rounded-2xl bg-amber-400 border-2 border-amber-500 flex items-center justify-center font-black text-amber-950 shadow-md mb-1">
              {activeList[0].displayName.slice(0, 2)}
            </div>
            <p className="text-xs md:text-sm font-black text-slate-900 line-clamp-1 text-center">
              {activeList[0].displayName}
            </p>
            <span className="text-xs font-black text-amber-600">{activeList[0].xp} XP</span>
            <div className="w-full h-24 bg-amber-300 border-t-2 border-amber-400 rounded-t-2xl mt-2 flex items-center justify-center font-black text-amber-900 text-lg">
              1
            </div>
          </div>

          {/* 3rd Place */}
          <div className="flex flex-col items-center flex-1 max-w-[120px]">
            <div className="text-lg">🥉</div>
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-amber-100 border-2 border-amber-200 flex items-center justify-center font-black text-amber-800 shadow-xs mb-1">
              {activeList[2].displayName.slice(0, 2)}
            </div>
            <p className="text-xs font-bold text-slate-800 line-clamp-1 text-center">
              {activeList[2].displayName}
            </p>
            <span className="text-[11px] font-black text-amber-600">{activeList[2].xp} XP</span>
            <div className="w-full h-12 bg-amber-100 rounded-t-2xl mt-2 flex items-center justify-center font-black text-amber-800">
              3
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard Table */}
      <div className="bg-white rounded-3xl border-2 border-slate-200 overflow-hidden shadow-xs">
        {activeList.map((item, index) => {
          const isMe = currentUser?.id === item.id;
          return (
            <div
              key={item.id || index}
              className={`flex items-center justify-between p-4 border-b border-slate-100 transition-colors ${
                isMe ? 'bg-emerald-50/80 border-emerald-200 font-black' : 'hover:bg-slate-50'
              }`}
            >
              {/* Rank & User Details */}
              <div className="flex items-center space-x-3">
                <span
                  className={`w-7 text-center font-black text-sm ${
                    item.rank === 1
                      ? 'text-amber-500'
                      : item.rank === 2
                      ? 'text-slate-400'
                      : item.rank === 3
                      ? 'text-amber-700'
                      : 'text-slate-400'
                  }`}
                >
                  {item.rank}
                </span>

                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-sm">
                  {item.displayName.slice(0, 2)}
                </div>

                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-bold text-sm md:text-base text-slate-800">
                      {item.displayName}
                    </span>
                    {isMe && (
                      <span className="px-1.5 py-0.5 bg-[#58cc02] text-white rounded-md text-[10px] font-bold">
                        မိမိ
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {item.league || 'ကြေးဝါလိဂ်'}
                  </span>
                </div>
              </div>

              {/* XP & Streak */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1 text-orange-500 text-xs font-bold">
                  <Flame className="w-4 h-4 fill-orange-500" />
                  <span>{item.streak}</span>
                </div>

                <div className="flex items-center space-x-1 text-amber-600 font-black text-sm md:text-base">
                  <Zap className="w-4 h-4 fill-amber-500" />
                  <span>{item.xp} XP</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
