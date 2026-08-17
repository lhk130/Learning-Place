import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SyncProvider } from './context/SyncContext';
import { db, type Unit, type Lesson, type UserProgress } from './db';
import { hydrateDatabaseIfEmpty } from './db/seed';
import { useLiveQuery } from 'dexie-react-hooks';
import { TopBar } from './components/ui/TopBar';
import { Navbar, type TabType } from './components/layout/Navbar';
import { PathwayMap } from './components/map/PathwayMap';
import { LeaderboardView } from './components/leaderboard/LeaderboardView';
import { P2PExportImport } from './components/p2p/P2PExportImport';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { AuthPage } from './pages/AuthPage';
import { LessonSessionPage } from './pages/LessonSessionPage';
import { HeartRefillModal } from './components/ui/HeartRefillModal';
import { soundFx } from './audio/audioEngine';

const MainAppContent: React.FC = () => {
  const { user, isLoading: authLoading, refillHearts } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('learn');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [showHeartModal, setShowHeartModal] = useState<boolean>(false);

  // Reactive queries from Dexie
  const units = useLiveQuery(() => db.units.orderBy('number').toArray(), []) || [];
  const lessons = useLiveQuery(() => db.lessons.toArray(), []) || [];
  const progressList = useLiveQuery(
    () => (user ? db.userProgress.where('userId').equals(user.id).toArray() : []),
    [user]
  ) || [];

  // Seed on startup if empty
  useEffect(() => {
    hydrateDatabaseIfEmpty();
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f7f7f7] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-12 h-12 border-4 border-[#58cc02] border-t-transparent rounded-full animate-spin" />
          <p className="font-bold text-slate-600 text-sm">ပစ်တိုင်းထောင်ကို ဖွင့်နေပါသည်...</p>
        </div>
      </div>
    );
  }

  // Not authenticated -> Show login screen
  if (!user) {
    return <AuthPage />;
  }

  // In active lesson quiz session
  if (activeLesson) {
    return (
      <LessonSessionPage
        lesson={activeLesson}
        onExit={() => setActiveLesson(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f7] flex flex-col md:flex-row font-burmese select-none">
      {/* Desktop Sidebar & Mobile Bottom Navigation */}
      <Navbar activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Bar */}
        <TopBar onOpenHeartModal={() => setShowHeartModal(true)} />

        {/* Tab Routing */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === 'learn' && (
            <PathwayMap
              units={units}
              lessons={lessons}
              progressList={progressList}
              onSelectLesson={(lesson) => {
                if ((user.hearts ?? 5) <= 0) {
                  setShowHeartModal(true);
                } else {
                  setActiveLesson(lesson);
                }
              }}
            />
          )}

          {activeTab === 'leaderboard' && <LeaderboardView />}

          {activeTab === 'p2p' && (
            <div className="p-4 md:p-6 pb-24">
              <P2PExportImport />
            </div>
          )}

          {activeTab === 'profile' && <ProfilePage />}

          {activeTab === 'settings' && <SettingsPage />}
        </main>
      </div>

      {/* Global Heart Refill Modal */}
      <HeartRefillModal
        isOpen={showHeartModal}
        onClose={() => setShowHeartModal(false)}
        onStartPractice={async () => {
          await refillHearts();
          setShowHeartModal(false);
        }}
      />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <SyncProvider>
        <MainAppContent />
      </SyncProvider>
    </AuthProvider>
  );
}

export default App;
