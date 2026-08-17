import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

// Get top learners leaderboard
router.get('/', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const users = db.prepare(`
      SELECT id, username, display_name, avatar, xp, streak, hearts
      FROM users
      ORDER BY xp DESC
      LIMIT ?
    `).all(limit);

    // Format with league ranks (Ruby, Emerald, Gold, Silver, Bronze)
    const rankedUsers = users.map((u, idx) => {
      let league = 'ကြေးဝါလိဂ် (Bronze)';
      let badge = '🥉';
      if (idx === 0) {
        league = 'ပတ္တမြားလိဂ် (Ruby)';
        badge = '💎';
      } else if (idx <= 2) {
        league = 'မြလိဂ် (Emerald)';
        badge = '👑';
      } else if (idx <= 5) {
        league = 'ရွှေလိဂ် (Gold)';
        badge = '🥇';
      } else if (idx <= 10) {
        league = 'ငွေလိဂ် (Silver)';
        badge = '🥈';
      }

      return {
        rank: idx + 1,
        id: u.id,
        username: u.username,
        displayName: u.display_name,
        avatar: u.avatar || 'mascot-cheer',
        xp: u.xp,
        streak: u.streak,
        hearts: u.hearts,
        league,
        badge
      };
    });

    return res.json({
      success: true,
      leaderboard: rankedUsers,
      totalLearners: db.prepare('SELECT count(*) as count FROM users').get().count
    });
  } catch (err) {
    console.error('Leaderboard error:', err);
    return res.status(500).json({ error: 'အဆင့်သတ်မှတ်ချက်စာရင်း ရယူ၍မရပါ' });
  }
});

export default router;
