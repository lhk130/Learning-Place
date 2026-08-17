import Dexie, { type Table } from 'dexie';

export interface User {
  id: string; // UUID
  username: string;
  phone?: string | null;
  displayName: string;
  avatar: string;
  xp: number;
  streak: number;
  hearts: number;
  lastStreakDate: string; // YYYY-MM-DD
  lastHeartRefill?: string; // ISO string
  createdAt: string;
  updatedAt: string;
}

export interface Unit {
  id: string;
  number: number;
  title: string;
  englishTitle: string;
  description: string;
  color: string;
  badge: string;
}

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  type: 'multiple_choice' | 'word_bank' | 'audio_vocab';
  prompt: string;
  englishText?: string;
  burmeseText?: string;
  audioText?: string;
  phonetic?: string;
  options?: QuestionOption[];
  targetLanguage?: 'burmese' | 'english';
  correctOrder?: string[];
  words?: string[];
  explanation?: string;
}

export interface Lesson {
  id: string;
  unitId: string;
  title: string;
  description: string;
  xpReward: number;
  isCheckpoint?: boolean;
  questions?: Question[];
}

export interface UserProgress {
  id: string; // UUID
  userId: string;
  unitId: string;
  lessonId: string;
  completed: boolean;
  score: number;
  xpEarned: number;
  mistakes: number;
  completedAt: string;
  synced: boolean;
}

export interface SyncQueueItem {
  id: string; // UUID
  userId: string;
  action: string;
  payload: any;
  createdAt: string;
  attempts: number;
}

export interface AppSetting {
  key: string;
  value: any;
}

export class PyitTainHtaungDatabase extends Dexie {
  users!: Table<User, string>;
  units!: Table<Unit, string>;
  lessons!: Table<Lesson, string>;
  userProgress!: Table<UserProgress, string>;
  syncQueue!: Table<SyncQueueItem, string>;
  settings!: Table<AppSetting, string>;

  constructor() {
    super('PyitTainHtaungDB');
    this.version(1).stores({
      users: 'id, username, phone, xp',
      units: 'id, number',
      lessons: 'id, unitId',
      userProgress: 'id, userId, unitId, lessonId, [userId+lessonId], completed, synced',
      syncQueue: 'id, userId, createdAt',
      settings: 'key'
    });
  }
}

export const db = new PyitTainHtaungDatabase();
