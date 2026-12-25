import { Request, Response } from 'express';
import { pool } from '../config/db';
import { RowDataPacket } from 'mysql2';

export async function getUserRewardsAndAchievements(req: Request, res: Response) {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    // 1. Total points and transactions
    const [transactions] = await pool.query<RowDataPacket[]>(
      `SELECT 
         rt.id,
         rt.points,
         rt.transaction_type,
         rt.created_at,
         dr.id AS disposal_request_id,
         w.item_name,
         rp.business_name AS recycler_name
       FROM reward_transactions rt
       JOIN disposal_requests dr ON rt.disposal_request_id = dr.id
       JOIN waste_items w ON dr.waste_item_id = w.id
       JOIN recycler_profiles rp ON dr.recycler_id = rp.id
       WHERE rt.user_id = ?
       ORDER BY rt.created_at DESC`,
      [userId]
    );

    const totalPoints = transactions.reduce((sum, t) => sum + Number(t.points), 0);

    // 2. All achievements + user earned status
    const [allAchievements] = await pool.query<RowDataPacket[]>(
      `SELECT 
         a.id,
         a.name,
         a.description,
         a.points_required,
         a.icon,
         ua.earned_at,
         CASE WHEN ua.achievement_id IS NOT NULL THEN 1 ELSE 0 END AS is_earned
       FROM achievements a
       LEFT JOIN user_achievements ua ON a.id = ua.achievement_id AND ua.user_id = ?
       ORDER BY a.points_required ASC`,
      [userId]
    );

    return res.json({
      success: true,
      totalPoints,
      transactions,
      achievements: allAchievements,
    });
  } catch (err: any) {
    console.error('Get user rewards error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve reward statistics.',
    });
  }
}
