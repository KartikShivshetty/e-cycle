import { Request, Response } from 'express';
import { pool } from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { getDisposalRecommendation } from '../utils/recommendations';

// Valid status transitions
const VALID_TRANSITIONS: Record<string, string[]> = {
  Pending: ['Accepted', 'Rejected', 'Cancelled'],
  Accepted: ['Scheduled', 'Collected', 'Received', 'Cancelled'],
  Scheduled: ['Collected', 'Received', 'Cancelled'],
  Collected: ['Received', 'Cancelled'],
  Received: ['Processing', 'Completed'],
  Processing: ['Completed'],
  Rejected: [],
  Completed: [],
  Cancelled: [],
};

export async function createDisposalRequest(req: Request, res: Response) {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const {
    wasteItemId,
    recyclerId,
    disposalMethod, // 'pickup' | 'drop_off'
    pickupAddress,
    preferredDate,
    preferredTime,
    additionalInstructions,
  } = req.body;

  if (!wasteItemId || !recyclerId || !disposalMethod || !preferredDate || !preferredTime) {
    return res.status(400).json({
      success: false,
      message: 'Please provide wasteItemId, recyclerId, disposalMethod, preferredDate, and preferredTime.',
    });
  }

  if (disposalMethod === 'pickup' && !pickupAddress) {
    return res.status(400).json({
      success: false,
      message: 'Pickup address is required for pickup requests.',
    });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Verify waste item belongs to user and is not already part of an active request
    const [wasteItems] = await conn.query<RowDataPacket[]>(
      'SELECT id, item_name, user_id FROM waste_items WHERE id = ?',
      [wasteItemId]
    );

    if (wasteItems.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Waste item not found.' });
    }

    if (wasteItems[0].user_id !== userId) {
      await conn.rollback();
      return res.status(403).json({ success: false, message: 'You do not own this waste item.' });
    }

    // Check existing active requests for this item
    const [existingReq] = await conn.query<RowDataPacket[]>(
      `SELECT id, status FROM disposal_requests 
       WHERE waste_item_id = ? AND status NOT IN ('Rejected', 'Cancelled')`,
      [wasteItemId]
    );

    if (existingReq.length > 0) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: `An active disposal request (#${existingReq[0].id}) already exists for this item (Status: ${existingReq[0].status}).`,
      });
    }

    // Verify recycler exists
    const [recyclers] = await conn.query<RowDataPacket[]>(
      'SELECT id, user_id, business_name FROM recycler_profiles WHERE id = ?',
      [recyclerId]
    );

    if (recyclers.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Selected recycler not found.' });
    }

    const [requestResult] = await conn.query<ResultSetHeader>(
      `INSERT INTO disposal_requests 
       (user_id, recycler_id, waste_item_id, disposal_method, pickup_address, preferred_date, preferred_time, additional_instructions, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [
        userId,
        recyclerId,
        wasteItemId,
        disposalMethod,
        disposalMethod === 'pickup' ? pickupAddress.trim() : null,
        preferredDate,
        preferredTime,
        additionalInstructions?.trim() || null,
      ]
    );

    const requestId = requestResult.insertId;

    // Send notification to user
    await conn.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)`,
      [
        userId,
        'Disposal Request Submitted',
        `Your ${disposalMethod} request (#${requestId}) for "${wasteItems[0].item_name}" has been sent to ${recyclers[0].business_name}.`,
      ]
    );

    // Send notification to recycler
    await conn.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)`,
      [
        recyclers[0].user_id,
        'New Incoming Disposal Request',
        `A new ${disposalMethod} request (#${requestId}) for "${wasteItems[0].item_name}" is awaiting your review.`,
      ]
    );

    await conn.commit();

    return res.status(201).json({
      success: true,
      message: 'Disposal request submitted successfully.',
      requestId,
    });
  } catch (err: any) {
    await conn.rollback();
    console.error('Create disposal request error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to create disposal request.',
    });
  } finally {
    conn.release();
  }
}

