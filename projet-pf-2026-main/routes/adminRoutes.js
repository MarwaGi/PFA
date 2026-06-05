const express = require('express');
const router = express.Router();
const {
  getStats,
  getSpecialistesEnAttente,
  validerSpecialiste,
  suspendreProfil,
  getUsers,
  toggleUserStatus,
  getSosEvents,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// Toutes les routes admin nécessitent le rôle admin
router.use(protect, authorize('admin'));

// GET /api/admin/stats — statistiques globales
router.get('/stats', getStats);

// GET /api/admin/users — liste des utilisateurs
router.get('/users', getUsers);

// PUT /api/admin/users/:id/toggle — activer/désactiver un compte
router.put('/users/:id/toggle', toggleUserStatus);

// GET /api/admin/specialistes/en-attente — spécialistes à valider
router.get('/specialistes/en-attente', getSpecialistesEnAttente);

// PUT /api/admin/specialistes/:id/valider
router.put('/specialistes/:id/valider', validerSpecialiste);

// PUT /api/admin/specialistes/:id/suspendre
router.put('/specialistes/:id/suspendre', suspendreProfil);

// GET /api/admin/sos-events — événements SOS
router.get('/sos-events', getSosEvents);

module.exports = router;
