// ============================================
// COPY FILE INI KE: backend/controllers/labController.js
// ============================================
const db = require('../config/database');

exports.getAllLabs = async (req, res) => {
  try {
    const { available } = req.query;
    
    let query = 'SELECT * FROM labs';
    const params = [];

    if (available !== undefined) {
      query += ' WHERE available = ?';
      params.push(available === 'true' ? 1 : 0);
    }

    query += ' ORDER BY name';

    const [labs] = await db.execute(query, params);

    res.json({ 
      success: true,
      data: labs
    });
  } catch (error) {
    console.error('Get Labs Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan saat mengambil data lab' 
    });
  }
};

exports.getLabById = async (req, res) => {
  try {
    const [labs] = await db.execute(
      'SELECT * FROM labs WHERE id = ?',
      [req.params.id]
    );

    if (labs.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Lab tidak ditemukan' 
      });
    }

    res.json({ 
      success: true,
      data: labs[0]
    });
  } catch (error) {
    console.error('Get Lab Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
};

exports.createLab = async (req, res) => {
  try {
    const { name, code, capacity, facilities, description, location } = req.body;

    if (!name || !code || !capacity) {
      return res.status(400).json({ 
        success: false, 
        message: 'Data tidak lengkap' 
      });
    }

    const [result] = await db.execute(
      'INSERT INTO labs (name, code, capacity, facilities, description, location) VALUES (?, ?, ?, ?, ?, ?)',
      [name, code, capacity, facilities || null, description || null, location || null]
    );

    // Log activity
    try {
      await db.execute(
        'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?)',
        [req.user.id, 'CREATE', 'lab', result.insertId, `Membuat lab ${name}`]
      );
    } catch (logError) {
      console.error('Activity log error:', logError);
    }

    res.status(201).json({ 
      success: true,
      message: 'Lab berhasil ditambahkan',
      labId: result.insertId
    });
  } catch (error) {
    console.error('Create Lab Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan saat menambahkan lab' 
    });
  }
};

exports.updateLab = async (req, res) => {
  try {
    const { name, code, capacity, facilities, description, location, available } = req.body;

    const [result] = await db.execute(
      'UPDATE labs SET name = ?, code = ?, capacity = ?, facilities = ?, description = ?, location = ?, available = ? WHERE id = ?',
      [name, code, capacity, facilities || null, description || null, location || null, available ? 1 : 0, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Lab tidak ditemukan' 
      });
    }

    // Log activity
    try {
      await db.execute(
        'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?)',
        [req.user.id, 'UPDATE', 'lab', req.params.id, `Mengupdate lab ${name}`]
      );
    } catch (logError) {
      console.error('Activity log error:', logError);
    }

    res.json({ 
      success: true,
      message: 'Lab berhasil diupdate'
    });
  } catch (error) {
    console.error('Update Lab Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan saat mengupdate lab' 
    });
  }
};

exports.deleteLab = async (req, res) => {
  try {
    const [result] = await db.execute(
      'DELETE FROM labs WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Lab tidak ditemukan' 
      });
    }

    // Log activity
    try {
      await db.execute(
        'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?)',
        [req.user.id, 'DELETE', 'lab', req.params.id, 'Menghapus lab']
      );
    } catch (logError) {
      console.error('Activity log error:', logError);
    }

    res.json({ 
      success: true,
      message: 'Lab berhasil dihapus'
    });
  } catch (error) {
    console.error('Delete Lab Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan saat menghapus lab' 
    });
  }
};