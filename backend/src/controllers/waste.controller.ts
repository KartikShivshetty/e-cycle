import { Request, Response } from 'express';
import { pool } from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { getDisposalRecommendation } from '../utils/recommendations';
import { aiClassificationService } from '../services/aiClassification.interface';

export async function getCategories(_req: Request, res: Response) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, name, description, icon, is_active FROM waste_categories WHERE is_active = 1 ORDER BY id ASC'
    );
    return res.json({
      success: true,
      categories: rows,
    });
  } catch (err: any) {
    console.error('Get categories error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch categories.',
    });
  }
}

export async function getRecommendationsForCategory(req: Request, res: Response) {
  const categoryId = Number(req.params.categoryId);
  const condition = (req.query.condition as string) || 'dead_damaged';

  if (!categoryId || isNaN(categoryId)) {
    return res.status(400).json({ success: false, message: 'Invalid category ID' });
  }

  const recommendations = getDisposalRecommendation(categoryId, condition);
  return res.json({
    success: true,
    recommendations,
  });
}

export async function submitWasteItem(req: Request, res: Response) {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const {
    categoryId,
    itemName,
    description,
    quantity = 1,
    estimatedWeight,
    conditionType = 'dead_damaged',
    city = 'Bengaluru',
    locality,
    pincode,
  } = req.body;

  if (!categoryId || !itemName || !description || !locality || !pincode) {
    return res.status(400).json({
      success: false,
      message: 'Please provide all required fields: categoryId, itemName, description, locality, pincode.',
    });
  }

  // File path if uploaded
  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO waste_items 
       (user_id, category_id, item_name, description, quantity, estimated_weight, condition_type, image_path, classification_method, city, locality, pincode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'manual', ?, ?, ?)`,
      [
        userId,
        Number(categoryId),
        itemName.trim(),
        description.trim(),
        Number(quantity) || 1,
        estimatedWeight ? Number(estimatedWeight) : null,
        conditionType,
        imagePath,
        city.trim(),
        locality.trim(),
        pincode.trim(),
      ]
    );

    const wasteItemId = result.insertId;

    // Retrieve generated disposal recommendation
    const recommendations = getDisposalRecommendation(Number(categoryId), conditionType);

    // Create confirmation in-app notification
    await pool.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)`,
      [
        userId,
        'E-Waste Classified Successfully',
        `Your item "${itemName.trim()}" has been recorded. Review safety recommendations and choose a local recycler.`,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Waste item submitted and classified successfully.',
      wasteItem: {
        id: wasteItemId,
        itemName: itemName.trim(),
        categoryId: Number(categoryId),
        conditionType,
        imagePath,
        recommendations,
      },
    });
  } catch (err: any) {
    console.error('Submit waste item error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit waste item.',
    });
  }
}

export async function getUserWasteItems(req: Request, res: Response) {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT w.*, c.name AS category_name, c.icon AS category_icon,
              dr.id AS disposal_request_id, dr.status AS request_status,
              rp.business_name AS recycler_name
       FROM waste_items w
       JOIN waste_categories c ON w.category_id = c.id
       LEFT JOIN disposal_requests dr ON w.id = dr.waste_item_id
       LEFT JOIN recycler_profiles rp ON dr.recycler_id = rp.id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [userId]
    );

    return res.json({
      success: true,
      items: rows,
    });
  } catch (err: any) {
    console.error('Get user waste items error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve your submitted waste items.',
    });
  }
}

export async function getWasteItemById(req: Request, res: Response) {
  const itemId = Number(req.params.id);
  const userId = req.session.userId;

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT w.*, c.name AS category_name, c.icon AS category_icon,
              dr.id AS disposal_request_id, dr.status AS request_status
       FROM waste_items w
       JOIN waste_categories c ON w.category_id = c.id
       LEFT JOIN disposal_requests dr ON w.id = dr.waste_item_id
       WHERE w.id = ?`,
      [itemId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Waste item not found' });
    }

    const item = rows[0];

    // Security check: users can only view their own items unless recycler or admin
    if (req.session.role === 'user' && item.user_id !== userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized access to this item' });
    }

    const recommendations = getDisposalRecommendation(item.category_id, item.condition_type);

    return res.json({
      success: true,
      item: {
        ...item,
        recommendations,
      },
    });
  } catch (err: any) {
    console.error('Get waste item by id error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load item.' });
  }
}

export async function futureAIPreview(req: Request, res: Response) {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload an image file.' });
  }

  const aiResult = await aiClassificationService.classifyWasteImage({
    imagePath: `/uploads/${req.file.filename}`,
    mimeType: req.file.mimetype,
    fileSizeBytes: req.file.size,
  });

  return res.json({
    success: true,
    uploadedImage: `/uploads/${req.file.filename}`,
    aiPreview: aiResult,
  });
}
