import { createRealtime, rawSql } from '@neon/realtime/server';
import prisma from '../../db/client.js';

const realtime = createRealtime({
  secret: process.env.NEON_REALTIME_SECRET,
  db: 'neondb',
});

const announcementsQuery = rawSql(
  'SELECT id, message, city_name, created_at FROM live_announcements ORDER BY created_at DESC LIMIT 5'
);

export async function getLiveAnnouncementsQuery(_req, res, next) {
  try {
    if (!process.env.NEON_REALTIME_SECRET) {
      return res.status(503).json({
        success: false,
        error: { code: 'REALTIME_NOT_CONFIGURED', message: 'NEON_REALTIME_SECRET is not set' },
      });
    }
    const sealed = await realtime.seal({ query: announcementsQuery });
    res.json({ success: true, data: sealed });
  } catch (err) {
    next(err);
  }
}

export async function createAnnouncement(req, res, next) {
  try {
    const { message, cityName } = req.body;
    const created = await prisma.liveAnnouncement.create({
      data: {
        message: message.trim(),
        cityName: cityName?.trim() || 'All India',
      },
    });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}
