import { Request, Response } from 'express';
import { pool } from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function submitComplaint(req: Request, res: Response) {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const { recyclerId, disposalRequestId, subject, description } = req.body;

  if (!subject || !description) {
    return res.status(400).json({
      success: false,
      message: 'Subject and description are required to submit feedback/complaint.',
    });
  }

  try {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO complaints 
       (user_id, recycler_id, disposal_request_id, subject, description, status)
       VALUES (?, ?, ?, ?, ?, 'Open')`,
      [
        userId,
        recyclerId ? Number(recyclerId) : null,
        disposalRequestId ? Number(disposalRequestId) : null,
        subject.trim(),
        description.trim(),
      ]
    );

    // Confirmation notification to user
    await pool.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)`,
      [
        userId,
        'Support Ticket Created',
        `Your ticket #${result.insertId} ("${subject.trim()}") has been received and is Open for admin review.`,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      complaintId: result.insertId,
    });
  } catch (err: any) {
    console.error('Submit complaint error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit complaint.',
    });
  }
}

export async function getUserComplaints(req: Request, res: Response) {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
         c.*,
         rp.business_name AS recycler_name,
         dr.status AS request_status
       FROM complaints c
       LEFT JOIN recycler_profiles rp ON c.recycler_id = rp.id
       LEFT JOIN disposal_requests dr ON c.disposal_request_id = dr.id
       WHERE c.user_id = ?
       ORDER BY c.created_at DESC`,
      [userId]
    );

    return res.json({
      success: true,
      complaints: rows,
    });
  } catch (err: any) {
    console.error('Get user complaints error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve complaints.',
    });
  }
}

export async function getAllComplaintsAdmin(req: Request, res: Response) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
         c.*,
         u.username AS complainant_username,
         up.full_name AS complainant_name,
         up.phone AS complainant_phone,
         rp.business_name AS recycler_name,
         dr.id AS request_id
       FROM complaints c
       JOIN users u ON c.user_id = u.id
       LEFT JOIN user_profiles up ON u.id = up.user_id
       LEFT JOIN recycler_profiles rp ON c.recycler_id = rp.id
       LEFT JOIN disposal_requests dr ON c.disposal_request_id = dr.id
       ORDER BY c.created_at DESC`
    );

    return res.json({
      success: true,
      complaints: rows,
    });
  } catch (err: any) {
    console.error('Admin get complaints error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to load complaints list.',
    });
  }
}

export async function updateComplaintStatus(req: Request, res: Response) {
  const complaintId = Number(req.params.id);
  const { status } = req.body;

  const validStatuses = ['Open', 'Under Review', 'Resolved', 'Rejected'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
    });
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, user_id, subject FROM complaints WHERE id = ?',
      [complaintId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    await pool.query(
      `UPDATE complaints SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [status, complaintId]
    );

    // Notify user
    await pool.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)`,
      [
        rows[0].user_id,
        `Support Ticket Updated: ${status}`,
        `Your ticket #${complaintId} ("${rows[0].subject}") status is now "${status}".`,
      ]
    );

    return res.json({
      success: true,
      message: `Complaint #${complaintId} updated to ${status}.`,
    });
  } catch (err: any) {
    console.error('Update complaint status error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update complaint status.',
    });
  }
}
