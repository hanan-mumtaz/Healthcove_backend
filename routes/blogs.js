const express = require('express');
const router = express.Router();

const {
  getBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
} = require('../controllers/blogController');

const { authMiddleware, adminMiddleware, optionalAuth } = require('../middleware/authMiddleware');

router.get('/', optionalAuth, getBlogs);
router.get('/:id', optionalAuth, getBlogById);
router.post('/', authMiddleware, adminMiddleware, createBlog);
router.put('/:id', authMiddleware, adminMiddleware, updateBlog);
router.delete('/:id', authMiddleware, adminMiddleware, deleteBlog);

module.exports = router;
