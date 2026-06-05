const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  completeAdmission,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', register);

// POST /api/auth/login
router.post('/login', login);

// GET /api/auth/me
router.get('/me', protect, getMe);

// PUT /api/auth/profile
router.put('/profile', protect, updateProfile);

// POST /api/auth/admission
router.post('/admission', protect, completeAdmission);

module.exports = router;
