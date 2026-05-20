const express = require('express');
const router = express.Router();

const {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');

const { authMiddleware, adminMiddleware, optionalAuth } = require('../middleware/authMiddleware');

router.get('/', optionalAuth, getServices);
router.get('/:id', optionalAuth, getServiceById);
router.post('/', authMiddleware, adminMiddleware, createService);
router.put('/:id', authMiddleware, adminMiddleware, updateService);
router.delete('/:id', authMiddleware, adminMiddleware, deleteService);

module.exports = router;