import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function registerUser(req: Request, res: Response) {
  const {
    username,
    password,
    fullName,
    phone,
    email,
    address,
    city = 'Bengaluru',
    locality,
    pincode,
  } = req.body;

  if (!username || !password || !fullName || !phone || !address || !locality || !pincode) {
    return res.status(400).json({
      success: false,
      message: 'Please provide all required fields (username, password, fullName, phone, address, locality, pincode).',
    });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Check duplicate username
    const [existing] = await conn.query<RowDataPacket[]>(
      'SELECT id FROM users WHERE username = ?',
      [username.trim()]
    );
    if (existing.length > 0) {
      await conn.rollback();
      return res.status(409).json({
        success: false,
        message: 'Username is already taken. Please choose another username.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [userResult] = await conn.query<ResultSetHeader>(
      'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
      [username.trim(), passwordHash, 'user']
    );

    const userId = userResult.insertId;

    await conn.query(
      `INSERT INTO user_profiles 
       (user_id, full_name, phone, email, address, city, locality, pincode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, fullName.trim(), phone.trim(), email?.trim() || null, address.trim(), city.trim(), locality.trim(), pincode.trim()]
    );

    // Initial welcome notification
    await conn.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)`,
      [
        userId,
        'Welcome to E-Cycle!',
        'Thank you for joining our mission for responsible electronic waste management and circular economy.',
      ]
    );

    await conn.commit();

    // Establish session
    req.session.userId = userId;
    req.session.username = username.trim();
    req.session.role = 'user';

    return res.status(201).json({
      success: true,
      message: 'User account created successfully.',
      user: {
        id: userId,
        username: username.trim(),
        role: 'user',
        fullName: fullName.trim(),
        city: city.trim(),
        locality: locality.trim(),
      },
    });
  } catch (err: any) {
    await conn.rollback();
    console.error('Register user error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to register user. ' + (err.message || ''),
    });
  } finally {
    conn.release();
  }
}

export async function registerRecycler(req: Request, res: Response) {
  const {
    username,
    password,
    businessName,
    contactPerson,
    phone,
    email,
    recyclerType,
    description,
    address,
    city = 'Bengaluru',
    locality,
    pincode,
    supportsPickup = true,
    supportsDropoff = true,
    supportedCategoryIds = [],
  } = req.body;

  if (
    !username ||
    !password ||
    !businessName ||
    !contactPerson ||
    !phone ||
    !email ||
    !recyclerType ||
    !description ||
    !address ||
    !locality ||
    !pincode
  ) {
    return res.status(400).json({
      success: false,
      message: 'Please provide all required business profile details.',
    });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [existing] = await conn.query<RowDataPacket[]>(
      'SELECT id FROM users WHERE username = ?',
      [username.trim()]
    );
    if (existing.length > 0) {
      await conn.rollback();
      return res.status(409).json({
        success: false,
        message: 'Username is already in use.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [userResult] = await conn.query<ResultSetHeader>(
      'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
      [username.trim(), passwordHash, 'recycler']
    );

    const userId = userResult.insertId;

    const [profileResult] = await conn.query<ResultSetHeader>(
      `INSERT INTO recycler_profiles 
       (user_id, business_name, contact_person, phone, email, recycler_type, description, address, city, locality, pincode, supports_pickup, supports_dropoff, account_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Registered Recycler')`,
      [
        userId,
        businessName.trim(),
        contactPerson.trim(),
        phone.trim(),
        email.trim(),
        recyclerType,
        description.trim(),
        address.trim(),
        city.trim(),
        locality.trim(),
        pincode.trim(),
        Boolean(supportsPickup),
        Boolean(supportsDropoff),
      ]
    );

    const recyclerId = profileResult.insertId;

    if (Array.isArray(supportedCategoryIds) && supportedCategoryIds.length > 0) {
      const catValues = supportedCategoryIds.map((catId: number) => [recyclerId, catId]);
      await conn.query(
        'INSERT IGNORE INTO recycler_categories (recycler_id, waste_category_id) VALUES ?',
        [catValues]
      );
    }

    // Welcome notification
    await conn.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)`,
      [
        userId,
        'Recycler Partner Listing Active',
        'Your profile has been created with status "Registered Recycler". You can now receive community disposal requests.',
      ]
    );

    await conn.commit();

    req.session.userId = userId;
    req.session.username = username.trim();
    req.session.role = 'recycler';
    req.session.profileId = recyclerId;

    return res.status(201).json({
      success: true,
      message: 'Recycler account registered successfully.',
      user: {
        id: userId,
        username: username.trim(),
        role: 'recycler',
        businessName: businessName.trim(),
        accountStatus: 'Registered Recycler',
      },
    });
  } catch (err: any) {
    await conn.rollback();
    console.error('Register recycler error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to register recycler account.',
    });
  } finally {
    conn.release();
  }
}

export async function login(req: Request, res: Response) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please enter your username and password.',
    });
  }

  try {
    const [users] = await pool.query<RowDataPacket[]>(
      'SELECT id, username, password_hash, role, is_active FROM users WHERE username = ?',
      [username.trim()]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.',
      });
    }

    const user = users[0];

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact support.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.',
      });
    }

    let profile: any = null;
    let profileId: number | undefined = undefined;

    if (user.role === 'user') {
      const [profiles] = await pool.query<RowDataPacket[]>(
        'SELECT * FROM user_profiles WHERE user_id = ?',
        [user.id]
      );
      if (profiles.length > 0) profile = profiles[0];
    } else if (user.role === 'recycler') {
      const [profiles] = await pool.query<RowDataPacket[]>(
        'SELECT * FROM recycler_profiles WHERE user_id = ?',
        [user.id]
      );
      if (profiles.length > 0) {
        profile = profiles[0];
        profileId = profile.id;
      }
    }

    // Set session
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.role = user.role;
    if (profileId) req.session.profileId = profileId;

    return res.json({
      success: true,
      message: 'Logged in successfully.',
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        profile,
      },
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during login.',
    });
  }
}

export function logout(req: Request, res: Response) {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Could not log out.',
      });
    }
    res.clearCookie('ecycle_sid');
    return res.json({
      success: true,
      message: 'Logged out successfully.',
    });
  });
}

export async function getMe(req: Request, res: Response) {
  if (!req.session || !req.session.userId) {
    return res.json({
      success: true,
      authenticated: false,
      user: null,
    });
  }

  try {
    const [users] = await pool.query<RowDataPacket[]>(
      'SELECT id, username, role, is_active, created_at FROM users WHERE id = ?',
      [req.session.userId]
    );

    if (users.length === 0) {
      return res.json({
        success: true,
        authenticated: false,
        user: null,
      });
    }

    const user = users[0];
    let profile: any = null;
    let points = 0;

    if (user.role === 'user') {
      const [profiles] = await pool.query<RowDataPacket[]>(
        'SELECT * FROM user_profiles WHERE user_id = ?',
        [user.id]
      );
      if (profiles.length > 0) profile = profiles[0];

      // Total points
      const [pointRes] = await pool.query<RowDataPacket[]>(
        'SELECT COALESCE(SUM(points), 0) AS total_points FROM reward_transactions WHERE user_id = ?',
        [user.id]
      );
      points = Number(pointRes[0]?.total_points || 0);
    } else if (user.role === 'recycler') {
      const [profiles] = await pool.query<RowDataPacket[]>(
        'SELECT * FROM recycler_profiles WHERE user_id = ?',
        [user.id]
      );
      if (profiles.length > 0) {
        profile = profiles[0];
        const [cats] = await pool.query<RowDataPacket[]>(
          'SELECT waste_category_id FROM recycler_categories WHERE recycler_id = ?',
          [profile.id]
        );
        profile.supportedCategoryIds = cats.map((c) => c.waste_category_id);
      }
    }

    // Unread notifications count
    const [notifyRes] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) as unread_count FROM notifications WHERE user_id = ? AND is_read = 0',
      [user.id]
    );
    const unreadNotifications = Number(notifyRes[0]?.unread_count || 0);

    return res.json({
      success: true,
      authenticated: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        profile,
        points,
        unreadNotifications,
      },
    });
  } catch (err: any) {
    console.error('Get me error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user session.',
    });
  }
}

export async function updateProfile(req: Request, res: Response) {
  const userId = req.session.userId;
  const role = req.session.role;
  if (!userId || !role) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  if (role === 'admin') {
    return res.status(400).json({
      success: false,
      message: 'Administrator profile editing is managed via environment configuration.',
    });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    if (role === 'user') {
      const {
        fullName,
        phone,
        email,
        address,
        city = 'Bengaluru',
        locality,
        pincode,
      } = req.body;

      await conn.query(
        `UPDATE user_profiles
         SET full_name = ?, phone = ?, email = ?, address = ?, city = ?, locality = ?, pincode = ?, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = ?`,
        [
          fullName.trim(),
          phone.trim(),
          email?.trim() || null,
          address.trim(),
          city.trim(),
          locality.trim(),
          pincode.trim(),
          userId,
        ]
      );
    } else if (role === 'recycler') {
      const {
        businessName,
        contactPerson,
        phone,
        email,
        recyclerType,
        description,
        address,
        city = 'Bengaluru',
        locality,
        pincode,
        supportsPickup,
        supportsDropoff,
        supportedCategoryIds = [],
      } = req.body;

      const [recRows] = await conn.query<RowDataPacket[]>(
        'SELECT id FROM recycler_profiles WHERE user_id = ?',
        [userId]
      );
      if (recRows.length === 0) {
        await conn.rollback();
        return res.status(404).json({ success: false, message: 'Recycler profile not found.' });
      }
      const recyclerId = recRows[0].id;

      await conn.query(
        `UPDATE recycler_profiles
         SET business_name = ?, contact_person = ?, phone = ?, email = ?, recycler_type = ?,
             description = ?, address = ?, city = ?, locality = ?, pincode = ?,
             supports_pickup = ?, supports_dropoff = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
          businessName.trim(),
          contactPerson.trim(),
          phone.trim(),
          email.trim(),
          recyclerType,
          description.trim(),
          address.trim(),
          city.trim(),
          locality.trim(),
          pincode.trim(),
          Boolean(supportsPickup),
          Boolean(supportsDropoff),
          recyclerId,
        ]
      );

      await conn.query('DELETE FROM recycler_categories WHERE recycler_id = ?', [recyclerId]);
      if (Array.isArray(supportedCategoryIds) && supportedCategoryIds.length > 0) {
        const catValues = supportedCategoryIds.map((catId: number) => [recyclerId, catId]);
        await conn.query(
          'INSERT IGNORE INTO recycler_categories (recycler_id, waste_category_id) VALUES ?',
          [catValues]
        );
      }
    }

    await conn.commit();
    return res.json({
      success: true,
      message: 'Profile updated successfully.',
    });
  } catch (err: any) {
    await conn.rollback();
    console.error('Update profile error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update profile.',
    });
  } finally {
    conn.release();
  }
}
