import { Request, Response } from 'express';
import { pool } from '../config/db';
import { RowDataPacket } from 'mysql2';

export async function getRecyclers(req: Request, res: Response) {
  const {
    q,
    type,
    category,
    locality,
    pincode,
    pickup,
    dropoff,
    sort = 'name',
  } = req.query;

  try {
    let sql = `
      SELECT DISTINCT 
        r.id,
        r.business_name,
        r.contact_person,
        r.phone,
        r.email,
        r.recycler_type,
        r.description,
        r.address,
        r.city,
        r.locality,
        r.pincode,
        r.supports_pickup,
        r.supports_dropoff,
        r.profile_image,
        r.account_status,
        r.created_at
      FROM recycler_profiles r
      LEFT JOIN recycler_categories rc ON r.id = rc.recycler_id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (q) {
      sql += ` AND (r.business_name LIKE ? OR r.description LIKE ? OR r.locality LIKE ?)`;
      const term = `%${q}%`;
      params.push(term, term, term);
    }

    if (type) {
      sql += ` AND r.recycler_type = ?`;
      params.push(type);
    }

    if (category) {
      sql += ` AND rc.waste_category_id = ?`;
      params.push(Number(category));
    }

    if (locality) {
      sql += ` AND r.locality LIKE ?`;
      params.push(`%${locality}%`);
    }

    if (pincode) {
      sql += ` AND r.pincode = ?`;
      params.push(pincode);
    }

    if (pickup === 'true' || pickup === '1') {
      sql += ` AND r.supports_pickup = 1`;
    }

    if (dropoff === 'true' || dropoff === '1') {
      sql += ` AND r.supports_dropoff = 1`;
    }

    // Sort options
    if (sort === 'locality') {
      sql += ` ORDER BY r.locality ASC, r.business_name ASC`;
    } else if (sort === 'type') {
      sql += ` ORDER BY r.recycler_type ASC, r.business_name ASC`;
    } else {
      sql += ` ORDER BY r.business_name ASC`;
    }

    const [recyclers] = await pool.query<RowDataPacket[]>(sql, params);

    // Fetch supported categories for each recycler
    const recyclerIds = recyclers.map((r) => r.id);
    let categoryMap: Record<number, any[]> = {};

    if (recyclerIds.length > 0) {
      const [catRows] = await pool.query<RowDataPacket[]>(
        `SELECT rc.recycler_id, c.id AS category_id, c.name, c.icon
         FROM recycler_categories rc
         JOIN waste_categories c ON rc.waste_category_id = c.id
         WHERE rc.recycler_id IN (?)`,
        [recyclerIds]
      );

      for (const row of catRows) {
        if (!categoryMap[row.recycler_id]) {
          categoryMap[row.recycler_id] = [];
        }
        categoryMap[row.recycler_id].push({
          id: row.category_id,
          name: row.name,
          icon: row.icon,
        });
      }
    }

    const results = recyclers.map((r) => ({
      ...r,
      supportedCategories: categoryMap[r.id] || [],
    }));

    return res.json({
      success: true,
      count: results.length,
      recyclers: results,
    });
  } catch (err: any) {
    console.error('Get recyclers error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve recyclers.',
    });
  }
}

export async function getRecyclerById(req: Request, res: Response) {
  const recyclerId = Number(req.params.id);

  if (!recyclerId || isNaN(recyclerId)) {
    return res.status(400).json({ success: false, message: 'Invalid recycler ID' });
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM recycler_profiles WHERE id = ?`,
      [recyclerId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Recycler not found.' });
    }

    const recycler = rows[0];

    // Supported categories
    const [categories] = await pool.query<RowDataPacket[]>(
      `SELECT c.id, c.name, c.icon, c.description
       FROM recycler_categories rc
       JOIN waste_categories c ON rc.waste_category_id = c.id
       WHERE rc.recycler_id = ?`,
      [recyclerId]
    );

    // Completed recycling statistics for this recycler
    const [stats] = await pool.query<RowDataPacket[]>(
      `SELECT 
         COUNT(*) as total_completed_requests,
         COALESCE(SUM(actual_weight), 0) as total_weight_kg
       FROM recycling_records
       WHERE recycler_id = ?`,
      [recyclerId]
    );

    return res.json({
      success: true,
      recycler: {
        ...recycler,
        supportedCategories: categories,
        stats: {
          totalCompleted: Number(stats[0]?.total_completed_requests || 0),
          totalWeightKg: Number(stats[0]?.total_weight_kg || 0),
        },
      },
    });
  } catch (err: any) {
    console.error('Get recycler by id error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to load recycler details.',
    });
  }
}
