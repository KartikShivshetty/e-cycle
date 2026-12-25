import { Request, Response } from 'express';
import { pool } from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function getAdminDashboardOverview(req: Request, res: Response) {
  try {
    const [userStats] = await pool.query<RowDataPacket[]>(
      `SELECT 
         COUNT(*) AS total_accounts,
         COUNT(CASE WHEN role = 'user' THEN 1 END) AS total_citizens,
         COUNT(CASE WHEN role = 'recycler' THEN 1 END) AS total_recyclers,
         COUNT(CASE WHEN is_active = 0 THEN 1 END) AS deactivated_accounts
       FROM users`
    );

    const [wasteStats] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total_submissions, COALESCE(SUM(estimated_weight), 0) AS total_est_weight FROM waste_items`
    );

    const [requestStats] = await pool.query<RowDataPacket[]>(
      `SELECT 
         COUNT(*) AS total_requests,
         COUNT(CASE WHEN status = 'Pending' THEN 1 END) AS pending_requests,
         COUNT(CASE WHEN status = 'Completed' THEN 1 END) AS completed_requests,
         COUNT(CASE WHEN status = 'Rejected' THEN 1 END) AS rejected_requests
       FROM disposal_requests`
    );

    const [recyclingStats] = await pool.query<RowDataPacket[]>(
      `SELECT 
         COUNT(*) AS total_records,
         COALESCE(SUM(actual_weight), 0) AS total_actual_weight_kg
       FROM recycling_records`
    );

    const [complaintStats] = await pool.query<RowDataPacket[]>(
      `SELECT 
         COUNT(*) AS total_complaints,
         COUNT(CASE WHEN status = 'Open' THEN 1 END) AS open_complaints,
         COUNT(CASE WHEN status = 'Under Review' THEN 1 END) AS review_complaints,
         COUNT(CASE WHEN status = 'Resolved' THEN 1 END) AS resolved_complaints
       FROM complaints`
    );

    const [recentRequests] = await pool.query<RowDataPacket[]>(
      `SELECT 
         dr.id, dr.disposal_method, dr.status, dr.preferred_date, dr.created_at,
         w.item_name, c.name AS category_name,
         u.username AS customer_username,
         rp.business_name AS recycler_name
       FROM disposal_requests dr
       JOIN waste_items w ON dr.waste_item_id = w.id
       JOIN waste_categories c ON w.category_id = c.id
       JOIN users u ON dr.user_id = u.id
       JOIN recycler_profiles rp ON dr.recycler_id = rp.id
       ORDER BY dr.created_at DESC
       LIMIT 10`
    );

    return res.json({
      success: true,
      overview: {
        users: userStats[0],
        waste: wasteStats[0],
        requests: requestStats[0],
        recycling: recyclingStats[0],
        complaints: complaintStats[0],
        recentRequests,
      },
    });
  } catch (err: any) {
    console.error('Admin overview error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load admin overview.' });
  }
}

export async function getAllUsers(req: Request, res: Response) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
         u.id, u.username, u.role, u.is_active, u.created_at,
         up.full_name, up.phone, up.email, up.locality, up.pincode,
         (SELECT COUNT(*) FROM waste_items WHERE user_id = u.id) AS waste_items_count,
         (SELECT COUNT(*) FROM disposal_requests WHERE user_id = u.id) AS disposal_requests_count,
         (SELECT COALESCE(SUM(points), 0) FROM reward_transactions WHERE user_id = u.id) AS total_points
       FROM users u
       LEFT JOIN user_profiles up ON u.id = up.user_id
       WHERE u.role = 'user'
       ORDER BY u.created_at DESC`
    );

    return res.json({ success: true, users: rows });
  } catch (err: any) {
    console.error('Admin get users error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load users list.' });
  }
}

export async function toggleUserStatus(req: Request, res: Response) {
  const targetUserId = Number(req.params.id);
  const { isActive } = req.body;

  try {
    await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [
      isActive ? 1 : 0,
      targetUserId,
    ]);
    return res.json({
      success: true,
      message: `User status updated to ${isActive ? 'Active' : 'Deactivated'}.`,
    });
  } catch (err: any) {
    console.error('Toggle user status error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update user status.' });
  }
}

