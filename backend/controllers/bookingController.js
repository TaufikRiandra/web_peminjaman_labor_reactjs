// ============================================
// COPY FILE INI KE: backend/controllers/bookingController.js
// ============================================
const db = require('../config/database');

exports.createBooking = async (req, res) => {
  try {
    const { lab_id, booking_date, start_time, end_time, purpose, participants } = req.body;

    if (!lab_id || !booking_date || !start_time || !end_time || !purpose || !participants) {
      return res.status(400).json({ 
        success: false, 
        message: 'Data tidak lengkap' 
      });
    }

    // Check lab availability
    const [conflicts] = await db.execute(
      `SELECT COUNT(*) as conflict_count
       FROM bookings
       WHERE lab_id = ?
       AND booking_date = ?
       AND status IN ('pending', 'approved')
       AND (
         (start_time < ? AND end_time > ?)
       )`,
      [lab_id, booking_date, end_time, start_time]
    );

    if (conflicts[0].conflict_count > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Lab sudah dibooking pada waktu tersebut' 
      });
    }

    const [result] = await db.execute(
      'INSERT INTO bookings (lab_id, user_id, booking_date, start_time, end_time, purpose, participants) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [lab_id, req.user.id, booking_date, start_time, end_time, purpose, participants]
    );

    res.status(201).json({ 
      success: true,
      message: 'Peminjaman berhasil diajukan',
      bookingId: result.insertId
    });
  } catch (error) {
    console.error('Create Booking Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan saat membuat peminjaman' 
    });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const [bookings] = await db.execute(
      `SELECT b.*, l.name as lab_name, l.code as lab_code, l.location 
       FROM bookings b 
       JOIN labs l ON b.lab_id = l.id 
       WHERE b.user_id = ? 
       ORDER BY b.booking_date DESC, b.start_time DESC`,
      [req.user.id]
    );

    res.json({ 
      success: true,
      data: bookings
    });
  } catch (error) {
    console.error('Get My Bookings Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    const { status, date } = req.query;
    
    let query = `
      SELECT b.*, 
             l.name as lab_name, 
             l.code as lab_code,
             u.name as user_name,
             u.role as user_role
      FROM bookings b 
      JOIN labs l ON b.lab_id = l.id 
      JOIN users u ON b.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND b.status = ?';
      params.push(status);
    }

    if (date) {
      query += ' AND b.booking_date = ?';
      params.push(date);
    }

    query += ' ORDER BY b.created_at DESC';

    const [bookings] = await db.execute(query, params);

    res.json({ 
      success: true,
      data: bookings
    });
  } catch (error) {
    console.error('Get All Bookings Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, rejection_reason } = req.body;
    const bookingId = req.params.id;

    if (!['approved', 'rejected', 'cancelled'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Status tidak valid' 
      });
    }

    const [result] = await db.execute(
      `UPDATE bookings 
       SET status = ?, approved_by = ?, approved_at = NOW(), rejection_reason = ?
       WHERE id = ?`,
      [status, req.user.id, rejection_reason || null, bookingId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Booking tidak ditemukan' 
      });
    }

    res.json({ 
      success: true,
      message: `Booking berhasil ${status === 'approved' ? 'disetujui' : 'ditolak'}`
    });
  } catch (error) {
    console.error('Update Booking Status Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
};