import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { PyitTainHtaung } from '../components/mascot/PyitTainHtaung';
import { Button3D } from '../components/ui/Button3D';
import { Smartphone, User, ShieldCheck, Sparkles } from 'lucide-react';
import { soundFx } from '../audio/audioEngine';

export const AuthPage: React.FC = () => {
  const { login, loginAsGuest } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('ဖုန်းနံပါတ် သို့မဟုတ် အသုံးပြုသူအမည် ထည့်သွင်းပေးပါ');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      const res = await login(identifier, displayName);
      if (!res.success) {
        setError(res.error || 'အကောင့်ဝင်ရောက်မှု မအောင်မြင်ပါ');
      } else {
        soundFx.playCorrect();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuest = async () => {
    soundFx.playTap();
    await loginAsGuest();
  };

  return (
    <div className="min-h-screen bg-[#f7f7f7] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 md:p-8 border-2 border-slate-200 shadow-lg flex flex-col items-center">
        {/* Mascot Greeting */}
        <PyitTainHtaung
          expression="cheer"
          size="md"
          message="မင်္ဂလာပါ! အတူတူ လေ့လာကြရအောင်"
          className="mb-2"
        />

        <h1 className="text-2xl md:text-3xl font-black text-slate-800 text-center">
          ပစ်တိုင်းထောင်
        </h1>
        <p className="text-xs md:text-sm font-bold text-slate-500 text-center mb-6">
          မြန်မာကျောင်းသားများအတွက် အခမဲ့ အင်္ဂလိပ်စာလေ့လာရေး
        </p>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-emerald-600" />
              ဖုန်းနံပါတ် သို့မဟုတ် အသုံးပြုသူအမည်
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="ဥပမာ - 09971234567 သို့မဟုတ် ThantZin"
              className="w-full p-3.5 bg-slate-50 border-2 border-slate-200 rounded-2xl font-bold text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#58cc02] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <User className="w-4 h-4 text-blue-600" />
              ပြသမည့် နာမည် (ရွေးချယ်ရန်)
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="ဥပမာ - သန့်ဇင်"
              className="w-full p-3.5 bg-slate-50 border-2 border-slate-200 rounded-2xl font-bold text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#58cc02] focus:outline-none transition-colors"
            />
          </div>

          {error && (
            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold border border-rose-200">
              {error}
            </div>
          )}

          <Button3D
            type="submit"
            variant="green"
            size="full"
            disabled={isSubmitting}
            className="mt-2"
          >
            {isSubmitting ? 'ဝင်ရောက်နေပါသည်...' : 'လေ့လာမှု စတင်မည်'}
          </Button3D>

          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-white px-3 text-xs font-bold text-slate-400 uppercase">သို့မဟုတ်</span>
          </div>

          <Button3D
            type="button"
            variant="white"
            size="full"
            onClick={handleGuest}
            className="text-slate-600"
          >
            <Sparkles className="w-4 h-4 mr-2 text-amber-500" />
            ဧည့်သည်အဖြစ် စမ်းသပ်မည် (Guest Mode)
          </Button3D>
        </form>

        {/* Offline Note */}
        <div className="mt-6 flex items-center space-x-2 text-[11px] text-slate-500 font-semibold bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>အင်တာနက်မရှိဘဲ အော့ဖ်လိုင်း အပြည့်အဝ အသုံးပြုနိုင်ပါသည်။</span>
        </div>
      </div>
    </div>
  );
};
