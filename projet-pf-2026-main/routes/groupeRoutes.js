const express = require('express');
const router = express.Router();
const {
  createGroupe,
  getGroupes,
  getGroupe,
  rejoindreGroupe,
  quitterGroupe,
  sendMessage,
  deleteMessage,
} = require('../controllers/groupeController');
const { protect, authorize } = require('../middleware/auth');

// GET /api/groupes — liste publique des groupes actifs
router.get('/', getGroupes);

// POST /api/groupes — créer un groupe (animateur/admin)
router.post('/', protect, authorize('animateur', 'admin'), createGroupe);

// GET /api/groupes/:id — détail d'un groupe (membres seulement)
router.get('/:id', protect, getGroupe);

// POST /api/groupes/:id/rejoindre
router.post('/:id/rejoindre', protect, rejoindreGroupe);

// POST /api/groupes/:id/quitter
router.post('/:id/quitter', protect, quitterGroupe);

// POST /api/groupes/:id/messages — envoyer un message
router.post('/:id/messages', protect, sendMessage);

// DELETE /api/groupes/:id/messages/:messageId — modération
router.delete(
  '/:id/messages/:messageId',
  protect,
  authorize('animateur', 'admin'),
  deleteMessage
);

module.exports = router;
