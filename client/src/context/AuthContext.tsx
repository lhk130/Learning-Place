import React, { createContext, useContext, useState, useEffect } from 'react';
import { db, type User } from '../db';
import { syncManager } from '../db/syncManager';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (identifier: string, displayName?: string) => Promise<{ success: boolean; error?: string }>;
  loginAsGuest: () => Promise<void>;
  logout: () => void;
  updateUserStats: (xpDelta: number, heartsDelta: number, completedLessonId?: string) => Promise<void>;
  refillHearts: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ACTIVE_USER_KEY = 'pyit_active_user_id';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load active user on startup
  useEffect(() => {
    async function loadUser() {
      try {
        const savedUserId = localStorage.getItem(ACTIVE_USER_KEY);
        if (savedUserId) {
          const localUser = await db.users.get(savedUserId);
          if (localUser) {
            setUser(localUser);
          }
        }
      } catch (err) {
        console.error('Failed to load active user:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, []);

  const login = async (identifier: string, displayName?: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const cleanId = identifier.trim();
      const isPhone = /^[0-9+]+$/.test(cleanId);

      // Check local Dexie first for instant offline login
      let existingUser = await db.users.where('username').equals(cleanId).first();
      if (!existingUser && isPhone) {
        existingUser = await db.users.where('phone').equals(cleanId).first();
      }

      // If online, attempt server sync/login
      if (syncManager.getOnlineStatus()) {
        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier: cleanId, displayName })
          });
          if (res.ok) {
            const data = await res.json();
            if (data.user) {
              const serverUser: User = {
                id: data.user.id,
                username: data.user.username,
                phone: data.user.phone,
                displayName: data.user.display_name,
                avatar: data.user.avatar || 'mascot-cheer',
                xp: data.user.xp || 0,
                streak: data.user.streak || 1,
                hearts: data.user.hearts ?? 5,
                lastStreakDate: data.user.last_streak_date || new Date().toISOString().split('T')[0],
                createdAt: data.user.created_at || new Date().toISOString(),
                updatedAt: data.user.updated_at || new Date().toISOString()
              };

              await db.users.put(serverUser);
              setUser(serverUser);
              localStorage.setItem(ACTIVE_USER_KEY, serverUser.id);
              setIsLoading(false);
              return { success: true };
            }
          }
        } catch (serverErr) {
          console.warn('Server login failed, falling back to local storage:', serverErr);
        }
      }

      // If existing local user found
      if (existingUser) {
        setUser(existingUser);
        localStorage.setItem(ACTIVE_USER_KEY, existingUser.id);
        setIsLoading(false);
        return { success: true };
      }

      // Create new offline user in Dexie
      const newUserId = crypto.randomUUID();
      const name = displayName?.trim() || (isPhone ? `ကျောင်းသား (${cleanId.slice(-4)})` : cleanId);
      const newUser: User = {
        id: newUserId,
        username: isPhone ? `user_${cleanId.replace(/\+/g, '')}` : cleanId,
        phone: isPhone ? cleanId : null,
        displayName: name,
        avatar: 'mascot-cheer',
        xp: 0,
        streak: 1,
        hearts: 5,
        lastStreakDate: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await db.users.put(newUser);
      setUser(newUser);
      localStorage.setItem(ACTIVE_USER_KEY, newUser.id);
      setIsLoading(false);
      return { success: true };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err.message || 'ဝင်ရောက်မှု မအောင်မြင်ပါ' };
    }
  };

  const loginAsGuest = async () => {
    const guestId = crypto.randomUUID();
    const guestUser: User = {
      id: guestId,
      username: `guest_${Date.now().toString().slice(-6)}`,
      displayName: 'ဧည့်သည် ကျောင်းသား (Guest)',
      avatar: 'mascot-cheer',
      xp: 0,
      streak: 1,
      hearts: 5,
      lastStreakDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await db.users.put(guestUser);
    setUser(guestUser);
    localStorage.setItem(ACTIVE_USER_KEY, guestUser.id);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(ACTIVE_USER_KEY);
  };

  const updateUserStats = async (xpDelta: number, heartsDelta: number) => {
    if (!user) return;

    const todayStr = new Date().toISOString().split('T')[0];
    let newStreak = user.streak;
    if (user.lastStreakDate !== todayStr) {
      newStreak += 1;
    }

    const updatedUser: User = {
      ...user,
      xp: Math.max(0, user.xp + xpDelta),
      hearts: Math.min(5, Math.max(0, user.hearts + heartsDelta)),
      streak: newStreak,
      lastStreakDate: todayStr,
      updatedAt: new Date().toISOString()
    };

    await db.users.put(updatedUser);
    setUser(updatedUser);
  };

  const refillHearts = async () => {
    if (!user) return;
    const updatedUser: User = {
      ...user,
      hearts: 5,
      lastHeartRefill: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await db.users.put(updatedUser);
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, loginAsGuest, logout, updateUserStats, refillHearts }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