export async function getUserRequests(req: Request, res: Response) {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
         dr.*,
         w.item_name,
         w.description AS item_description,
         w.estimated_weight,
         w.condition_type,
         w.image_path,
         c.name AS category_name,
         c.icon AS category_icon,
         rp.business_name AS recycler_name,
         rp.phone AS recycler_phone,
         rp.locality AS recycler_locality,
         rp.address AS recycler_address,
         rr.actual_weight,
         rr.processing_date,
         rr.processing_notes,
         rt.points AS earned_points
       FROM disposal_requests dr
       JOIN waste_items w ON dr.waste_item_id = w.id
       JOIN waste_categories c ON w.category_id = c.id
       JOIN recycler_profiles rp ON dr.recycler_id = rp.id
       LEFT JOIN recycling_records rr ON dr.id = rr.disposal_request_id
       LEFT JOIN reward_transactions rt ON dr.id = rt.disposal_request_id
       WHERE dr.user_id = ?
       ORDER BY dr.created_at DESC`,
      [userId]
    );

    return res.json({
      success: true,
      requests: rows,
    });
  } catch (err: any) {
    console.error('Get user requests error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve disposal requests.',
    });
  }
}

export async function getRecyclerRequests(req: Request, res: Response) {
  const userId = req.session.userId;
  const statusFilter = req.query.status as string;

  try {
    // Lookup recycler profile for this logged-in recycler
    const [profiles] = await pool.query<RowDataPacket[]>(
      'SELECT id, business_name FROM recycler_profiles WHERE user_id = ?',
      [userId]
    );

    if (profiles.length === 0) {
      return res.status(403).json({ success: false, message: 'Recycler profile not found' });
    }

    const recyclerId = profiles[0].id;

    let sql = `
      SELECT 
        dr.*,
        w.item_name,
        w.description AS item_description,
        w.estimated_weight,
        w.condition_type,
        w.image_path,
        w.quantity,
        c.name AS category_name,
        c.icon AS category_icon,
        up.full_name AS customer_name,
        up.phone AS customer_phone,
        up.email AS customer_email,
        up.locality AS customer_locality,
        rr.actual_weight,
        rr.processing_date,
        rr.processing_notes,
        rr.processing_status
      FROM disposal_requests dr
      JOIN waste_items w ON dr.waste_item_id = w.id
      JOIN waste_categories c ON w.category_id = c.id
      JOIN users u ON dr.user_id = u.id
      LEFT JOIN user_profiles up ON u.id = up.user_id
      LEFT JOIN recycling_records rr ON dr.id = rr.disposal_request_id
      WHERE dr.recycler_id = ?
    `;
    const params: any[] = [recyclerId];

    if (statusFilter) {
      sql += ' AND dr.status = ?';
      params.push(statusFilter);
    }

    sql += ' ORDER BY dr.created_at DESC';

    const [rows] = await pool.query<RowDataPacket[]>(sql, params);

    return res.json({
      success: true,
      requests: rows,
    });
  } catch (err: any) {
    console.error('Get recycler requests error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve incoming requests.',
    });
  }
}

export async function updateRequestStatus(req: Request, res: Response) {
  const userId = req.session.userId;
  const requestId = Number(req.params.id);
  const { newStatus, actualWeight, processingNotes, processingStatus = 'fully_recycled' } = req.body;

  if (!requestId || !newStatus) {
    return res.status(400).json({ success: false, message: 'Request ID and newStatus are required.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Check request and verify recycler assignment
    const [reqRows] = await conn.query<RowDataPacket[]>(
      `SELECT dr.*, rp.user_id AS recycler_user_id, rp.id AS profile_id, rp.business_name,
              w.item_name, dr.user_id AS customer_user_id
       FROM disposal_requests dr
       JOIN recycler_profiles rp ON dr.recycler_id = rp.id
       JOIN waste_items w ON dr.waste_item_id = w.id
       WHERE dr.id = ?`,
      [requestId]
    );

    if (reqRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    const currentReq = reqRows[0];

    // Security check: Only assigned recycler or admin can update
    if (req.session.role !== 'admin' && currentReq.recycler_user_id !== userId) {
      await conn.rollback();
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Only the assigned recycler can update this request.',
      });
    }

    // Validate status transition
    const allowedNextStatuses = VALID_TRANSITIONS[currentReq.status] || [];
    if (!allowedNextStatuses.includes(newStatus)) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${currentReq.status}" to "${newStatus}". Allowed transitions: [${allowedNextStatuses.join(', ')}]`,
      });
    }

    // If newStatus is 'Completed', actualWeight is strictly required
    if (newStatus === 'Completed') {
      const weightNum = Number(actualWeight);
      if (!actualWeight || isNaN(weightNum) || weightNum <= 0) {
        await conn.rollback();
        return res.status(400).json({
          success: false,
          message: 'Actual recorded weight in kg (> 0) is mandatory before marking recycling as Completed.',
        });
      }

      // Record recycling record
      await conn.query(
        `INSERT INTO recycling_records 
         (disposal_request_id, recycler_id, actual_weight, processing_date, processing_notes, processing_status)
         VALUES (?, ?, ?, CURDATE(), ?, ?)`,
        [
          requestId,
          currentReq.profile_id,
          weightNum,
          processingNotes?.trim() || 'Processed responsibly at facility.',
          processingStatus,
        ]
      );

      // Award points to the user (50 points)
      // UNIQUE constraint on disposal_request_id prevents duplicate points
      await conn.query(
        `INSERT IGNORE INTO reward_transactions 
         (user_id, disposal_request_id, points, transaction_type)
         VALUES (?, ?, 50, 'recycling_completion')`,
        [currentReq.customer_user_id, requestId]
      );

      // Check and award achievements to customer
      // 1. First Recycler badge check
      await conn.query(
        `INSERT IGNORE INTO user_achievements (user_id, achievement_id) VALUES (?, 1)`,
        [currentReq.customer_user_id]
      );

      // 2. Responsible Citizen (3+ completed requests)
      const [userCompleted] = await conn.query<RowDataPacket[]>(
        `SELECT COUNT(*) as completed_count FROM disposal_requests WHERE user_id = ? AND status = 'Completed'`,
        [currentReq.customer_user_id]
      );
      if (userCompleted[0].completed_count >= 2) {
        await conn.query(
          `INSERT IGNORE INTO user_achievements (user_id, achievement_id) VALUES (?, 2)`,
          [currentReq.customer_user_id]
        );
      }

      // Customer notification for completion + points
      await conn.query(
        `INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)`,
        [
          currentReq.customer_user_id,
          'Recycling Completed! 50 EcoPoints Awarded',
          `Your request #${requestId} for "${currentReq.item_name}" was completed by ${currentReq.business_name}. Recorded weight: ${weightNum} kg. 50 points added!`,
        ]
      );
    } else {
      // For intermediate statuses, notify user
      await conn.query(
        `INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)`,
        [
          currentReq.customer_user_id,
          `Disposal Request Status: ${newStatus}`,
          `Your request #${requestId} for "${currentReq.item_name}" has been updated to "${newStatus}" by ${currentReq.business_name}.`,
        ]
      );
    }

    // Update request status
    await conn.query(
      `UPDATE disposal_requests SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [newStatus, requestId]
    );

    await conn.commit();

    return res.json({
      success: true,
      message: `Request status successfully updated to "${newStatus}".`,
      requestId,
      status: newStatus,
    });
  } catch (err: any) {
    await conn.rollback();
    console.error('Update request status error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update request status.',
    });
  } finally {
    conn.release();
  }
}

export async function getRequestById(req: Request, res: Response) {
  const userId = req.session.userId;
  const role = req.session.role;
  const requestId = Number(req.params.id);

  if (!userId || !requestId || isNaN(requestId)) {
    return res.status(400).json({ success: false, message: 'Invalid request ID.' });
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
         dr.*,
         w.item_name,
         w.description AS item_description,
         w.quantity,
         w.estimated_weight,
         w.condition_type,
         w.image_path,
         w.category_id,
         w.locality AS item_locality,
         w.pincode AS item_pincode,
         c.name AS category_name,
         c.icon AS category_icon,
         up.full_name AS customer_name,
         up.phone AS customer_phone,
         rp.user_id AS recycler_user_id,
         rp.business_name AS recycler_name,
         rp.contact_person AS recycler_contact,
         rp.phone AS recycler_phone,
         rp.email AS recycler_email,
         rp.address AS recycler_address,
         rp.locality AS recycler_locality,
         rp.pincode AS recycler_pincode,
         rp.recycler_type,
         rp.account_status AS recycler_account_status,
         rr.actual_weight,
         rr.processing_date,
         rr.processing_notes,
         rr.processing_status,
         rt.points AS earned_points
       FROM disposal_requests dr
       JOIN waste_items w ON dr.waste_item_id = w.id
       JOIN waste_categories c ON w.category_id = c.id
       LEFT JOIN user_profiles up ON dr.user_id = up.user_id
       JOIN recycler_profiles rp ON dr.recycler_id = rp.id
       LEFT JOIN recycling_records rr ON dr.id = rr.disposal_request_id
       LEFT JOIN reward_transactions rt ON dr.id = rt.disposal_request_id
       WHERE dr.id = ?`,
      [requestId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Disposal request not found.' });
    }

    const record = rows[0];
    if (
      role !== 'admin' &&
      record.user_id !== userId &&
      record.recycler_user_id !== userId
    ) {
      return res.status(403).json({ success: false, message: 'Unauthorized access to this request.' });
    }

    const recommendations = getDisposalRecommendation(record.category_id, record.condition_type);

    return res.json({
      success: true,
      request: {
        ...record,
        recommendations,
      },
    });
  } catch (err: any) {
    console.error('Get request by id error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load request details.' });
  }
}

