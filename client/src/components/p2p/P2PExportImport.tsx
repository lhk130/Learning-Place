import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { syncManager } from '../../db/syncManager';
import { Button3D } from '../ui/Button3D';
import { Download, Upload, Share2, CheckCircle, AlertTriangle, FileText } from 'lucide-react';
import { soundFx } from '../../audio/audioEngine';

export const P2PExportImport: React.FC = () => {
  const { user } = useAuth();
  const [exportJson, setExportJson] = useState<string | null>(null);
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    if (!user) return;
    try {
      soundFx.playTap();
      const json = await syncManager.exportUserData(user.id);
      setExportJson(json);

      // Create download blob
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `PyitTainHtaung_Backup_${user.username}_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setImportStatus({
        type: 'success',
        message: 'လေ့လာမှုမှတ်တမ်းဖိုင် (JSON) ကို အောင်မြင်စွာ ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ! Zapya သို့မဟုတ် ShareIt ဖြင့် သူငယ်ချင်းများထံ ပေးပို့နိုင်ပါပြီ။'
      });
    } catch (err: any) {
      setImportStatus({
        type: 'error',
        message: err.message || 'ဖိုင်ထုတ်ယူရာတွင် ချို့ယွင်းချက် ဖြစ်ပေါ်ပါသည်'
      });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        const result = await syncManager.importUserData(content);
        if (result.success) {
          soundFx.playCorrect();
          setImportStatus({ type: 'success', message: result.message });
        } else {
          soundFx.playIncorrect();
          setImportStatus({ type: 'error', message: result.message });
        }
      } catch (err: any) {
        soundFx.playIncorrect();
        setImportStatus({ type: 'error', message: 'ဖိုင်ဖတ်ရှုရာတွင် ချို့ယွင်းချက် ဖြစ်ပေါ်ပါသည်' });
      }
    };
    reader.readAsText(file);
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="w-full max-w-xl mx-auto p-4 md:p-6 bg-white rounded-3xl border-2 border-slate-200 shadow-sm space-y-6">
      {/* Title */}
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-sky-100 text-sky-600 rounded-2xl">
          <Share2 className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-800">
            အော့ဖ်လိုင်း မှတ်တမ်းမျှဝေခြင်း
          </h2>
          <p className="text-xs md:text-sm font-semibold text-slate-500">
            Zapya / ShareIt Peer-to-Peer Progress Backup & Restore
          </p>
        </div>
      </div>

      <p className="text-sm text-slate-600 leading-relaxed">
        အင်တာနက် မရှိသည့် အခြေအနေတွင် မိမိ၏ သင်ခန်းစာပြီးမြောက်မှုနှင့် XP မှတ်တမ်းများကို ဖိုင်အဖြစ် ထုတ်ယူပြီး Zapya/ShareIt မှတစ်ဆင့် အခြားဖုန်းများသို့ ပို့ဆောင်နိုင်ပါသည်။
      </p>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Export Card */}
        <div className="p-5 rounded-2xl bg-emerald-50/70 border-2 border-emerald-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-emerald-800 font-bold mb-2">
              <Download className="w-5 h-5" />
              <span>ဖိုင် ထုတ်ယူမည် (Export)</span>
            </div>
            <p className="text-xs text-emerald-900/80 mb-4 leading-relaxed">
              လက်ရှိ လေ့လာမှုမှတ်တမ်းများကို `.json` ဖိုင်အဖြစ် ဒေါင်းလုဒ်ဆွဲမည်။
            </p>
          </div>
          <Button3D variant="green" size="md" onClick={handleExport} className="w-full">
            ဖိုင် ဒေါင်းလုဒ်ရယူမည်
          </Button3D>
        </div>

        {/* Import Card */}
        <div className="p-5 rounded-2xl bg-sky-50/70 border-2 border-sky-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-sky-800 font-bold mb-2">
              <Upload className="w-5 h-5" />
              <span>ဖိုင် တင်သွင်းမည် (Import)</span>
            </div>
            <p className="text-xs text-sky-900/80 mb-4 leading-relaxed">
              သူငယ်ချင်းထံမှ ရရှိထားသော `.json` မှတ်တမ်းဖိုင်ကို ထည့်သွင်းမည်။
            </p>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept=".json"
            className="hidden"
          />
          <Button3D
            variant="blue"
            size="md"
            onClick={() => fileInputRef.current?.click()}
            className="w-full"
          >
            ဖိုင် ရွေးချယ်မည်
          </Button3D>
        </div>
      </div>

      {/* Status Notice */}
      {importStatus && (
        <div
          className={`p-4 rounded-2xl border-2 flex items-start space-x-3 ${
            importStatus.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {importStatus.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          )}
          <p className="text-xs md:text-sm font-bold">{importStatus.message}</p>
        </div>
      )}

      {/* Schema Information Note */}
      <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500">
        <p className="font-bold text-slate-700 mb-1 flex items-center gap-1">
          <FileText className="w-4 h-4" />
          လုံခြုံရေးနှင့် စံသတ်မှတ်ချက် (P2P Schema 1.0)
        </p>
        UUID စနစ်ဖြင့် ချိတ်ဆက်ထားသောကြောင့် ဒေတာများ ထပ်မံထည့်သွင်းရာတွင် ရောထွေးပျက်စီးမှု မရှိစေရန် အလိုအလျောက် စစ်ဆေးပြီး ပေါင်းစည်းပေးပါသည်။
      </div>
    </div>
  );
};
