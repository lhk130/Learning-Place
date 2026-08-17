import React, { createContext, useContext, useState, useEffect } from 'react';
import { syncManager } from '../db/syncManager';
import { db } from '../db';
import { useLiveQuery } from 'dexie-react-hooks';

interface SyncContextType {
  isOnline: boolean;
  pendingCount: number;
  isSyncing: boolean;
  syncNow: () => Promise<void>;
}

const SyncContext = createContext<SyncContextType | undefined>(undefined);

export const SyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState<boolean>(syncManager.getOnlineStatus());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Watch pending items in IndexedDB sync queue
  const pendingItems = useLiveQuery(() => db.syncQueue.toArray(), []);
  const pendingCount = pendingItems?.length || 0;

  useEffect(() => {
    const unsubscribe = syncManager.subscribeOnlineStatus((online) => {
      setIsOnline(online);
    });
    return () => unsubscribe();
  }, []);

  const syncNow = async () => {
    if (!isOnline || isSyncing) return;
    try {
      setIsSyncing(true);
      await syncManager.flushQueue();
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <SyncContext.Provider value={{ isOnline, pendingCount, isSyncing, syncNow }}>
      {children}
    </SyncContext.Provider>
  );
};

export const useSync = () => {
  const context = useContext(SyncContext);
  if (!context) throw new Error('useSync must be used within a SyncProvider');
  return context;
};