export async function getAllRecyclersAdmin(req: Request, res: Response) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
         rp.*,
         u.username, u.is_active,
         (SELECT COUNT(*) FROM disposal_requests WHERE recycler_id = rp.id) AS total_requests,
         (SELECT COUNT(*) FROM recycling_records WHERE recycler_id = rp.id) AS completed_records,
         (SELECT COALESCE(SUM(actual_weight), 0) FROM recycling_records WHERE recycler_id = rp.id) AS total_weight_kg
       FROM recycler_profiles rp
       JOIN users u ON rp.user_id = u.id
       ORDER BY rp.created_at DESC`
    );

    return res.json({ success: true, recyclers: rows });
  } catch (err: any) {
    console.error('Admin get recyclers error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load recyclers list.' });
  }
}

export async function updateRecyclerAccountStatus(req: Request, res: Response) {
  const recyclerId = Number(req.params.id);
  const { accountStatus } = req.body;

  const validStatuses = [
    'Registered Recycler',
    'Profile Submitted',
    'Active Listing',
    'Verification Not Implemented',
  ];

  if (!validStatuses.includes(accountStatus)) {
    return res.status(400).json({
      success: false,
      message: `Invalid account status. Allowed: ${validStatuses.join(', ')}`,
    });
  }

  try {
    await pool.query(
      'UPDATE recycler_profiles SET account_status = ? WHERE id = ?',
      [accountStatus, recyclerId]
    );

    return res.json({
      success: true,
      message: `Recycler status updated to "${accountStatus}".`,
    });
  } catch (err: any) {
    console.error('Update recycler status error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update recycler status.' });
  }
}

export async function getAllRequestsAdmin(req: Request, res: Response) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
         dr.*,
         w.item_name, w.quantity, w.estimated_weight, w.condition_type,
         c.name AS category_name,
         u.username AS customer_username,
         up.full_name AS customer_name,
         up.phone AS customer_phone,
         rp.business_name AS recycler_name,
         rr.actual_weight, rr.processing_notes, rr.processing_status
       FROM disposal_requests dr
       JOIN waste_items w ON dr.waste_item_id = w.id
       JOIN waste_categories c ON w.category_id = c.id
       JOIN users u ON dr.user_id = u.id
       LEFT JOIN user_profiles up ON u.id = up.user_id
       JOIN recycler_profiles rp ON dr.recycler_id = rp.id
       LEFT JOIN recycling_records rr ON dr.id = rr.disposal_request_id
       ORDER BY dr.created_at DESC`
    );

    return res.json({ success: true, requests: rows });
  } catch (err: any) {
    console.error('Admin get requests error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load requests list.' });
  }
}

export async function getAllCategoriesAdmin(req: Request, res: Response) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT wc.*,
              (SELECT COUNT(*) FROM waste_items WHERE category_id = wc.id) AS items_count
       FROM waste_categories wc
       ORDER BY wc.id ASC`
    );
    return res.json({ success: true, categories: rows });
  } catch (err: any) {
    console.error('Admin get categories error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load categories.' });
  }
}

export async function createCategory(req: Request, res: Response) {
  const { name, description, icon = 'Cpu' } = req.body;
  try {
    const [existing] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM waste_categories WHERE name = ?',
      [name.trim()]
    );
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'A category with this name already exists.' });
    }

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO waste_categories (name, description, icon, is_active) VALUES (?, ?, ?, 1)',
      [name.trim(), description.trim(), icon.trim()]
    );

    return res.status(201).json({
      success: true,
      message: `Waste category "${name.trim()}" created.`,
      categoryId: result.insertId,
    });
  } catch (err: any) {
    console.error('Create category error:', err);
    return res.status(500).json({ success: false, message: 'Failed to create category.' });
  }
}

export async function updateCategory(req: Request, res: Response) {
  const categoryId = Number(req.params.id);
  const { name, description, icon, isActive } = req.body;

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM waste_categories WHERE id = ?',
      [categoryId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }
    const cur = rows[0];

    await pool.query(
      `UPDATE waste_categories
       SET name = ?, description = ?, icon = ?, is_active = ?
       WHERE id = ?`,
      [
        name !== undefined ? name.trim() : cur.name,
        description !== undefined ? description.trim() : cur.description,
        icon !== undefined ? icon.trim() : cur.icon,
        isActive !== undefined ? (isActive ? 1 : 0) : cur.is_active,
        categoryId,
      ]
    );

    return res.json({ success: true, message: 'Category updated successfully.' });
  } catch (err: any) {
    console.error('Update category error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update category.' });
  }
}
