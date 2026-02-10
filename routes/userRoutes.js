
const express = require('express');
const router = express.Router();
const {
  viewUser,
  updateProfile,
  updatePassword,
  deleteUser,
  makeAdmin,
  banUser,
  saveUpload,
  adminViewUsers
} = require('../controllers/userController');

const protectRoute = require('../middlewares/authMiddleware');
const restrictTo=require('../middlewares/roleMiddleware');
const uploadAvatar = require('../middlewares/uploadMiddleware');

// 🔐 Protect ALL routes below
router.use(protectRoute);

// USER ROUTES
router.get('/me', viewUser);
router.put('/update-profile', updateProfile);
router.put('/update-password', updatePassword);
router.post('/upload-avatar', uploadAvatar,saveUpload);

// ADMIN ONLY
router.delete('/:id', restrictTo('admin'), deleteUser);
router.patch('/ban/:id',restrictTo('admin'), banUser);
router.patch('/make-admin/:id', restrictTo('admin'), makeAdmin);
router.get('/views',adminViewUsers);
module.exports = router;
