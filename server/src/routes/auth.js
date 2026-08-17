import { Router } from 'express';
import { db } from '../db.js';
import crypto from 'crypto';

const router = Router();

// Login or Register via Phone or Username
router.post('/login', (req, res) => {
  try {
    const { identifier, displayName } = req.body;
    if (!identifier || identifier.trim() === '') {
      return res.status(400).json({ error: 'အသုံးပြုသူအမည် သို့မဟုတ် ဖုန်းနံပါတ် ထည့်သွင်းပေးပါ (Identifier required)' });
    }

    const cleanId = identifier.trim();
    const isPhone = /^[0-9+]+$/.test(cleanId);

    // Look for existing user
    let user;
    if (isPhone) {
      user = db.prepare('SELECT * FROM users WHERE phone = ? OR username = ?').get(cleanId, cleanId);
    } else {
      user = db.prepare('SELECT * FROM users WHERE username = ? OR phone = ?').get(cleanId, cleanId);
    }

    if (!user) {
      // Create new user
      const newUserId = crypto.randomUUID();
      const name = displayName?.trim() || (isPhone ? `ကျောင်းသား (${cleanId.slice(-4)})` : cleanId);
      const username = isPhone ? `user_${cleanId.replace(/\+/g, '')}` : cleanId;
      const phone = isPhone ? cleanId : null;

      const insertStmt = db.prepare(`
        INSERT INTO users (id, username, phone, display_name, xp, streak, hearts, last_streak_date)
        VALUES (?, ?, ?, ?, 0, 1, 5, date('now'))
      `);
      insertStmt.run(newUserId, username, phone, name);

      user = db.prepare('SELECT * FROM users WHERE id = ?').get(newUserId);
    }

    // Get user progress
    const progress = db.prepare('SELECT * FROM user_progress WHERE user_id = ?').all(user.id);

    return res.json({
      success: true,
      user,
      progress
    });
  } catch (err) {
    console.error('Auth login error:', err);
    return res.status(500).json({ error: 'ဆာဗာချို့ယွင်းချက် ဖြစ်ပေါ်နေပါသည် (Server error)' });
  }
});

// Update Profile
router.put('/profile', (req, res) => {
  try {
    const { userId, displayName, avatar } = req.body;
    if (!userId) return res.status(400).json({ error: 'User ID required' });

    db.prepare(`
      UPDATE users
      SET display_name = COALESCE(?, display_name),
          avatar = COALESCE(?, avatar),
          updated_at = datetime('now')
      WHERE id = ?
    `).run(displayName, avatar, userId);

    const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    return res.json({ success: true, user: updatedUser });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;
