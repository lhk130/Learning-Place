import React, { useState } from 'react';
import { useSync } from '../context/SyncContext';
import { soundFx } from '../audio/audioEngine';
import { Button3D } from '../components/ui/Button3D';
import { Volume2, VolumeX, Type, Database, RefreshCw, Check, Sparkles } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { isOnline, pendingCount, isSyncing, syncNow } = useSync();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [selectedFont, setSelectedFont] = useState('Pyidaungsu');
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundFx.setSoundEnabled(next);
    if (next) soundFx.playTap();
  };

  const handleToggleSpeech = () => {
    const next = !speechEnabled;
    setSpeechEnabled(next);
    soundFx.setSpeechEnabled(next);
    if (next) soundFx.speak('Audio pronunciation enabled', 'en-US');
  };

  const handleFontChange = (font: string) => {
    setSelectedFont(font);
    document.documentElement.style.setProperty('--font-burmese', `"${font}", sans-serif`);
    soundFx.playTap();
  };

  return (
    <div className="w-full max-w-xl mx-auto p-4 md:p-6 pb-24 space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black text-slate-800">စနစ် ဆက်တင်များ</h2>
        <p className="text-xs md:text-sm font-semibold text-slate-500">System Preferences & Offline Controls</p>
      </div>

      {/* Font Family Preference */}
      <div className="p-5 bg-white rounded-3xl border-2 border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center space-x-2 text-slate-800 font-bold">
          <Type className="w-5 h-5 text-[#58cc02]" />
          <h3>မြန်မာဖောင့် ရွေးချယ်မှု (Myanmar Unicode)</h3>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          ဖုန်းတိုင်းတွင် စာလုံးပေါင်းသတ်ပုံ အမှန်ကန်ဆုံး မြင်တွေ့နိုင်ရန် အောက်ပါဖောင့်များကို ရွေးချယ်နိုင်ပါသည်:
        </p>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          {['Pyidaungsu', 'Noto Sans Myanmar', 'Padauk', 'System Unicode'].map((font) => {
            const isSelected = selectedFont === font;
            return (
              <button
                key={font}
                onClick={() => handleFontChange(font)}
                className={`p-3 rounded-2xl border-2 font-bold text-xs md:text-sm text-left flex items-center justify-between transition-all ${
                  isSelected
                    ? 'border-[#58cc02] bg-emerald-50 text-[#58cc02]'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span>{font}</span>
                {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Audio & Sound Preferences */}
      <div className="p-5 bg-white rounded-3xl border-2 border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-slate-800 font-bold">
            {soundEnabled ? <Volume2 className="w-5 h-5 text-blue-500" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
            <div>
              <p className="text-sm md:text-base font-black">အသံ အထူးပြုလုပ်ချက်များ</p>
              <p className="text-xs text-slate-500 font-medium">Sound Effects (Correct/Wrong Chimes)</p>
            </div>
          </div>
          <button
            onClick={handleToggleSound}
            className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${
              soundEnabled ? 'bg-[#58cc02]' : 'bg-slate-300'
            }`}
          >
            <div
              className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${
                soundEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="border-t border-slate-100" />

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-slate-800 font-bold">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <div>
              <p className="text-sm md:text-base font-black">အင်္ဂလိပ် အသံထွက် ဖွင့်ထားမည်</p>
              <p className="text-xs text-slate-500 font-medium">Native Voice Pronunciation</p>
            </div>
          </div>
          <button
            onClick={handleToggleSpeech}
            className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${
              speechEnabled ? 'bg-[#58cc02]' : 'bg-slate-300'
            }`}
          >
            <div
              className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${
                speechEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Offline Storage & Sync Controls */}
      <div className="p-5 bg-white rounded-3xl border-2 border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center space-x-2 text-slate-800 font-bold">
          <Database className="w-5 h-5 text-indigo-500" />
          <h3>အော့ဖ်လိုင်း ဆာဗာ ချိတ်ဆက်မှု အခြေအနေ</h3>
        </div>

        <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
          <div className="flex justify-between items-center font-bold">
            <span className="text-slate-600">အင်တာနက် အခြေအနေ:</span>
            <span className={isOnline ? 'text-emerald-600' : 'text-slate-500'}>
              {isOnline ? '🟢 အွန်လိုင်း (Online)' : '⚪ အော့ဖ်လိုင်း (Offline)'}
            </span>
          </div>

          <div className="flex justify-between items-center font-bold">
            <span className="text-slate-600">ဆာဗာသို့ ပေးပို့ရန် ကျန်ရှိမှု:</span>
            <span className="text-blue-600">{pendingCount} ခု</span>
          </div>
        </div>

        <Button3D
          variant="blue"
          size="full"
          disabled={!isOnline || isSyncing}
          onClick={syncNow}
          className="flex items-center justify-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? 'ချိတ်ဆက်နေပါသည်...' : 'ဆာဗာနှင့် ချက်ချင်း ဆင့်ခ်လုပ်မည် (Sync Now)'}</span>
        </Button3D>
      </div>
    </div>
  );
};
