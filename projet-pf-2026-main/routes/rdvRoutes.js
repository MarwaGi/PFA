const express = require('express');
const router = express.Router();
const {
  createRdv,
  getMesRdv,
  getRdvSpecialiste,
  confirmerRdv,
  annulerRdv,
  getDossierPatient,
  addNotes,
} = require('../controllers/rdvController');
const { protect, authorize } = require('../middleware/auth');

// Toutes les routes RDV nécessitent une authentification
router.use(protect);

// POST /api/rdv — prendre un RDV
router.post('/', authorize('utilisateur'), createRdv);

// GET /api/rdv/mes-rdv — RDV de l'utilisateur connecté
router.get('/mes-rdv', getMesRdv);

// GET /api/rdv/specialiste — RDV du spécialiste connecté
router.get(
  '/specialiste',
  authorize('psychologue', 'coach', 'animateur'),
  getRdvSpecialiste
);

// PUT /api/rdv/:id/confirmer — confirmer un RDV + transfert dossier
router.put(
  '/:id/confirmer',
  authorize('psychologue', 'coach', 'animateur'),
  confirmerRdv
);

// PUT /api/rdv/:id/annuler — annuler un RDV
router.put('/:id/annuler', annulerRdv);

// GET /api/rdv/:id/dossier — accéder au dossier patient
router.get(
  '/:id/dossier',
  authorize('psychologue', 'coach', 'animateur'),
  getDossierPatient
);

// PUT /api/rdv/:id/notes — ajouter des notes de consultation
router.put(
  '/:id/notes',
  authorize('psychologue', 'coach', 'animateur'),
  addNotes
);

module.exports = router;
