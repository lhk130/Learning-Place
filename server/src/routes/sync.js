import { Router } from 'express';
import { db } from '../db.js';
import crypto from 'crypto';

const router = Router();

// Push queued offline progress & user state
router.post('/push', (req, res) => {
  try {
    const { userId, queue, userStats, deviceId } = req.body;
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Verify user exists
    let user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!user) {
      // Auto-register if created offline
      const username = `user_${userId.slice(0, 8)}`;
      db.prepare(`
        INSERT INTO users (id, username, display_name, xp, streak, hearts, last_streak_date)
        VALUES (?, ?, ?, ?, ?, ?, date('now'))
      `).run(userId, username, userStats?.displayName || 'အော့ဖ်လိုင်း ကျောင်းသား', userStats?.xp || 0, userStats?.streak || 1, userStats?.hearts || 5);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    }

    const upsertProgress = db.prepare(`
      INSERT INTO user_progress (id, user_id, unit_id, lesson_id, completed, score, xp_earned, mistakes, completed_at, synced_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET
        completed = MAX(user_progress.completed, excluded.completed),
        score = MAX(user_progress.score, excluded.score),
        xp_earned = MAX(user_progress.xp_earned, excluded.xp_earned),
        mistakes = MIN(user_progress.mistakes, excluded.mistakes),
        completed_at = excluded.completed_at,
        synced_at = datetime('now')
    `);

    const logSync = db.prepare(`
      INSERT INTO sync_logs (id, user_id, device_id, action, payload)
      VALUES (?, ?, ?, ?, ?)
    `);

    // Process transactions in a single SQLite atomic transaction
    const processBatch = db.transaction((items) => {
      let insertedCount = 0;
      if (Array.isArray(items)) {
        for (const item of items) {
          const progressId = item.id || crypto.randomUUID();
          upsertProgress.run(
            progressId,
            userId,
            item.unitId || item.unit_id,
            item.lessonId || item.lesson_id,
            item.completed ? 1 : 0,
            item.score || 100,
            item.xpEarned || item.xp_earned || 20,
            item.mistakes || 0,
            item.completedAt || item.completed_at || new Date().toISOString()
          );
          insertedCount++;
        }
      }

      // Update aggregate user stats if provided
      if (userStats) {
        db.prepare(`
          UPDATE users
          SET xp = MAX(xp, ?),
              streak = MAX(streak, ?),
              hearts = ?,
              last_streak_date = COALESCE(?, last_streak_date),
              updated_at = datetime('now')
          WHERE id = ?
        `).run(
          userStats.xp ?? user.xp,
          userStats.streak ?? user.streak,
          userStats.hearts ?? user.hearts,
          userStats.lastStreakDate ?? null,
          userId
        );
      }

      // Log sync event
      logSync.run(
        crypto.randomUUID(),
        userId,
        deviceId || 'browser',
        'SYNC_PUSH',
        JSON.stringify({ count: insertedCount, timestamp: new Date().toISOString() })
      );

      return insertedCount;
    });

    const syncedCount = processBatch(queue || []);

    const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    const allProgress = db.prepare('SELECT * FROM user_progress WHERE user_id = ?').all(userId);

    return res.json({
      success: true,
      syncedCount,
      user: updatedUser,
      progress: allProgress,
      syncedAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('Sync push error:', err);
    return res.status(500).json({ error: 'အချက်အလက် ချိတ်ဆက်မှု မအောင်မြင်ပါ (Sync failed)' });
  }
});

// Pull full user state from server
router.get('/pull', (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: 'User ID required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const progress = db.prepare('SELECT * FROM user_progress WHERE user_id = ?').all(userId);

    return res.json({
      success: true,
      user,
      progress,
      pulledAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('Sync pull error:', err);
    return res.status(500).json({ error: 'Failed to pull user data' });
  }
});

export default router;
