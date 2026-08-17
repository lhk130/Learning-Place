import React from 'react';
import { Map, Trophy, Share2, User, Settings } from 'lucide-react';
import { soundFx } from '../../audio/audioEngine';

export type TabType = 'learn' | 'leaderboard' | 'p2p' | 'profile' | 'settings';

interface NavbarProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab }) => {
  const tabs = [
    { id: 'learn', label: 'လေ့လာရန်', english: 'Learn', icon: Map },
    { id: 'leaderboard', label: 'အဆင့်စာရင်း', english: 'Leaderboard', icon: Trophy },
    { id: 'p2p', label: 'မျှဝေရန်', english: 'Zapya Share', icon: Share2 },
    { id: 'profile', label: 'မှတ်တမ်း', english: 'Profile', icon: User },
    { id: 'settings', label: 'ဆက်တင်', english: 'Settings', icon: Settings },
  ];

  const handleTabClick = (tabId: TabType) => {
    soundFx.playTap();
    onSelectTab(tabId);
  };

  return (
    <>
      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t-2 border-slate-200 px-2 py-1 flex justify-around items-center shadow-lg">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id as TabType)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
                isActive
                  ? 'text-[#58cc02] font-black scale-105'
                  : 'text-slate-500 hover:text-slate-700 font-semibold'
              }`}
            >
              <div className={`p-1.5 rounded-xl ${isActive ? 'bg-emerald-50 text-[#58cc02]' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] leading-tight mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r-2 border-slate-200 h-screen sticky top-0 p-4 justify-between z-30">
        <div>
          {/* Logo / Brand Header */}
          <div className="flex items-center space-x-3 px-3 py-4 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-amber-400 border-b-4 border-amber-600 flex items-center justify-center shadow-md">
              <span className="text-2xl">🏮</span>
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800 tracking-tight">ပစ်တိုင်းထောင်</h2>
              <p className="text-xs font-bold text-[#58cc02] uppercase tracking-wider">Myanmar English</p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id as TabType)}
                  className={`w-full flex items-center space-x-4 px-4 py-3 rounded-2xl transition-all text-left font-black text-sm uppercase tracking-wide border-2 ${
                    isActive
                      ? 'bg-emerald-50 text-[#58cc02] border-[#58cc02] border-b-4 shadow-xs'
                      : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <Icon className={`w-6 h-6 ${isActive ? 'text-[#58cc02]' : 'text-slate-400'}`} />
                  <div>
                    <div className="leading-tight">{tab.label}</div>
                    <div className="text-[10px] text-slate-400 font-bold tracking-normal capitalize">{tab.english}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Motivational Footer Banner */}
        <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 font-medium leading-relaxed">
          <p className="font-bold flex items-center gap-1.5 mb-1 text-amber-950">
            <span>✨</span> နေ့စဉ်ဆောင်ပုဒ်
          </p>
          "ပစ်တိုင်းထောင်လို ကြိုးစားက၊ တစ်နေ့ မုချ အောင်မြင်ရမည်။"
        </div>
      </aside>
    </>
  );
};
