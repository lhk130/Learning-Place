import { db, type User, type UserProgress, type SyncQueueItem } from './index';

export interface P2PExportPackage {
  version: string;
  app: string;
  exportedAt: string;
  payload: {
    user: User;
    progress: UserProgress[];
    stats: {
      totalLessonsCompleted: number;
      totalXp: number;
      streak: number;
    };
  };
}

class SyncManager {
  private isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private syncInProgress: boolean = false;
  private listeners: Array<(online: boolean) => void> = [];

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.notifyListeners();
        this.flushQueue();
      });

      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.notifyListeners();
      });
    }
  }

  public getOnlineStatus(): boolean {
    return this.isOnline;
  }

  public subscribeOnlineStatus(cb: (online: boolean) => void) {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter(l => l !== cb);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(cb => cb(this.isOnline));
  }

  // Queue a progress item to be synced
  public async queueProgress(userId: string, progress: UserProgress, user: User) {
    // 1. Save to local Dexie userProgress
    await db.userProgress.put(progress);

    // 2. Update local user stats in Dexie
    await db.users.put(user);

    // 3. Add to sync queue
    const queueItem: SyncQueueItem = {
      id: crypto.randomUUID(),
      userId,
      action: 'PROGRESS_COMPLETED',
      payload: {
        progress,
        userStats: {
          xp: user.xp,
          streak: user.streak,
          hearts: user.hearts,
          lastStreakDate: user.lastStreakDate,
          displayName: user.displayName
        }
      },
      createdAt: new Date().toISOString(),
      attempts: 0
    };
    await db.syncQueue.add(queueItem);

    // 4. If online, trigger immediate sync
    if (this.isOnline) {
      this.flushQueue();
    }
  }

  // Flush queued items to backend SQLite
  public async flushQueue(): Promise<{ synced: number; error?: string }> {
    if (this.syncInProgress || !this.isOnline) {
      return { synced: 0 };
    }

    try {
      this.syncInProgress = true;
      const queuedItems = await db.syncQueue.toArray();
      if (queuedItems.length === 0) {
        return { synced: 0 };
      }

      console.log(`📡 Attempting to sync ${queuedItems.length} items to backend server...`);

      // Group by user
      const userMap = new Map<string, { progressList: any[]; latestUserStats: any; queueIds: string[] }>();

      for (const item of queuedItems) {
        if (!userMap.has(item.userId)) {
          userMap.set(item.userId, { progressList: [], latestUserStats: null, queueIds: [] });
        }
        const entry = userMap.get(item.userId)!;
        entry.queueIds.push(item.id);
        if (item.payload?.progress) {
          entry.progressList.push(item.payload.progress);
        }
        if (item.payload?.userStats) {
          entry.latestUserStats = item.payload.userStats;
        }
      }

      let totalSynced = 0;

      for (const [userId, data] of userMap.entries()) {
        try {
          const res = await fetch('/api/sync/push', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId,
              queue: data.progressList,
              userStats: data.latestUserStats,
              deviceId: 'web-client'
            })
          });

          if (res.ok) {
            // Remove sent items from sync queue
            await db.syncQueue.bulkDelete(data.queueIds);

            // Mark local progress as synced
            for (const p of data.progressList) {
              if (p.id) {
                await db.userProgress.update(p.id, { synced: true });
              }
            }
            totalSynced += data.progressList.length;
          } else {
            console.warn('Sync push responded with status:', res.status);
          }
        } catch (err) {
          console.warn('Network sync push failed (device may be intermittent offline):', err);
        }
      }

      console.log(`✅ Background sync completed: ${totalSynced} items synced.`);
      return { synced: totalSynced };
    } catch (err: any) {
      console.error('Flush queue error:', err);
      return { synced: 0, error: err.message };
    } finally {
      this.syncInProgress = false;
    }
  }

  // Generate P2P Zapya / ShareIt Export package
  public async exportUserData(userId: string): Promise<string> {
    const user = await db.users.get(userId);
    if (!user) throw new Error('User not found');

    const progress = await db.userProgress.where('userId').equals(userId).toArray();

    const exportData: P2PExportPackage = {
      version: '1.0',
      app: 'PyitTainHtaung-Myanmar',
      exportedAt: new Date().toISOString(),
      payload: {
        user,
        progress,
        stats: {
          totalLessonsCompleted: progress.filter(p => p.completed).length,
          totalXp: user.xp,
          streak: user.streak
        }
      }
    };

    return JSON.stringify(exportData, null, 2);
  }

  // Import and validate P2P Zapya / ShareIt package
  public async importUserData(jsonString: string): Promise<{ success: boolean; message: string; user?: User }> {
    try {
      const parsed = JSON.parse(jsonString);

      // Schema and version validation
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('တရားမဝင်သော JSON ဖိုင်ဖြစ်ပါသည် (Invalid JSON format)');
      }

      if (parsed.version !== '1.0' || parsed.app !== 'PyitTainHtaung-Myanmar') {
        throw new Error('ပစ်တိုင်းထောင် မှတ်တမ်းဖိုင် ဗားရှင်းနှင့် မကိုက်ညီပါ (Schema version mismatch)');
      }

      if (!parsed.payload || !parsed.payload.user || !Array.isArray(parsed.payload.progress)) {
        throw new Error('ဖိုင်တွင်း အချက်အလက်များ မပြည့်စုံပါ (Incomplete payload keys)');
      }

      const importedUser: User = parsed.payload.user;
      const importedProgress: UserProgress[] = parsed.payload.progress;

      // Upsert user into Dexie
      await db.users.put(importedUser);

      // Merge progress into Dexie
      for (const p of importedProgress) {
        const existing = await db.userProgress.where({ userId: p.userId, lessonId: p.lessonId }).first();
        if (!existing || (!existing.completed && p.completed) || (p.score > existing.score)) {
          await db.userProgress.put({
            ...p,
            id: p.id || crypto.randomUUID(),
            synced: false
          });
        }
      }

      // If online, flush imported data to central SQLite server
      this.flushQueue();

      return {
        success: true,
        message: `${importedUser.displayName} ၏ လေ့လာမှုမှတ်တမ်း (${importedProgress.length} ခု) အောင်မြင်စွာ တင်သွင်းပြီးပါပြီ!`,
        user: importedUser
      };
    } catch (err: any) {
      return {
        success: false,
        message: err.message || 'ဖိုင်တင်သွင်းရာတွင် ချို့ယွင်းချက် ဖြစ်ပေါ်နေပါသည်'
      };
    }
  }
}

export const syncManager = new SyncManager();