export async function cancelRequest(req: Request, res: Response) {
  const userId = req.session.userId;
  const requestId = Number(req.params.id);

  if (!userId || !requestId || isNaN(requestId)) {
    return res.status(400).json({ success: false, message: 'Invalid request ID.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query<RowDataPacket[]>(
      `SELECT dr.*, rp.user_id AS recycler_user_id, w.item_name
       FROM disposal_requests dr
       JOIN recycler_profiles rp ON dr.recycler_id = rp.id
       JOIN waste_items w ON dr.waste_item_id = w.id
       WHERE dr.id = ?`,
      [requestId]
    );

    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Disposal request not found.' });
    }

    const current = rows[0];
    if (current.user_id !== userId) {
      await conn.rollback();
      return res.status(403).json({ success: false, message: 'You can only cancel your own requests.' });
    }

    if (!['Pending', 'Accepted', 'Scheduled'].includes(current.status)) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: `Cannot cancel request once it is in "${current.status}" stage.`,
      });
    }

    await conn.query(
      `UPDATE disposal_requests SET status = 'Cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [requestId]
    );

    await conn.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)`,
      [
        current.recycler_user_id,
        'Disposal Request Cancelled',
        `Request #${requestId} for "${current.item_name}" was cancelled by the citizen.`,
      ]
    );

    await conn.commit();
    return res.json({
      success: true,
      message: 'Disposal request cancelled successfully.',
    });
  } catch (err: any) {
    await conn.rollback();
    console.error('Cancel request error:', err);
    return res.status(500).json({ success: false, message: 'Failed to cancel disposal request.' });
  } finally {
    conn.release();
  }
}
