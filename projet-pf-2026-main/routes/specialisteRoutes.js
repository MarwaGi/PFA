const express = require('express');
const router = express.Router();
const {
  createOrUpdateProfil,
  getSpecialistes,
  getSpecialistesProches,
  getSpecialiste,
  getMonProfil,
  updateDisponibilites,
} = require('../controllers/specialisteController');
const { protect, authorize } = require('../middleware/auth');

// GET /api/specialistes — liste publique des spécialistes validés
router.get('/', getSpecialistes);

// GET /api/specialistes/proches — géolocalisation
router.get('/proches', getSpecialistesProches);

// GET /api/specialistes/mon-profil — profil du spécialiste connecté
router.get('/mon-profil', protect, authorize('psychologue', 'coach', 'animateur'), getMonProfil);

// POST /api/specialistes/profil — créer/mettre à jour son profil
router.post(
  '/profil',
  protect,
  authorize('psychologue', 'coach', 'animateur'),
  createOrUpdateProfil
);

// PUT /api/specialistes/disponibilites — mettre à jour ses disponibilités
router.put(
  '/disponibilites',
  protect,
  authorize('psychologue', 'coach', 'animateur'),
  updateDisponibilites
);

// GET /api/specialistes/:id — profil public d'un spécialiste
router.get('/:id', getSpecialiste);

module.exports = router;
