import { Request, Response } from 'express';
import { pool } from '../config/db';
import { RowDataPacket } from 'mysql2';

export async function getUserNotifications(req: Request, res: Response) {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`,
      [userId]
    );

    return res.json({
      success: true,
      notifications: rows,
    });
  } catch (err: any) {
    console.error('Get notifications error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications.',
    });
  }
}

export async function markAsRead(req: Request, res: Response) {
  const userId = req.session.userId;
  const notificationId = Number(req.params.id);

  try {
    await pool.query(
      `UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?`,
      [notificationId, userId]
    );

    return res.json({ success: true, message: 'Notification marked as read.' });
  } catch (err: any) {
    console.error('Mark read error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update notification.' });
  }
}

export async function markAllAsRead(req: Request, res: Response) {
  const userId = req.session.userId;

  try {
    await pool.query(
      `UPDATE notifications SET is_read = 1 WHERE user_id = ?`,
      [userId]
    );

    return res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err: any) {
    console.error('Mark all read error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update notifications.' });
  }
}
