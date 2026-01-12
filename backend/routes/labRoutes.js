// ============================================
// FILE: routes/labRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const labController = require('../controllers/labController');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, labController.getAllLabs);
router.get('/:id', auth, labController.getLabById);
router.post('/', auth, authorize('admin'), labController.createLab);
router.put('/:id', auth, authorize('admin'), labController.updateLab);
router.delete('/:id', auth, authorize('admin'), labController.deleteLab);

module.exports = router;